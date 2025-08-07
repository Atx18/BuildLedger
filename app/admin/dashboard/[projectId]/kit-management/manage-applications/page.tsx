"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "sonner";

// App Components
import ApplicationViewEditModal from "@/components/ui/ApplicationViewEditModal";
import ApplicationFormPrintLayout from "@/components/ApplicationFormPrintLayout";
import { Toaster } from "@/components/ui/sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

// Context and Types
import { useAuth } from "@/app/context/AuthContext";
import { ApplicationKitAPI, UpdateApplicationInput, PhaseAPI, AuditTrailEntry } from "@/types/ApplicationKit";
import { ApplicationState } from "@/schemas/config/enums";
import { APPLICATION_STATUS_OPTIONS } from "@/schemas/config/enums";

// Local Components
import { ApplicationFilters } from "./components/ApplicationFilters";
import { ApplicationTable } from "./components/ApplicationTable";
import { ApplicationPagination } from "./components/ApplicationPagination";
import { AuditTrailModal } from "./components/AuditTrailModal";

// Hooks
import { useApplications } from "@/hooks/useApplications";

// Utils
import { handlePrintApplications, handleDownloadPDF } from "@/lib/applicationPrintUtils";

export default function ManageApplicationsPage() {
  const { session } = useAuth();
  const params = useParams();
  const searchParams = useSearchParams();
  
  const projectId = useMemo(() => 
    typeof params.projectId === "string" 
      ? params.projectId 
      : Array.isArray(params.projectId) 
      ? params.projectId[0] 
      : undefined
  , [params.projectId]);
  
  const generationBatchId = searchParams.get("generationBatchId");
  
  // State management
  const [viewData, setViewData] = useState<ApplicationKitAPI | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"view" | "edit">("view");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPhase, setCurrentPhase] = useState<string | null>(null);
  const [phases, setPhases] = useState<{ id: string; label: string }[]>([]);
  const [selectedPhase, setSelectedPhase] = useState<string | null>(null);
  const [selectedMode, setSelectedMode] = useState<string>("all");
  const [sortField, setSortField] = useState<string>('updatedAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedBrokers, setSelectedBrokers] = useState<string[]>([]);
  
  // Audit Trail Modal State
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyData, setHistoryData] = useState<AuditTrailEntry[]>([]);
  const [historyError, setHistoryError] = useState("");
  
  // Confirmation Dialog State
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: 'soft' | 'hard' | 'recover';
    applicationId: string;
    applicationName: string;
    loading: boolean;
  }>({
    isOpen: false,
    type: 'soft',
    applicationId: '',
    applicationName: '',
    loading: false,
  });
  
  // Custom hook for applications with pagination
  const { applications, loading, error, totalCount, totalPages: apiTotalPages } = useApplications(
    projectId, 
    selectedPhase, 
    generationBatchId, 
    currentPhase, 
    page, 
    pageSize, 
    sortField, 
    sortDirection, 
    searchQuery, 
    selectedStatuses, 
    selectedBrokers, 
    selectedMode
  );
  
  // Local state for applications to allow real-time updates
  const [localApplications, setLocalApplications] = useState<ApplicationKitAPI[]>([]);

  // Update local applications when fetched applications change
  useEffect(() => {
    setLocalApplications(applications);
  }, [applications]);
  
  // Memoized calculations with filtering
  const applicationsArray = useMemo(() => Array.isArray(localApplications) ? localApplications : [], [localApplications]);
  
  // State for filter options
  const [availableStatuses, setAvailableStatuses] = useState<string[]>([]);
  const [availableBrokers, setAvailableBrokers] = useState<string[]>([]);
  const [filterOptionsLoading, setFilterOptionsLoading] = useState(false);

  // Fetch filter options independently of applications data
  const fetchFilterOptions = useCallback(async () => {
    if (!projectId) return;
    
    setFilterOptionsLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('projectId', projectId);
      if (selectedPhase && selectedPhase !== "all") {
        params.append('phaseId', selectedPhase);
      }
      
      const res = await fetch(`/api/applications/filter-options?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch filter options");
      
      const data = await res.json();
      setAvailableStatuses(data.data?.statuses || []);
      setAvailableBrokers(data.data?.brokerNames || []);
    } catch (error) {
      console.error("Error fetching filter options:", error);
      setAvailableStatuses([]);
      setAvailableBrokers([]);
    } finally {
      setFilterOptionsLoading(false);
    }
  }, [projectId, selectedPhase]);
  
  // For server-side pagination, we use the applications directly from API
  // Client-side filtering only needed for offline generation mode
  const filteredApplications = useMemo(() => {
    let filtered = applicationsArray;
    
    // Apply client-side filters only for generation batch mode (offline applications)
    if (generationBatchId) {
      // Apply client-side search filter for offline mode
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        filtered = filtered.filter(app => {
          const applicationId = (app.applicationId || app._id || '').toLowerCase();
          return applicationId.includes(query);
        });
      }
      
      // Apply client-side filters for offline mode
      if (selectedMode !== "all") {
        filtered = filtered.filter(app => app.mode === selectedMode);
      }
      
      if (selectedStatuses.length > 0) {
        filtered = filtered.filter(app => selectedStatuses.includes(app.status || ''));
      }
      
      if (selectedBrokers.length > 0) {
        filtered = filtered.filter(app => selectedBrokers.includes(app.broker?.name || ''));
      }
    }
    
    return filtered;
  }, [applicationsArray, searchQuery, selectedBrokers, selectedStatuses, selectedMode, generationBatchId]);
  
  // For server-side pagination, use applications directly
  const pagedApplications = generationBatchId ? 
    filteredApplications.slice((page - 1) * pageSize, page * pageSize) : 
    filteredApplications;
  
  // Use API total pages for server-side pagination, calculate for client-side
  const totalPages = generationBatchId ? 
    Math.ceil(filteredApplications.length / pageSize) || 1 : 
    apiTotalPages;
    
  const displayTotalCount = generationBatchId ? filteredApplications.length : totalCount;

  // Handle status updates
  const handleStatusUpdate = useCallback((appId: string, newStatus: string) => {
    setLocalApplications(prev => 
      prev.map(app => 
        app._id === appId ? { 
          ...app, 
          status: newStatus,
          updatedAt: new Date().toISOString(),
          auditTrail: [
            ...(app.auditTrail || []),
            {
              status: newStatus,
              timestamp: new Date().toISOString(),
              actor: {
                userId: session?.user?.id || '',
                name: session?.user?.name || 'User',
                role: session?.user?.role || 'admin'
              },
              notes: `Status changed to ${APPLICATION_STATUS_OPTIONS.find(opt => opt.value === newStatus)?.label || newStatus}`
            }
          ]
        } : app
      )
    );
  }, [session]);

  // Handle sorting
  const handleSort = useCallback((field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  }, [sortField]);

  // Optimized handlers
  const handleViewHistory = useCallback(async (applicationId: string) => {
    setHistoryOpen(true);
    setHistoryLoading(true);
    setHistoryError("");
    setHistoryData([]);
    try {
      const res = await fetch(`/api/application-form?id=${applicationId}`);
      if (!res.ok) throw new Error("Failed to fetch audit trail");
      const json = await res.json();
      setHistoryData(json.data?.auditTrail || []);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setHistoryError(errorMessage);
      toast.error(`Failed to fetch audit trail: ${errorMessage}`);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  // Optimized fetch functions
  const fetchProject = useCallback(async () => {
    if (!projectId) return;
    try {
      const res = await fetch(`/api/project/${projectId}`);
      const json = await res.json();
      setCurrentPhase(json.data?.currentPhase || null);
    } catch {
      setCurrentPhase(null);
      toast.error("Failed to fetch project information");
    }
  }, [projectId]);

  const fetchPhases = useCallback(async () => {
    if (!projectId) return;
    try {
      const res = await fetch(`/api/project/${projectId}/phases`);
      const json = await res.json();
      const data = (json.data || []).map((p: PhaseAPI) => ({
        id: p.phaseId || p.id || "",
        label: p.name || p.label || p.phaseId || p.id || "",
      }));
      setPhases(data);
    } catch {
      setPhases([]);
      toast.error("Failed to fetch phases");
    }
  }, [projectId]);

  // Effects
  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  useEffect(() => {
    fetchPhases();
  }, [fetchPhases]);

  useEffect(() => {
    if (currentPhase && phases.length > 0 && selectedPhase === null) {
      setSelectedPhase(currentPhase);
    }
  }, [currentPhase, phases, selectedPhase]);

  useEffect(() => {
    fetchFilterOptions();
  }, [fetchFilterOptions]);

  // Modal handlers
  const handleView = useCallback(async (applicationId: string) => {
    try {
      const res = await fetch(`/api/applications/${applicationId}`);
      if (!res.ok) throw new Error("Failed to fetch application");
      const data = await res.json();
      setViewData(data.data || data);
      setModalMode("view");
      setViewOpen(true);
    } catch (error) {
      console.error("Error fetching application:", error);
      toast.error("Failed to fetch application details");
    }
  }, []);

  const handleEdit = useCallback(async (applicationId: string) => {
    try {
      const res = await fetch(`/api/applications/${applicationId}`);
      if (!res.ok) throw new Error("Failed to fetch application");
      const data = await res.json();
      setViewData(data.data || data);
      setModalMode("edit");
      setViewOpen(true);
    } catch (error) {
      console.error("Error fetching application:", error);
      toast.error("Failed to fetch application details");
    }
  }, []);

  const handleSaveEdit = useCallback(async (updated: ApplicationKitAPI) => {
    try {
      const updatePayload: UpdateApplicationInput = {
        formData: updated.formData?.map(section => ({
          sectionName: section.sectionName,
          subsection: section.subsection || '',
          formId: typeof section.formId === 'object' && section.formId?._id 
            ? section.formId._id 
            : typeof section.formId === 'string' 
              ? section.formId 
              : '',
          data: section.data || {},
          required: section.required || false
        })) || [],
        status: updated.status as ApplicationState,
        notes: "Application updated via admin interface"
      };

      const res = await fetch(`/api/applications/${updated._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatePayload),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || data.message || "Failed to update application");
      }
      
      setLocalApplications(prev => 
        prev.map(app => 
          app._id === updated._id ? { 
            ...app, 
            ...updated,
            updatedAt: new Date().toISOString()
          } : app
        )
      );
      
      setViewOpen(false);
      toast.success("Application updated successfully");
    } catch (error) {
      console.error("Error updating application:", error);
      toast.error(error instanceof Error ? error.message : "Failed to update application");
    }
  }, []);

  // Selection handlers
  const handleSelectAll = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedIds(e.target.checked ? pagedApplications.map((a) => a._id) : []);
  }, [pagedApplications]);

  const handleSelect = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  }, []);

  // Print handlers
  const handlePrint = useCallback(() => {
    handlePrintApplications(selectedIds);
  }, [selectedIds]);

  const handleDownloadPDFClick = useCallback(async () => {
    await handleDownloadPDF(selectedIds);
  }, [selectedIds]);

  // Delete handlers
  const handleDelete = useCallback(async (applicationId: string) => {
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete application");
      
      setLocalApplications(prev => prev.filter(app => app._id !== applicationId));
      toast.success("Application deleted successfully");
    } catch (error) {
      console.error("Error deleting application:", error);
      toast.error("Failed to delete application");
    }
  }, []);

  const handleSoftDelete = useCallback((applicationId: string) => {
    const application = localApplications.find(app => app._id === applicationId);
    if (!application) return;
    
    setConfirmDialog({
      isOpen: true,
      type: 'soft',
      applicationId,
      applicationName: application.applicationId,
      loading: false,
    });
  }, [localApplications]);

  const handleRecover = useCallback((applicationId: string) => {
    const application = localApplications.find(app => app._id === applicationId);
    if (!application) return;
    
    setConfirmDialog({
      isOpen: true,
      type: 'recover',
      applicationId,
      applicationName: application.applicationId,
      loading: false,
    });
  }, [localApplications]);

  const handleConfirmAction = useCallback(async () => {
    setConfirmDialog(prev => ({ ...prev, loading: true }));
    
    try {
      const { applicationId, type } = confirmDialog;
      let body: string | undefined;
      
      if (type === 'soft') {
        body = JSON.stringify({ isVisible: false });
      } else if (type === 'recover') {
        body = JSON.stringify({ isVisible: true });
      }
      
      if (body) {
        const res = await fetch(`/api/applications/${applicationId}?isAdmin=true`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body,
        });
        
        if (!res.ok) throw new Error(await res.text());
        
        if (type === 'soft') {
          setLocalApplications(prev => 
            prev.map(app => 
              app._id === applicationId ? { ...app, isVisible: false } : app
            )
          );
          toast.success("Application hidden successfully");
        } else if (type === 'recover') {
          setLocalApplications(prev => 
            prev.map(app => 
              app._id === applicationId ? { ...app, isVisible: true } : app
            )
          );
          toast.success("Application recovered successfully");
        }
      } else {
        // Handle hard delete
        const res = await fetch(`/api/applications/${applicationId}?isAdmin=true`, {
          method: "DELETE",
        });
        
        if (!res.ok) throw new Error(await res.text());
        setLocalApplications(prev => prev.filter(app => app._id !== applicationId));
        toast.success("Application deleted permanently");
      }
      
      setConfirmDialog({ isOpen: false, type: 'soft', applicationId: '', applicationName: '', loading: false });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      const action = confirmDialog.type === 'soft' ? 'hide' : confirmDialog.type === 'recover' ? 'recover' : 'delete';
      toast.error(`Failed to ${action} application: ${errorMessage}`);
      setConfirmDialog(prev => ({ ...prev, loading: false }));
    }
  }, [confirmDialog]);

  const handleCloseDialog = useCallback(() => {
    setConfirmDialog({ isOpen: false, type: 'soft', applicationId: '', applicationName: '', loading: false });
  }, []);

  return (
    <>
      <Toaster position="top-right" />
      <div className="@container/main flex flex-1 flex-col gap-2 overflow-hidden">
        <div className="flex flex-col gap-4 py-2 md:gap-6 md:py-4">
          {/* Filters */}
          <ApplicationFilters
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedPhase={selectedPhase}
            setSelectedPhase={setSelectedPhase}
            phases={phases}
            selectedMode={selectedMode}
            setSelectedMode={setSelectedMode}
            selectedStatuses={selectedStatuses}
            setSelectedStatuses={setSelectedStatuses}
            selectedBrokers={selectedBrokers}
            setSelectedBrokers={setSelectedBrokers}
            availableStatuses={availableStatuses}
            availableBrokers={availableBrokers}
            filterOptionsLoading={filterOptionsLoading}
            setPage={setPage}
            selectedIds={selectedIds}
            onPrint={handlePrint}
            onDownloadPDF={handleDownloadPDFClick}
          />

          {/* Table */}
          <ApplicationTable
            applications={pagedApplications}
            loading={loading}
            error={error}
            selectedIds={selectedIds}
            onSelectAll={handleSelectAll}
            onSelect={handleSelect}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            session={session}
            onStatusUpdate={handleStatusUpdate}
            onView={handleView}
            onEdit={handleEdit}
            onViewHistory={handleViewHistory}
            onDelete={handleDelete}
            onSoftDelete={handleSoftDelete}
            onRecover={handleRecover}
          />

          {/* Pagination */}
          <ApplicationPagination
            page={page}
            setPage={setPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            totalPages={totalPages}
            displayTotalCount={displayTotalCount}
            filteredApplicationsLength={filteredApplications.length}
            generationBatchId={generationBatchId}
            selectedMode={selectedMode}
            searchQuery={searchQuery}
            selectedStatuses={selectedStatuses}
            selectedBrokers={selectedBrokers}
          />
        </div>
      </div>

      {/* Hidden print layouts */}
      <div style={{ display: "none" }}>
        {selectedIds.map((id) => {
          const app = applicationsArray.find((a) => a._id === id);
          return (
            <div id={`print-layout-${id}`} key={id}>
              <ApplicationFormPrintLayout application={app || {_id: "", applicationId: "", projectId: { name: "" }, phaseId: { name: "" }, unitId: { unitId: "" }, applicationType: "", status: "", mode: "", individualForm: [], corporateForm: []} as ApplicationKitAPI} />
            </div>
          );
        })}
      </div>

      {/* Application View/Edit Modal */}
      <ApplicationViewEditModal
        open={viewOpen}
        mode={modalMode}
        data={viewData}
        onClose={() => setViewOpen(false)}
        onSave={
          modalMode === "edit"
            ? (updated: ApplicationKitAPI) => {
                handleSaveEdit(updated);
              }
            : undefined
        }
      />

      {/* Audit Trail Modal */}
      <AuditTrailModal
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        loading={historyLoading}
        error={historyError}
        auditTrail={historyData}
      />

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmAction}
        title={
          confirmDialog.type === 'soft' ? 'Soft Delete Application' : 
          confirmDialog.type === 'recover' ? 'Recover Application' : 
          'Hard Delete Application'
        }
        message={
          confirmDialog.type === 'soft'
            ? `Are you sure you want to hide application "${confirmDialog.applicationName}"? This will make it invisible but can be recovered later.`
            : confirmDialog.type === 'recover'
            ? `Are you sure you want to recover application "${confirmDialog.applicationName}"? This will make it visible again.`
            : `Are you sure you want to permanently delete application "${confirmDialog.applicationName}"? This action cannot be undone.`
        }
        confirmText={
          confirmDialog.type === 'soft' ? 'Hide Application' : 
          confirmDialog.type === 'recover' ? 'Recover Application' : 
          'Delete Forever'
        }
        variant={
          confirmDialog.type === 'soft' ? 'warning' : 
          confirmDialog.type === 'recover' ? 'default' : 
          'destructive'
        }
        loading={confirmDialog.loading}
      />
    </>
  );
}