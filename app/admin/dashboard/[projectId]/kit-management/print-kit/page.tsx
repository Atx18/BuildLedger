"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog as AppDialog,
  DialogContent as AppDialogContent,
  DialogTitle as AppDialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { useParams } from "next/navigation";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { ApplicationKitAPI } from "@/types/ApplicationKit";
import { Copy, Package, Plus } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/skeleton";

interface Broker {
  name?: string;
  companyName?: string;
  registrationId?: string;
}

interface OfflineApplicationBatch {
  generationBatchId: string;
  broker?: Broker;
  createdAt?: string;
  // add other fields as needed
}

interface Phase {
  phaseId: string;
  id?: string;
  name?: string;
  label?: string;
}

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied");
  } catch {
    toast.error("Failed to copy");
  }
};

export default function ManageKitPage() {
  const [offlineApplicationBatches, setOfflineApplicationBatches] = useState<OfflineApplicationBatch[]>([]); // will hold batch objects, not just generationBatchIds
  const [showKitDialog, setShowKitDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [kitCount, setKitCount] = useState<number | string>(1);
  const [loading, setLoading] = useState(false);
  const [phases, setPhases] = useState<Phase[]>([]);
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>("");
  const [broker, setBroker] = useState<Broker>({
    name: "",
    companyName: "",
    registrationId: "",
  });
  const [projectName, setProjectName] = useState("");
  const [phaseName, setPhaseName] = useState("");
  const [applicationCounts, setApplicationCounts] = useState<{
    [generationBatchId: string]: number;
  }>({});
  const params = useParams();
  const projectId = params.projectId as string;
  const [appDialogOpen, setAppDialogOpen] = useState(false);
  const [kitApplications, setKitApplications] = useState<ApplicationKitAPI[]>(
    []
  );
  const [kitApplicationsLoading, setKitApplicationsLoading] = useState(false);
  const [selectedgenerationBatchId, setSelectedgenerationBatchId] = useState<
    string | null
  >(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState(false);

  // Calculate pagination values
  const totalItems = offlineApplicationBatches.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const displayedBatches = offlineApplicationBatches.slice(startIndex, endIndex);

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Reset to first page when data changes
  useEffect(() => {
    setCurrentPage(1);
  }, [offlineApplicationBatches.length]);

  // Reset hasInitiallyLoaded when phase changes
  useEffect(() => {
    setHasInitiallyLoaded(false);
  }, [selectedPhaseId]);

  // Fetch project name
  useEffect(() => {
    if (!projectId) return;
    fetch(`/api/project/${projectId}`)
      .then((res) => res.json())
      .then((json) => setProjectName(json.data?.name || ""));
  }, [projectId]);

  // Fetch phases only when projectId changes
  useEffect(() => {
    if (!projectId) return;
    fetch(`/api/project/${projectId}/phases`)
      .then((res) => res.json())
      .then((json) => {
        setPhases(json.data || []);
      });
  }, [projectId]);

  // Set default selected phase when phases are loaded
  useEffect(() => {
    if (phases.length > 0 && !selectedPhaseId) {
      const defaultPhaseId = phases[0].phaseId || phases[0].id;
      if (defaultPhaseId) {
        setSelectedPhaseId(defaultPhaseId);
      }
    }
  }, [phases, selectedPhaseId]);

  // Fetch offline application batches for selected phase
  const fetchOfflineApplicationBatches = async () => {
    if (!projectId || !selectedPhaseId) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/project/${projectId}/phases/${selectedPhaseId}/offlineApplications/get`
      );
      const data = await res.json();
      if (data?.data) {
        const batches = data.data as OfflineApplicationBatch[];
        // Sort by newest first (createdAt desc)
        const sortedBatches = batches.sort((a, b) => {
          if (!a.createdAt && !b.createdAt) return 0;
          if (!a.createdAt) return 1;
          if (!b.createdAt) return -1;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
        setOfflineApplicationBatches(sortedBatches);
      } else {
        setOfflineApplicationBatches([]);
      }
    } finally {
      setLoading(false);
      setHasInitiallyLoaded(true);
    }
  };

  useEffect(() => {
    if (selectedPhaseId) {
      // Fetch phase name
      const phase = phases.find(
        (p) => p.phaseId === selectedPhaseId || p.id === selectedPhaseId
      );
      setPhaseName(phase?.name || phase?.label || "");
      fetchOfflineApplicationBatches();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPhaseId, phases]);

  // Fetch application counts for each batch
  useEffect(() => {
    async function fetchCounts() {
      if (!projectId || !selectedPhaseId) return;
      
      const counts: { [generationBatchId: string]: number } = {};
      
      // Fetch all offline applications for this project and phase
      const res = await fetch(
        `/api/applications/getall?projectId=${projectId}&phaseId=${selectedPhaseId}&mode=offline`
      );
      const json = await res.json();
      
      if (json.data?.data) {
        // Group applications by generationBatchId
        json.data.data.forEach((app: { generationBatchId?: string }) => {
          if (app.generationBatchId) {
            counts[app.generationBatchId] = (counts[app.generationBatchId] || 0) + 1;
          }
        });
      }
      
      setApplicationCounts(counts);
    }
    
    if (offlineApplicationBatches.length > 0) fetchCounts();
  }, [offlineApplicationBatches, projectId, selectedPhaseId]);

  // Handle kit generation
  const handleGenerateOfflineApplications = async () => {
    setShowKitDialog(false);
    setShowConfirmDialog(true);
  };

  const handleConfirmGenerate = async () => {
    setShowConfirmDialog(false);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/project/${projectId}/phases/${selectedPhaseId}/offlineApplications/generate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ count: Number(kitCount) || 1, broker }), // <-- send as 'broker'
        }
      );
      const data = await res.json();
      if (res.ok && data.success !== false && !data.error) {
        toast.success(data.message || "Offline applications generated successfully!");
        await fetchOfflineApplicationBatches();
      } else {
        toast.error(data.message || data.error || "Failed to generate offline applications");
      }
    } catch {
      toast.error("Failed to generate offline applications");
    } finally {
      setLoading(false);
    }
  };

  // Fetch applications for a generationBatchId
  const openApplicationsDialog = async (generationBatchId: string) => {
    setSelectedgenerationBatchId(generationBatchId);
    setAppDialogOpen(true);
    setKitApplicationsLoading(true);
    try {
      const res = await fetch(
        `/api/applications/getall?generationBatchId=${generationBatchId}`
      );
      const json = await res.json();
      setKitApplications(Array.isArray(json.data?.data) ? json.data.data : []);
    } catch {
      setKitApplications([]);
    } finally {
      setKitApplicationsLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">Phase</span>
          <Select value={selectedPhaseId} onValueChange={setSelectedPhaseId}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select phase" />
            </SelectTrigger>
            <SelectContent>
              {phases.map((p) => (
                <SelectItem key={p.phaseId || p.id} value={p.phaseId || p.id!}>
                  {p.name || p.label} {p.phaseId || p.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setShowKitDialog(true)} disabled={loading}>
          + Generate Offline Applications
        </Button>
      </div>
      <div className="bg-white rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Batch Id</TableHead>
              <TableHead>Project</TableHead>
              <TableHead>Phase</TableHead>
              <TableHead>Total Applications</TableHead>
              <TableHead>Generation Time</TableHead>
              <TableHead>Broker Name</TableHead>
              <TableHead>Registration Id</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              // Shimmer loading rows
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-6 w-6 rounded" />
                    </div>
                  </TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                </TableRow>
              ))
            ) : hasInitiallyLoaded && !loading && offlineApplicationBatches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-64">
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="rounded-full bg-gray-100 p-4 mb-4">
                      <Package className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No offline applications yet
                    </h3>
                    <p className="text-gray-500 mb-6 max-w-sm">
                      Get started by generating your first batch of offline applications for this phase.
                    </p>
                    <Button 
                      onClick={() => setShowKitDialog(true)} 
                      className="flex items-center gap-2"
                      disabled={loading}
                    >
                      <Plus className="h-4 w-4" />
                      Generate Offline Applications
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              displayedBatches.map((batch: OfflineApplicationBatch) => (
                <TableRow
                  key={batch.generationBatchId}
                  onClick={() => openApplicationsDialog(batch.generationBatchId)}
                  style={{ cursor: "pointer" }}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm">{batch.generationBatchId}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 hover:bg-gray-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(batch.generationBatchId);
                        }}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>{projectName}</TableCell>
                  <TableCell>{phaseName}</TableCell>
                  <TableCell>
                    {applicationCounts[batch.generationBatchId] ?? 0}
                  </TableCell>
                  <TableCell>
                    {batch.createdAt 
                      ? new Date(batch.createdAt).toLocaleString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : '-'
                    }
                  </TableCell>
                  <TableCell>{batch.broker?.name || "-"}</TableCell>
                  <TableCell>{batch.broker?.registrationId || "-"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination */}
      {offlineApplicationBatches.length > 0 && (
        <div className="mt-4">
          <Pagination
            pagination={{
              currentPage,
              totalPages,
              totalItems,
              itemsPerPage,
              hasNextPage: currentPage < totalPages,
              hasPreviousPage: currentPage > 1,
            }}
            onPageChange={handlePageChange}
            showSizeChanger={false}
          />
        </div>
      )}
      {/* Kit Details Dialog */}
      <AppDialog open={showKitDialog} onOpenChange={setShowKitDialog}>
        <AppDialogContent className="max-w-md mx-4">
          <AppDialogTitle className="text-lg font-semibold mb-4">
            Generate Offline Applications
          </AppDialogTitle>
          <div className="flex flex-col gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">
                Number of Applications:
              </label>
              <input
                type="number"
                min={1}
                value={kitCount}
                onChange={(e) => {
                  const value = e.target.value;
                  if (
                    value === "" ||
                    (!isNaN(Number(value)) && Number(value) >= 0)
                  ) {
                    setKitCount(value === "" ? "" : Number(value));
                  }
                }}
                onBlur={(e) => {
                  const value = e.target.value;
                  if (value === "" || Number(value) < 1) {
                    setKitCount(1);
                  }
                }}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">
                Broker Name (optional):
              </label>
              <input
                type="text"
                value={broker.name}
                onChange={(e) =>
                  setBroker((b) => ({ ...b, name: e.target.value }))
                }
                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">
                Broker Company Name (optional):
              </label>
              <input
                type="text"
                value={broker.companyName}
                onChange={(e) =>
                  setBroker((b) => ({ ...b, companyName: e.target.value }))
                }
                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">
                Broker Registration Id (optional):
              </label>
              <input
                type="text"
                value={broker.registrationId}
                onChange={(e) =>
                  setBroker((b) => ({ ...b, registrationId: e.target.value }))
                }
                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex justify-end pt-2">
              <Button
                onClick={handleGenerateOfflineApplications}
                disabled={loading}
              >
                Next
              </Button>
            </div>
          </div>
        </AppDialogContent>
      </AppDialog>
      {/* Confirmation Dialog */}
      <AppDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AppDialogContent className="max-w-lg mx-4">
          <AppDialogTitle className="text-lg font-semibold mb-3">
            Confirm Offline Application Generation
          </AppDialogTitle>
          <div className="text-gray-600 mb-4">
            {Number(kitCount) || 1} offline application
            {(Number(kitCount) || 1) > 1 ? "s" : ""} will be generated for{" "}
            <b className="text-gray-900">{phaseName}</b> of{" "}
            <b className="text-gray-900">{projectName}</b>.
          </div>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirmGenerate} disabled={loading}>
              Confirm
            </Button>
          </div>
        </AppDialogContent>
      </AppDialog>
      {/* Applications Dialog */}
      <AppDialog open={appDialogOpen} onOpenChange={setAppDialogOpen}>
        <AppDialogContent className="max-w-4xl mx-4">
          <AppDialogTitle className="text-lg font-semibold mb-4">
            Applications for Batch {selectedgenerationBatchId}
          </AppDialogTitle>
          {kitApplicationsLoading ? (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto max-h-[60vh]">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">Application ID</TableHead>
                      <TableHead className="font-semibold">Project</TableHead>
                      <TableHead className="font-semibold">Phase</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Mode</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Array.from({ length: 3 }).map((_, index) => (
                      <TableRow key={`app-skeleton-${index}`} className="hover:bg-gray-50">
                        <TableCell className="font-mono text-sm">
                          <div className="flex items-center gap-2">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-6 w-6 rounded" />
                          </div>
                        </TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          ) : kitApplications.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-gray-500">
                No applications found for this batch.
              </div>
            </div>
          ) : (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto max-h-[60vh]">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">
                        Application ID
                      </TableHead>
                      <TableHead className="font-semibold">Project</TableHead>
                      <TableHead className="font-semibold">Phase</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Mode</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {kitApplications.map((app) => (
                      <TableRow key={app._id} className="hover:bg-gray-50">
                        <TableCell className="font-mono text-sm">
                          <div className="flex items-center gap-2">
                            <span>{app.applicationId || app._id}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 hover:bg-gray-100"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(app.applicationId || app._id);
                              }}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>{projectName}</TableCell>
                        <TableCell>{phaseName}</TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-medium capitalize ${
                              app.status === "draft"
                                ? "bg-gray-100 text-gray-800"
                                : app.status === "submitted"
                                ? "bg-blue-100 text-blue-800"
                                : app.status === "approved"
                                ? "bg-green-100 text-green-800"
                                : app.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {app.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium capitalize bg-purple-100 text-purple-800">
                            {app.mode}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </AppDialogContent>
      </AppDialog>
      <Toaster />
    </div>
  );
}
