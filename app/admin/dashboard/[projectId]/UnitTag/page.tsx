"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { UnitTag } from "@/types/UnitTagConfig";
import UnitTagTable from './components/UnitTagTable';
import UnitTagDialog from './components/UnitTagDialog';

function TableSkeleton() {
  return (
    <div className="w-full animate-pulse">
      <div className="h-10 bg-gray-200 rounded mb-2" />
      <div className="h-10 bg-gray-100 rounded mb-2" />
      <div className="h-10 bg-gray-100 rounded mb-2" />
      <div className="h-10 bg-gray-100 rounded mb-2" />
      <div className="h-10 bg-gray-100 rounded" />
    </div>
  );
}

export default function UnitTagPage() {
  const { projectId } = useParams();
  const [tags, setTags] = useState<UnitTag[]>([]);
  const [dialogType, setDialogType] = useState<"add" | "view" | "edit" | null>(
    null
  );
  const [selectedTag, setSelectedTag] = useState<UnitTag | null>(null);
  const [form, setForm] = useState<Partial<UnitTag>>({});
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Search and sort logic
  const filteredTags = useMemo(() => {
    let filtered = [...tags];
    
    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(tag => 
        tag.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      const aVal = a.name.toLowerCase();
      const bVal = b.name.toLowerCase();
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    
    return filtered;
  }, [tags, searchQuery, sortDirection]);

  const totalPages = Math.ceil(filteredTags.length / pageSize);
  const paginatedTags = filteredTags.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Reset page when search/sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortDirection, pageSize]);

  // Fetch tags
  const fetchTags = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/project/${projectId}/unit-tags`, { credentials: "include" });
      const json = await res.json();
      setTags(
        json.data.map((t: { _id: string; name: string }) => ({
          id: t._id,
          name: t.name,
        }))
      );
    } catch (err) {
      console.error('Failed to fetch tags:', err);
      toast.error('Failed to fetch tags');
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  function openDialog(type: typeof dialogType, tag?: UnitTag) {
    setDialogType(type);
    setSelectedTag(tag || null);
    setForm(tag ? { ...tag } : {});
    setError("");
  }

  function closeDialog() {
    setDialogType(null);
    setForm({});
    setSelectedTag(null);
    setError("");
  }

  // shared validate
  function isDuplicate(name: string) {
    return tags.some(
      (t) =>
        t.name.trim().toLowerCase() === name.trim().toLowerCase() &&
        // when editing, ignore the tag being edited
        (dialogType !== "edit" || t.id !== selectedTag?.id)
    );
  }

  // Combined save handler for both add and edit
  async function handleSave() {
    const name = form.name?.trim();
    if (!name) {
      setError("Name is required");
      return;
    }
    if (isDuplicate(name)) {
      setError("This tag already exists");
      return;
    }

    try {
      if (dialogType === "add") {
        const res = await fetch(`/api/project/${projectId}/unit-tags`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        });
        const j = await res.json();
        setTags((prev) => [...prev, { id: j.data._id, name: j.data.name }]);
        toast.success('Tag created successfully');
        closeDialog();
      } else if (dialogType === "edit" && selectedTag) {
        await fetch(
          `/api/project/${projectId}/unit-tags?unitTagId=${selectedTag.id}`,
          {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name }),
          }
        );
        setTags((prev) =>
          prev.map((t) => (t.id === selectedTag.id ? { ...t, name } : t))
        );
        toast.success('Tag updated successfully');
        closeDialog();
      }
    } catch (err) {
      console.error('Error saving tag:', err);
      toast.error('Failed to save tag');
    }
  }

  async function handleDelete(tag: UnitTag) {
    if (!confirm("Are you sure you want to delete this tag?")) return;
    
    try {
      const res = await fetch(
        `/api/project/${projectId}/unit-tags?unitTag=${encodeURIComponent(
          tag.name
        )}`,
        { method: "DELETE", credentials: "include" }
      );
      const j = await res.json();
      if (j.data.deleted) {
        setTags((prev) => prev.filter((t) => t.id !== tag.id));
        toast.success('Tag deleted successfully');
      }
    } catch (err) {
      console.error('Error deleting tag:', err);
      toast.error('Failed to delete tag');
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/30">
      <Toaster position="top-right" richColors />
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-xl border border-blue-100/50 p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Unit Tags</h1>
                <p className="text-gray-600 mt-1">Create and manage labels for categorizing units</p>
                {tags.length > 0 && (
                  <p className="text-sm text-blue-600 mt-1">{tags.length} tag{tags.length !== 1 ? 's' : ''} created</p>
                )}
              </div>
            </div>
            <Button 
              variant="default" 
              onClick={() => openDialog("add")} 
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Tag
            </Button>
          </div>
        </div>

        {/* Search and Sort Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search tags by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">Sort by:</span>
              <Select value={sortDirection} onValueChange={(val) => setSortDirection(val as 'asc' | 'desc')}>
                <SelectTrigger className="w-[120px] border-gray-200 focus:ring-blue-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">A to Z</SelectItem>
                  <SelectItem value="desc">Z to A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>


        {/* Loading, Table or Empty */}
        {isLoading ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            <TableSkeleton />
          </div>
        ) : filteredTags.length === 0 ? (
          <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-xl border border-gray-200/50 p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {searchQuery ? 'No matching tags found' : 'No tags created yet'}
              </h3>
              <p className="text-gray-600 mb-8 leading-relaxed">
                {searchQuery 
                  ? `No tags match "${searchQuery}". Try adjusting your search terms.`
                  : 'Tags help you categorize and organize units. Create tags like "Premium", "Corner Unit", or "Sea View" to better manage your inventory.'
                }
              </p>
              {!searchQuery && (
                <Button 
                  onClick={() => openDialog("add")} 
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Create First Tag
                </Button>
              )}
              {searchQuery && (
                <Button 
                  onClick={() => setSearchQuery('')}
                  variant="outline"
                  className="border-gray-300 hover:bg-gray-50"
                >
                  Clear Search
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <UnitTagTable
              tags={paginatedTags}
              openDialog={openDialog}
              handleDelete={handleDelete}
            />
            
            {(totalPages > 1 || filteredTags.length > 0) && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-6 py-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                {/* Results Info */}
                <div className="text-sm text-gray-600">
                  <div className="flex flex-wrap items-center gap-1">
                    <span>Showing</span>
                    <span className="font-medium">{filteredTags.length === 0 ? 0 : ((currentPage - 1) * pageSize) + 1}</span>
                    <span>to</span>
                    <span className="font-medium">{Math.min(currentPage * pageSize, filteredTags.length)}</span>
                    <span>of</span>
                    <span className="font-medium">{filteredTags.length}</span>
                    <span>tags</span>
                  </div>
                  {(searchQuery.trim() || sortDirection !== 'asc') && (
                    <div className="mt-1 text-xs text-gray-500">
                      Filtered by: {[
                        searchQuery.trim() ? `"${searchQuery.trim()}"` : null,
                        sortDirection !== 'asc' ? 'Z-A order' : null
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
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(1)}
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
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="h-8 px-3 text-sm"
                    >
                      <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Previous
                    </Button>
                  </div>

                  {/* Page Numbers with ellipsis logic */}
                  <div className="flex items-center gap-1">
                    {(() => {
                      const pages = [];
                      const maxVisiblePages = 5;
                      let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
                      
                      if (endPage - startPage + 1 < maxVisiblePages) {
                        startPage = Math.max(1, endPage - maxVisiblePages + 1);
                      }

                      if (startPage > 1) {
                        pages.push(
                          <Button
                            key={1}
                            variant={1 === currentPage ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(1)}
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

                      for (let i = startPage; i <= endPage; i++) {
                        pages.push(
                          <Button
                            key={i}
                            variant={i === currentPage ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(i)}
                            className="h-8 w-8 p-0 text-sm"
                          >
                            {i}
                          </Button>
                        );
                      }

                      if (endPage < totalPages) {
                        if (endPage < totalPages - 1) {
                          pages.push(
                            <span key="end-ellipsis" className="px-2 text-gray-400">...</span>
                          );
                        }
                        pages.push(
                          <Button
                            key={totalPages}
                            variant={totalPages === currentPage ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(totalPages)}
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
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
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
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(totalPages)}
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
                        const newTotalPages = Math.ceil(filteredTags.length / newPageSize);
                        const newPage = Math.min(currentPage, newTotalPages);
                        setCurrentPage(newPage);
                      }}
                    >
                      <SelectTrigger className="w-[60px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5</SelectItem>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              </div>
            )}
          </div>
        )}

        {/* Dialog */}
        <UnitTagDialog
          dialogType={dialogType}
          selectedTag={selectedTag}
          form={form}
          error={error}
          closeDialog={closeDialog}
          handleSave={handleSave}
          setForm={setForm}
          setError={setError}
        />
      </div>
    </div>
  );
}