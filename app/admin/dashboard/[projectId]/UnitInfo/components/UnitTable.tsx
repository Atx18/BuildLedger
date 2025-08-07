import React from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { UnitDetail } from "@/types/UnitTypeConfig";

interface UnitTableProps {
  units: UnitDetail[];
  openDialog: (action: "view" | "edit", unit: UnitDetail) => void;
  handleDelete: (unitId: string | number) => void;
  handleSoftDelete: (unitId: string | number) => void;
  handleRecover: (unitId: string | number) => void;
  onUnitTypeClick: (unitTypeId: string) => void;
  onAllocationStateChange: (unit: UnitDetail, newState: string) => void;
}

function UnitTable({ units, openDialog, handleDelete, handleSoftDelete, handleRecover, onUnitTypeClick, onAllocationStateChange }: UnitTableProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <Table className="min-w-full">
        <TableHeader className="bg-gray-50/50 border-b border-gray-200">
          <TableRow>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Unit ID</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Unit Type ID</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Tower</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Floor</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Apartment No.</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Price</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Allocation State</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {units.map((u: UnitDetail) => (
            <TableRow 
              key={u.unitId} 
              className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors duration-200"
            >
              <TableCell className="px-6 py-4 font-mono text-sm text-gray-600">{u.unitId}</TableCell>
              <TableCell className="px-6 py-4">
                {u.unitTypeId ? (
                  <button
                    onClick={() => {
                      const unitTypeId = typeof u.unitTypeId === 'object' && u.unitTypeId !== null ? u.unitTypeId.unitTypeId : u.unitTypeId;
                      if (unitTypeId) onUnitTypeClick(unitTypeId);
                    }}
                    className="text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors"
                  >
                    {typeof u.unitTypeId === 'object' && u.unitTypeId !== null ? u.unitTypeId.unitTypeId : u.unitTypeId}
                  </button>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </TableCell>
              <TableCell className="px-6 py-4 font-medium text-gray-900">{u.tower}</TableCell>
              <TableCell className="px-6 py-4 text-gray-600">
                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800">
                  Floor {u.floor}
                </span>
              </TableCell>
              <TableCell className="px-6 py-4 font-medium text-gray-900">{u.apartmentNumber}</TableCell>
              <TableCell className="px-6 py-4">
                <span className="font-semibold text-green-600">₹{typeof u.price === 'number' ? u.price.toLocaleString('en-IN') : u.price}</span>
              </TableCell>
              <TableCell className="px-6 py-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      className={`h-auto p-2.5 rounded-full text-xs font-medium border-0 ${
                        u.allocationState === 'available' 
                          ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                          : u.allocationState === 'allotted' 
                          ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                          : u.allocationState === 'sold'
                          ? 'bg-red-100 text-red-800 hover:bg-red-200'
                          : u.allocationState === 'Preferred'
                          ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                          : u.allocationState === 'hold'
                          ? 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }`}
                    >
                      {u.allocationState ? u.allocationState.charAt(0).toUpperCase() + u.allocationState.slice(1) : 'Unknown'}
                      <svg className="ml-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="center" className="w-32">
                    <DropdownMenuItem 
                      onClick={() => onAllocationStateChange(u, 'available')}
                      className="text-sm"
                    >
                      <span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-2"></span>
                      Available
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onAllocationStateChange(u, 'allotted')}
                      className="text-sm"
                    >
                      <span className="inline-block w-3 h-3 rounded-full bg-yellow-500 mr-2"></span>
                      Allotted
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onAllocationStateChange(u, 'sold')}
                      className="text-sm"
                    >
                      <span className="inline-block w-3 h-3 rounded-full bg-red-500 mr-2"></span>
                      Sold
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onAllocationStateChange(u, 'preferred')}
                      className="text-sm"
                    >
                      <span className="inline-block w-3 h-3 rounded-full bg-blue-500 mr-2"></span>
                      Preferred
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onAllocationStateChange(u, 'hold')}
                      className="text-sm"
                    >
                      <span className="inline-block w-3 h-3 rounded-full bg-orange-500 mr-2"></span>
                      Hold
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
              <TableCell className="px-6 py-4 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-gray-100">
                      <span className="sr-only">Open menu</span>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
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
                        onClick={() => handleRecover(u.unitId)} 
                        className="text-green-600 text-sm focus:text-green-600"
                      >
                        ↩️ Recover
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem 
                        onClick={() => handleSoftDelete(u.unitId)}
                        className="text-orange-600 text-sm focus:text-orange-600"
                      >
                        🔄 Soft Delete
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem 
                      className="text-red-600 text-sm focus:text-red-600" 
                      onClick={() => handleDelete(u.unitId)}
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

export default UnitTable;
