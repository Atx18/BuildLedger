import React from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { ApplicationKitAPI } from "@/types/ApplicationKit";
import { StatusCell } from "./StatusCell";
import { SortableHeader } from "./SortableHeader";
import { TableSkeleton } from "./TableSkeleton";
import { formatDate, getRelativeTime } from "@/lib/applicationDateUtils";

interface ApplicationTableProps {
  applications: ApplicationKitAPI[];
  loading: boolean;
  error: string;
  selectedIds: string[];
  onSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelect: (id: string) => void;
  sortField: string;
  sortDirection: 'asc' | 'desc';
  onSort: (field: string) => void;
  session: { user?: { role?: string } } | null;
  onStatusUpdate: (appId: string, newStatus: string) => void;
  onView: (applicationId: string) => void;
  onEdit: (applicationId: string) => void;
  onViewHistory: (applicationId: string) => void;
  onDelete: (applicationId: string) => void;
  onSoftDelete: (applicationId: string) => void;
  onRecover: (applicationId: string) => void;
}

export const ApplicationTable = ({
  applications,
  loading,
  error,
  selectedIds,
  onSelectAll,
  onSelect,
  sortField,
  sortDirection,
  onSort,
  session,
  onStatusUpdate,
  onView,
  onEdit,
  onViewHistory,
  onDelete,
  onSoftDelete,
  onRecover,
}: ApplicationTableProps) => {
  return (
    <div className="px-4 lg:px-6">
      <div className="bg-white rounded-xl border shadow-sm">
        <div className="overflow-x-auto">
          <Table className="w-full min-w-max">
            <TableHeader>
              <TableRow>
                <TableHead>
                  <input
                    type="checkbox"
                    checked={
                      applications.length > 0 &&
                      selectedIds.length === applications.length
                    }
                    onChange={onSelectAll}
                  />
                </TableHead>
                <SortableHeader field="applicationId" sortField={sortField} sortDirection={sortDirection} onSort={onSort}>
                  Application ID
                </SortableHeader>
                <SortableHeader field="projectName" sortField={sortField} sortDirection={sortDirection} onSort={onSort}>
                  Project
                </SortableHeader>
                <SortableHeader field="phaseName" sortField={sortField} sortDirection={sortDirection} onSort={onSort}>
                  Phase
                </SortableHeader>
                <SortableHeader field="status" sortField={sortField} sortDirection={sortDirection} onSort={onSort}>
                  Status
                </SortableHeader>
                <SortableHeader field="mode" sortField={sortField} sortDirection={sortDirection} onSort={onSort}>
                  Mode
                </SortableHeader>
                <SortableHeader field="submittedAt" sortField={sortField} sortDirection={sortDirection} onSort={onSort}>
                  <span className="hidden @2xl/main:inline">Submitted</span>
                  <span className="@2xl/main:hidden">Submit</span>
                </SortableHeader>
                <SortableHeader field="updatedAt" sortField={sortField} sortDirection={sortDirection} onSort={onSort}>
                  <span className="hidden @2xl/main:inline">Last Updated</span>
                  <span className="@2xl/main:hidden">Updated</span>
                </SortableHeader>
                <SortableHeader 
                  field="brokerName" 
                  sortField={sortField} 
                  sortDirection={sortDirection} 
                  onSort={onSort}
                  className="hidden @3xl/main:table-cell"
                >
                  Broker
                </SortableHeader>
                <TableHead 
                  className="w-24 py-4 pr-6 font-semibold text-gray-700 text-right bg-gray-50 sticky right-0 z-10 shadow-[-4px_0_8px_rgba(0,0,0,0.1)]"
                >
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableSkeleton />
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center text-red-600">
                    <div className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      {error}
                    </div>
                  </TableCell>
                </TableRow>
              ) : applications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-3">
                      <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <div>
                        <div className="font-medium">No applications found</div>
                        <div className="text-sm text-gray-400 mt-1">Try adjusting your search or filters</div>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                applications.map((app) => (
                  <TableRow key={app._id}>
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(app._id)}
                        onChange={() => onSelect(app._id)}
                      />
                    </TableCell>
                    <TableCell className="py-2">
                      <div className="font-mono text-sm font-medium text-gray-900">
                        {app.applicationId || app._id}
                      </div>
                    </TableCell>
                    <TableCell className="py-2">
                      <div className="font-medium text-gray-900">
                        {app.projectId?.name || (
                          <span className="text-gray-400 italic">No Project Found</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-2">
                      <div className="text-gray-700">
                        {app.phaseId?.name || (
                          <span className="text-gray-400 italic">No Phase Found</span>
                        )}
                      </div>
                    </TableCell>
                    <StatusCell app={app} session={session} onStatusUpdate={onStatusUpdate} />
                    <TableCell className="py-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize max-w-full ${
                        app.mode === 'online' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        <span className="truncate">
                          {app.mode}
                        </span>
                      </span>
                    </TableCell>
                    <TableCell className="py-2">
                      <div className="text-sm text-gray-600">
                        {formatDate(app.submittedAt)}
                      </div>
                    </TableCell>
                    <TableCell className="py-2">
                      <div className="text-sm text-gray-600">
                        <div>{getRelativeTime(app.updatedAt)}</div>
                        {app.auditTrail && app.auditTrail.length > 0 && (
                          <Badge variant="outline" className="mt-1 text-xs">
                            {app.auditTrail.length} changes
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden @3xl/main:table-cell">
                      <div className="text-sm">
                        {app.broker?.name ? (
                          <div>
                            <div className="font-medium text-gray-900">{app.broker.name}</div>
                            {app.broker.companyName && (
                              <div className="text-gray-500 text-xs">{app.broker.companyName}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">No broker</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell 
                      className="w-24 pr-6 text-right bg-white sticky right-0 z-10 shadow-[-4px_0_8px_rgba(0,0,0,0.1)]"
                    >
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 hover:bg-gray-100 rounded-full transition-all duration-200"
                          >
                            <span className="sr-only">Actions</span>
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              className="text-gray-600"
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
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => onView(app._id)} className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEdit(app._id)} className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => onViewHistory(app._id)}
                            className="flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            View History
                          </DropdownMenuItem>
                          {app.isVisible === false ? (
                            <DropdownMenuItem 
                              onClick={() => onRecover(app._id)}
                              className="text-green-600 flex items-center gap-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                              Recover
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem 
                              onClick={() => onSoftDelete(app._id)}
                              className="text-orange-600 flex items-center gap-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                              Soft Delete
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem 
                            onClick={() => onDelete(app._id)}
                            className="text-red-600 flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Hard Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};