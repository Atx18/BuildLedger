import React, { useState } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Phase } from '@/types/Phase';

interface PhaseTableProps {
  phases: Phase[];
  openDialog: (type: "add" | "view" | "edit", phase?: Phase) => void;
  handleDelete: (phaseId: string) => void;
  handleSoftDelete: (phaseId: string) => void;
  handleRecover: (phaseId: string) => void;
}

function PhaseTable({ phases, openDialog, handleDelete, handleSoftDelete, handleRecover }: PhaseTableProps) {
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: 'soft' | 'hard' | 'recover';
    phaseId: string;
    phaseName: string;
  }>({
    isOpen: false,
    type: 'soft',
    phaseId: '',
    phaseName: '',
  });

  const handleSoftDeleteClick = (phase: Phase) => {
    setConfirmDialog({
      isOpen: true,
      type: 'soft',
      phaseId: phase.id,
      phaseName: phase.label,
    });
  };

  const handleHardDeleteClick = (phase: Phase) => {
    setConfirmDialog({
      isOpen: true,
      type: 'hard',
      phaseId: phase.id,
      phaseName: phase.label,
    });
  };

  const handleRecoverClick = (phase: Phase) => {
    setConfirmDialog({
      isOpen: true,
      type: 'recover',
      phaseId: phase.id,
      phaseName: phase.label,
    });
  };

  const handleConfirmDelete = () => {
    if (confirmDialog.type === 'soft') {
      handleSoftDelete(confirmDialog.phaseId);
    } else if (confirmDialog.type === 'recover') {
      handleRecover(confirmDialog.phaseId);
    } else {
      handleDelete(confirmDialog.phaseId);
    }
    setConfirmDialog({ isOpen: false, type: 'soft', phaseId: '', phaseName: '' });
  };

  const handleCloseDialog = () => {
    setConfirmDialog({ isOpen: false, type: 'soft', phaseId: '', phaseName: '' });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-gray-50/50 border-b border-gray-200">
          <TableRow>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Phase Name</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Phase ID</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">RERA ID</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Start Date</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">End Date</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Total Units</TableHead>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Active Units</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {phases.map((p) => (
            <TableRow 
              key={p.id} 
              className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors duration-200"
            >
              <TableCell className="px-6 py-4 font-medium text-gray-900">{p.label}</TableCell>
              <TableCell className="px-6 py-4 text-gray-600 font-mono text-sm">{p.id}</TableCell>
              <TableCell className="px-6 py-4 text-gray-600">{p.reraId}</TableCell>
              <TableCell className="px-6 py-4 text-gray-600">{p.startDate}</TableCell>
              <TableCell className="px-6 py-4 text-gray-600">{p.endDate}</TableCell>
              <TableCell className="px-6 py-4">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {p.totalUnits}
                </span>
              </TableCell>
              <TableCell className="px-6 py-4">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  {p.activeUnits}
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
                    <DropdownMenuItem onClick={() => openDialog('view', p)} className="text-sm">
                      👁️ View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openDialog('edit', p)} className="text-sm">
                      ✏️ Edit
                    </DropdownMenuItem>
                    {p.isVisible === false ? (
                      <DropdownMenuItem 
                        onClick={() => handleRecoverClick(p)} 
                        className="text-green-600 text-sm focus:text-green-600"
                      >
                        ↩️ Recover
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem 
                        onClick={() => handleSoftDeleteClick(p)} 
                        className="text-orange-600 text-sm focus:text-orange-600"
                      >
                        🔄 Soft Delete
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem 
                      onClick={() => handleHardDeleteClick(p)} 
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
      
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmDelete}
        title={
          confirmDialog.type === 'soft' 
            ? 'Soft Delete Phase' 
            : confirmDialog.type === 'recover'
            ? 'Recover Phase'
            : 'Hard Delete Phase'
        }
        message={
          confirmDialog.type === 'soft'
            ? `Are you sure you want to hide "${confirmDialog.phaseName}"? This will make it invisible in the client side but can be recovered later.`
            : confirmDialog.type === 'recover'
            ? `Are you sure you want to recover "${confirmDialog.phaseName}"? This will make it visible again to users.`
            : `Are you sure you want to permanently delete "${confirmDialog.phaseName}"? This action cannot be undone and will remove all associated data.`
        }
        confirmText={
          confirmDialog.type === 'soft' 
            ? 'Hide Phase' 
            : confirmDialog.type === 'recover'
            ? 'Recover Phase'
            : 'Delete Forever'
        }
        variant={
          confirmDialog.type === 'soft' 
            ? 'warning' 
            : confirmDialog.type === 'recover'
            ? 'default'
            : 'destructive'
        }
      />
    </div>
  );
}

export default PhaseTable;