import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogOverlay,
  DialogPortal,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UnitTag } from "@/types/UnitTagConfig";
import {  Tag } from "lucide-react";

interface UnitTagDialogProps {
  dialogType: "add" | "view" | "edit" | null;
  selectedTag: UnitTag | null;
  form: Partial<UnitTag>;
  error: string;
  closeDialog: () => void;
  handleSave: () => void;
  setForm: (form: Partial<UnitTag>) => void;
  setError: (error: string) => void;
}

function UnitTagDialog({
  dialogType,
  selectedTag,
  form,
  error,
  closeDialog,
  handleSave,
  setForm,
  setError
}: UnitTagDialogProps) {
  return (
    <Dialog open={!!dialogType} onOpenChange={(o) => !o && closeDialog()}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 bg-white/30 backdrop-blur-sm" />
        <DialogContent className="bg-white rounded-lg p-6 max-w-md mx-auto">
          {dialogType === "add" && <DialogTitle>Add Unit Tag</DialogTitle>}
          {dialogType === "edit" && <DialogTitle>Edit Unit Tag</DialogTitle>}
          {dialogType === "view" && <DialogTitle></DialogTitle>}

          {(dialogType === "add" || dialogType === "edit") && (
            <>
              <div className="flex flex-col space-y-2">
                <Label htmlFor="tagName">Unit Tag Name *</Label>
                <Input
                  id="tagName"
                  value={form.name || ""}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    setError("");
                  }}
                />
                {error && <p className="text-red-500 text-sm">{error}</p>}
              </div>
              <div className="mt-6 flex justify-end space-x-2">
                <Button variant="ghost" onClick={closeDialog}>
                  Close
                </Button>
                <Button onClick={handleSave}>
                  {dialogType === "add" ? "Add Tag" : "Save Changes"}
                </Button>
              </div>
            </>
          )}

          {dialogType === "view" && selectedTag && (
            <>
              <div className="flex items-center justify-between mb-6">
                <DialogTitle className="text-2xl font-bold text-gray-900">Tag Details</DialogTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={closeDialog}
                  className="h-8 w-8 p-0 hover:bg-gray-100"
                >
                </Button>
              </div>
              
              <div className="flex flex-col items-center justify-center py-8">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mb-4">
                  <Tag className="h-8 w-8 text-blue-600" />
                </div>
                
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 rounded-lg border border-blue-100 w-full max-w-md text-center">
                  <p className="text-sm text-blue-700 font-medium mb-2">Tag Name</p>
                  <h3 className="text-xl font-bold text-gray-900">{selectedTag.name}</h3>
                </div>
                
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-500">
                    This tag can be used to categorize and organize units within your project.
                  </p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}

export default UnitTagDialog;