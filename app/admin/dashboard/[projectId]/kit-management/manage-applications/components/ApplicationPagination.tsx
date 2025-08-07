import React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

interface ApplicationPaginationProps {
  page: number;
  setPage: (page: number) => void;
  pageSize: number;
  setPageSize: (pageSize: number) => void;
  totalPages: number;
  displayTotalCount: number;
  filteredApplicationsLength: number;
  generationBatchId: string | null;
  selectedMode: string;
  searchQuery: string;
  selectedStatuses: string[];
  selectedBrokers: string[];
}

export const ApplicationPagination = ({
  page,
  setPage,
  pageSize,
  setPageSize,
  totalPages,
  displayTotalCount,
  filteredApplicationsLength,
  generationBatchId,
  selectedMode,
  searchQuery,
  selectedStatuses,
  selectedBrokers,
}: ApplicationPaginationProps) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-6 py-4 border-t border-gray-200 bg-gray-50/30 gap-4">
      {/* Results Info */}
      <div className="text-sm text-gray-600">
        <div className="flex flex-wrap items-center gap-1">
          <span>Showing</span>
          <span className="font-medium">{Math.min((page - 1) * pageSize + 1, displayTotalCount)}</span>
          <span>to</span>
          <span className="font-medium">{Math.min(page * pageSize, displayTotalCount)}</span>
          <span>of</span>
          <span className="font-medium">{displayTotalCount}</span>
          <span>applications</span>
        </div>
        {(selectedMode !== "all" || searchQuery.trim() || selectedStatuses.length > 0 || selectedBrokers.length > 0) && (
          <div className="mt-1 text-xs text-gray-500">
            Filtered by: {[
              selectedMode !== "all" ? `${selectedMode} mode` : null,
              searchQuery.trim() ? `"${searchQuery.trim()}"` : null,
              selectedStatuses.length > 0 ? `${selectedStatuses.length} status${selectedStatuses.length > 1 ? 'es' : ''}` : null,
              selectedBrokers.length > 0 ? `${selectedBrokers.length} broker${selectedBrokers.length > 1 ? 's' : ''}` : null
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
            onClick={() => setPage(Math.max(1, page - 1))}
            className="h-8 px-3 text-sm"
          >
            <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </Button>
        </div>

        {/* Page Numbers */}
        <div className="flex items-center gap-1">
          {(() => {
            const pages = [];
            const maxVisiblePages = 5;
            let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2));
            const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
            
            // Adjust start if we're near the end
            if (endPage - startPage + 1 < maxVisiblePages) {
              startPage = Math.max(1, endPage - maxVisiblePages + 1);
            }

            // Add ellipsis at start if needed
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

            // Add page numbers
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

            // Add ellipsis at end if needed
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
            onClick={() => setPage(Math.min(totalPages, page + 1))}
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
              const newTotalPages = generationBatchId ? 
                Math.ceil(filteredApplicationsLength / newPageSize) : 
                Math.ceil(displayTotalCount / newPageSize);
              const newPage = Math.min(page, newTotalPages);
              setPage(newPage);
            }}
          >
            <SelectTrigger className="h-8 w-16 text-sm">
              {pageSize}
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};