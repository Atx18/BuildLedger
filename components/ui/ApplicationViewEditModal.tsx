"use client";
import * as React from "react";
import { useRef } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApplicationKitAPI } from "@/types/ApplicationKit";
import ApplicationDynamicForm, { ApplicationDynamicFormHandle } from "@/components/ui/ApplicationDynamicForm";

type Application = ApplicationKitAPI;
type Mode = "view" | "edit";

interface ApplicationViewEditModalProps {
  open: boolean;
  mode: Mode;
  data: Application | null;
  onClose: () => void;
  onSave?: (updated: Application) => void;
}

const FORM_ID = "687b43f1bf7983a30c44df62";

export default function ApplicationViewEditModal({ open, mode, data, onClose, onSave }: ApplicationViewEditModalProps) {
  const [form, setForm] = React.useState<Application | null>(data);
  const dynamicFormRef = useRef<ApplicationDynamicFormHandle>(null);

  React.useEffect(() => {
    if (open) setForm(data);
  }, [open, data]);

  if (!form) return null;

  const isView = mode === "view";

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => prev ? { ...prev, [e.target.name]: e.target.value } : prev);
  }

  function handleSave(updatedFormData?: Record<string, Record<string, unknown>>) {
    if (onSave && form) {
      // If we have updated form data from the dynamic form, merge it with the existing application
      if (updatedFormData) {
        // Transform the flat form data back to the ApplicationKitAPI formData structure
        const updatedApplication: ApplicationKitAPI = {
          ...form,
          formData: form.formData?.map(section => {
            const sectionData = updatedFormData[section.sectionName];
            if (sectionData) {
              return {
                ...section,
                data: { 
                  ...section.data, 
                  ...Object.fromEntries(
                    Object.entries(sectionData).map(([key, value]) => [
                      key, 
                      Array.isArray(value) ? value : 
                      typeof value === 'string' ? value :
                      typeof value === 'number' ? value : 
                      String(value)
                    ])
                  )
                }
              };
            }
            return section;
          }) || []
        };
        onSave(updatedApplication);
      } else {
        onSave(form);
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl w-full">
        <DialogTitle className="mb-2">{isView ? "Application Details" : "Edit Application"}</DialogTitle>
        <div className="space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Application ID</label>
              <Input value={form.applicationId || form._id || "-"} disabled readOnly />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Project ID</label>
              <Input value={typeof form.projectId === 'object' ? form.projectId?.name || "-" : form.projectId || "-"} disabled readOnly />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Phase ID</label>
              <Input value={typeof form.phaseId === 'object' ? form.phaseId?.name || "-" : form.phaseId || "-"} disabled readOnly />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Status</label>
              <Input name="status" value={form.status || "No Status Found"} disabled readOnly />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Mode</label>
              <Input name="mode" value={form.mode || "No Mode Found"} disabled readOnly />
            </div>
            {"createdBy" in form && (
              <div>
                <label className="block text-xs font-medium mb-1">Created By</label>
                <Input
                  value={
                    form.createdBy && typeof form.createdBy === "object" && "name" in form.createdBy
                      ? (form.createdBy as { name?: string }).name || "-"
                      : "-"
                  }
                  disabled
                  readOnly
                />
              </div>
            )}
            {"updatedBy" in form && (
              <div>
                <label className="block text-xs font-medium mb-1">Updated By</label>
                <Input
                  value={
                    form.updatedBy && typeof form.updatedBy === "object" && "name" in form.updatedBy
                      ? (form.updatedBy as { name?: string }).name || "Populate Issue"
                      : "Populate Issue"
                  }
                  disabled
                  readOnly
                />
              </div>
            )}
            {"createdAt" in form && (
              <div>
                <label className="block text-xs font-medium mb-1">Created At</label>
                <Input value={form.createdAt ? new Date(form.createdAt as string).toLocaleString() : "-"} disabled readOnly />
              </div>
            )}
            {"updatedAt" in form && (
              <div>
                <label className="block text-xs font-medium mb-1">Updated At</label>
                <Input value={form.updatedAt ? new Date(form.updatedAt as string).toLocaleString() : "-"} disabled readOnly />
              </div>
            )}
            {"submittedAt" in form && (
              <div>
                <label className="block text-xs font-medium mb-1">Submitted At</label>
                <Input value={form.submittedAt ? new Date(form.submittedAt as string).toLocaleString() : "-"} disabled readOnly />
              </div>
            )}
          </div>
          {/* Form Data Sections (Dynamic Form) */}
          {!isView && (
            <div className="mt-4">
              <ApplicationDynamicForm
                ref={dynamicFormRef}
                applicationData={form}
                formId={FORM_ID}
                mode="edit"
                onSubmit={(formData) => {
                  console.log('Form submitted with data:', formData);
                  handleSave(formData as Record<string, Record<string, unknown>>);
                }}
              />
            </div>
          )}
          {/* View mode: display form data sections */}
          {isView && Array.isArray(form.formData) && form.formData.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold text-base mb-2">Form Data Sections</h3>
              <div className="space-y-4">
                {form.formData.map((section, idx) => {
                  return (
                    <details key={typeof section.formId === 'string' ? section.formId : idx} className="border rounded p-3 bg-gray-50">
                      <summary className="font-medium cursor-pointer mb-2">{section.sectionName}</summary>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {section.data && Object.entries(section.data).map(([key, value]) => (
                          <div key={key} className="flex flex-col">
                            <span className="text-xs text-muted-foreground">{key}</span>
                            <Input value={Array.isArray(value) ? value.join(", ") : typeof value === 'string' || typeof value === 'number' ? value : String(value)} disabled={isView} onChange={handleChange} className="text-sm" />
                          </div>
                        ))}
                      </div>
                    </details>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={onClose}>Close</Button>
          {!isView && (
            <Button
              onClick={() => {
                if (dynamicFormRef.current) {
                  dynamicFormRef.current.touchAllFields();
                  dynamicFormRef.current.submit();
                } else {
                  alert('Form ref is null!');
                  handleSave();
                }
              }}
            >
              Save
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}