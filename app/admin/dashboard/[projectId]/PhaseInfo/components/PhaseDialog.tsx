import React from 'react';
import { Dialog, DialogContent, DialogOverlay, DialogPortal, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Phase } from '@/types/Phase';
import {  Calendar, Building, FileText, Home } from 'lucide-react';

interface PhaseDialogProps {
  dialogType: 'add' | 'view' | 'edit' | null;
  selectedPhase: Phase | null;
  form: Partial<Phase>;
  errors: Partial<Record<keyof Phase, string>>;
  closeDialog: () => void;
  handleSave: () => void;
  setForm: (form: Partial<Phase>) => void;
}

function PhaseDialog({
  dialogType,
  selectedPhase,
  form,
  errors,
  closeDialog,
  handleSave,
  setForm
}: PhaseDialogProps) {
  const disableIdEdit = dialogType === 'edit';

  return (
    <Dialog open={!!dialogType} onOpenChange={(open) => !open && closeDialog()}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 bg-white/30 backdrop-blur-sm" />
        <DialogContent className="bg-white rounded-lg p-6 max-w-lg mx-auto">

          {/* ADD */}
          {dialogType === 'add' && (
            <>
              <DialogTitle className="text-xl font-medium mb-4">Add Phase</DialogTitle>
              <div className="grid grid-cols-2 gap-4">
                {/* 1,1 */}
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="label">Phase Label *</Label>
                  <Input
                    id="label"
                    value={form.label || ''}
                    onChange={e => setForm({ ...form, label: e.target.value })}
                  />
                  {errors.label && <p className="text-red-500 text-sm">{errors.label}</p>}
                </div>
                {/* 1,2 */}
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="startDate">Lottery Start Date *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={form.startDate || ''}
                    onChange={e => setForm({ ...form, startDate: e.target.value })}
                  />
                  {errors.startDate && <p className="text-red-500 text-sm">{errors.startDate}</p>}
                </div>
                {/* 2,1 placeholder (was Phase Id) */}
                <div />
                {/* 2,2 */}
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="endDate">Lottery End Date *</Label>
                  <Input 
                    id="endDate"  
                    type="date"  
                    value={form.endDate || ''}
                    onChange={e => setForm({ ...form, endDate: e.target.value })}
                  />
                  {errors.endDate && <p className="text-red-500 text-sm">{errors.endDate}</p>}
                </div>
                {/* 3, span2 */}
                <div className="flex flex-col space-y-2 col-span-2">
                  <Label htmlFor="reraId">RERA Id *</Label>
                  <Input 
                    id="reraId" 
                    value={form.reraId || ''} 
                    onChange={e => setForm({ ...form, reraId: e.target.value })}
                  />
                  {errors.reraId && <p className="text-red-500 text-sm">{errors.reraId}</p>}
                </div>
              </div>
              <div className="mt-4 flex justify-end space-x-2">
                <Button variant="ghost" onClick={closeDialog}>Close</Button>
                <Button onClick={handleSave}>Add Phase</Button>
              </div>
            </>
          )}

          {/* EDIT */}
          {dialogType === 'edit' && selectedPhase && (
            <>
              <DialogTitle className="text-xl font-medium mb-4">Edit Phase</DialogTitle>
              <div className="grid grid-cols-2 gap-4">
                {/* 1,1 */}
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="label">Phase Label *</Label>
                  <Input 
                    id="label"  
                    value={form.label || ''}  
                    onChange={e => setForm({ ...form, label: e.target.value })}
                  />
                  {errors.label && <p className="text-red-500 text-sm">{errors.label}</p>}
                </div>
                {/* 1,2 */}
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="startDate">Lottery Start Date *</Label>
                  <Input 
                    id="startDate" 
                    type="date" 
                    value={form.startDate || ''}
                    onChange={e => setForm({ ...form, startDate: e.target.value })}
                  />
                  {errors.startDate && <p className="text-red-500 text-sm">{errors.startDate}</p>}
                </div>
                {/* 2,1 */}
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="id">Phase Id</Label>
                  <Input id="id" value={form.id || ''} disabled={disableIdEdit} />
                </div>
                {/* 2,2 */}
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="endDate">Lottery End Date *</Label>
                  <Input 
                    id="endDate" 
                    type="date" 
                    value={form.endDate || ''}
                    onChange={e => setForm({ ...form, endDate: e.target.value })}
                  />
                  {errors.endDate && <p className="text-red-500 text-sm">{errors.endDate}</p>}
                </div>
                {/* 3, span2 */}
                <div className="flex flex-col space-y-2 col-span-2">
                  <Label htmlFor="description">Phase Description</Label>
                  <textarea 
                    id="description" 
                    className="h-24 border rounded px-3 py-2" 
                    value={form.description || ''}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end space-x-2">
                <Button variant="ghost" onClick={closeDialog}>Close</Button>
                <Button onClick={handleSave}>Save Changes</Button>
              </div>
            </>
          )}

          {/* VIEW */}
          {dialogType === 'view' && selectedPhase && (
            <>
              <div className="flex items-center justify-between mb-6">
                <DialogTitle className="text-2xl font-bold text-gray-900">Phase Details</DialogTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={closeDialog}
                  className="h-8 w-8 p-0 hover:bg-gray-100"
                >
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-4">
                  {/* Basic Information */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100">
                    <div className="flex items-center mb-3">
                      <Building className="h-5 w-5 text-blue-600 mr-2" />
                      <span className="text-sm font-medium text-blue-700">Phase Information</span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Phase Name</p>
                        <p className="text-lg font-bold text-gray-900">{selectedPhase.label}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Phase ID</p>
                        <p className="font-mono text-sm font-semibold text-gray-900">{selectedPhase.id}</p>
                      </div>
                    </div>
                  </div>

                  {/* RERA Information */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-100">
                    <div className="flex items-center mb-3">
                      <FileText className="h-5 w-5 text-green-600 mr-2" />
                      <span className="text-sm font-medium text-green-700">RERA Information</span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">RERA ID</p>
                      <p className="font-mono text-sm font-semibold text-gray-900">{selectedPhase.reraId}</p>
                    </div>
                  </div>

                  {/* Description */}
                  {selectedPhase.description && (
                    <div className="bg-gradient-to-r from-purple-50 to-violet-50 p-4 rounded-lg border border-purple-100">
                      <div className="flex items-center mb-3">
                        <FileText className="h-5 w-5 text-purple-600 mr-2" />
                        <span className="text-sm font-medium text-purple-700">Description</span>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed">{selectedPhase.description}</p>
                    </div>
                  )}
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* Lottery Schedule */}
                  <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-lg border border-orange-100">
                    <div className="flex items-center mb-3">
                      <Calendar className="h-5 w-5 text-orange-600 mr-2" />
                      <span className="text-sm font-medium text-orange-700">Lottery Schedule</span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Start Date</p>
                        <p className="font-semibold text-gray-900">
                          {selectedPhase.startDate ? new Date(selectedPhase.startDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          }) : 'Not set'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">End Date</p>
                        <p className="font-semibold text-gray-900">
                          {selectedPhase.endDate ? new Date(selectedPhase.endDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          }) : 'Not set'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Unit Statistics */}
                  <div className="bg-gradient-to-r from-rose-50 to-pink-50 p-4 rounded-lg border border-rose-100">
                    <div className="flex items-center mb-3">
                      <Home className="h-5 w-5 text-rose-600 mr-2" />
                      <span className="text-sm font-medium text-rose-700">Unit Statistics</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center bg-white/50 p-3 rounded">
                        <p className="text-2xl font-bold text-gray-900">{selectedPhase.totalUnits || 0}</p>
                        <p className="text-xs text-gray-600">Total Units</p>
                      </div>
                      <div className="text-center bg-white/50 p-3 rounded">
                        <p className="text-2xl font-bold text-green-600">{selectedPhase.activeUnits || 0}</p>
                        <p className="text-xs text-gray-600">Active Units</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}

export default PhaseDialog;