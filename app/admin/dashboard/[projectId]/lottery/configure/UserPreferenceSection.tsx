"use client";
import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import SearchableDropdown from "@/components/ui/SearchableDropdown";

export interface ValueMapItem {
  value: string;
  weight: number;
}

export interface UserPreferenceRule {
  fieldName: string;
  baseWeight: number;
  valueMap: ValueMapItem[];
}

export interface UserPreferenceSectionProps {
  userPreferenceRules: UserPreferenceRule[];
  defaultValueMaps: Record<string, ValueMapItem[]>;
  userFieldLabels: Record<string, string>;
  addUserPreferenceRule: () => void;
  removeUserPreferenceRule: (idx: number) => void;
  updateUserPreferenceFieldName: (idx: number, fieldName: string) => void;
  handleUserValueMapChange: (ruleIdx: number, mapIdx: number, field: keyof ValueMapItem, value: string | number) => void;
  removeUserValueMap: (ruleIdx: number, mapIdx: number) => void;
  setUserPreferenceRules: React.Dispatch<React.SetStateAction<UserPreferenceRule[]>>;
}

const UserPreferenceSection: React.FC<UserPreferenceSectionProps> = ({
  userPreferenceRules,
  defaultValueMaps,
  userFieldLabels,
  removeUserPreferenceRule,
  handleUserValueMapChange,
  removeUserValueMap,
  setUserPreferenceRules,
}) => {
  // Track which rule's dropdown is open
  const [showDropdown, setShowDropdown] = useState<{ [key: number]: boolean }>({});

  // Get all options for a specific rule
  const getAllOptions = (ruleIdx: number) => {
    const rule = userPreferenceRules[ruleIdx];
    if (!rule.fieldName || !defaultValueMaps[rule.fieldName]) {
      return [];
    }
    return defaultValueMaps[rule.fieldName];
  };

  // Check if an option is already in the value map
  const isOptionUsed = (rule: UserPreferenceRule, optionValue: string) => {
    return rule.valueMap.some(vm => vm.value === optionValue);
  };

  const handleAddValueMapOption = (ruleIdx: number, selectedValue: string) => {
    // Add the selected option to the value map with weight 0.5
    const updated = [...userPreferenceRules];
    updated[ruleIdx] = {
      ...updated[ruleIdx],
      valueMap: [
        ...updated[ruleIdx].valueMap,
        { value: selectedValue, weight: 0.5 }
      ]
    };
    setUserPreferenceRules(updated);
    setShowDropdown(prev => ({ ...prev, [ruleIdx]: false }));
  };

  const toggleDropdown = (ruleIdx: number) => {
    setShowDropdown(prev => ({ ...prev, [ruleIdx]: !prev[ruleIdx] }));
  };

  // Helper to get all value map options for a field


  // Modified: When adding a new rule, auto-populate valueMap if fieldName is set
  const handleAddUserPreferenceRule = () => {
    const newRule: UserPreferenceRule = {
      fieldName: '',
      baseWeight: 0.5,
      valueMap: []
    };
    setUserPreferenceRules(prev => [...prev, newRule]);
  };

  // Modified: When changing field name, auto-populate valueMap with all options for that field
  const handleUpdateUserPreferenceFieldName = (idx: number, fieldName: string) => {
    const updated = [...userPreferenceRules];
    updated[idx] = {
      ...updated[idx],
      fieldName,
      valueMap: fieldName ? (defaultValueMaps[fieldName]?.map(opt => ({ value: opt.value, weight: 0.5 })) || []) : []
    };
    setUserPreferenceRules(updated);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">User Preference Rules</h2>
            <p className="text-gray-600 text-sm">Configure how user preferences affect lottery weights</p>
          </div>
          <button
            type="button"
            onClick={handleAddUserPreferenceRule}
            className="inline-flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Add User Preference Rule
          </button>
        </div>
      </div>
      <div className="p-6 space-y-6">
        {userPreferenceRules.map((rule, idx) => (
          <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-700 capitalize">{userFieldLabels[rule.fieldName] || `User Rule ${idx + 1}`}</h3>
              <button
                type="button"
                onClick={() => removeUserPreferenceRule(idx)}
                className="inline-flex items-center gap-1 px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Remove Rule
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Field Name</label>
                <SearchableDropdown
                  options={defaultValueMaps}
                  value={rule.fieldName}
                  onChange={(fieldName: string) => handleUpdateUserPreferenceFieldName(idx, fieldName)}
                  placeholder="Select field name..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Base Weight</label>
                <input
                  type="number"
                  step="0.01"
                  value={rule.baseWeight}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
                />
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-700">Value Map</h4>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => toggleDropdown(idx)}
                    disabled={!rule.fieldName || getAllOptions(idx).length === 0}
                    className={`inline-flex items-center gap-1 px-3 py-1 text-sm rounded-md transition-colors ${!rule.fieldName || getAllOptions(idx).length === 0 ? 'text-gray-400 bg-gray-100 cursor-not-allowed' : 'text-blue-600 hover:text-blue-700 hover:bg-blue-50'}`}
                  >
                    <Plus className="w-4 h-4" />
                    Add Value Map
                  </button>
                  {showDropdown[idx] && rule.fieldName && (
                    <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                      <div className="max-h-40 overflow-y-auto">
                        {getAllOptions(idx).map((option) => {
                          const disabled = isOptionUsed(rule, option.value);
                          return (
                            <button
                              key={option.value}
                              type="button"
                              disabled={disabled}
                              onClick={() => !disabled && handleAddValueMapOption(idx, option.value)}
                              className={`w-full text-left px-3 py-2 text-sm border-b last:border-b-0 ${disabled ? 'text-gray-400 bg-gray-50 cursor-not-allowed' : 'hover:bg-blue-50 text-gray-900 cursor-pointer'}`}
                            >
                              {option.value}
                            </button>
                          );
                        })}
                        {getAllOptions(idx).length === 0 && (
                          <div className="px-3 py-2 text-sm text-gray-500 italic">
                            No options available
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                {rule.valueMap.map((vm, mapIdx) => (
                  <div key={mapIdx} className="flex items-center gap-3">
                    <input
                      type="text"
                      placeholder="Value"
                      value={vm.value}
                      readOnly
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0.00"
                      max="1.00"
                      placeholder="Weight"
                      value={vm.weight}
                      onChange={e => handleUserValueMapChange(idx, mapIdx, "weight", Math.min(1.0, Math.max(0.0, parseFloat(e.target.value) || 0)))}
                      className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeUserValueMap(idx, mapIdx)}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserPreferenceSection;