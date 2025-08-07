"use client";
import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import SearchableDropdown from "@/components/ui/SearchableDropdown";

export interface ValueMapItem {
  value: string;
  weight: number;
}

export interface UnitRule {
  fieldName: string;
  baseWeight: number;
  valueMap: ValueMapItem[];
  isGrouped: boolean;
}

export interface UnitPreference {
  rules: UnitRule[];
}

export interface UnitPreferenceSectionProps {
  unitPreference: UnitPreference;
  unitFieldOptions: Record<string, ValueMapItem[]>;
  unitFieldLabels: Record<string, string>;
  handleUnitRuleChange: (idx: number, field: keyof UnitRule, value: string | number | boolean) => void;
  handleUnitValueMapChange: (ruleIdx: number, mapIdx: number, field: keyof ValueMapItem, value: string | number) => void;
  addUnitRule: () => void;
  removeUnitRule: (idx: number) => void;
  removeUnitValueMap: (ruleIdx: number, mapIdx: number) => void;
  setUnitPreference: React.Dispatch<React.SetStateAction<UnitPreference>>;
}

const UnitPreferenceSection: React.FC<UnitPreferenceSectionProps> = ({
  unitPreference,
  unitFieldOptions,
  unitFieldLabels,
  handleUnitRuleChange,
  handleUnitValueMapChange,
  addUnitRule,
  removeUnitRule,
  removeUnitValueMap,
  setUnitPreference,
}) => {
  const [showDropdown, setShowDropdown] = useState<{ [key: number]: boolean }>({});

  // Get all options for a specific rule
  const getAllOptions = (ruleIdx: number) => {
    const rule = unitPreference.rules[ruleIdx];
    if (!rule.fieldName || !unitFieldOptions[rule.fieldName]) {
      return [];
    }
    return unitFieldOptions[rule.fieldName];
  };

  // Check if an option is already in the value map
  const isOptionUsed = (rule: UnitRule, optionValue: string) => {
    return rule.valueMap.some(vm => vm.value === optionValue);
  };

  const handleAddValueMapOption = (ruleIdx: number, selectedValue: string) => {
    // Add the selected option to the value map with weight 0.5
    const updated = { ...unitPreference };
    updated.rules = [...updated.rules];
    updated.rules[ruleIdx] = {
      ...updated.rules[ruleIdx],
      valueMap: [
        ...updated.rules[ruleIdx].valueMap,
        { value: selectedValue, weight: 0.5 }
      ]
    };
    setUnitPreference(updated);
    setShowDropdown(prev => ({ ...prev, [ruleIdx]: false }));
  };

  const toggleDropdown = (ruleIdx: number) => {
    setShowDropdown(prev => ({ ...prev, [ruleIdx]: !prev[ruleIdx] }));
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 border-b">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Unit Preference Rules</h2>
        <p className="text-gray-600 text-sm">Configure unit-level preferences and grouping</p>
      </div>
      <div className="p-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-700">Unit Rules</h3>
            <button
              type="button"
              onClick={addUnitRule}
              className="inline-flex items-center gap-2 px-4 py-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-md transition-colors font-medium"
            >
              <Plus className="w-4 h-4" />
              Add Unit Rule
            </button>
          </div>
          {unitPreference.rules.map((rule, idx) => (
            <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-gray-700">{rule.fieldName && unitFieldLabels[rule.fieldName] ? unitFieldLabels[rule.fieldName] : `Unit Rule ${idx + 1}`}</h4>
                <button
                  type="button"
                  onClick={() => removeUnitRule(idx)}
                  className="inline-flex items-center gap-1 px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove Rule
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Field Name</label>
                  <SearchableDropdown
                    options={unitFieldOptions}
                    value={rule.fieldName}
                    onChange={(fieldName: string) => handleUnitRuleChange(idx, "fieldName", fieldName)}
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
                <div className="flex items-center">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rule.isGrouped}
                      onChange={(e) => handleUnitRuleChange(idx, "isGrouped", e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    Enable Grouping
                  </label>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 border">
                <div className="flex items-center justify-between mb-3">
                  <h5 className="font-medium text-gray-700">Value Map</h5>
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
                        onChange={e => handleUnitValueMapChange(idx, mapIdx, "weight", Math.min(1.0, Math.max(0.0, parseFloat(e.target.value) || 0)))}
                        className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeUnitValueMap(idx, mapIdx)}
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
    </div>
  );
};

export default UnitPreferenceSection;