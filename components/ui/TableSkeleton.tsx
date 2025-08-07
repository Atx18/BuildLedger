import React from "react";
import { TableRow, TableCell } from "@/components/ui/table";

interface TableSkeletonProps {
  rows: number;
  columns: number;
}

const SkeletonCell = () => (
  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
);

const SkeletonRow = ({ columns }: { columns: number }) => (
  <TableRow>
    {Array.from({ length: columns }).map((_, index) => (
      <TableCell key={index} className="py-4">
        <SkeletonCell />
      </TableCell>
    ))}
  </TableRow>
);

export const TableSkeleton: React.FC<TableSkeletonProps> = ({ rows, columns }) => {
  return (
    <>
      {Array.from({ length: rows }).map((_, index) => (
        <SkeletonRow key={index} columns={columns} />
      ))}
    </>
  );
};