"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { EyeIcon, EditIcon, TrashIcon } from "lucide-react";
import ApplicationViewEditModal from "@/components/ui/ApplicationViewEditModal";
import { Pagination } from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { ApplicationKitAPI } from "@/types/ApplicationKit";
import { PaginatedResponse, ApplicationPaginationParams, DEFAULT_PAGINATION } from "@/types/Pagination";
import { useRouter } from "next/navigation";

export function ApplicationsTable() {
  const [paginatedData, setPaginatedData] = useState<PaginatedResponse<ApplicationKitAPI> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewData, setViewData] = useState<ApplicationKitAPI | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"view" | "edit">("view");
  const [paginationParams, setPaginationParams] = useState<ApplicationPaginationParams>({
    page: DEFAULT_PAGINATION.page,
    limit: DEFAULT_PAGINATION.limit,
    sortBy: DEFAULT_PAGINATION.sortBy,
    sortOrder: DEFAULT_PAGINATION.sortOrder,
  });

  const fetchApps = useCallback(async (params: ApplicationPaginationParams) => {
    setLoading(true);
    setError("");
    try {
      // Build query string from pagination parameters
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.sortBy) searchParams.set('sortBy', params.sortBy);
      if (params.sortOrder) searchParams.set('sortOrder', params.sortOrder);
      if (params.status) {
        if (Array.isArray(params.status)) {
          params.status.forEach(status => searchParams.append('status', status));
        } else {
          searchParams.set('status', params.status);
        }
      }
      if (params.mode) searchParams.set('mode', params.mode);
      if (params.search) searchParams.set('search', params.search);
      if (params.brokerName) {
        if (Array.isArray(params.brokerName)) {
          params.brokerName.forEach(broker => searchParams.append('brokerName', broker));
        } else {
          searchParams.set('brokerName', params.brokerName);
        }
      }

      const res = await fetch(`/api/applications?${searchParams.toString()}`, {
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      
      if (!res.ok) throw new Error("Failed to fetch applications");
      const json = await res.json();
      setPaginatedData(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setPaginatedData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApps(paginationParams);
  }, [fetchApps, paginationParams]);

  const router = useRouter();

  // Pagination handlers
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams(prev => ({ ...prev, page }));
  }, []);

  const handleLimitChange = useCallback((limit: number) => {
    setPaginationParams(prev => ({ ...prev, limit, page: 1 })); // Reset to first page when changing limit
  }, []);

  async function handleView(app: ApplicationKitAPI) {
    setViewData(app);
    setModalMode("view");
    setViewOpen(true);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async function handleEdit(app: ApplicationKitAPI) {
    setViewData(app);
    setModalMode("edit");
    setViewOpen(true);
  }

  function handleDelete() {
    // TODO: Implement delete logic (API call)
    alert("Delete not implemented");
  }

  const handleEditForm = (app: ApplicationKitAPI) => {
    if(app.status !== "draft") {
      alert("Only draft applications can be edited");
      return
    }
    router.push(`/bookings/booking-form/${app._id}`);
  };

  return (
    <div className="p-4">
      <div className="bg-white rounded-xl border shadow p-2 md:p-4">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Application Id</TableHead>
                <TableHead>Project Id</TableHead>
                <TableHead>Phase Id</TableHead>
                <TableHead>Unit Id</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableSkeleton 
                  rows={paginationParams.limit || DEFAULT_PAGINATION.limit} 
                  columns={7} 
                />
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-red-500">
                    {error}
                  </TableCell>
                </TableRow>
              ) : !paginatedData || paginatedData.data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>No applications found.</TableCell>
                </TableRow>
              ) : (
                paginatedData.data.map((app) => (
                  <TableRow key={app._id}>
                    <TableCell>{app.applicationId || app._id}</TableCell>
                    <TableCell>
                      {typeof app.projectId === "object" &&
                      app.projectId !== null &&
                      "projectId" in app.projectId &&
                      typeof app.projectId.projectId === "string"
                        ? app.projectId.projectId
                        : typeof app.projectId === "string"
                        ? app.projectId
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {typeof app.phaseId === "object" &&
                      app.phaseId !== null &&
                      "phaseId" in app.phaseId &&
                      typeof app.phaseId.phaseId === "string"
                        ? app.phaseId.phaseId
                        : typeof app.phaseId === "string"
                        ? app.phaseId
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {typeof app.unitId === "object"
                        ? app.unitId?.unitId || "-"
                        : app.unitId || "-"}
                    </TableCell>
                    <TableCell className="capitalize">
                      {app.status || "-"}
                    </TableCell>
                    <TableCell className="capitalize">
                      {app.mode || "-"}
                    </TableCell>
                    <TableCell
                      align="right"
                      className="min-w-[48px] justify-end flex"
                    >
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-gray-100"
                          >
                            <span className="sr-only">Actions</span>
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              className="text-neutral-700"
                            >
                              <circle
                                cx="12"
                                cy="5"
                                r="1.5"
                                fill="currentColor"
                              />
                              <circle
                                cx="12"
                                cy="12"
                                r="1.5"
                                fill="currentColor"
                              />
                              <circle
                                cx="12"
                                cy="19"
                                r="1.5"
                                fill="currentColor"
                              />
                            </svg>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleView(app)}>
                            <EyeIcon className="mr-2 h-4 w-4" /> View
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditForm(app)}>
                            <EditIcon className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          {app.status === "draft" && (
                            <DropdownMenuItem
                              onClick={() => handleDelete()}
                              className="text-red-600"
                            >
                              <TrashIcon className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {paginatedData && !loading && !error && (
          <div className="mt-4">
            <Pagination
              pagination={paginatedData.pagination}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
              showSizeChanger={true}
              pageSizeOptions={[5, 10, 20, 50]}
            />
          </div>
        )}
      </div>
      
      <ApplicationViewEditModal
        open={viewOpen}
        mode={modalMode}
        data={viewData}
        onClose={() => setViewOpen(false)}
        onSave={undefined} // TODO: implement save for edit
      />
    </div>
  );
}