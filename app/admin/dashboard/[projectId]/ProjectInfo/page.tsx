"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ProjectDetails } from "@/types/Project";
import { useBooking } from "@/app/context/BookingContext";

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-8 bg-gray-200 rounded w-64"></div>
            <div className="h-4 bg-gray-200 rounded w-96"></div>
          </div>
          <div className="h-10 bg-gray-200 rounded w-32"></div>
        </div>
      </div>
      <Card className="shadow-sm border border-gray-200">
        <CardHeader className="bg-gray-50/50 border-b border-gray-200">
          <div className="h-6 bg-gray-200 rounded w-40"></div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-24"></div>
                <div className="h-12 bg-gray-100 rounded"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-12 bg-gray-100 rounded"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-16"></div>
                <div className="h-12 bg-gray-100 rounded"></div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-28"></div>
                <div className="h-12 bg-gray-100 rounded"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-32 bg-gray-100 rounded"></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
export default function ProjectInfoPage() {
  const { projectId } = useParams() as { projectId: string };
  const { setBooking } = useBooking();    
  const [data, setData] = useState<ProjectDetails | null>(null);
  const [form, setForm] = useState<ProjectDetails | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: 'soft' | 'hard' | 'recover';
    loading: boolean;
  }>({
    isOpen: false,
    type: 'soft',
    loading: false,
  });
  const didFetchRef = useRef<string | null>(null);

  
  useEffect(() => {
    if (didFetchRef.current === projectId) return;
    didFetchRef.current = projectId;

    const fetchProject = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/project/${projectId}?isAdmin=true`);
        if (!res.ok) throw new Error(res.statusText);
        const json = await res.json();
        const proj = json.data;
        setData({
          name: proj.name,
          projectId: proj.projectId,
          location: proj.location,
          microLocation: proj.microLocation,
          description: proj.description,
          isVisible: proj.isVisible !== false, // Default to true if not specified
        });

         setBooking({
                     projectId: "",           
                     phaseId:  proj.currentPhase, 
                     unitTypeId: "",
                     unitId:     "",
                    });
      } catch (err) {
        console.error("Failed to load project:", err);
        toast.error('Failed to load project details');
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [projectId, setBooking]);

  const handleEdit = () => {
    if (data) setForm(data);
    setIsEditOpen(true);
  };

  const handleModalSave = async () => {
    if (!form) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/project/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          location: form.location,
          microLocation: form.microLocation,
          description: form.description,
        }),
      });
      if (!res.ok) throw new Error(res.statusText);

      setData(form);
      setIsEditOpen(false);
      toast.success('Project details updated successfully');
    } catch (err) {
      console.error("Failed to save project:", err);
      toast.error('Failed to save project details');
    } finally {
      setSaving(false);
    }
  };

  const handleSoftDelete = () => {
    setConfirmDialog({
      isOpen: true,
      type: 'soft',
      loading: false,
    });
  };

  const handleRecover = () => {
    setConfirmDialog({
      isOpen: true,
      type: 'recover',
      loading: false,
    });
  };

  const handleHardDelete = () => {
    setConfirmDialog({
      isOpen: true,
      type: 'hard',
      loading: false,
    });
  };

  const handleConfirmDelete = async () => {
    setConfirmDialog(prev => ({ ...prev, loading: true }));
    try {
      const endpoint = `/api/project/${projectId}`;
      let method = 'PUT';
      let body: string | undefined;
      
      if (confirmDialog.type === 'soft') {
        body = JSON.stringify({ isVisible: false });
      } else if (confirmDialog.type === 'recover') {
        body = JSON.stringify({ isVisible: true });
      } else {
        method = 'DELETE';
      }
      
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        ...(body && { body }),
      });
      
      if (!res.ok) throw new Error(res.statusText);

      if (confirmDialog.type === 'soft') {
        setData(prev => prev ? { ...prev, isVisible: false } : prev);
        toast.success('Project hidden successfully');
      } else if (confirmDialog.type === 'recover') {
        setData(prev => prev ? { ...prev, isVisible: true } : prev);
        toast.success('Project recovered successfully');
      } else {
        toast.success('Project deleted permanently');
        // Redirect to projects list or dashboard
        window.location.href = '/admin/dashboard';
      }
      
      setConfirmDialog({ isOpen: false, type: 'soft', loading: false });
    } catch (err) {
      console.error(`Failed to ${confirmDialog.type} project:`, err);
      const action = confirmDialog.type === 'soft' ? 'hide' : confirmDialog.type === 'recover' ? 'recover' : 'delete';
      toast.error(`Failed to ${action} project`);
      setConfirmDialog(prev => ({ ...prev, loading: false }));
    }
  };

  const handleCloseDialog = () => {
    setConfirmDialog({ isOpen: false, type: 'soft', loading: false });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/30">
        <Toaster position="top-right" richColors />
        <div className="max-w-6xl mx-auto p-6">
          <LoadingSkeleton />
        </div>
      </div>
    );
  }
  
  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50/30">
        <Toaster position="top-right" richColors />
        <div className="max-w-6xl mx-auto p-6">
          <Card className="flex flex-col items-center justify-center p-12 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Project not found</h3>
            <p className="text-gray-600 mb-6 max-w-sm">The requested project could not be found or you may not have permission to access it.</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/30">
      <Toaster position="top-right" richColors />
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-xl border border-blue-100/50 p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{data.name}</h1>
                <p className="text-gray-600 mt-1">View and manage project details and settings</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="default" 
                onClick={handleEdit} 
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit Project
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-10 w-10 p-0">
                    <span className="sr-only">Open menu</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zm6 0a2 2 0 11-4 0 2 2 0 014 0zm6 0a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem 
                    onClick={data?.isVisible === false ? handleRecover : handleSoftDelete}
                    className="text-orange-600 text-sm focus:text-orange-600"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    {data?.isVisible === false ? 'Recover' : 'Soft Delete'}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handleHardDelete}
                    className="text-red-600 text-sm focus:text-red-600"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Hard Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Edit Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogPortal>
            <DialogOverlay className="fixed inset-0 bg-black/30 backdrop-blur-sm" />
            <DialogContent className="bg-white rounded-lg p-6 max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
              <DialogTitle className="text-2xl font-semibold mb-6 text-gray-900">Edit Project Information</DialogTitle>
              <div className="grid grid-cols-1 gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium text-gray-700">Project Name</Label>
                    <Input
                      id="name"
                      value={form?.name || ""}
                      onChange={(e) =>
                        setForm((f) => f && { ...f, name: e.target.value })
                      }
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex flex-col space-y-2">
                    <Label htmlFor="projectId" className="text-sm font-medium text-gray-700">Project ID</Label>
                    <Input 
                      id="projectId" 
                      value={data.projectId} 
                      disabled 
                      className="bg-gray-50 text-gray-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-2">
                    <Label htmlFor="location" className="text-sm font-medium text-gray-700">Location</Label>
                    <Input
                      id="location"
                      value={form?.location || ""}
                      onChange={(e) =>
                        setForm((f) => f && { ...f, location: e.target.value })
                      }
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex flex-col space-y-2">
                    <Label htmlFor="microLocation" className="text-sm font-medium text-gray-700">Micro Location</Label>
                    <Input
                      id="microLocation"
                      value={form?.microLocation || ""}
                      onChange={(e) =>
                        setForm((f) =>
                          f && { ...f, microLocation: e.target.value }
                        )
                      }
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="description" className="text-sm font-medium text-gray-700">Description</Label>
                  <Textarea
                    id="description"
                    className="h-32 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    value={form?.description || ""}
                    onChange={(e) =>
                      setForm((f) => f && { ...f, description: e.target.value })
                    }
                    placeholder="Enter project description..."
                  />
                </div>
              </div>
              <div className="mt-8 flex justify-end space-x-3">
                <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleModalSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                  {saving ? (
                    <>
                      <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"/>
                        <path fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" className="opacity-75"/>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </DialogContent>
          </DialogPortal>
        </Dialog>

        {/* Project Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 border-l-4 border-l-green-500">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-600">Location</p>
                <p className="text-lg font-bold text-gray-900 truncate">   {data.microLocation},{data.location}</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center ml-3">
                <svg className="h-4 w-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 616 0z" />
                </svg>
              </div>
            </div>
          </Card>
          <Card className="p-4 border-l-4 border-l-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Project ID</p>
                <p className="text-lg font-bold text-gray-900 font-mono">{data.projectId}</p>
              </div>
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <svg className="h-4 w-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
            </div>
          </Card>
          <Card className="p-4 border-l-4 border-l-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Last Updated</p>
                <p className="text-lg font-bold text-gray-900">{new Date().toLocaleDateString()}</p>
              </div>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <svg className="h-4 w-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </Card>
        </div>

        {/* Project Information Card */}
        <Card className="shadow-sm border border-gray-100 rounded-xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50/30 border-b border-gray-100">
            <CardTitle className="text-xl font-semibold text-gray-900 flex items-center">
              <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Project Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="flex flex-col space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Project Name</Label>
                  <div className="p-4 bg-gradient-to-r from-blue-50/50 to-indigo-50/30 border border-blue-100 rounded-lg">
                    <p className="text-gray-900 font-medium">{data.name}</p>
                  </div>
                </div>
                <div className="flex flex-col space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Project ID</Label>
                  <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100/50 border border-gray-200 rounded-lg">
                    <p className="text-gray-600 font-mono text-sm">{data.projectId}</p>
                  </div>
                </div>
                <div className="flex flex-col space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Location</Label>
                  <div className="p-4 bg-gradient-to-r from-green-50/50 to-emerald-50/30 border border-green-100 rounded-lg">
                    <p className="text-gray-900">{data.location}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <div className="flex flex-col space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Micro Location</Label>
                  <div className="p-4 bg-gradient-to-r from-orange-50/50 to-amber-50/30 border border-orange-100 rounded-lg">
                    <p className="text-gray-900">{data.microLocation}</p>
                  </div>
                </div>
                <div className="flex flex-col space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Description</Label>
                  <div className="p-4 bg-gradient-to-r from-purple-50/50 to-violet-50/30 border border-purple-100 rounded-lg min-h-[120px]">
                    <p className="text-gray-900 leading-relaxed">{data.description}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-gray-50/50 border-t border-gray-200 px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 w-full">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Last updated: {new Date().toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={handleEdit} className="hover:bg-gray-100">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit Details
                </Button>
              </div>
            </div>
          </CardFooter>
        </Card>
        
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          onClose={handleCloseDialog}
          onConfirm={handleConfirmDelete}
          title={
            confirmDialog.type === 'soft' ? 'Soft Delete Project' : 
            confirmDialog.type === 'recover' ? 'Recover Project' : 
            'Hard Delete Project'
          }
          message={
            confirmDialog.type === 'soft'
              ? `Are you sure you want to hide "${data.name}"? This will make it invisible to buyers but can be recovered later.`
              : confirmDialog.type === 'recover'
              ? `Are you sure you want to recover "${data.name}"? This will make it visible to buyers again.`
              : `Are you sure you want to permanently delete "${data.name}"? This action cannot be undone and will remove all associated data including phases, units, and applications.`
          }
          confirmText={
            confirmDialog.type === 'soft' ? 'Hide Project' : 
            confirmDialog.type === 'recover' ? 'Recover Project' : 
            'Delete Forever'
          }
          variant={
            confirmDialog.type === 'soft' ? 'warning' : 
            confirmDialog.type === 'recover' ? 'default' : 
            'destructive'
          }
          loading={confirmDialog.loading}
        />
      </div>
    </div>
  );
}