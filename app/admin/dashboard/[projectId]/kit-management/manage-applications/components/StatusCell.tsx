import React, { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { TableCell } from "@/components/ui/table";
import { ApplicationKitAPI } from "@/types/ApplicationKit";
import { APPLICATION_STATUS_OPTIONS, getValidTransitions } from "@/schemas/config/enums";
import { Role } from "@/types/role";

interface StatusCellProps {
  app: ApplicationKitAPI;
  session: { user?: { role?: string } } | null;
  onStatusUpdate?: (appId: string, newStatus: string) => void;
}

export const StatusCell = React.memo(({ app, session, onStatusUpdate }: StatusCellProps) => {
  const [open, setOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>(app.status || "");
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [note, setNote] = useState("");

  // Update selectedStatus when app.status changes
  useEffect(() => {
    setSelectedStatus(app.status || "");
  }, [app.status]);

  // Get valid transitions for current status (use selectedStatus which gets updated on change)
  const validTransitions = getValidTransitions();
  const currentStatus = selectedStatus || "draft";
  const allowedNextStatuses = validTransitions[currentStatus] || [];
  
  // Filter status options to show only valid transitions
  const filteredStatusOptions = APPLICATION_STATUS_OPTIONS.filter(option => 
    allowedNextStatuses.includes(option.value) || option.value === currentStatus
  );

  const handleChange = useCallback((value: string) => {
    setPendingStatus(value);
    setNote(""); // Reset note when opening dialog
    setOpen(true);
  }, []);

  const handleConfirm = useCallback(async () => {
    const isAdmin = session?.user?.role === Role.ADMIN;
    
    if (!isAdmin && app.status !== "draft") {
      toast.error("Status can only be changed if current status is draft.");
      setOpen(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`/api/applications/${app._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          status: pendingStatus,
          notes: note.trim() || `Status changed to ${APPLICATION_STATUS_OPTIONS.find(opt => opt.value === pendingStatus)?.label || pendingStatus}`
        }),
      });
      
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || data.message || "Failed to update status");
        return;
      }

      if (pendingStatus) {
        setSelectedStatus(pendingStatus);
        // Update the parent component's data
        onStatusUpdate?.(app._id, pendingStatus);
        toast.success(`Status updated to ${APPLICATION_STATUS_OPTIONS.find(opt => opt.value === pendingStatus)?.label || pendingStatus}`);
      }
      setOpen(false);
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [app._id, app.status, pendingStatus, session?.user?.role, onStatusUpdate, note]);

  return (
    <TableCell>
      <Select value={selectedStatus} onValueChange={handleChange}>
        <SelectTrigger className="capitalize w-[200px] h-9 text-sm">
          <span className="truncate">
            {APPLICATION_STATUS_OPTIONS.find((opt) => opt.value === selectedStatus)?.label || selectedStatus || ""}
          </span>
        </SelectTrigger>
        <SelectContent>
          {filteredStatusOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value} className={opt.value === selectedStatus ? "bg-primary/20 font-bold" : ""}>
              <Badge variant="secondary">
                {opt.label}
              </Badge>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogTitle>Confirm Status Change</DialogTitle>
          <div className="space-y-4">
            <div>
              Are you sure you want to change the status to{" "}
              <b>{APPLICATION_STATUS_OPTIONS.find((opt) => opt.value === pendingStatus)?.label}</b>?
            </div>
            
            <div className="space-y-2">
              <label htmlFor="status-note" className="text-sm font-medium text-gray-700">
                Note (Optional)
              </label>
              <textarea
                id="status-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note about this status change..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                maxLength={500}
              />
              <div className="text-xs text-gray-500 text-right">
                {note.length}/500 characters
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button 
              onClick={() => setOpen(false)}
              disabled={isLoading}
              className="px-4 py-2 rounded border border-gray-300 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={isLoading}
              className="bg-primary text-white px-4 py-2 rounded hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading && (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              )}
              {isLoading ? "Updating..." : "Confirm"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </TableCell>
  );
});

StatusCell.displayName = "StatusCell";