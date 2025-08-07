import React from 'react';
import { Dialog, DialogContent, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Home, Square, Bath } from "lucide-react";
import { UnitType } from "@/types/UnitTypeConfig";

type FieldKeys = "label" | "id" | "carpetArea" | "buildUpArea" | "saleableArea";

interface UnitTypeDialogProps {
  dialogType: "add" | "view" | "edit" | null;
  closeDialog: () => void;
  form: Partial<UnitType & { floorPlanFile?: File; isometricViewFile?: File }>;
  errors: Partial<Record<FieldKeys, string>>;
  bhkOptions: number[];
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>, fieldName: "isometricViewFile" | "floorPlanFile") => void;
  handleSave: () => void;
  handleFieldChange: (field: string, value: string | number | undefined) => void;
  isLoading: boolean;
  selected: UnitType | null;
  isometricInputRef: React.RefObject<HTMLInputElement | null>;
  floorPlanInputRef: React.RefObject<HTMLInputElement | null>;
}

function UnitTypeDialog({
  dialogType,
  closeDialog,
  form,
  errors,
  bhkOptions,
  handleFileChange,
  handleSave,
  handleFieldChange,
  isLoading,
  selected,
  isometricInputRef,
  floorPlanInputRef,
}: UnitTypeDialogProps) {
  return (
    <Dialog open={dialogType !== null} onOpenChange={(open) => { if (!open) closeDialog(); }}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 bg-white/30 backdrop-blur-sm z-10" />
        <DialogContent className="bg-white rounded-lg p-6 max-w-2xl mx-auto">
          
          {/* ADD / EDIT MODE */}
          {(dialogType === "add" || dialogType === "edit") && (
            <>
              <DialogTitle className="text-xl font-medium mb-4">
                {dialogType === "add" ? "Define A Unit Type" : "Edit Unit Type"}
              </DialogTitle>

              {/* Name, ID, BHK, Study Rooms */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="unitName">Unit Name *</Label>
                  <Input
                    id="unitName"
                    value={form.label || ""}
                    onChange={(e) => handleFieldChange("label", e.target.value)}
                  />
                  {errors.label && <p className="text-red-500 text-sm">{errors.label}</p>}
                </div>
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="unitTypeId">Unit Type Id *</Label>
                  <Input
                    id="unitTypeId"
                    value={form.id || ""}
                    onChange={(e) => handleFieldChange("id", e.target.value)}
                    disabled={dialogType === "edit"}
                  />
                  {errors.id && <p className="text-red-500 text-sm">{errors.id}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="bhkConfig">BHK Config *</Label>
                  <select
                    id="bhkConfig"
                    className="h-10 w-full rounded-md border px-3 py-2"
                    value={form.bhk || 0}
                    onChange={(e) => handleFieldChange("bhk", +e.target.value)}
                  >
                    {bhkOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="studyRooms">Study Rooms</Label>
                  <select
                    id="studyRooms"
                    className="h-10 w-full rounded-md border px-3 py-2"
                    value={form.studyRooms || 0}
                    onChange={(e) => handleFieldChange("studyRooms", +e.target.value)}
                  >
                    {[0, 1, 2, 3].map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Areas */}
              <div className="grid grid-cols-3 gap-4 mb-4">
                {(["carpetArea", "buildUpArea", "saleableArea"] as const).map((field) => (
                  <div key={field} className="flex flex-col space-y-2">
                    <Label htmlFor={field}>
                      {field === "carpetArea"
                        ? "Carpet Area"
                        : field === "buildUpArea"
                        ? "Built‑Up Area"
                        : "Saleable Area"} (Sq.Ft)*
                    </Label>
                    <Input
                      id={field}
                      value={form[field] || ""}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                    />
                    {errors[field] && (
                      <p className="text-red-500 text-sm">{errors[field]}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Toilet Config */}
              <div className="mb-4">
                <Label className="mb-2 block">Toilet Configuration</Label>
                <div className="grid grid-cols-3 gap-4">
                  {(["largeToilet", "mediumToilet", "compactToilet"] as const).map((key) => (
                    <div key={key} className="flex flex-col space-y-2">
                      <Label className="capitalize">{key.replace("Toilet", "")} Toilets</Label>
                      <select
                        className="h-10 w-full rounded-md border px-3"
                        value={form[key] as number}
                        onChange={(e) => handleFieldChange(key, +e.target.value)}
                      >
                        {[0, 1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* File Uploaders */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                {/* Isometric View */}
                <div className="flex flex-col space-y-2">
                  <Label>Isometric View</Label>
                  <div className="relative h-32 border rounded-md p-2 flex items-center justify-center">
                    {form.isometricView && !form.isometricViewFile ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={form.isometricView}
                          alt="Isometric view"
                          className="h-full object-contain"
                        />
                        <button
                          type="button"
                          className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                          onClick={() => handleFieldChange('isometricView', undefined)}
                        >
                          <X size={16} />
                        </button>
                      </>
                    ) : form.isometricViewFile ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={URL.createObjectURL(form.isometricViewFile)}
                          alt="Isometric view preview"
                          className="h-full object-contain"
                        />
                        <button
                          type="button"
                          className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                          onClick={() => handleFieldChange('isometricViewFile', undefined)}
                        >
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => isometricInputRef.current?.click()}
                      >
                        Upload
                      </Button>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      ref={isometricInputRef}
                      onChange={(e) => handleFileChange(e, "isometricViewFile")}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Floor Plan */}
                <div className="flex flex-col space-y-2">
                  <Label>Floor Plan</Label>
                  <div className="relative h-32 border rounded-md p-2 flex items-center justify-center">
                    {form.floorPlan && !form.floorPlanFile ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={form.floorPlan}
                          alt="Floor plan"
                          className="h-full object-contain"
                        />
                        <button
                          type="button"
                          className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                          onClick={() => handleFieldChange('floorPlan', undefined)}
                        >
                          <X size={16} />
                        </button>
                      </>
                    ) : form.floorPlanFile ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={URL.createObjectURL(form.floorPlanFile)}
                          alt="Floor plan preview"
                          className="h-full object-contain"
                        />
                        <button
                          type="button"
                          className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                          onClick={() => handleFieldChange('floorPlanFile', undefined)}
                        >
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => floorPlanInputRef.current?.click()}
                      >
                        Upload
                      </Button>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      ref={floorPlanInputRef}
                      onChange={(e) => handleFileChange(e, "floorPlanFile")}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-6 flex justify-end space-x-2">
                <Button variant="ghost" onClick={closeDialog}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={isLoading}
                  onClick={handleSave}
                >
                  {isLoading
                    ? dialogType === "add"
                      ? "Adding..."
                      : "Saving..."
                    : dialogType === "add"
                    ? "Add Unit Type"
                    : "Save Changes"}
                </Button>
              </div>
            </>
          )}

          {/* VIEW MODE */}
          {dialogType === "view" && selected && (
            <>
              <div className="flex items-center justify-between mb-6">
                <DialogTitle className="text-2xl font-bold text-gray-900">Unit Type Details</DialogTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={closeDialog}
                  className="h-8 w-8 p-0 hover:bg-gray-100"
                >
                </Button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column - Details */}
                <div className="space-y-4">
                  {/* Basic Info */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100">
                    <div className="flex items-center mb-3">
                      <Home className="h-5 w-5 text-blue-600 mr-2" />
                      <span className="text-sm font-medium text-blue-700">Basic Information</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Name</p>
                        <p className="font-semibold text-gray-900">{selected.label}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">ID</p>
                        <p className="font-mono text-sm font-semibold text-gray-900">{selected.id}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">BHK</p>
                        <p className="font-semibold text-gray-900">{selected.bhk} BHK</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Study Rooms</p>
                        <p className="font-semibold text-gray-900">{selected.studyRooms}</p>
                      </div>
                    </div>
                  </div>

                  {/* Area Details */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-100">
                    <div className="flex items-center mb-3">
                      <Square className="h-5 w-5 text-green-600 mr-2" />
                      <span className="text-sm font-medium text-green-700">Area Details</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Carpet Area</span>
                        <span className="font-semibold text-gray-900">{selected.carpetArea} Sq.Ft</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Built-Up Area</span>
                        <span className="font-semibold text-gray-900">{selected.buildUpArea} Sq.Ft</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Saleable Area</span>
                        <span className="font-semibold text-gray-900">{selected.saleableArea} Sq.Ft</span>
                      </div>
                    </div>
                  </div>

                  {/* Toilet Details */}
                  <div className="bg-gradient-to-r from-purple-50 to-violet-50 p-4 rounded-lg border border-purple-100">
                    <div className="flex items-center mb-3">
                      <Bath className="h-5 w-5 text-purple-600 mr-2" />
                      <span className="text-sm font-medium text-purple-700">Toilet Configuration</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="bg-white/50 p-2 rounded">
                        <p className="text-lg font-bold text-gray-900">{selected.largeToilet || 0}</p>
                        <p className="text-xs text-gray-600">Large</p>
                      </div>
                      <div className="bg-white/50 p-2 rounded">
                        <p className="text-lg font-bold text-gray-900">{selected.mediumToilet || 0}</p>
                        <p className="text-xs text-gray-600">Medium</p>
                      </div>
                      <div className="bg-white/50 p-2 rounded">
                        <p className="text-lg font-bold text-gray-900">{selected.compactToilet || 0}</p>
                        <p className="text-xs text-gray-600">Compact</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column - Images */}
                <div className="space-y-4">
                  {selected.floorPlan && (
                    <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-lg border border-orange-100">
                      <h4 className="text-sm font-medium text-orange-700 mb-3">Floor Plan</h4>
                      <div className="bg-white rounded-lg p-2 border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={selected.floorPlan}
                          alt="Floor Plan"
                          width={300}
                          height={200}
                          className="w-full h-auto rounded object-contain"
                        />
                      </div>
                    </div>
                  )}
                  
                  {selected.isometricView && (
                    <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-4 rounded-lg border border-pink-100">
                      <h4 className="text-sm font-medium text-pink-700 mb-3">Isometric View</h4>
                      <div className="bg-white rounded-lg p-2 border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={selected.isometricView}
                          alt="Isometric View"
                          width={300}
                          height={200}
                          className="w-full h-auto rounded object-contain"
                        />
                      </div>
                    </div>
                  )}

                  {!selected.floorPlan && !selected.isometricView && (
                    <div className="bg-gray-50 p-8 rounded-lg border border-gray-200 text-center">
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Square className="h-6 w-6 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-500">No floor plans or isometric views available</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}

export default UnitTypeDialog;