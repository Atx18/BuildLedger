import React, { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ApplicationLifecycleTimeline } from "./ApplicationLifecycleTimeline";
import { ActorTooltip } from "./ActorTooltip";
import { APPLICATION_STATUS_OPTIONS } from "@/schemas/config/enums";
import { getStatusIcon, getStatusColor } from "@/lib/applicationStatusUtils";
import { AuditTrailEntry } from "@/types/ApplicationKit";

interface AuditTrailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading: boolean;
  error: string;
  auditTrail: AuditTrailEntry[];
}

export const AuditTrailModal = ({
  open,
  onOpenChange,
  loading,
  error,
  auditTrail,
}: AuditTrailModalProps) => {
  const [timelineView, setTimelineView] = useState(true);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl w-full rounded-xl shadow-xl p-0 bg-white overflow-hidden">
        <DialogTitle className="sr-only">Application History</DialogTitle>
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800">
                📜 Application History
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Complete lifecycle visualization and audit trail
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600">View:</span>
              <button
                onClick={() => setTimelineView(true)}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  timelineView
                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                🌿 Timeline
              </button>
              <button
                onClick={() => setTimelineView(false)}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  !timelineView
                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                📋 Table
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-h-[70vh] overflow-auto">
          {loading ? (
            <div className="p-6">
              <div className="space-y-3 animate-pulse">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex space-x-4">
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-4 bg-gray-200 rounded w-16"></div>
                    <div className="h-4 bg-gray-200 rounded w-40"></div>
                  </div>
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="p-6 text-center">
              <div className="text-red-600 flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            </div>
          ) : auditTrail.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <div className="text-4xl mb-2">📋</div>
              <div>No audit trail found</div>
            </div>
          ) : timelineView ? (
            <ApplicationLifecycleTimeline auditTrail={auditTrail} />
          ) : (
            <div className="p-6">
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-gray-50 text-gray-700">
                    <tr>
                      <th className="px-4 py-3 border-b font-semibold">Status</th>
                      <th className="px-4 py-3 border-b font-semibold">Timestamp</th>
                      <th className="px-4 py-3 border-b font-semibold">User</th>
                      <th className="px-4 py-3 border-b font-semibold">Role</th>
                      <th className="px-4 py-3 border-b font-semibold">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditTrail.map((item, idx) => (
                      <tr
                        key={idx}
                        className={`${idx % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-blue-50 transition-colors`}
                      >
                        <td className="px-4 py-3 border-b">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{getStatusIcon(item.status)}</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                              {APPLICATION_STATUS_OPTIONS.find(opt => opt.value === item.status)?.label || item.status}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 border-b text-gray-600">
                          {item.timestamp
                            ? new Date(item.timestamp).toLocaleString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true
                              })
                            : "-"}
                        </td>
                        <td className="px-4 py-3 border-b">
                          <ActorTooltip actor={item.actor}>
                            <span>
                              {item.actor?.name
                                ? `${item.actor.name}`
                                : "System"}
                            </span>
                          </ActorTooltip>
                        </td>
                        <td className="px-4 py-3 border-b">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.actor?.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                            item.actor?.role === 'buyer' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {item.actor?.role || "system"}
                          </span>
                        </td>
                        <td className="px-4 py-3 border-b text-gray-600">
                          {item.notes || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};