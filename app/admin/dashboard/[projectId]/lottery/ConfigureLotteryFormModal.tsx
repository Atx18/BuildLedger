"use client";
import React, { useState, useEffect } from 'react';
import { Save, Loader2 } from 'lucide-react';
import UserPreferenceSection from "./configure/UserPreferenceSection";
import UnitPreferenceSection from "./configure/UnitPreferenceSection";
import { Button } from '@/components/ui/button';

// Types for the form
interface ValueMapItem {
  value: string;
  weight: number;
}
interface UserPreferenceRule {
  fieldName: string;
  baseWeight: number;
  valueMap: ValueMapItem[];
}
interface UnitRule {
  fieldName: string;
  baseWeight: number;
  valueMap: ValueMapItem[];
  isGrouped: boolean;
}
interface UnitPreference {
  rules: UnitRule[];
}
interface FormField {
  name: string;
  label: string;
  type: string;
  options?: string[];
  required?: boolean;
}
interface FormDefinition {
  title: string;
  fields: FormField[];
}
interface ApplicationFormData {
  _id: string;
  projectId: string;
  phaseId: string;
  formData: {
    sectionName: string;
    subsection: string;
    formId: string;
    required: boolean;
    _id: string;
    id: string;
  }[];
  type: string;
  mode: string;
  status: string;
  highPreference: boolean;
  allowRefund: boolean;
}

interface ConfigureLotteryFormModalProps {
  projectId: string;
  phaseId: string;
  onSave: (config: LotteryConfigPayload) => void;
  onCancel: () => void;
}

class LotteryConfigService {
  static async fetchApplicationForm(formId: string): Promise<ApplicationFormData> {
    const res = await fetch(`/api/application-form?id=${formId}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch application form: ${res.statusText}`);
    }
    const { data, success } = await res.json();
    if (!success || !data) {
      throw new Error("Failed to fetch application form");
    }
    return data;
  }
  static async fetchFormDefinition(formId: string): Promise<FormDefinition> {
    const res = await fetch(`/api/form-definitions?id=${formId}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch form definition: ${res.statusText}`);
    }
    const { data, success } = await res.json();
    if (!success || !data) {
      throw new Error("Failed to fetch form definition");
    }
    return data;
  }
}
const transformFormFieldsToValueMap = (fields: FormField[]): Record<string, ValueMapItem[]> => {
  const valueMap: Record<string, ValueMapItem[]> = {};
  fields.forEach(field => {
    if (field.options && field.options.length > 0) {
      valueMap[field.name] = field.options.map(option => ({ value: option, weight: 0.50 }));
    }
  });
  return valueMap;
};

// Add type for the payload
interface LotteryConfigPayload {
  triggerCount: number;
  unitPreference: {
    formId: string;
    rules: UnitRule[];
  };
  userPreferenceRules: (UserPreferenceRule & { formId: string })[];
  state: string;
  auditTrail: {
    status: string;
    actor: string; // This should be the MongoDB ObjectId of the admin
    notes: string;
  }[];
}

