"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { useBooking } from "@/app/context/BookingContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import UnitTable from "./components/UnitTable";
import UnitDialog from "./components/UnitDialog";
import { UnitTypeDetail } from "@/types/UnitTypeConfig";
import { UnitDetail } from "@/types/UnitTypeConfig";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { toast, Toaster } from 'sonner';
import { Dialog, DialogContent, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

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

export default function UnitInfoPage() {
  const router = useRouter();
  const { projectId } = useParams() as { projectId: string };
  const { booking, setBooking } = useBooking();
  const [phaseId, setPhaseId] = useState(booking?.phaseId || "");

  const [units, setUnits] = useState<UnitDetail[]>([]);
  const [unitTypes, setUnitTypes] = useState<UnitTypeDetail[]>([]);
  const [unitTagsOptions, setUnitTagsOptions] = useState<string[]>([]);

  const [dialogType, setDialogType] = useState<"add" | "view" | "edit" | null>(null);
  const [selected, setSelected] = useState<UnitDetail | null>(null);
  const [form, setForm] = useState<Partial<UnitDetail>>({ phaseId: "", unitTags: [], floor: 0, price: 0, gst: 18, unitStatus: "Active" });
  const [errors, setErrors] = useState<Partial<Record<keyof UnitDetail, string>>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(true); // start as true for initial skeleton
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<keyof UnitDetail>('unitId');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [unitTypeModalData, setUnitTypeModalData] = useState<UnitTypeDetail | null>(null);
  const [isUnitTypeModalOpen, setIsUnitTypeModalOpen] = useState(false);
  const [isUnitTypeLoading, setIsUnitTypeLoading] = useState(false);
  
  // Allocation state change modal
  const [isAllocationModalOpen, setIsAllocationModalOpen] = useState(false);
  const [selectedUnitForAllocation, setSelectedUnitForAllocation] = useState<UnitDetail | null>(null);
  const [newAllocationState, setNewAllocationState] = useState<string>("");
  const [isUpdatingAllocation, setIsUpdatingAllocation] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: 'soft' | 'hard' | 'recover';
    unitId: string;
    unitName: string;
    loading: boolean;
  }>({
    isOpen: false,
    type: 'soft',
    unitId: '',
    unitName: '',
    loading: false,
  });

  // Search, sort, and pagination logic
  const filteredUnits = useMemo(() => {
    let data = [...units];
    if (search) {
      data = data.filter((u) =>
        u.unitId.toLowerCase().includes(search.toLowerCase()) ||
        (u.tower && u.tower.toLowerCase().includes(search.toLowerCase())) ||
        (u.apartmentNumber && u.apartmentNumber.toLowerCase().includes(search.toLowerCase())) ||
        (u.allocationState && u.allocationState.toLowerCase().includes(search.toLowerCase())) ||
        (u.unitTypeId && (typeof u.unitTypeId === 'string' ? u.unitTypeId : u.unitTypeId.unitTypeId).toLowerCase().includes(search.toLowerCase()))
      );
    }
    data.sort((a, b) => {
      const aValue = a[sortField] || '';
      const bValue = b[sortField] || '';
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [units, search, sortField, sortDirection]);

  // Fetch units, types, tags
  const fetchUnits = useCallback(async () => {
    try {
      const res = await fetch(`/api/project/${projectId}/phases/${phaseId}/unit/inventory?isAdmin=true`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const json = await res.json();
      setUnits(json.data?.units || []);
    } catch (error) {
      console.error('Failed to fetch units:', error);
      toast.error('Failed to fetch units');
      setUnits([]); // Set empty array on error
    }
  }, [projectId, phaseId]);

  const fetchUnitTypes = useCallback(async () => {
    try {
      const res = await fetch(`/api/project/${projectId}/phases/${phaseId}/unit-type?isAdmin=true`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const json = await res.json();
      setUnitTypes(json.data || []);
    } catch (error) {
      console.error('Failed to fetch unit types:', error);
      toast.error('Failed to fetch unit types');
      setUnitTypes([]); // Set empty array on error
    }
  }, [projectId, phaseId]);

  interface UnitTag { name: string; }
  const fetchUnitTags = useCallback(async () => {
    try {
      const res = await fetch(`/api/project/${projectId}/unit-tags?isAdmin=true`, { credentials: 'include' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const json = await res.json();
      setUnitTagsOptions(json.data?.map((t: UnitTag) => t.name) || []);
    } catch (error) {
      console.error('Failed to fetch unit tags:', error);
      toast.error('Failed to fetch unit tags');
      setUnitTagsOptions([]); // Set empty array on error
    }
  }, [projectId]);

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

  useEffect(() => {
    fetchProjectPhase();
  }, [fetchProjectPhase]);

  useEffect(() => {
    if (!phaseId) {
      setIsLoading(false); // Stop loading if no phaseId
      return;
    }
    setForm(f => ({ ...f, phaseId }));
    setIsLoading(true);
    Promise.all([fetchUnits(), fetchUnitTypes(), fetchUnitTags()])
      .finally(() => setIsLoading(false));
  }, [phaseId, fetchUnits, fetchUnitTypes, fetchUnitTags]);

  // Filtering, sorting, and pagination logic
  const totalPages = Math.ceil(filteredUnits.length / pageSize);
  const paginatedUnits = filteredUnits.slice((page - 1) * pageSize, page * pageSize);

  // Reset page to 1 when search, sort, or pageSize changes
  useEffect(() => {
    setPage(1);
  }, [search, sortField, sortDirection, pageSize]);

  // Clamp page if filtered data shrinks
  useEffect(() => {
    if (page > totalPages && totalPages > 0) setPage(totalPages);
  }, [filteredUnits.length, pageSize, page, totalPages]);

  function openDialog(type: typeof dialogType, u?: UnitDetail) {
    setDialogType(type);
    setSelected(u || null);
    if (type === "edit" && u) {
      setForm({
        ...u,
        unitTypeId: typeof u.unitTypeId === 'object' && u.unitTypeId !== null ? u.unitTypeId.unitTypeId : u.unitTypeId
      });
    } else {
      setForm({ phaseId, unitTags: [], floor: 0, price: 0, gst: 18, unitStatus: "Active" });
    }
    setErrors({});
  }

  function closeDialog() {
    setDialogType(null);
    setSelected(null);
    setForm({ phaseId, unitTags: [], floor: 0, price: 0, gst: 18, unitStatus: "Active" });
    setErrors({});
  }

  function validate() {
    const req: (keyof UnitDetail)[] = [
      "unitId",
      "unitTypeId",
      "tower",
      "floor",
      "apartmentNumber",
      "price",
    ];
    const newErrors: Partial<Record<keyof UnitDetail, string>> = {};
    req.forEach((key) => {
      if (!form[key] && form[key] !== 0) {
        newErrors[key] = "Required";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleAdd() {
    if (!validate()) return;
    setIsLoading(true);
    try {
      await fetch(
        `/api/project/${projectId}/phases/${phaseId}/unit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: 'include',
          body: JSON.stringify(form),
        }
      );
      closeDialog();
      fetchUnits();
      toast.success('Unit added');
    } catch {
      toast.error('Error adding unit');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleEdit() {
    if (!selected || !validate()) return;
    setIsLoading(true);
    try {
      const payload: Partial<UnitDetail> = { ...form };
      delete payload.unitTypeId;
      await fetch(
        `/api/project/${projectId}/phases/${phaseId}/unit/${selected.unitId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: 'include',
          body: JSON.stringify(payload),
        }
      );
      closeDialog();
      fetchUnits();
      toast.success('Unit updated');
    } catch {
      toast.error('Error editing unit');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(unitId: string | number) {
    if (!confirm("Are you sure you want to delete this unit?")) return;
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/project/${projectId}/phases/${phaseId}/unit/${unitId.toString()}`,
        { method: "DELETE", credentials: "include" }
      );
      if (!res.ok) throw new Error(await res.text());
      setUnits(prev => prev.filter(u => u.unitId !== unitId));
      toast.success('Unit deleted');
    } catch  {
      toast.error('Delete failed');
    } finally {
      setIsLoading(false);
    }
  }

  function handleSoftDelete(unitId: string | number) {
    const unit = units.find(u => u.unitId === unitId);
    if (!unit) return;
    
    setConfirmDialog({
      isOpen: true,
      type: 'soft',
      unitId: unitId.toString(),
      unitName: unit.unitId,
      loading: false,
    });
  }

  function handleRecover(unitId: string | number) {
    const unit = units.find(u => u.unitId === unitId);
    if (!unit) return;
    
    setConfirmDialog({
      isOpen: true,
      type: 'recover',
      unitId: unitId.toString(),
      unitName: unit.unitId,
      loading: false,
    });
  }

  const handleConfirmAction = async () => {
    setConfirmDialog(prev => ({ ...prev, loading: true }));
    
    try {
      const { unitId, type } = confirmDialog;
      let body: string | undefined;
      
      if (type === 'soft') {
        body = JSON.stringify({ isVisible: false });
      } else if (type === 'recover') {
        body = JSON.stringify({ isVisible: true });
      }
      
      if (body) {
        const res = await fetch(
          `/api/project/${projectId}/phases/${phaseId}/unit/${unitId}`,
          { 
            method: "PUT", 
            headers: { 'Content-Type': 'application/json' },
            credentials: "include",
            body,
          }
        );
        
        if (!res.ok) throw new Error(await res.text());
        
        if (type === 'soft') {
          setUnits(prev => prev.map(u => u.unitId === unitId ? { ...u, isVisible: false } : u));
          toast.success('Unit hidden successfully');
        } else if (type === 'recover') {
          setUnits(prev => prev.map(u => u.unitId === unitId ? { ...u, isVisible: true } : u));
          toast.success('Unit recovered successfully');
        }
        
        // Refresh data to ensure consistency
        await fetchUnits();
      } else {
        // Handle hard delete
        const res = await fetch(
          `/api/project/${projectId}/phases/${phaseId}/unit/${unitId}`,
          { method: "DELETE", credentials: "include" }
        );
        
        if (!res.ok) throw new Error(await res.text());
        setUnits(prev => prev.filter(u => u.unitId !== unitId));
        toast.success('Unit deleted permanently');
        
        // Refresh data to ensure consistency
        await fetchUnits();
      }
      
      setConfirmDialog({ isOpen: false, type: 'soft', unitId: '', unitName: '', loading: false });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      const action = confirmDialog.type === 'soft' ? 'hide' : confirmDialog.type === 'recover' ? 'recover' : 'delete';
      toast.error(`Failed to ${action} unit: ${errorMessage}`);
      setConfirmDialog(prev => ({ ...prev, loading: false }));
    }
  };

  const handleCloseDialog = () => {
    setConfirmDialog({ isOpen: false, type: 'soft', unitId: '', unitName: '', loading: false });
  };

  function handleFieldChange<K extends keyof UnitDetail>(field: K, value: UnitDetail[K]) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) {
      setErrors((e) => ({ ...e, [field]: undefined }));
    }
  }

  function toggleTag(tag: string) {
    const tags = form.unitTags || [];
    setForm({
      ...form,
      unitTags: tags.includes(tag)
        ? tags.filter((t) => t !== tag)
        : [...tags, tag],
    });
  }

  const handleUnitTypeClick = async (unitTypeId: string) => {
    try {
      setIsUnitTypeLoading(true);
      const res = await fetch(`/api/project/${projectId}/phases/${phaseId}/unit-type/${unitTypeId}?isAdmin=true`);
      const json = await res.json();
      setUnitTypeModalData(json.data);
      setIsUnitTypeModalOpen(true);
    } catch {
      toast.error('Failed to fetch unit type details');
    } finally {
      setIsUnitTypeLoading(false);
    }
  };

  const handleAllocationStateChange = (unit: UnitDetail, newState: string) => {
    setSelectedUnitForAllocation(unit);
    setNewAllocationState(newState);
    setIsAllocationModalOpen(true);
  };

  const confirmAllocationStateChange = async () => {
    if (!selectedUnitForAllocation) return;
    
    setIsUpdatingAllocation(true);
    try {
      const res = await fetch(
        `/api/project/${projectId}/phases/${phaseId}/unit/${selectedUnitForAllocation.unitId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ allocationState: newAllocationState }),
        }
      );
      
      if (!res.ok) throw new Error("Failed to update allocation state");
      
      // Update the unit in the local state
      setUnits(prev => prev.map(unit => 
        unit.unitId === selectedUnitForAllocation.unitId 
          ? { ...unit, allocationState: newAllocationState as "sold" | "allotted" | "available" | "Preferred" | "hold" }
          : unit
      ));
      
      toast.success(`Allocation state changed to ${newAllocationState}`);
      setIsAllocationModalOpen(false);
    } catch {
      toast.error('Failed to update allocation state');
    } finally {
      setIsUpdatingAllocation(false);
    }
  };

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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Unit Management</h1>
                <p className="text-gray-600 mt-1">Manage individual units within the current phase</p>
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
              Add Unit
            </Button>
          </div>
        </div>

        {/* Search, Sort */}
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
                placeholder="Search by Unit ID, Unit Type ID, Tower, Apartment, or Allocation State..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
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
              <Select value={sortField} onValueChange={v => setSortField(v as keyof UnitDetail)}>
                <SelectTrigger className="w-[150px] border-gray-200 focus:ring-blue-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unitId">Unit ID</SelectItem>
                  <SelectItem value="unitTypeId">Unit Type ID</SelectItem>
                  <SelectItem value="tower">Tower</SelectItem>
                  <SelectItem value="apartmentNumber">Apartment</SelectItem>
                  <SelectItem value="price">Price</SelectItem>
                  <SelectItem value="allocationState">Allocation State</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortDirection} onValueChange={v => setSortDirection(v as 'asc' | 'desc')}>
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
        {units.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    <p className="text-sm font-semibold text-blue-700">Total Units</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{units.length}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl p-6 border border-green-200/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <p className="text-sm font-semibold text-green-700">Available</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{units.filter(u => u.unitStatus === 'Active').length}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-amber-100 rounded-xl p-6 border border-orange-200/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                    <p className="text-sm font-semibold text-orange-700">Unit Types</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{unitTypes.length}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-violet-100 rounded-xl p-6 border border-purple-200/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                    <p className="text-sm font-semibold text-purple-700">Avg. Price</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">₹{Math.round(units.reduce((sum, u) => sum + (typeof u.price === 'number' ? u.price : parseFloat(u.price) || 0), 0) / units.length / 100000 * 100000).toLocaleString('en-IN')}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Table or Empty */}
        {isLoading ? (
          <Card className="p-8"><TableSkeleton /></Card>
        ) : paginatedUnits.length === 0 ? (
          <Card className="flex flex-col items-center justify-center p-12 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No units found</h3>
            <p className="text-gray-600 mb-6 max-w-sm">Start building your inventory by adding individual units to this phase. Each unit represents a specific apartment or space.</p>
            <Button onClick={() => openDialog("add")} className="bg-blue-600 hover:bg-blue-700">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add First Unit
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
          <UnitTable
  units={paginatedUnits}
  openDialog={(action, unit) => openDialog(action, unit as UnitDetail)}
  handleDelete={handleDelete}
  handleSoftDelete={handleSoftDelete}
  handleRecover={handleRecover}
  onUnitTypeClick={handleUnitTypeClick}
  onAllocationStateChange={handleAllocationStateChange}
/>
            {(totalPages > 1 || filteredUnits.length > 0) && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-6 py-4 border-t border-gray-200 bg-gray-50/30 gap-4">
                {/* Results Info */}
                <div className="text-sm text-gray-600">
                  <div className="flex flex-wrap items-center gap-1">
                    <span>Showing</span>
                    <span className="font-medium">{filteredUnits.length === 0 ? 0 : ((page - 1) * pageSize) + 1}</span>
                    <span>to</span>
                    <span className="font-medium">{Math.min(page * pageSize, filteredUnits.length)}</span>
                    <span>of</span>
                    <span className="font-medium">{filteredUnits.length}</span>
                    <span>units</span>
                  </div>
                  {(search.trim() || sortField !== 'unitId' || sortDirection !== 'asc') && (
                    <div className="mt-1 text-xs text-gray-500">
                      Filtered by: {[
                        search.trim() ? `"${search.trim()}"` : null,
                        sortField !== 'unitId' ? `sorted by ${sortField}` : null
                      ].filter(Boolean).join(", ")}
                    </div>
                  )}
                </div>

                {/* Pagination Navigation */}
                <div className="flex items-center gap-2">
                  {/* First and Previous */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => setPage(1)}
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
                      disabled={page === 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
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
                      let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2));
                      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
                      
                      if (endPage - startPage + 1 < maxVisiblePages) {
                        startPage = Math.max(1, endPage - maxVisiblePages + 1);
                      }

                      if (startPage > 1) {
                        pages.push(
                          <Button
                            key={1}
                            variant={1 === page ? "default" : "outline"}
                            size="sm"
                            onClick={() => setPage(1)}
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
                            variant={i === page ? "default" : "outline"}
                            size="sm"
                            onClick={() => setPage(i)}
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
                            variant={totalPages === page ? "default" : "outline"}
                            size="sm"
                            onClick={() => setPage(totalPages)}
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
                      disabled={page === totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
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
                      disabled={page === totalPages}
                      onClick={() => setPage(totalPages)}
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
                        const newTotalPages = Math.ceil(filteredUnits.length / newPageSize);
                        const newPage = Math.min(page, newTotalPages);
                        setPage(newPage);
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
            )}
          </div>
        )}

        {/* Dialog */}
        <UnitDialog
          dialogType={dialogType}
          closeDialog={closeDialog}
          form={form}
          errors={errors}
          phaseId={phaseId}
          unitTypes={unitTypes}
          unitTagsOptions={unitTagsOptions}
          isLoading={isLoading}
          handleFieldChange={handleFieldChange}
          toggleTag={toggleTag}
          handleAdd={handleAdd}
          handleEdit={handleEdit}
          selected={selected}
          onNavigateToUnitTag={() => router.push(`/admin/dashboard/${projectId}/UnitTag`)}
        />

        {/* Unit Type Modal */}
        <Dialog open={isUnitTypeModalOpen} onOpenChange={setIsUnitTypeModalOpen}>
          <DialogPortal>
            <DialogOverlay className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50" />
            <DialogContent className="bg-white rounded-lg p-6 max-w-4xl mx-auto max-h-[90vh] overflow-y-auto z-50">
              <div className="flex items-center justify-between mb-6">
                <DialogTitle className="text-2xl font-semibold text-gray-900">Unit Type Details</DialogTitle>
              </div>
              
              {isUnitTypeLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-600">Loading unit type details...</span>
                </div>
              ) : unitTypeModalData && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">Unit Type ID</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                          <p className="text-gray-900 font-mono">{unitTypeModalData.unitTypeId}</p>
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">Unit Name</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                          <p className="text-gray-900">{unitTypeModalData.label}</p>
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">BHK Configuration</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                          <p className="text-gray-900">{unitTypeModalData.bhk} BHK</p>
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">Study Rooms</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                          <p className="text-gray-900">{unitTypeModalData.studyRooms || 0}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">Carpet Area</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                          <p className="text-gray-900">{unitTypeModalData.carpetArea} sq ft</p>
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">Build-up Area</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                          <p className="text-gray-900">{unitTypeModalData.builtUpArea} sq ft</p>
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">Saleable Area</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                          <p className="text-gray-900">{unitTypeModalData.saleableArea} sq ft</p>
                        </div>
                      </div>
                      
                      {unitTypeModalData.toilets && unitTypeModalData.toilets.length > 0 && (
                        <div>
                          <label className="text-sm font-medium text-gray-700 block mb-1">Toilets</label>
                          <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                            <p className="text-gray-900">{unitTypeModalData.toilets.join(', ')}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Images */}
                  {(unitTypeModalData.floorPlan || unitTypeModalData.isometricView) && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-gray-900">Floor Plans & Views</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {unitTypeModalData.floorPlan && (
                          <div>
                            <label className="text-sm font-medium text-gray-700 block mb-2">Floor Plan</label>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                              src={unitTypeModalData.floorPlan} 
                              alt="Floor Plan" 
                              width={800}
                              height={600}
                              className="w-full h-auto rounded-lg border border-gray-200"
                            />
                          </div>
                        )}
                        {unitTypeModalData.isometricView && (
                          <div>
                            <label className="text-sm font-medium text-gray-700 block mb-2">Isometric View</label>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                              src={unitTypeModalData.isometricView} 
                              alt="Isometric View" 
                              width={800}
                              height={600}
                              className="w-full h-auto rounded-lg border border-gray-200"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </DialogContent>
          </DialogPortal>
        </Dialog>

        {/* Allocation State Change Confirmation Modal */}
        <Dialog open={isAllocationModalOpen} onOpenChange={setIsAllocationModalOpen}>
          <DialogPortal>
            <DialogOverlay className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50" />
            <DialogContent className="bg-white rounded-lg p-6 max-w-md mx-auto z-50">
              <div className="flex items-center justify-between mb-4">
                <DialogTitle className="text-xl font-semibold text-gray-900">Change Allocation State</DialogTitle>

              </div>
              
              {selectedUnitForAllocation && (
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Do you want to change the allocation state for unit{' '}
                    <span className="font-mono font-medium text-gray-900">{selectedUnitForAllocation.unitId}</span>{' '}
                    from{' '}
                    <span className="font-medium capitalize text-gray-900">
                      {selectedUnitForAllocation.allocationState || 'Unknown'}
                    </span>{' '}
                    to{' '}
                    <span className="font-medium capitalize text-gray-900">{newAllocationState}</span>?
                  </p>
                  
                  <div className="flex justify-end gap-3 pt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setIsAllocationModalOpen(false)}
                      disabled={isUpdatingAllocation}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={confirmAllocationStateChange}
                      disabled={isUpdatingAllocation}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {isUpdatingAllocation ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Updating...
                        </>
                      ) : (
                        'Confirm Change'
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </DialogPortal>
        </Dialog>

        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          onClose={handleCloseDialog}
          onConfirm={handleConfirmAction}
          title={
            confirmDialog.type === 'soft' ? 'Soft Delete Unit' : 
            confirmDialog.type === 'recover' ? 'Recover Unit' : 
            'Hard Delete Unit'
          }
          message={
            confirmDialog.type === 'soft'
              ? `Are you sure you want to hide unit "${confirmDialog.unitName}"? This will make it invisible but can be recovered later.`
              : confirmDialog.type === 'recover'
              ? `Are you sure you want to recover unit "${confirmDialog.unitName}"? This will make it visible again.`
              : `Are you sure you want to permanently delete unit "${confirmDialog.unitName}"? This action cannot be undone.`
          }
          confirmText={
            confirmDialog.type === 'soft' ? 'Hide Unit' : 
            confirmDialog.type === 'recover' ? 'Recover Unit' : 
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