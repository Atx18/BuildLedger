import React from "react";
import { TableRow, TableCell } from "@/components/ui/table";

export const TableRowSkeleton = () => (
  <TableRow className="animate-pulse border-b border-gray-100">
    <TableCell className="py-4 pl-6">
      <div className="h-4 w-4 bg-gray-200 rounded"></div>
    </TableCell>
    <TableCell className="py-4">
      <div className="h-4 bg-gray-200 rounded w-28"></div>
    </TableCell>
    <TableCell className="py-4">
      <div className="h-4 bg-gray-200 rounded w-32"></div>
    </TableCell>
    <TableCell className="py-4">
      <div className="h-4 bg-gray-200 rounded w-24"></div>
    </TableCell>
    <TableCell className="py-4">
      <div className="h-8 bg-gray-200 rounded-full w-36"></div>
    </TableCell>
    <TableCell className="py-4">
      <div className="h-6 bg-gray-200 rounded-full w-20"></div>
    </TableCell>
    <TableCell className="py-4">
      <div className="h-4 bg-gray-200 rounded w-16"></div>
    </TableCell>
    <TableCell className="py-4">
      <div className="h-4 bg-gray-200 rounded w-20"></div>
    </TableCell>
    <TableCell className="py-4 hidden @3xl/main:table-cell">
      <div className="h-4 bg-gray-200 rounded w-24"></div>
    </TableCell>
    <TableCell className="w-24 py-4 pr-6 text-right bg-white sticky right-0 z-10 shadow-[-4px_0_8px_rgba(0,0,0,0.1)]">
      <div className="h-8 w-8 bg-gray-200 rounded-full ml-auto"></div>
    </TableCell>
  </TableRow>
);

export const TableSkeleton = () => (
  <>
    {Array.from({ length: 5 }).map((_, index) => (
      <TableRowSkeleton key={index} />
    ))}
  </>
);