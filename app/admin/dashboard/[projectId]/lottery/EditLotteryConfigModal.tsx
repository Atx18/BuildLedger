import React, { useState, useEffect } from 'react';
import { Save, Loader2, Edit, User, Home } from 'lucide-react';
import UserPreferenceSection from "./configure/UserPreferenceSection";
import UnitPreferenceSection from "./configure/UnitPreferenceSection";
import { Button } from '@/components/ui/button';
import { ConfigType } from './ViewLotteryConfigModal';

interface ValueMapItem {
  value: string;
  weight: number;
}
interface UserPreferenceRule {
  fieldName: string;
  baseWeight: number;
  valueMap: ValueMapItem[];
  formId?: string;
  _id?: string;
}
interface UnitRule {
  fieldName: string;
  baseWeight: number;
  valueMap: ValueMapItem[];
  isGrouped: boolean;
  _id?: string;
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

interface EditLotteryConfigModalProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  phaseId: string;
  configId: string;
  onSuccess: () => void;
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

export default function EditLotteryConfigModal({ open, onClose, projectId, phaseId, configId, onSuccess }: EditLotteryConfigModalProps) {
  const [userFieldOptions, setUserFieldOptions] = useState<Record<string, ValueMapItem[]>>({});
  const [unitFieldOptions, setUnitFieldOptions] = useState<Record<string, ValueMapItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userPreferenceRules, setUserPreferenceRules] = useState<UserPreferenceRule[]>([]);
  const [userFieldLabels, setUserFieldLabels] = useState<Record<string, string>>({});
  const [unitPreference, setUnitPreference] = useState<UnitPreference>({ rules: [] });
  const [unitFieldLabels, setUnitFieldLabels] = useState<Record<string, string>>({});
  const [unitPreferenceFormId, setUnitPreferenceFormId] = useState<string>("");
  const [userPreferenceFormId, setUserPreferenceFormId] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [currentUser, setCurrentUser] = useState<{ id: string; name?: string; role?: string } | null>(null);

  // Fetch form definitions and config data on open
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        // Fetch current user info from session
        const userRes = await fetch('/api/auth/session');
        const userData = await userRes.json();
        if (userData?.user?.id) {
          setCurrentUserId(userData.user.id);
          setCurrentUser({
            id: userData.user.id,
            name: userData.user.name || userData.user.email || 'Unknown User',
            role: userData.user.role || 'admin'
          });
        }
        // Fetch form definitions (same as add modal)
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
        // Fetch config data
        const res = await fetch(`/api/project/${projectId}/phases/${phaseId}/lottery?configId=${configId}`, { credentials: 'include' });
        const json = await res.json();
        if (!json.success || !json.data) throw new Error('Failed to fetch configuration');
        const config: ConfigType = json.data;
        // Pre-fill user and unit preferences
        setUserPreferenceRules((config.userPreferenceRules || []).map(rule => ({
          ...rule,
          // Remove _id for editing
          _id: undefined
        })));
        setUnitPreference({
          rules: (config.unitPreference?.rules || []).map(rule => ({
            ...rule,
            isGrouped: rule.isGrouped ?? false,
            _id: undefined
          }))
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch form/config data');
      } finally {
        setLoading(false);
      }
    })();
  }, [open, projectId, phaseId, configId]);

  // Handlers (same as add modal)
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

  // Save handler (PUT API)
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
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
          { 
            status: "Updated", 
            actor: currentUser ? {
              userId: currentUser.id,
              name: currentUser.name,
              role: currentUser.role
            } : currentUserId, 
            notes: "Configuration updated via edit modal",
            timestamp: new Date().toISOString()
          }
        ]
      };
      const res = await fetch(`/api/project/${projectId}/phases/${phaseId}/lottery?configId=${configId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to update configuration');
      onClose();
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update configuration');
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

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
    <div className="flex flex-col h-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-t-lg">
        <div className="flex items-center gap-3 mb-4">
          <Edit className="w-7 h-7" />
          <h1 className="text-2xl font-bold">Edit Lottery Configuration</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="bg-white/20 backdrop-blur-sm p-3 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <User className="w-4 h-4" />
              <span className="font-medium">Project ID</span>
            </div>
            <span className="font-mono text-orange-100">{projectId}</span>
          </div>
          <div className="bg-white/20 backdrop-blur-sm p-3 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Home className="w-4 h-4" />
              <span className="font-medium">Phase ID</span>
            </div>
            <span className="font-mono text-orange-100">{phaseId}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
        <div className="space-y-8">
          {/* User Preference Rules Section */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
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
          </div>
          
          {/* Unit Preference Section */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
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
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white border-t p-6 flex justify-end gap-3 rounded-b-lg">
        <Button
          variant="outline"
          onClick={onClose}
          disabled={saving}
          className="px-6"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 bg-orange-600 hover:bg-orange-700 text-white"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving Changes...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
} 