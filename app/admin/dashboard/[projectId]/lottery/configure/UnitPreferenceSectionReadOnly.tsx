"use client";
import React from "react";
import { Home, Target } from "lucide-react";

export interface ValueMapItem {
  value: string;
  weight: number;
}

export interface UnitRule {
  fieldName: string;
  baseWeight: number;
  valueMap: ValueMapItem[];
  isGrouped?: boolean;
  _id?: string;
}

export interface UnitPreference {
  formId: string;
  rules: UnitRule[];
}

export interface UnitPreferenceSectionReadOnlyProps {
  unitPreference: UnitPreference;
  unitFieldLabels: Record<string, string>;
}

const UnitPreferenceSectionReadOnly: React.FC<UnitPreferenceSectionReadOnlyProps> = ({
  unitPreference,
  unitFieldLabels,
}) => {
  console.log('UnitPreference in ReadOnly:', unitPreference); // Debug log
  const rules = unitPreference?.rules || [];

  return (
    <div className="bg-white rounded-lg border shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <Home className="w-5 h-5 text-green-600" />
        <h3 className="text-lg font-semibold text-gray-900">Unit Preference Rules</h3>
        <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
          {rules.length} rule{rules.length !== 1 ? 's' : ''}
        </span>
      </div>
      
      {rules.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Home className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No unit preference rules configured</p>
          <p className="text-sm mt-2">Units will be allocated without specific preference weighting.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {rules.map((rule, ruleIdx) => (
            <div key={ruleIdx} className="bg-gray-50 rounded-lg p-5 border-l-4 border-green-500">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-green-600" />
                  <h4 className="font-medium text-gray-900">
                    Rule {ruleIdx + 1}: {unitFieldLabels[rule.fieldName] || rule.fieldName}
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  {rule.isGrouped && (
                    <span className="bg-purple-100 text-purple-800 text-xs font-medium px-2 py-1 rounded">
                      Grouped
                    </span>
                  )}
                  <div className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
                    Base Weight: {rule.baseWeight}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="bg-white p-3 rounded border">
                  <span className="text-sm font-medium text-gray-600">Field Name:</span>
                  <p className="text-gray-900 mt-1">{unitFieldLabels[rule.fieldName] || rule.fieldName}</p>
                </div>
                <div className="bg-white p-3 rounded border">
                  <span className="text-sm font-medium text-gray-600">Base Weight:</span>
                  <p className="text-gray-900 mt-1">{rule.baseWeight}</p>
                </div>
                <div className="bg-white p-3 rounded border">
                  <span className="text-sm font-medium text-gray-600">Grouping:</span>
                  <p className="text-gray-900 mt-1">{rule.isGrouped ? 'Enabled' : 'Disabled'}</p>
                </div>
              </div>
              
              {rule.valueMap && rule.valueMap.length > 0 && (
                <div>
                  <h5 className="font-medium text-gray-700 mb-3">Value Mappings:</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {rule.valueMap.map((mapping, mapIdx) => (
                      <div key={mapIdx} className="bg-white rounded border p-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-900">{mapping.value}</span>
                          <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2 py-1 rounded">
                            {mapping.weight}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UnitPreferenceSectionReadOnly;