import React from 'react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { UnitTag } from "@/types/UnitTagConfig";

interface UnitTagTableProps {
  tags: UnitTag[];
  openDialog: (type: "add" | "view" | "edit", tag?: UnitTag) => void;
  handleDelete: (tag: UnitTag) => void;
}

function UnitTagTable({ tags, openDialog, handleDelete }: UnitTagTableProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-gray-50/50 border-b border-gray-200">
          <TableRow>
            <TableHead className="font-semibold text-gray-900 px-6 py-4">Tag Name</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {tags.map((tag) => (
            <TableRow 
              key={tag.id} 
              className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors duration-200"
            >
              <TableCell className="px-6 py-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  🏷️ {tag.name}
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
                    <DropdownMenuItem
                      onClick={() => openDialog("view", tag)}
                      className="text-sm"
                    >
                      👁️ View
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => openDialog("edit", tag)}
                      className="text-sm"
                    >
                      ✏️ Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-red-600 text-sm focus:text-red-600"
                      onClick={() => handleDelete(tag)}
                    >
                      🗑️ Delete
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

export default UnitTagTable;