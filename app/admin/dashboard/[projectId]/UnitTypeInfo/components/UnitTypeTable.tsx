import React from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { CopyIcon } from "lucide-react";
import { UnitType } from "@/types/UnitTypeConfig";

interface UnitTypeTableProps {
  unitTypes: UnitType[];
  openDialog: (type: "add" | "view" | "edit", unitType?: UnitType) => void;
  handleDelete: (unitTypeId: string) => void;
  handleSoftDelete: (unitTypeId: string) => void;
  handleRecover: (unitTypeId: string) => void;
}

function UnitTypeTable({ unitTypes, openDialog, handleDelete, handleSoftDelete, handleRecover }: UnitTypeTableProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <Table className="min-w-full">
        <TableHeader className="bg-gray-50/50 border-b border-gray-200">
          <TableRow>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Unit Type Name</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Unit Type ID</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">BHK</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Carpet Area</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Build-Up Area</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Saleable Area</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Total Units</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {unitTypes.map((u) => (
            <TableRow 
              key={u.id} 
              className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors duration-200"
            >
              <TableCell className="px-6 py-4 font-medium text-gray-900">{u.label}</TableCell>
              <TableCell className="px-6 py-4">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-sm text-gray-600">{u.id}</span>
                  <CopyIcon className="h-3 w-3 text-gray-400 cursor-pointer hover:text-gray-600" />
                </div>
              </TableCell>
              <TableCell className="px-6 py-4">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                  {u.bhk} BHK
                </span>
              </TableCell>
              <TableCell className="px-6 py-4 text-gray-600">{u.carpetArea} sq ft</TableCell>
              <TableCell className="px-6 py-4 text-gray-600">{u.buildUpArea} sq ft</TableCell>
              <TableCell className="px-6 py-4 text-gray-600">{u.saleableArea} sq ft</TableCell>
              <TableCell className="px-6 py-4">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  0 units
                </span>
              </TableCell>
              <TableCell className="px-6 py-4 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-gray-100">
                      <span className="sr-only">Open menu</span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zm6 0a2 2 0 11-4 0 2 2 0 014 0zm6 0a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={() => openDialog("view", u)} className="text-sm">
                      👁️ View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openDialog("edit", u)} className="text-sm">
                      ✏️ Edit
                    </DropdownMenuItem>
                    {u.isVisible === false ? (
                      <DropdownMenuItem 
                        onClick={() => handleRecover(u.id)} 
                        className="text-green-600 text-sm focus:text-green-600"
                      >
                        ↩️ Recover
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem 
                        onClick={() => handleSoftDelete(u.id)}
                        className="text-orange-600 text-sm focus:text-orange-600"
                      >
                        🔄 Soft Delete
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem 
                      onClick={() => handleDelete(u.id)} 
                      className="text-red-600 text-sm focus:text-red-600"
                    >
                      🗑️ Hard Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default UnitTypeTable;
