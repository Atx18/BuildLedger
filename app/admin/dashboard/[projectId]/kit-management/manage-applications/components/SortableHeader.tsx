import React from "react";
import { TableHead } from "@/components/ui/table";

interface SortableHeaderProps {
  field: string;
  children: React.ReactNode;
  sortField: string;
  sortDirection: 'asc' | 'desc';
  onSort: (field: string) => void;
  className?: string;
}

export const SortableHeader = ({ 
  field, 
  children, 
  sortField, 
  sortDirection, 
  onSort,
  className = ""
}: SortableHeaderProps) => (
  <TableHead 
    className={`py-4 font-semibold text-gray-700 cursor-pointer hover:bg-gray-50 select-none ${className}`}
    onClick={() => onSort(field)}
  >
    <div className="flex items-center gap-2">
      {children}
      {sortField === field && (
        <span className="text-xs">
          {sortDirection === 'asc' ? '↑' : '↓'}
        </span>
      )}
    </div>
  </TableHead>
);