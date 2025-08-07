"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { toast, Toaster } from 'sonner';
import { Phase, ApiPhase } from '@/types/Phase';
import { useBooking } from "@/app/context/BookingContext";
import PhaseTable from './components/PhaseTable';
import PhaseDialog from './components/PhaseDialog';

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

export default function PhaseInfoPage() {
  const { projectId } = useParams();
  const [phases, setPhases] = useState<Phase[]>([]);
  const [currentPhaseId, setCurrentPhaseId] = useState<string>();
  const [pendingPhaseId, setPendingPhaseId] = useState<string>();
  const [dialogType, setDialogType] = useState<'add' | 'view' | 'edit' | null>(null);
  const [selectedPhase, setSelectedPhase] = useState<Phase | null>(null);
  const [form, setForm] = useState<Partial<Phase>>({});
  const [errors, setErrors] = useState<Partial<Record<keyof Phase, string>>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<keyof Phase>('label');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [pageSize, setPageSize] = useState(5);
  const { booking, setBooking } = useBooking();

  // Fetch phases
  const fetchPhases = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/project/${projectId}/phases?isAdmin=true`, { credentials: 'include' });
      const json = await res.json();
      const data: Phase[] = (json.data as ApiPhase[]).map(p => ({
        label:       p.name,
        id:          p.phaseId,
        reraId:      p.reraId,
        startDate:   p.lotteryStartDate ? p.lotteryStartDate.slice(0, 10): '',
        endDate:     p.lotteryEndDate ? p.lotteryEndDate.slice(0, 10) : '',
        description: p.description,
        totalUnits:  p.totalUnits,
        activeUnits: p.activeUnits,
        isVisible:   p.isVisible !== false, // Default to true if not specified
      }));
      setPhases(data);
    } catch  {
      toast.error('Failed to fetch phases');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchPhases();
  }, [projectId, fetchPhases]);

  // Set current phase from booking context when phases are loaded
  useEffect(() => {
    if (phases.length > 0 && booking?.phaseId) {
      setCurrentPhaseId(booking.phaseId);
    }
  }, [phases, booking?.phaseId]);

  function openDialog(type: 'add' | 'view' | 'edit', phase?: Phase) {
    setDialogType(type);
    setSelectedPhase(phase || null);
    setForm(phase ? { ...phase } : {});
    setErrors({});
  }

  function closeDialog() {
    setDialogType(null);
    setForm({});
    setErrors({});
  }

  function validate() {
    const errs: Partial<Record<keyof Phase, string>> = {};
    ['label', 'startDate', 'endDate'].forEach((k) => {
      if (!form[k as keyof Phase]) errs[k as keyof Phase] = 'Required';
    });
    if (dialogType === 'add') {
      if (!form.reraId) errs.reraId = 'Required';
      if (form.label && phases.some((p) => p.label === form.label)) {
        errs.label = 'Phase name must be unique';
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleDelete(phaseId: string) {
    if (!projectId) return;
    const ok = confirm('Are you sure you want to delete this phase?');
    if (!ok) return;
    setActionLoading(true);
    try {
      const res = await fetch(
        `/api/project/${projectId}/phases?phaseId=${phaseId}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      );
      if (!res.ok) throw new Error('Delete failed');
      setPhases(prev => prev.filter(p => p.id !== phaseId));
      toast.success('Phase deleted');
    } catch  {
      toast.error('Unable to delete phase.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSoftDelete(phaseId: string) {
    if (!projectId) return;
    setActionLoading(true);
    try {
      const res = await fetch(
        `/api/project/${projectId}/phases?phaseId=${phaseId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ isVisible: false }),
        }
      );
      if (!res.ok) throw new Error('Soft delete failed');
      setPhases(prev => prev.map(p => p.id === phaseId ? { ...p, isVisible: false } : p));
      toast.success('Phase soft deleted');
    } catch  {
      toast.error('Unable to soft delete phase.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleRecover(phaseId: string) {
    if (!projectId) return;
    setActionLoading(true);
    try {
      const res = await fetch(
        `/api/project/${projectId}/phases?phaseId=${phaseId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ isVisible: true }),
        }
      );
      if (!res.ok) throw new Error('Recover failed');
      setPhases(prev => prev.map(p => p.id === phaseId ? { ...p, isVisible: true } : p));
      toast.success('Phase recovered');
    } catch  {
      toast.error('Unable to recover phase.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSave() {
    if (!validate() || !projectId) return;
    setActionLoading(true);
    const payload = {
      name: form.label,
      description: form.description || '',
      reraId: form.reraId,
      lotteryStartDate: form.startDate,
      lotteryEndDate: form.endDate,
    };
    try {
      if (dialogType === 'add') {
        await fetch(`/api/project/${projectId}/phases`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        closeDialog();
        await fetchPhases();
        toast.success('Phase added');
      } else if (dialogType === 'edit' && selectedPhase) {
        await fetch(`/api/project/${projectId}/phases?phaseId=${selectedPhase.id}`, {
          method: 'PUT',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        setPhases((prev) =>
          prev.map((p) =>
            p.id === selectedPhase.id ? { ...p, ...(form as Phase) } : p
          )
        );
        closeDialog();
        toast.success('Phase updated');
      }
    } catch  {
      toast.error('Failed to save phase');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSaveCurrent() {
    if (!pendingPhaseId || !projectId) return;
    setActionLoading(true);
    setBooking({
      projectId: "",
      phaseId:  pendingPhaseId,
      unitTypeId: "",
      unitId:     "",
    });
    try {
      const res = await fetch(`/api/project/${projectId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPhase: pendingPhaseId }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error('Failed to update current phase');
        return;
      }
      setCurrentPhaseId(json.data.currentPhase);
      setPendingPhaseId(undefined);
      toast.success('Current phase updated!');
    } catch  {
      toast.error('Network error when updating phase');
    } finally {
      setActionLoading(false);
    }
  }

  // Search, sort, and pagination logic
  const filteredPhases = useMemo(() => {
    let data = [...phases];
    if (search) {
      data = data.filter((p) =>
        p.label.toLowerCase().includes(search.toLowerCase()) ||
        (p.reraId && p.reraId.toLowerCase().includes(search.toLowerCase()))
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
  }, [phases, search, sortField, sortDirection]);

  const totalPages = Math.ceil(filteredPhases.length / pageSize);
  const paginatedPhases = filteredPhases.slice((currentPage - 1) * pageSize, currentPage * pageSize);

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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Phase Management</h1>
                <p className="text-gray-600 mt-1">Manage project phases and their configurations</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              {phases.length > 0 && (
                <div className="flex items-center space-x-2">
                  <Label className="whitespace-nowrap text-sm font-medium">Current Phase</Label>
                  <Select value={pendingPhaseId || currentPhaseId || "Select current phase "}
                    onValueChange={setPendingPhaseId}
                  >
                    <SelectTrigger className="w-[220px]">
                      <SelectValue placeholder="Select current phase" />
                    </SelectTrigger>
                    <SelectContent>
                      {phases.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {pendingPhaseId && (
                    <Button size="sm" onClick={handleSaveCurrent} className="bg-green-600 hover:bg-green-700" disabled={actionLoading}>
                      {actionLoading ? 'Saving...' : 'Save'}
                    </Button>
                  )}
                </div>
              )}
              <Button 
                variant="default" 
                onClick={() => openDialog('add')} 
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Phase
              </Button>
            </div>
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
                placeholder="Search by name or RERA ID..."
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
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
              <Select value={sortField} onValueChange={v => setSortField(v as keyof Phase)}>
                <SelectTrigger className="w-[150px] border-gray-200 focus:ring-blue-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="label">Name</SelectItem>
                  <SelectItem value="startDate">Start Date</SelectItem>
                  <SelectItem value="endDate">End Date</SelectItem>
                  <SelectItem value="reraId">RERA ID</SelectItem>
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
        {phases.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    <p className="text-sm font-semibold text-blue-700">Total Phases</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{phases.length}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl p-6 border border-green-200/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <p className="text-sm font-semibold text-green-700">Total Units</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{phases.reduce((sum, p) => sum + (p.totalUnits || 0), 0)}</p>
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
                    <p className="text-sm font-semibold text-orange-700">Active Units</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{phases.reduce((sum, p) => sum + (p.activeUnits || 0), 0)}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Table or Empty */}
        {loading ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            <TableSkeleton />
          </div>
        ) : filteredPhases.length === 0 ? (
          <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-xl border border-gray-200/50 p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {search ? 'No matching phases found' : 'No phases created yet'}
              </h3>
              <p className="text-gray-600 mb-8 leading-relaxed">
                {search 
                  ? `No phases match "${search}". Try adjusting your search terms.`
                  : 'Get started by creating your first project phase. Phases help organize and manage different stages of your project.'
                }
              </p>
              {!search && (
                <Button 
                  onClick={() => openDialog('add')} 
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Create First Phase
                </Button>
              )}
              {search && (
                <Button 
                  onClick={() => setSearch('')}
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
          <PhaseTable
  phases={paginatedPhases}
  openDialog={openDialog}
  handleDelete={handleDelete}
  handleSoftDelete={handleSoftDelete}
  handleRecover={handleRecover}
/>
            {(totalPages > 1 || filteredPhases.length > 0) && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-6 py-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                {/* Results Info */}
                <div className="text-sm text-gray-600">
                  <div className="flex flex-wrap items-center gap-1">
                    <span>Showing</span>
                    <span className="font-medium">{filteredPhases.length === 0 ? 0 : ((currentPage - 1) * pageSize) + 1}</span>
                    <span>to</span>
                    <span className="font-medium">{Math.min(currentPage * pageSize, filteredPhases.length)}</span>
                    <span>of</span>
                    <span className="font-medium">{filteredPhases.length}</span>
                    <span>phases</span>
                  </div>
                  {(search.trim() || sortField !== 'label' || sortDirection !== 'asc') && (
                    <div className="mt-1 text-xs text-gray-500">
                      Filtered by: {[
                        search.trim() ? `"${search.trim()}"` : null,
                        sortField !== 'label' ? `sorted by ${sortField}` : null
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
                        const newTotalPages = Math.ceil(filteredPhases.length / newPageSize);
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
        <PhaseDialog
          dialogType={dialogType}
          selectedPhase={selectedPhase}
          form={form}
          errors={errors}
          closeDialog={closeDialog}
          handleSave={handleSave}
          setForm={setForm}
        />
      </div>
    </div>
  );
}