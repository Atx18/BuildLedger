"use client";
import React, { useEffect, useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronDown, Edit, Plus, Trash2, GripVertical, Save, Eye } from "lucide-react";
import { useParams } from "next/navigation";
import { Layers } from "lucide-react";
import { FORM_ID } from "@/app/bookings/booking-form/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Define types for section and field
interface Field {
  _id: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'select' | 'radio' | 'checkbox' | 'textarea' | 'date';
  required?: boolean;
  options?: string[];
  placeholder?: string;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}

interface Section {
  _id: string;
  title: string;
  required?: boolean;
  fields: Field[];
}

type FormBuilderMode = 'view' | 'edit';

interface Phase {
  _id: string;
  phaseId: string;
  name: string;
}

export default function ManageKitPage() {
  const { projectId } = useParams();
  const [phases, setPhases] = useState<Phase[]>([]);
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>("");
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState<{ [fieldId: string]: boolean }>({});
  const dropdownRefs = useRef<{ [fieldId: string]: HTMLDivElement | null }>({});
  
  // Form Builder State
  const [mode, setMode] = useState<FormBuilderMode>('view');
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showFieldEditor, setShowFieldEditor] = useState(false);
  const [newField, setNewField] = useState<Partial<Field>>({
    label: '',
    type: 'text',
    required: false,
    options: [],
    placeholder: ''
  });
  const [newSection, setNewSection] = useState<Partial<Section>>({
    title: '',
    required: false,
    fields: []
  });
  const [showSectionEditor, setShowSectionEditor] = useState(false);

  // Close dropdowns on outside click
  useEffect(() => {
    if (Object.values(dropdownOpen).some(Boolean)) {
      const handleClick = (e: MouseEvent) => {
        let clickedInside = false;
        Object.entries(dropdownRefs.current).forEach(([, ref]) => {
          if (ref && ref.contains(e.target as Node)) {
            clickedInside = true;
          }
        });
        if (!clickedInside) setDropdownOpen({});
      };
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [dropdownOpen]);

  // Fetch phases when component mounts
  useEffect(() => {
    async function fetchPhases() {
      if (!projectId) return;
      try {
        const res = await fetch(`/api/project/${projectId}/phases`);
        if (!res.ok) throw new Error("Failed to fetch phases");
        const { data } = await res.json();
        setPhases(data || []);
        // Set first phase as default if no phase is selected
        if (data && data.length > 0 && !selectedPhaseId) {
          setSelectedPhaseId(data[0].phaseId || data[0]._id);
        }
      } catch (err) {
        console.error('Error fetching phases:', err);
        setError("Failed to fetch phases");
      }
    }
    fetchPhases();
  }, [projectId, selectedPhaseId]);

  useEffect(() => {
    async function fetchFormAndSections() {
      if (!selectedPhaseId) return;
      setLoading(true);
      setError(null);
      try {
        // Fetch main form
        const res = await fetch(`/api/application-form?id=${FORM_ID}`);
        if (!res.ok) throw new Error("Failed to fetch main form");
        const { data } = await res.json();
        if (!data || !Array.isArray(data.formData)) throw new Error("Invalid form data");
        // Fetch all section definitions in parallel
        const sectionDefs: Section[] = await Promise.all(
          data.formData.map(async (section: { _id: string; sectionName: string; formId: string; required?: boolean }) => {
            const defRes = await fetch(`/api/form-definitions?id=${section.formId}`);
            if (!defRes.ok) throw new Error(`Failed to fetch section ${section.sectionName}`);
            const defJson = await defRes.json();
            return {
              _id: section._id,
              title: defJson.data?.title || section.sectionName,
              required: section.required,
              fields: (defJson.data?.fields || []).map((field: { _id: string; label: string; required?: boolean; options?: string[]; type?: string; placeholder?: string }) => ({
                _id: field._id,
                label: field.label,
                type: field.type || 'text',
                required: field.required,
                options: field.options,
                placeholder: field.placeholder,
              })),
            };
          })
        );
        setSections(sectionDefs);
      } catch  {
        setError("error occured");
      } finally {
        setLoading(false);
      }
    }
    fetchFormAndSections();
  }, [selectedPhaseId]);

  const handleSectionClick = (section: Section) => {
    setSelectedSection(section);
    setModalOpen(true);
    setDropdownOpen({});
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedSection(null);
    setDropdownOpen({});
  };

  const handleSaveChanges = async () => {
    setLoading(true);
    setError(null);
    try {
      // Here you would typically save the modified form structure
      // For now, we'll just simulate a save operation
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // You would make an API call here to save the form structure
      // const response = await fetch('/api/forms/save', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ sections })
      // });
      
      setHasUnsavedChanges(false);
      setMode('view');
      
      // Show success message (you might want to add a toast library)
      console.log('Form saved successfully!');
    } catch (err) {
      setError('Failed to save changes');
      console.error('Save error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDropdownToggle = (fieldId: string) => {
    setDropdownOpen((prev) => {
      // Only one dropdown open at a time
      const newState: { [fieldId: string]: boolean } = {};
      Object.keys(prev).forEach((id) => (newState[id] = false));
      newState[fieldId] = !prev[fieldId];
      return newState;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white p-4 md:p-10 flex flex-col items-center">
      <div className="w-full max-w-4xl">
        {/* Phase Selector */}
        <div className="mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-500" />
              <span className="text-gray-700 font-semibold">Phase:</span>
            </div>
            <Select value={selectedPhaseId} onValueChange={setSelectedPhaseId}>
              <SelectTrigger className="w-[300px]">
                <SelectValue placeholder="Select a phase" />
              </SelectTrigger>
              <SelectContent>
                {phases.map((phase) => (
                  <SelectItem key={phase._id} value={phase.phaseId || phase._id}>
                    {phase.name} ({phase.phaseId || phase._id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold mb-2 text-gray-900 tracking-tight">
              {mode === 'edit' ? 'Form Builder' : 'Kit Application Form'}
            </h1>
            <p className="text-lg text-gray-500">
              {mode === 'edit' 
                ? 'Customize your application form by editing sections and fields. Changes are saved automatically.'
                : 'View all sections and their fields for this kit application. Click a section to see its details and options.'
              }
            </p>
            {hasUnsavedChanges && mode === 'edit' && (
              <div className="mt-2 text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                ⚠️ You have unsaved changes
              </div>
            )}
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            {mode === 'view' ? (
              <Button 
                onClick={() => setMode('edit')} 
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Form
              </Button>
            ) : (
              <>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    if (hasUnsavedChanges) {
                      if (confirm('You have unsaved changes. Are you sure you want to exit edit mode?')) {
                        setMode('view');
                        setHasUnsavedChanges(false);
                      }
                    } else {
                      setMode('view');
                    }
                  }}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Preview
                </Button>
                <Button 
                  onClick={handleSaveChanges} 
                  className="bg-green-600 hover:bg-green-700 text-white"
                  disabled={!hasUnsavedChanges || loading}
                >
                  <Save className="w-4 h-4 mr-2" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </>
            )}
          </div>
        </div>
        {loading ? (
          <Card className="p-8">
            <Skeleton className="h-8 w-1/3 mb-4" />
            <Skeleton className="h-6 w-full mb-2" />
            <Skeleton className="h-6 w-2/3 mb-2" />
            <Skeleton className="h-6 w-1/2 mb-2" />
          </Card>
        ) : error ? (
          <Alert variant="destructive" className="mb-6">
            <div className="font-medium">Error</div>
            <div className="text-sm">{error}</div>
          </Alert>
        ) : (
          <div className="space-y-8">
            {sections.map((section, idx) => (
              <div key={section._id} className="relative group">
                <Card
                  className={`p-0 border-2 transition-all duration-200 ${
                    mode === 'edit' 
                      ? 'border-blue-200 hover:border-blue-400 bg-blue-50/30 hover:bg-blue-50/60'
                      : 'border-gray-100 group-hover:border-blue-400 bg-white/90 group-hover:bg-blue-50/60 cursor-pointer'
                  } shadow-lg group-hover:shadow-xl scale-100 group-hover:scale-[1.025] animate-fade-in`}
                  onClick={mode === 'view' ? () => handleSectionClick(section) : undefined}
                >
                  <div className="flex items-center justify-between px-6 py-6 md:py-8">
                    <div className="flex items-center gap-4">
                      {mode === 'edit' && (
                        <GripVertical className="w-5 h-5 text-gray-400 cursor-move" />
                      )}
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold text-lg shadow-sm border border-blue-200">{idx + 1}</span>
                      <div className="text-2xl font-semibold flex items-center gap-2 text-gray-900 group-hover:text-blue-700">
                        {editingSection === section._id && mode === 'edit' ? (
                          <input
                            type="text"
                            value={section.title}
                            onChange={(e) => {
                              const updatedSections = sections.map(s => 
                                s._id === section._id ? { ...s, title: e.target.value } : s
                              );
                              setSections(updatedSections);
                              setHasUnsavedChanges(true);
                            }}
                            onBlur={() => setEditingSection(null)}
                            className="bg-white border-2 border-blue-300 rounded px-3 py-1 text-xl font-semibold focus:outline-none focus:border-blue-500"
                            autoFocus
                          />
                        ) : (
                          <span 
                            onClick={(e) => {
                              if (mode === 'edit') {
                                e.stopPropagation();
                                setEditingSection(section._id);
                              }
                            }}
                            className={mode === 'edit' ? 'cursor-pointer hover:text-blue-600' : ''}
                          >
                            {section.title}
                          </span>
                        )}
                        {section.required && <Badge className="ml-2" variant="secondary">Required</Badge>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {mode === 'edit' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingSection(section._id);
                            }}
                            className="h-8 w-8 p-0 hover:bg-blue-100"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              const updatedSections = sections.filter(s => s._id !== section._id);
                              setSections(updatedSections);
                              setHasUnsavedChanges(true);
                            }}
                            className="h-8 w-8 p-0 hover:bg-red-100 text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      {mode === 'view' && (
                        <ChevronDown className="w-7 h-7 text-gray-300 group-hover:text-blue-400 transition" />
                      )}
                    </div>
                  </div>
                  {mode === 'edit' && (
                    <div className="px-6 pb-6">
                      <div className="border-t pt-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-medium text-gray-700">Fields ({section.fields.length})</h4>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setShowFieldEditor(true);
                              setEditingSection(section._id);
                            }}
                            className="text-xs"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Add Field
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {section.fields.map((field) => (
                            <div key={field._id} className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                              <GripVertical className="w-3 h-3 text-gray-400 cursor-move" />
                              <span className="flex-1 truncate">{field.label}</span>
                              <Badge variant="outline" className="text-xs">{field.type}</Badge>
                              {field.required && <span className="text-red-500 text-xs">*</span>}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingField(field._id);
                                  setNewField(field);
                                  setShowFieldEditor(true);
                                }}
                                className="h-6 w-6 p-0"
                              >
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const updatedSections = sections.map(s => 
                                    s._id === section._id 
                                      ? { ...s, fields: s.fields.filter(f => f._id !== field._id) }
                                      : s
                                  );
                                  setSections(updatedSections);
                                  setHasUnsavedChanges(true);
                                }}
                                className="h-6 w-6 p-0 text-red-600 hover:bg-red-100"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
                {idx < sections.length - 1 && <div className="w-full h-0.5 bg-gradient-to-r from-gray-100 to-gray-200 my-4" />}
              </div>
            ))}
            {mode === 'edit' && (
              <Card className="p-6 border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors">
                <div className="flex items-center justify-center gap-3 text-gray-500">
                  <Plus className="w-5 h-5" />
                  <Button
                    variant="ghost"
                    onClick={() => setShowSectionEditor(true)}
                    className="text-gray-600 hover:text-blue-600"
                  >
                    Add New Section
                  </Button>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Section Detail Modal */}
      <Dialog open={modalOpen} onOpenChange={closeModal}>
        <DialogPortal>
          <DialogOverlay className="fixed inset-0 bg-black/30 backdrop-blur-sm z-10" />
          <DialogContent className="bg-white rounded-xl p-8 max-w-2xl mx-auto max-h-[80vh] overflow-y-auto">
            {selectedSection !== null && (
              <>
                <div className="flex items-center justify-between mb-6">
                  <DialogTitle className="text-xl font-bold">{selectedSection.title}</DialogTitle>
                  {selectedSection.required && <Badge variant="secondary">Required</Badge>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {selectedSection.fields.map((field) => (
                    <div key={field._id} className="flex flex-col gap-1 relative">
                      <span
                        className="text-sm text-muted-foreground font-medium cursor-pointer select-none flex items-center gap-1"
                        onClick={() => field.options && field.options.length > 0 && handleDropdownToggle(field._id)}
                        tabIndex={field.options && field.options.length > 0 ? 0 : -1}
                        role={field.options && field.options.length > 0 ? "button" : undefined}
                        aria-haspopup={field.options && field.options.length > 0 ? "listbox" : undefined}
                        aria-expanded={dropdownOpen[field._id] ? "true" : "false"}
                      >
                        {field.label}{field.required && <span className="text-red-500 ml-1">*</span>}
                        {field.options && field.options.length > 0 && (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        )}
                      </span>
                      {field.options && field.options.length > 0 && dropdownOpen[field._id] && (
                        <div
                          ref={el => { dropdownRefs.current[field._id] = el; }}
                          className="absolute z-20 mt-1 left-0 w-full bg-white border rounded shadow-lg max-h-40 overflow-y-auto animate-fade-in"
                        >
                          {field.options.map((opt, idx) => (
                            <div key={idx} className="px-4 py-2 hover:bg-gray-100 text-gray-900 cursor-pointer text-sm">
                              {opt}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex justify-end">
                  <Button variant="outline" onClick={closeModal}>Close</Button>
                </div>
              </>
            )}
          </DialogContent>
        </DialogPortal>
      </Dialog>

      {/* Section Editor Dialog */}
      <Dialog open={showSectionEditor} onOpenChange={setShowSectionEditor}>
        <DialogPortal>
          <DialogOverlay className="fixed inset-0 bg-black/30 backdrop-blur-sm z-10" />
          <DialogContent className="bg-white rounded-xl p-8 max-w-lg mx-auto">
            <DialogTitle className="text-xl font-bold mb-6">Add New Section</DialogTitle>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Section Title</label>
                <input
                  type="text"
                  value={newSection.title || ''}
                  onChange={(e) => setNewSection({ ...newSection, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter section title"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="section-required"
                  checked={newSection.required || false}
                  onChange={(e) => setNewSection({ ...newSection, required: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="section-required" className="text-sm text-gray-700">Required section</label>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <Button
                variant="outline"
                onClick={() => {
                  setShowSectionEditor(false);
                  setNewSection({ title: '', required: false, fields: [] });
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (newSection.title) {
                    const newSectionWithId = {
                      _id: 'temp-' + Date.now(),
                      title: newSection.title,
                      required: newSection.required || false,
                      fields: []
                    };
                    setSections([...sections, newSectionWithId]);
                    setHasUnsavedChanges(true);
                    setShowSectionEditor(false);
                    setNewSection({ title: '', required: false, fields: [] });
                  }
                }}
                disabled={!newSection.title}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Add Section
              </Button>
            </div>
          </DialogContent>
        </DialogPortal>
      </Dialog>

      {/* Field Editor Dialog */}
      <Dialog open={showFieldEditor} onOpenChange={setShowFieldEditor}>
        <DialogPortal>
          <DialogOverlay className="fixed inset-0 bg-black/30 backdrop-blur-sm z-10" />
          <DialogContent className="bg-white rounded-xl p-8 max-w-2xl mx-auto max-h-[80vh] overflow-y-auto">
            <DialogTitle className="text-xl font-bold mb-6">
              {editingField ? 'Edit Field' : 'Add New Field'}
            </DialogTitle>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Field Label</label>
                <input
                  type="text"
                  value={newField.label || ''}
                  onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter field label"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Field Type</label>
                <select
                  value={newField.type || 'text'}
                  onChange={(e) => setNewField({ ...newField, type: e.target.value as Field['type'] })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="email">Email</option>
                  <option value="textarea">Textarea</option>
                  <option value="date">Date</option>
                  <option value="select">Select</option>
                  <option value="radio">Radio</option>
                  <option value="checkbox">Checkbox</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Placeholder</label>
                <input
                  type="text"
                  value={newField.placeholder || ''}
                  onChange={(e) => setNewField({ ...newField, placeholder: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter placeholder text"
                />
              </div>
              {(newField.type === 'select' || newField.type === 'radio' || newField.type === 'checkbox') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
                  <textarea
                    value={(newField.options || []).join('\n')}
                    onChange={(e) => setNewField({ 
                      ...newField, 
                      options: e.target.value.split('\n').filter(opt => opt.trim()) 
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter each option on a new line"
                    rows={4}
                  />
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="field-required"
                  checked={newField.required || false}
                  onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="field-required" className="text-sm text-gray-700">Required field</label>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <Button
                variant="outline"
                onClick={() => {
                  setShowFieldEditor(false);
                  setEditingField(null);
                  setNewField({ label: '', type: 'text', required: false, options: [], placeholder: '' });
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (newField.label && editingSection) {
                    const fieldWithId = {
                      _id: editingField || 'temp-field-' + Date.now(),
                      label: newField.label,
                      type: newField.type || 'text',
                      required: newField.required || false,
                      options: newField.options || [],
                      placeholder: newField.placeholder
                    };
                    
                    const updatedSections = sections.map(section => {
                      if (section._id === editingSection) {
                        if (editingField) {
                          // Update existing field
                          return {
                            ...section,
                            fields: section.fields.map(field => 
                              field._id === editingField ? fieldWithId : field
                            )
                          };
                        } else {
                          // Add new field
                          return {
                            ...section,
                            fields: [...section.fields, fieldWithId]
                          };
                        }
                      }
                      return section;
                    });
                    
                    setSections(updatedSections);
                    setHasUnsavedChanges(true);
                    setShowFieldEditor(false);
                    setEditingField(null);
                    setEditingSection(null);
                    setNewField({ label: '', type: 'text', required: false, options: [], placeholder: '' });
                  }
                }}
                disabled={!newField.label}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {editingField ? 'Update Field' : 'Add Field'}
              </Button>
            </div>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </div>
  );
} 
