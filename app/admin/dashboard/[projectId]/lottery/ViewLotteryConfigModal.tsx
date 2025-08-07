import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogOverlay, DialogPortal } from '@/components/ui/dialog';
import { Eye, Loader2, Calendar, User, Home } from 'lucide-react';
import UserPreferenceSectionReadOnly from './configure/UserPreferenceSectionReadOnly';
import UnitPreferenceSectionReadOnly from './configure/UnitPreferenceSectionReadOnly';
import { Button } from '@/components/ui/button';

interface ValueMapItem {
  value: string;
  weight: number;
  _id?: string;
}
interface UnitRule {
  fieldName: string;
  baseWeight: number;
  valueMap: ValueMapItem[];
  isGrouped?: boolean;
  _id?: string;
}
interface UserPreferenceRule {
  formId: string;
  fieldName: string;
  baseWeight: number;
  valueMap: ValueMapItem[];
  _id?: string;
}
export interface AuditTrailItem {
  _id?: string;
  status: string;
  actor: string | { userId?: string; name?: string; role?: string };
  notes: string;
  timestamp?: string;
}
export interface ConfigType {
  _id: string;
  projectId: string;
  phaseId: string;
  unitPreference: {
    formId: string;
    rules: UnitRule[];
  };
  userPreferenceRules: UserPreferenceRule[];
  state: string;
  auditTrail: AuditTrailItem[];
  createdAt: string;
  updatedAt: string;
}
interface ViewLotteryConfigModalProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  phaseId: string;
  configId: string;
}

export default function ViewLotteryConfigModal({ open, onClose, projectId, phaseId, configId }: ViewLotteryConfigModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<ConfigType | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    setConfig(null);
    fetch(`/api/project/${projectId}/phases/${phaseId}/lottery?configId=${configId}`, { credentials: 'include' })
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data) {
          console.log('Lottery config data:', json.data); // Debug log
          setConfig(json.data);
        } else {
          setError('Failed to fetch configuration');
        }
      })
      .catch(() => setError('Failed to fetch configuration'))
      .finally(() => setLoading(false));
  }, [open, projectId, phaseId, configId]);

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
        <DialogContent className="bg-white rounded-xl p-0 max-w-6xl mx-auto w-full max-h-[90vh] flex flex-col shadow-2xl">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
                <p className="text-gray-600">Loading configuration...</p>
              </div>
            </div>
          ) : error ? (
            <div className="p-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <div className="text-red-600 font-medium text-lg mb-2">Error Loading Configuration</div>
                <p className="text-red-600">{error}</p>
                <Button variant="outline" onClick={onClose} className="mt-4">
                  Close
                </Button>
              </div>
            </div>
          ) : config ? (
            <>
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex-shrink-0">
                <div className="flex items-center gap-3 mb-4">
                  <Eye className="w-7 h-7" />
                  <h1 className="text-2xl font-bold">Lottery Configuration</h1>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                  <div className="bg-white/20 backdrop-blur-sm p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <User className="w-4 h-4" />
                      <span className="font-medium">Project ID</span>
                    </div>
                    <span className="font-mono text-blue-100">{projectId}</span>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Home className="w-4 h-4" />
                      <span className="font-medium">Phase ID</span>
                    </div>
                    <span className="font-mono text-blue-100">{phaseId}</span>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="w-4 h-4" />
                      <span className="font-medium">Created</span>
                    </div>
                    <span className="font-mono text-blue-100">
                      {config.createdAt ? new Date(config.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      }) : 'N/A'}
                    </span>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Eye className="w-4 h-4" />
                      <span className="font-medium">Status</span>
                    </div>
                    <span className="bg-green-500 text-white text-xs font-medium px-2 py-1 rounded-full">
                      {config.state || 'Active'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
                <div className="space-y-6">
                  <UserPreferenceSectionReadOnly
                    userPreferenceRules={config.userPreferenceRules || []}
                    userFieldLabels={{
                      'gender': 'Gender',
                      'age': 'Age',
                      'income': 'Income',
                      'maritalStatus': 'Marital Status',
                      'sourceOfFunds': 'Source of Funds',
                      'employmentStatus': 'Employment Status',
                      'residentialStatus': 'Residential Status',
                      'familySize': 'Family Size',
                      'qualification': 'Qualification',
                      'occupation': 'Occupation',
                      'nationality': 'Nationality',
                      'religion': 'Religion',
                      'caste': 'Caste',
                      'category': 'Category',
                      'disability': 'Disability Status',
                      'veteranStatus': 'Veteran Status',
                      'seniorCitizen': 'Senior Citizen',
                      'firstTimeBuyer': 'First Time Buyer',
                    }}
                  />
                  
                  <UnitPreferenceSectionReadOnly
                    unitPreference={{
                      formId: config.unitPreference?.formId || '',
                      rules: (config.unitPreference?.rules || []).map(rule => ({
                        ...rule,
                        isGrouped: rule.isGrouped ?? false
                      }))
                    }}
                    unitFieldLabels={{
                      'unitType': 'Unit Type',
                      'floor': 'Floor',
                      'facing': 'Facing',
                      'size': 'Size',
                      'price': 'Price Range',
                      'area': 'Area',
                      'bedrooms': 'Bedrooms',
                      'buildingType': 'Building Type',
                      'amenities': 'Amenities',
                      'vastu': 'Vastu Compliance',
                      'tower': 'Tower',
                      'block': 'Block',
                      'wing': 'Wing',
                      'view': 'View',
                      'parking': 'Parking',
                      'balcony': 'Balcony',
                      'furnishing': 'Furnishing Status',
                      'carpet_area': 'Carpet Area',
                      'built_up_area': 'Built-up Area',
                      'super_area': 'Super Area',
                    }}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="bg-white border-t p-4 flex justify-end flex-shrink-0">
                <Button onClick={onClose} className="bg-gray-600 hover:bg-gray-700 text-white px-6">
                  Close
                </Button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
} 