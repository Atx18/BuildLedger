"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Trophy } from "lucide-react";
import { ConfigType } from "../../ViewLotteryConfigModal";

interface LotteryConfigTableProps {
  tableData: ConfigType[];
  onView: (row: ConfigType) => void;
  onEdit: (row: ConfigType) => void;
  onDelete: (row: ConfigType) => void;
  onViewHistory: (row: ConfigType) => void;
  onCreateLottery: () => void;
  formatDate: (dateString?: string) => string;
  getRelativeTime: (dateString?: string) => string;
}

export default function LotteryConfigTable({
  tableData,
  onView,
  onEdit,
  onDelete,
  onViewHistory,
  onCreateLottery,
  formatDate,
  getRelativeTime,
}: LotteryConfigTableProps) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader className="bg-gray-100 border-b">
          <TableRow>
            <TableHead>Config ID</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead>Updated At</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {tableData.length > 0 ? (
            tableData.map((row) => (
              <TableRow 
                key={row._id} 
                className="hover:bg-muted cursor-pointer"
                onClick={() => onView(row)}
              >
                <TableCell className="font-medium text-blue-600 hover:text-blue-800">{row._id}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{formatDate(row.createdAt)}</span>
                    <span className="text-xs text-gray-400">{getRelativeTime(row.createdAt)}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{formatDate(row.updatedAt)}</span>
                    <span className="text-xs text-gray-400">{getRelativeTime(row.updatedAt)}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <span className="sr-only">Open menu</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zm6 0a2 2 0 11-4 0 2 2 0 014 0zm6 0a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => onView(row)}>View</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(row)}>Edit</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onDelete(row)} className="text-red-600">Delete</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onViewHistory(row)}>View History</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="py-12">
                <div className="flex flex-col items-center justify-center text-center py-8 text-gray-500">
                  <Trophy className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No lotteries created yet</p>
                  <Button className="mt-2" onClick={onCreateLottery}>
                    Create Your First Lottery
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}