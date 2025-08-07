import React from 'react';
import { Dialog, DialogContent, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { X } from "lucide-react";
import { UnitDetail, UnitTypeDetail } from "@/types/UnitTypeConfig";

interface UnitDialogProps {
  dialogType: "add" | "view" | "edit" | null;
  closeDialog: () => void;
  form: Partial<UnitDetail>;
  errors: Partial<Record<keyof UnitDetail, string>>;
  phaseId: string;
  unitTypes: UnitTypeDetail[];
  unitTagsOptions: string[];
  isLoading: boolean;
  handleFieldChange: <K extends keyof UnitDetail>(field: K, value: UnitDetail[K]) => void;
  toggleTag: (tag: string) => void;
  handleAdd: () => void;
  handleEdit: () => void;
  selected: UnitDetail | null;
  onNavigateToUnitTag: () => void;
}

function UnitDialog({
  dialogType,
  closeDialog,
  form,
  errors,
  phaseId,
  unitTypes,
  unitTagsOptions,
  isLoading,
  handleFieldChange,
  toggleTag,
  handleAdd,
  handleEdit,
  selected,
  onNavigateToUnitTag
}: UnitDialogProps) {
  return (
    <Dialog open={!!dialogType} onOpenChange={closeDialog}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 bg-white/30 backdrop-blur-sm" />
        <DialogContent className="bg-white rounded-lg p-6 max-w-2xl mx-auto">
          {(dialogType === "add" || dialogType === "edit") && (
            <>
              <h2 className="text-xl font-medium mb-4">
                {dialogType === "add" ? "Define a Unit" : "Edit Unit"}
              </h2>
              
              {/* Phase */}
              <div className="mb-4 space-y-2">
                <Label>Phase ID</Label>
                <Input value={phaseId} disabled />
              </div>
              
              {/* Unit ID */}
              <div className="mb-4 space-y-2">
                <Label>Unit ID *</Label>
                <Input
                  value={form.unitId || ""}
                  onChange={e => handleFieldChange("unitId", e.target.value)}
                  disabled={dialogType === "edit"}
                />
                {errors.unitId && <p className="text-red-500 text-sm">{errors.unitId}</p>}
              </div>
              
              {/* Unit Type */}
              <div className="mb-4 space-y-2">
                <Label>Unit Type Id*</Label>
                {dialogType === "add" ? (
                  <select
                    value={form.unitTypeId as string || ""}
                    onChange={e => handleFieldChange("unitTypeId", e.target.value as string)}
                    className="border rounded p-2 w-full"
                  >
                    <option value="" disabled>Select type…</option>
                    {unitTypes.map(u => (
                      <option key={u._id} value={u.unitTypeId}>
                        {u.unitTypeId}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    value={form.unitTypeId as string || ""}
                    disabled
                  />
                )}
                {errors.unitTypeId && <p className="text-red-500 text-sm">{errors.unitTypeId}</p>}
              </div>
              
              {/* Tower & Floor */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="tower">Tower *</Label>
                  <Input
                    id="tower"
                    value={form.tower || ""}
                    onChange={e => handleFieldChange("tower", e.target.value)}
                  />
                  {errors.tower && <p className="text-red-500 text-sm">{errors.tower}</p>}
                </div>
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="floor">Floor *</Label>
                  <Input
                    type="number"
                    id="floor"
                    min="0"
                    value={form.floor ?? 0}
                    onChange={e => {
                      const value = Number(e.target.value);
                      if (value >= 0) {
                        handleFieldChange("floor", value);
                      }
                    }}
                  />
                  {errors.floor && <p className="text-red-500 text-sm">{errors.floor}</p>}
                </div>
              </div>

              {/* Apartment & Price */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="apartmentNumber">Apartment No. *</Label>
                  <Input
                    id="apartmentNumber"
                    value={form.apartmentNumber || ""}
                    onChange={e => handleFieldChange("apartmentNumber", e.target.value)}
                  />
                  {errors.apartmentNumber && <p className="text-red-500 text-sm">{errors.apartmentNumber}</p>}
                </div>
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="price">Price (INR) *</Label>
                  <Input
                    type="number"
                    id="price"
                    value={form.price === 0 ? "" : form.price ?? ""}
                    placeholder="0"
                    onChange={e => {
                      const value = e.target.value === "" ? 0 : Number(e.target.value);
                      handleFieldChange("price", value);
                    }}
                    className="appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  {errors.price && <p className="text-red-500 text-sm">{errors.price}</p>}
                </div>
              </div>

              {/* Unit Tags */}
              <div className="mb-4 space-y-2">
                <Label>Unit Tags</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <div className="border rounded-lg px-3 py-2 flex flex-wrap gap-1 items-center cursor-pointer">
                      {(form.unitTags || []).map(tag => (
                        <span key={tag} className="bg-gray-100 px-2 py-1 rounded-full flex items-center text-sm">
                          <span>{tag}</span>
                          <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => toggleTag(tag)} />
                        </span>
                      ))}
                      <span className="text-gray-500 ml-1">Select unit tags</span>
                    </div>
                  </PopoverTrigger>
                  <PopoverContent align="start" sideOffset={4} className="w-60">
                    {unitTagsOptions.map(tag => (
                      <div key={tag} className="flex justify-between px-2 py-1 hover:bg-gray-50 cursor-pointer" onClick={() => toggleTag(tag)}>
                        <span>{tag}</span>
                        {form.unitTags?.includes(tag) && <X className="h-4 w-4" />}
                      </div>
                    ))}
                    <hr className="my-1 border-gray-200" />
                    <div className="px-2 py-1 text-blue-600 hover:bg-gray-50 cursor-pointer" onClick={onNavigateToUnitTag}>
                      + Add unit tag
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="ghost" onClick={closeDialog} disabled={isLoading}>
                  Close
                </Button>
                <Button 
                  onClick={dialogType === "add" ? handleAdd : handleEdit}
                  disabled={isLoading}
                >
                  {isLoading 
                    ? (dialogType === "add" ? "Adding..." : "Saving...") 
                    : (dialogType === "add" ? "Add Unit" : "Save Changes")
                  }
                </Button>
              </div>
            </>
          )}

          {/* View Mode */}
          {dialogType === "view" && selected && (
            <>
              <div className="flex items-center justify-between mb-6">
                <DialogTitle className="text-2xl font-bold text-gray-900">Unit Details</DialogTitle>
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
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100">
                    <div className="flex items-center mb-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                      <span className="text-sm font-medium text-blue-700">Unit Information</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Unit ID</span>
                        <span className="font-mono text-sm font-semibold text-gray-900">{selected.unitId}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Phase ID</span>
                        <span className="font-mono text-sm text-gray-900">{phaseId}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Unit Type</span>
                        <span className="text-sm font-medium text-gray-900">
                          {(typeof selected.unitTypeId === 'object' && selected.unitTypeId !== null
                            ? selected.unitTypeId.unitTypeId
                            : selected.unitTypeId) || '—'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-100">
                    <div className="flex items-center mb-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                      <span className="text-sm font-medium text-green-700">Location</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Tower</span>
                        <span className="text-sm font-medium text-gray-900">{selected.tower}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Floor</span>
                        <span className="text-sm font-medium text-gray-900">Floor {selected.floor}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Apartment No.</span>
                        <span className="text-sm font-medium text-gray-900">{selected.apartmentNumber}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-purple-50 to-violet-50 p-4 rounded-lg border border-purple-100">
                    <div className="flex items-center mb-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                      <span className="text-sm font-medium text-purple-700">Pricing</span>
                    </div>
                    <div className="text-center py-2">
                      <span className="text-2xl font-bold text-gray-900">₹{typeof selected.price === 'number' ? selected.price.toLocaleString('en-IN') : selected.price}</span>
                      <p className="text-xs text-gray-500 mt-1">Base Price</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-lg border border-orange-100">
                    <div className="flex items-center mb-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                      <span className="text-sm font-medium text-orange-700">Status & Tags</span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Status</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          selected.unitStatus === 'Active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {selected.unitStatus}
                        </span>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600 block mb-2">Tags</span>
                        <div className="flex flex-wrap gap-1">
                          {selected.unitTags && selected.unitTags.length > 0 ? (
                            selected.unitTags.map((tag, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs">
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-400 italic">No tags assigned</span>
                          )}
                        </div>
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

export default UnitDialog;