export default function ConfigureLotteryFormModal({ projectId, phaseId, onSave, onCancel }: ConfigureLotteryFormModalProps) {
  // State for dynamic form data
  const [userFieldOptions, setUserFieldOptions] = useState<Record<string, ValueMapItem[]>>({});
  const [unitFieldOptions, setUnitFieldOptions] = useState<Record<string, ValueMapItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userPreferenceRules, setUserPreferenceRules] = useState<UserPreferenceRule[]>([]);
  const [userFieldLabels, setUserFieldLabels] = useState<Record<string, string>>({});
  const [unitPreference, setUnitPreference] = useState<UnitPreference>({
    rules: [
      {
        fieldName: '',
        baseWeight: 0.50,
        valueMap: [ { value: '', weight: 0.50 } ],
        isGrouped: false
      }
    ]
  });
  const [unitFieldLabels, setUnitFieldLabels] = useState<Record<string, string>>({});
  const [unitPreferenceFormId, setUnitPreferenceFormId] = useState<string>("");
  const [userPreferenceFormId, setUserPreferenceFormId] = useState<string>("");
  const [currentUserId, setCurrentUserId] = useState<string>("");

  useEffect(() => {
    const fetchFormData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch current user ID from session
        const userRes = await fetch('/api/auth/session');
        const userData = await userRes.json();
        if (userData?.user?.id) {
          setCurrentUserId(userData.user.id);
        }
        const applicationForm = await LotteryConfigService.fetchApplicationForm("687b43f1bf7983a30c44df62");
        const userPreferenceSection = applicationForm.formData.find(
          section => section.sectionName === "first_applicant_complete_details"
        );
        const lotteryPreferenceSection = applicationForm.formData.find(
          section => section.sectionName === "lottery_preference"
        );
        if (!userPreferenceSection || !lotteryPreferenceSection) {
          throw new Error("Required form sections not found");
        }
        setUserPreferenceFormId(userPreferenceSection.formId);
        setUnitPreferenceFormId(lotteryPreferenceSection.formId);
        const [userFormDef, lotteryFormDef] = await Promise.all([
          LotteryConfigService.fetchFormDefinition(userPreferenceSection.formId),
          LotteryConfigService.fetchFormDefinition(lotteryPreferenceSection.formId)
        ]);
        const userFields = userFormDef.fields.filter(field => field.options && field.options.length > 0);
        const sourceOfFundsField = lotteryFormDef.fields.find(f => f.name === 'sourceOfFunds' && f.options && f.options.length > 0);
        const combinedUserFields = [...userFields];
        if (sourceOfFundsField && !userFields.some(f => f.name === 'sourceOfFunds')) {
          combinedUserFields.push(sourceOfFundsField);
        }
        const userValueMap = transformFormFieldsToValueMap(combinedUserFields);
        const userLabels: Record<string, string> = {};
        combinedUserFields.forEach(field => { userLabels[field.name] = field.label; });
        setUserFieldLabels(userLabels);
        setUserFieldOptions(userValueMap);
        const lotteryFields = lotteryFormDef.fields.filter(field => field.options && field.options.length > 0 && field.name !== 'sourceOfFunds');
        const lotteryValueMap = transformFormFieldsToValueMap(lotteryFields);
        setUnitFieldOptions(lotteryValueMap);
        const unitLabels: Record<string, string> = {};
        lotteryFields.forEach(field => { unitLabels[field.name] = field.label; });
        setUnitFieldLabels(unitLabels);
        const defaultUserFields = [ 'occupation', 'sourceOfFunds', 'grossAnnualIncome', 'religion' ];
        const availableUserFields = Object.keys(userValueMap);
        const initialFields = defaultUserFields.filter(f => availableUserFields.includes(f));
        const initialUserRules = initialFields.map(fieldName => ({ fieldName, baseWeight: 0.50, valueMap: [...userValueMap[fieldName]] }));
        setUserPreferenceRules(initialUserRules);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch form data');
      } finally {
        setLoading(false);
      }
    };
    fetchFormData();
  }, []);

  // All handlers as before
  const addUserPreferenceRule = () => {
    setUserPreferenceRules([...userPreferenceRules, { fieldName: '', baseWeight: 0.50, valueMap: [] }]);
  };
  const removeUserPreferenceRule = (idx: number) => {
    setUserPreferenceRules(userPreferenceRules.filter((_, i) => i !== idx));
  };
  const updateUserPreferenceFieldName = (idx: number, fieldName: string) => {
    const updated = [...userPreferenceRules];
    updated[idx] = { ...updated[idx], fieldName, valueMap: [] };
    setUserPreferenceRules(updated);
  };
  const handleUserValueMapChange = (ruleIdx: number, mapIdx: number, field: keyof ValueMapItem, value: string | number) => {
    const updated = [...userPreferenceRules];
    const valueMap = [...updated[ruleIdx].valueMap];
    if (mapIdx >= valueMap.length) {
      if (field === 'value') {
        valueMap.push({ value: String(value), weight: 0.5 });
      } else if (field === 'weight') {
        valueMap.push({ value: '', weight: Number(value) });
      }
    } else {
      valueMap[mapIdx] = { ...valueMap[mapIdx], [field]: value };
    }
    updated[ruleIdx] = { ...updated[ruleIdx], valueMap };
    setUserPreferenceRules(updated);
  };
  const removeUserValueMap = (ruleIdx: number, mapIdx: number) => {
    const updated = [...userPreferenceRules];
    updated[ruleIdx].valueMap = updated[ruleIdx].valueMap.filter((_, i) => i !== mapIdx);
    setUserPreferenceRules(updated);
  };
  const handleUnitRuleChange = (idx: number, field: keyof UnitRule, value: string | number | boolean) => {
    const updated = { ...unitPreference };
    const rules = [...updated.rules];
    if (field === 'fieldName' && typeof value === 'string') {
      const unitValues = unitFieldOptions[value];
      rules[idx] = { ...rules[idx], fieldName: value, valueMap: value && unitValues ? [...unitValues] : [{ value: '', weight: 0.50 }] };
    } else {
      rules[idx] = { ...rules[idx], [field]: value };
    }
    updated.rules = rules;
    setUnitPreference(updated);
  };
  const handleUnitValueMapChange = (ruleIdx: number, mapIdx: number, field: keyof ValueMapItem, value: string | number) => {
    const updated = { ...unitPreference };
    const rules = [...updated.rules];
    const valueMap = [...rules[ruleIdx].valueMap];
    valueMap[mapIdx] = { ...valueMap[mapIdx], [field]: value };
    rules[ruleIdx] = { ...rules[ruleIdx], valueMap };
    updated.rules = rules;
    setUnitPreference(updated);
  };
  const addUnitRule = () => {
    setUnitPreference({ ...unitPreference, rules: [...unitPreference.rules, { fieldName: '', baseWeight: 0.50, valueMap: [{ value: '', weight: 0.50 }], isGrouped: false }] });
  };
  const removeUnitRule = (idx: number) => {
    setUnitPreference({ ...unitPreference, rules: unitPreference.rules.filter((_, i) => i !== idx) });
  };
  const removeUnitValueMap = (ruleIdx: number, mapIdx: number) => {
    const updated = { ...unitPreference };
    updated.rules[ruleIdx].valueMap = updated.rules[ruleIdx].valueMap.filter((_, i) => i !== mapIdx);
    setUnitPreference(updated);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h3 className="text-red-800 font-medium mb-2">Error Loading Configuration</h3>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-2">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Save className="w-6 h-6 text-blue-600" />
          {/* Remove the <h1>...</h1> title from the modal content, as the DialogTitle will be provided by the parent DialogContent. */}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="bg-blue-50 p-3 rounded-lg">
            <span className="text-blue-600 font-medium">Project ID:</span>
            <span className="ml-2 font-mono text-gray-800">{projectId}</span>
          </div>
          <div className="bg-green-50 p-3 rounded-lg">
            <span className="text-green-600 font-medium">Phase ID:</span>
            <span className="ml-2 font-mono text-gray-800">{phaseId}</span>
          </div>
        </div>
      </div>
      <div className="space-y-8">
        {/* User Preference Rules Section */}
        <UserPreferenceSection
          userPreferenceRules={userPreferenceRules}
          defaultValueMaps={userFieldOptions}
          userFieldLabels={userFieldLabels}
          addUserPreferenceRule={addUserPreferenceRule}
          removeUserPreferenceRule={removeUserPreferenceRule}
          updateUserPreferenceFieldName={updateUserPreferenceFieldName}
          handleUserValueMapChange={handleUserValueMapChange}
          removeUserValueMap={removeUserValueMap}
          setUserPreferenceRules={setUserPreferenceRules}
        />
        {/* Unit Preference Section */}
        <UnitPreferenceSection
          unitPreference={unitPreference}
          unitFieldOptions={unitFieldOptions}
          unitFieldLabels={unitFieldLabels}
          handleUnitRuleChange={handleUnitRuleChange}
          handleUnitValueMapChange={handleUnitValueMapChange}
          addUnitRule={addUnitRule}
          removeUnitRule={removeUnitRule}
          removeUnitValueMap={removeUnitValueMap}
          setUnitPreference={setUnitPreference}
        />
        {/* Submit/Cancel Buttons */}
        <div className="flex justify-end gap-2">
          <Button
            onClick={() => onSave({
              triggerCount: 0,
              unitPreference: {
                formId: unitPreferenceFormId,
                rules: unitPreference.rules
              },
              userPreferenceRules: userPreferenceRules.map(rule => ({
                ...rule,
                formId: userPreferenceFormId
              })),
              state: "configured",
              auditTrail: [
                { status: "created", actor: currentUserId, notes: "Initial config setup" }
              ]
            })}
            className="inline-flex items-center gap-2 px-6 py-3 bg-black text-white font-medium rounded-md hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            <Save className="w-4 h-4" />
            Save Configuration
          </Button>
          <Button
            variant="ghost"
            onClick={onCancel}
            className="inline-flex items-center gap-2 px-6 py-3 font-medium rounded-md"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
} 