"use client";
import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { useBooking } from "@/app/context/BookingContext";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { UnitType } from "@/types/UnitTypeConfig";
import UnitTypeTable from "./components/UnitTypeTable";
import UnitTypeDialog from "./components/UnitTypeDialog";
import  {APIUnitType} from "@/types/UnitTypeConfig";
type FieldKeys = "label" | "id" | "carpetArea" | "buildUpArea" | "saleableArea";

function TableSkeleton() {
  return (
    <div className="w-full animate-pulse">
      <div className="h-10 bg-gray-200 rounded mb-2" />
      <div className="h-10 bg-gray-100 rounded mb-2" />
      <div className="h-10 bg-gray-100 rounded mb-2" />
      <div className="h-10 bg-gray-100 rounded mb-2" />
      <div className="h-10 bg-gray-100 rounded" />
    </div>
  );
}


export default function UnitTypeInfoPage() {
  const { projectId } = useParams();
  const { booking, setBooking } = useBooking();
  const [phaseId, setPhaseId] = useState(booking?.phaseId || "");

  const [unitTypes, setUnitTypes] = useState<UnitType[]>([]);
  const [dialogType, setDialogType] = useState<"add" | "view" | "edit" | null>(null);
  const [selected, setSelected] = useState<UnitType | null>(null);
  const [form, setForm] = useState<
    Partial<UnitType & { floorPlanFile?: File; isometricViewFile?: File }>
  >({ toilets: [], studyRooms: 0, bhk: 1, largeToilet: 0, mediumToilet: 0, compactToilet: 0 });
  const [errors, setErrors] = useState<Partial<Record<FieldKeys, string>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<string>('label');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: 'soft' | 'hard' | 'recover';
    unitTypeId: string;
    unitTypeName: string;
    loading: boolean;
  }>({
    isOpen: false,
    type: 'soft',
    unitTypeId: '',
    unitTypeName: '',
    loading: false,
  });

  const isometricInputRef = useRef<HTMLInputElement | null>(null);
  const floorPlanInputRef = useRef<HTMLInputElement | null>(null);

  const bhkOptions = [1, 2, 3, 4, 5];

  // Search and sort logic
  const filteredUnitTypes = useMemo(() => {
    let filtered = [...unitTypes];
    
    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(ut => 
        ut.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ut.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        `${ut.bhk}BHK`.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      let aVal: string | number | string[] | boolean | undefined = a[sortField as keyof UnitType];
      let bVal: string | number | string[] | boolean | undefined = b[sortField as keyof UnitType];

      // Handle numeric fields
      if (sortField === 'bhk' || sortField === 'carpetArea' || sortField === 'buildUpArea' || sortField === 'saleableArea') {
        aVal = parseFloat(String(aVal ?? '0')) || 0;
        bVal = parseFloat(String(bVal ?? '0')) || 0;
      } else {
        aVal = String(aVal ?? '').toLowerCase();
        bVal = String(bVal ?? '').toLowerCase();
      }
      
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    
    return filtered;
  }, [unitTypes, searchQuery, sortField, sortDirection]);

  const totalPages = Math.ceil(filteredUnitTypes.length / pageSize);
  const paginatedUnitTypes = filteredUnitTypes.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Reset page when search/sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortField, sortDirection, pageSize]);

  // Fetch project to get current phase if phaseId is not available
  const fetchProjectPhase = useCallback(async () => {
    if (phaseId) return; // If we already have phaseId, don't fetch
    
    try {
      const res = await fetch(`/api/project/${projectId}?isAdmin=true`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const json = await res.json();
      const proj = json.data;
      
      if (proj.currentPhase) {
        setPhaseId(proj.currentPhase);
        setBooking({
          projectId: "",
          phaseId: proj.currentPhase,
          unitTypeId: "",
          unitId: "",
        });
      }
    } catch (error) {
      console.error('Failed to fetch project phase:', error);
      toast.error('Failed to fetch project phase');
    }
  }, [projectId, phaseId, setBooking]);

  // Fetch unit types
  const fetchUnitTypes = useCallback(async () => {
    if (!projectId || !phaseId) {
      setIsLoading(false); // Stop loading if no projectId or phaseId
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await fetch(`/api/project/${projectId}/phases/${phaseId}/unit-type?isAdmin=true`, { 
        credentials: "include" 
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const { data }: { data: APIUnitType[] } = await res.json();
      const mapped = data.map((u: APIUnitType) => ({
        label: u.label,
        id: u.unitTypeId,
        bhk: u.bhk,
        studyRooms: u.studyRooms,
        carpetArea: String(u.carpetArea),
        buildUpArea: String(u.builtUpArea),
        saleableArea: String(u.saleableArea),
        toilets: u.toilets,
        largeToilet: u.toilets.filter((t: string) => t === "Large").length,
        mediumToilet: u.toilets.filter((t: string) => t === "Mid").length,
        compactToilet: u.toilets.filter((t: string) => t === "Compact").length,
        floorPlan: u.floorPlan,
        isometricView: u.isometricView,
        isVisible: u.isVisible !== false, // Default to true if not specified
      }));
      setUnitTypes(mapped);
    } catch (err) {
      console.error('Failed to fetch unit types:', err);
      toast.error('Failed to fetch unit types');
      setUnitTypes([]); // Set empty array on error
    } finally {
      setIsLoading(false);
    }
  }, [projectId, phaseId]);

  useEffect(() => {
    fetchProjectPhase();
  }, [fetchProjectPhase]);

  useEffect(() => {
    fetchUnitTypes();
  }, [fetchUnitTypes]);

  function openDialog(type: typeof dialogType, ut?: UnitType) {
    setDialogType(type);
    setSelected(ut || null);
    if (ut) {
      setForm({
        ...ut,
        largeToilet: ut.largeToilet || ut.toilets?.filter((t: string) => t === "Large").length || 0,
        mediumToilet: ut.mediumToilet || ut.toilets?.filter((t: string) => t === "Mid").length || 0,
        compactToilet: ut.compactToilet || ut.toilets?.filter((t: string) => t === "Compact").length || 0,
      });
    } else {
      setForm({ 
        label: "", 
        id: "", 
        bhk: 1, 
        toilets: [], 
        studyRooms: 0, 
        largeToilet: 0, 
        mediumToilet: 0, 
        compactToilet: 0 
      });
    }
    setErrors({});
  }

  function closeDialog() {
    setDialogType(null);
    setForm({});
    setErrors({});
    setIsLoading(false);
  }

  function validate() {
    const required: FieldKeys[] = ["label", "id", "carpetArea", "buildUpArea", "saleableArea"];
    const newErrors: Partial<Record<FieldKeys, string>> = {};
    
    required.forEach((key) => {
      if (!form[key] || (typeof form[key] === "string" && form[key]!.trim() === "")) {
        newErrors[key] = "Required";
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function uploadViaProxy(file: File, folder: string): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', String(projectId!));
    formData.append('phaseId', phaseId);
    formData.append('folder', folder);

    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    if (!res.ok) {
      const errorText = await res.text();
      console.error('Upload error:', errorText);
      throw new Error(errorText);
    }
    
    return (await res.json()).url;
  }

  async function handleSave() {
    console.log("handleSave()", { dialogType, form });
    setIsLoading(true);

    try {
      // Validate required images
      if (dialogType === "add") {
        if (!form.floorPlanFile || !form.isometricViewFile) {
          toast.error("Please upload both a floor plan and an isometric view.");
          setIsLoading(false);
          return;
        }
      }

      if (dialogType === "edit") {
        if (!form.floorPlan && !form.floorPlanFile) {
          toast.error("Please provide a floor plan image.");
          setIsLoading(false);
          return;
        }
        if (!form.isometricView && !form.isometricViewFile) {
          toast.error("Please provide an isometric view image.");
          setIsLoading(false);
          return;
        }
      }

      // Validate form fields
      if (!validate()) {
        console.log("Validation failed", errors);
        setIsLoading(false);
        return;
      }

      // Upload images
      let floorPlanUrl = "";
      let isoUrl = "";
      
      try {
        if (form.floorPlanFile instanceof File) {
          floorPlanUrl = await uploadViaProxy(form.floorPlanFile, "floorPlans");
        } else {
          floorPlanUrl = form.floorPlan || "";
        }

        if (form.isometricViewFile instanceof File) {
          isoUrl = await uploadViaProxy(form.isometricViewFile, "isometricViews");
        } else {
          isoUrl = form.isometricView || "";
        }
      } catch (err) {
        console.error("upload failed:", err);
        toast.error("Image upload failed. Please try again.");
        setIsLoading(false);
        return;
      }

      // Build toilets array
      const toiletsArray = [];
      for (let i = 0; i < (form.largeToilet || 0); i++) {
        toiletsArray.push("Large");
      }
      for (let i = 0; i < (form.mediumToilet || 0); i++) {
        toiletsArray.push("Mid");
      }
      for (let i = 0; i < (form.compactToilet || 0); i++) {
        toiletsArray.push("Compact");
      }

      // Build request body
      const body = {
        unitTypeId: form.id!,
        propertyPriceRange: 0,
        label: form.label!,
        bhk: +form.bhk! || 0,
        studyRooms: +form.studyRooms! || 0,
        carpetArea: +form.carpetArea! || 0,
        builtUpArea: +form.buildUpArea! || 0,
        saleableArea: +form.saleableArea! || 0,
        toilets: toiletsArray,
        floorPlan: floorPlanUrl,
        isometricView: isoUrl,
      };

      // API call
      const url = dialogType === "add"
        ? `/api/project/${projectId}/phases/${phaseId}/unit-type`
        : `/api/project/${projectId}/phases/${phaseId}/unit-type/${selected!.id}`;

      const res = await fetch(url, {
        method: dialogType === "add" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const text = await res.text();
        toast.error("Server error: " + text);
        return;
      }

      const { data: u }: { data: APIUnitType } = await res.json();
      const newUT: UnitType = {
        label: u.label,
        id: u.unitTypeId,
        bhk: u.bhk,
        studyRooms: u.studyRooms,
        carpetArea: String(u.carpetArea),
        buildUpArea: String(u.builtUpArea),
        saleableArea: String(u.saleableArea),
        toilets: u.toilets,
        largeToilet: u.toilets.filter((t: string) => t === "Large").length,
        mediumToilet: u.toilets.filter((t: string) => t === "Mid").length,
        compactToilet: u.toilets.filter((t: string) => t === "Compact").length,
        floorPlan: u.floorPlan,
        isometricView: u.isometricView,
      };

      if (dialogType === "add") {
        setUnitTypes((prev) => [...prev, newUT]);
        toast.success('Unit type created successfully');
      } else {
        setUnitTypes((prev) => prev.map((x) => (x.id === newUT.id ? newUT : x)));
        toast.success('Unit type updated successfully');
      }

      closeDialog();
    } catch {
      toast.error("Network error, please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(unitTypeId: string) {
    if (!projectId) return;
    if (!confirm("Are you sure you want to delete this unit type?")) return;
    
    try {
      const res = await fetch(
        `/api/project/${projectId}/phases/${phaseId}/unit-type/${unitTypeId}`,
        { method: 'DELETE', credentials: 'include' }
      );
      if (!res.ok) throw new Error(await res.text());
      setUnitTypes(prev => prev.filter(u => u.id !== unitTypeId));
      toast.success('Unit type deleted successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      toast.error("Delete failed: " + errorMessage);
    }
  }

  function handleSoftDelete(unitTypeId: string) {
    const unitType = unitTypes.find(u => u.id === unitTypeId);
    if (!unitType) return;
    
    setConfirmDialog({
      isOpen: true,
      type: 'soft',
      unitTypeId,
      unitTypeName: unitType.label,
      loading: false,
    });
  }

  function handleRecover(unitTypeId: string) {
    const unitType = unitTypes.find(u => u.id === unitTypeId);
    if (!unitType) return;
    
    setConfirmDialog({
      isOpen: true,
      type: 'recover',
      unitTypeId,
      unitTypeName: unitType.label,
      loading: false,
    });
  }

  const handleConfirmAction = async () => {
    setConfirmDialog(prev => ({ ...prev, loading: true }));
    
    try {
      const { unitTypeId, type } = confirmDialog;
      let body: string | undefined;
      
      if (type === 'soft') {
        body = JSON.stringify({ isVisible: false });
      } else if (type === 'recover') {
        body = JSON.stringify({ isVisible: true });
      }
      
      if (body) {
        const res = await fetch(
          `/api/project/${projectId}/phases/${phaseId}/unit-type/${unitTypeId}`,
          { 
            method: 'PUT', 
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body,
          }
        );
        
        if (!res.ok) throw new Error(await res.text());
        
        if (type === 'soft') {
          setUnitTypes(prev => prev.map(u => u.id === unitTypeId ? { ...u, isVisible: false } : u));
          toast.success('Unit type hidden successfully');
        } else if (type === 'recover') {
          setUnitTypes(prev => prev.map(u => u.id === unitTypeId ? { ...u, isVisible: true } : u));
          toast.success('Unit type recovered successfully');
        }
        
        // Refresh data to ensure consistency
        await fetchUnitTypes();
      } else {
        // Handle hard delete
        const res = await fetch(
          `/api/project/${projectId}/phases/${phaseId}/unit-type/${unitTypeId}`,
          { 
            method: 'DELETE', 
            credentials: 'include',
          }
        );
        
        if (!res.ok) throw new Error(await res.text());
        setUnitTypes(prev => prev.filter(u => u.id !== unitTypeId));
        toast.success('Unit type deleted permanently');
        
        // Refresh data to ensure consistency
        await fetchUnitTypes();
      }
      
      setConfirmDialog({ isOpen: false, type: 'soft', unitTypeId: '', unitTypeName: '', loading: false });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      const action = confirmDialog.type === 'soft' ? 'hide' : confirmDialog.type === 'recover' ? 'recover' : 'delete';
      toast.error(`Failed to ${action} unit type: ${errorMessage}`);
      setConfirmDialog(prev => ({ ...prev, loading: false }));
    }
  };

  const handleCloseDialog = () => {
    setConfirmDialog({ isOpen: false, type: 'soft', unitTypeId: '', unitTypeName: '', loading: false });
  };

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>, fieldName: "isometricViewFile" | "floorPlanFile"): void {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setForm(f => ({
      ...f,
      [fieldName]: file,
      ...(fieldName === "isometricViewFile" ? { isometricView: undefined } : {}),
      ...(fieldName === "floorPlanFile" ? { floorPlan: undefined } : {}),
    }));
  }

  function handleFieldChange(field: string, value: string | number | undefined) {
    setForm(f => ({ ...f, [field]: value }));
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/30">
      <Toaster position="top-right" richColors />
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-xl border border-blue-100/50 p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Unit Type Management</h1>
                <p className="text-gray-600 mt-1">Define and manage different types of units with their specifications</p>
              </div>
            </div>
            <Button 
              variant="default" 
              onClick={() => openDialog("add")} 
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Unit Type
            </Button>
          </div>
        </div>

        {/* Search and Sort Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search by label, ID, or BHK..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">Sort by:</span>
              <Select value={sortField} onValueChange={setSortField}>
                <SelectTrigger className="w-[140px] border-gray-200 focus:ring-blue-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="label">Label</SelectItem>
                  <SelectItem value="id">ID</SelectItem>
                  <SelectItem value="bhk">BHK</SelectItem>
                  <SelectItem value="carpetArea">Carpet Area</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortDirection} onValueChange={(val) => setSortDirection(val as 'asc' | 'desc')}>
                <SelectTrigger className="w-[100px] border-gray-200 focus:ring-blue-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">Asc</SelectItem>
                  <SelectItem value="desc">Desc</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        {unitTypes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    <p className="text-sm font-semibold text-blue-700">Total Types</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{unitTypes.length}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl p-6 border border-green-200/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <p className="text-sm font-semibold text-green-700">BHK Variants</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{new Set(unitTypes.map(u => u.bhk)).size}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-amber-100 rounded-xl p-6 border border-orange-200/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                    <p className="text-sm font-semibold text-orange-700">Avg. Carpet Area</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{Math.round(unitTypes.reduce((sum, u) => sum + parseFloat(u.carpetArea), 0) / unitTypes.length)} sq ft</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-violet-100 rounded-xl p-6 border border-purple-200/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                    <p className="text-sm font-semibold text-purple-700">Largest Type</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{Math.max(...unitTypes.map(u => u.bhk))} BHK</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading, Empty state or Table */}
        {isLoading ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            <TableSkeleton />
          </div>
        ) : filteredUnitTypes.length === 0 ? (
          <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-xl border border-gray-200/50 p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {searchQuery ? 'No matching unit types found' : 'No unit types created yet'}
              </h3>
              <p className="text-gray-600 mb-8 leading-relaxed">
                {searchQuery 
                  ? `No unit types match "${searchQuery}". Try adjusting your search terms.`
                  : 'Create unit types to define different apartment configurations like 1BHK, 2BHK, etc. with their specifications and floor plans.'
                }
              </p>
              {!searchQuery && (
                <Button 
                  onClick={() => openDialog("add")} 
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Create First Unit Type
                </Button>
              )}
              {searchQuery && (
                <Button 
                  onClick={() => setSearchQuery('')}
                  variant="outline"
                  className="border-gray-300 hover:bg-gray-50"
                >
                  Clear Search
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <UnitTypeTable
              unitTypes={paginatedUnitTypes}
              openDialog={openDialog}
              handleDelete={handleDelete}
              handleSoftDelete={handleSoftDelete}
              handleRecover={handleRecover}
            />

            {(totalPages > 1 || filteredUnitTypes.length > 0) && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-6 py-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                {/* Results Info */}
                <div className="text-sm text-gray-600">
                  <div className="flex flex-wrap items-center gap-1">
                    <span>Showing</span>
                    <span className="font-medium">{filteredUnitTypes.length === 0 ? 0 : ((currentPage - 1) * pageSize) + 1}</span>
                    <span>to</span>
                    <span className="font-medium">{Math.min(currentPage * pageSize, filteredUnitTypes.length)}</span>
                    <span>of</span>
                    <span className="font-medium">{filteredUnitTypes.length}</span>
                    <span>unit types</span>
                  </div>
                  {(searchQuery.trim() || sortField !== 'label' || sortDirection !== 'asc') && (
                    <div className="mt-1 text-xs text-gray-500">
                      Filtered by: {[
                        searchQuery.trim() ? `"${searchQuery.trim()}"` : null,
                        sortField !== 'label' ? `sorted by ${sortField}` : null
                      ].filter(Boolean).join(", ")}
                    </div>
                  )}
                </div>

                {/* Pagination Navigation - same advanced pagination as PhaseInfo */}
                <div className="flex items-center gap-2">
                  {/* First and Previous */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(1)}
                      className="h-8 w-8 p-0"
                      title="First page"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                      </svg>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="h-8 px-3 text-sm"
                    >
                      <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Previous
                    </Button>
                  </div>

                  {/* Page Numbers with ellipsis logic */}
                  <div className="flex items-center gap-1">
                    {(() => {
                      const pages = [];
                      const maxVisiblePages = 5;
                      let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
                      
                      if (endPage - startPage + 1 < maxVisiblePages) {
                        startPage = Math.max(1, endPage - maxVisiblePages + 1);
                      }

                      if (startPage > 1) {
                        pages.push(
                          <Button
                            key={1}
                            variant={1 === currentPage ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(1)}
                            className="h-8 w-8 p-0 text-sm"
                          >
                            1
                          </Button>
                        );
                        if (startPage > 2) {
                          pages.push(
                            <span key="start-ellipsis" className="px-2 text-gray-400">...</span>
                          );
                        }
                      }

                      for (let i = startPage; i <= endPage; i++) {
                        pages.push(
                          <Button
                            key={i}
                            variant={i === currentPage ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(i)}
                            className="h-8 w-8 p-0 text-sm"
                          >
                            {i}
                          </Button>
                        );
                      }

                      if (endPage < totalPages) {
                        if (endPage < totalPages - 1) {
                          pages.push(
                            <span key="end-ellipsis" className="px-2 text-gray-400">...</span>
                          );
                        }
                        pages.push(
                          <Button
                            key={totalPages}
                            variant={totalPages === currentPage ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(totalPages)}
                            className="h-8 w-8 p-0 text-sm"
                          >
                            {totalPages}
                          </Button>
                        );
                      }

                      return pages;
                    })()}
                  </div>

                  {/* Next and Last */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="h-8 px-3 text-sm"
                    >
                      Next
                      <svg className="h-4 w-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(totalPages)}
                      className="h-8 w-8 p-0"
                      title="Last page"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                      </svg>
                    </Button>
                  </div>

                  {/* Page Size Selector */}
                  <div className="flex items-center gap-2 ml-4 pl-4 border-l border-gray-300">
                    <span className="text-sm text-gray-600">Show:</span>
                    <Select
                      value={pageSize.toString()}
                      onValueChange={(value) => {
                        const newPageSize = parseInt(value);
                        setPageSize(newPageSize);
                        const newTotalPages = Math.ceil(filteredUnitTypes.length / newPageSize);
                        const newPage = Math.min(currentPage, newTotalPages);
                        setCurrentPage(newPage);
                      }}
                    >
                      <SelectTrigger className="w-[60px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5</SelectItem>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              </div>
            )}
          </div>
        )}

        {/* Dialog */}
        <UnitTypeDialog
          dialogType={dialogType}
          closeDialog={closeDialog}
          form={form}
          errors={errors}
          bhkOptions={bhkOptions}
          handleFileChange={handleFileChange}
          handleSave={handleSave}
          handleFieldChange={handleFieldChange}
          isLoading={isLoading}
          selected={selected}
          isometricInputRef={isometricInputRef}
          floorPlanInputRef={floorPlanInputRef}
        />
        
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          onClose={handleCloseDialog}
          onConfirm={handleConfirmAction}
          title={
            confirmDialog.type === 'soft' ? 'Soft Delete Unit Type' : 
            confirmDialog.type === 'recover' ? 'Recover Unit Type' : 
            'Hard Delete Unit Type'
          }
          message={
            confirmDialog.type === 'soft'
              ? `Are you sure you want to hide "${confirmDialog.unitTypeName}"? This will make it invisible but can be recovered later.`
              : confirmDialog.type === 'recover'
              ? `Are you sure you want to recover "${confirmDialog.unitTypeName}"? This will make it visible again.`
              : `Are you sure you want to permanently delete "${confirmDialog.unitTypeName}"? This action cannot be undone.`
          }
          confirmText={
            confirmDialog.type === 'soft' ? 'Hide Unit Type' : 
            confirmDialog.type === 'recover' ? 'Recover Unit Type' : 
            'Delete Forever'
          }
          variant={
            confirmDialog.type === 'soft' ? 'warning' : 
            confirmDialog.type === 'recover' ? 'default' : 
            'destructive'
          }
          loading={confirmDialog.loading}
        />
      </div>
    </div>
  );
}