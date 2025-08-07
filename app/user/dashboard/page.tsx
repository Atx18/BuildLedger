"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

import {
  SidebarProvider,
  SidebarInset,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/ui/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const ApplicationsTable = dynamic(
  () =>
    import("@/components/ui/ApplicationsTable").then(
      (mod) => mod.ApplicationsTable
    ),
  { ssr: false }
);

function AccountSection() {
  const { data: session } = useSession();
  
  if (!session?.user) return null;

  const getRoleBadgeColor = (role: string) => {
    switch (role?.toUpperCase()) {
      case 'ADMIN':
        return 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg shadow-red-500/25';
      case 'BUYER':
        return 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25';
      default:
        return 'bg-gradient-to-r from-gray-500 to-slate-500 text-white shadow-lg shadow-gray-500/25';
    }
  };

  return (
    <div className="w-full space-y-8 animate-in fade-in-0 duration-700">
      {/* Header Section with enhanced styling */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-pink-600/10 rounded-2xl blur-xl"></div>
        <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-xl p-8">
          <div className="flex items-center space-x-6">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold shadow-2xl shadow-blue-500/25 transition-all duration-300 hover:scale-105 hover:shadow-blue-500/40">
              {session.user.name?.charAt(0)?.toUpperCase() || session.user.email?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1">
              <h2 className="text-4xl font-black bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent mb-2">
                Account Settings
              </h2>
              <p className="text-gray-600 text-lg font-medium">Manage your personal information and preferences</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Profile Information Card */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-gray-200">
        <div className="px-8 py-6 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900">Profile Information</h3>
          </div>
        </div>
        
        <div className="p-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Name Field */}
            <div className="group">
              <div className="flex items-start space-x-4 p-6 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10 hover:border-blue-200">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/25 group-hover:scale-110 transition-transform duration-300">
                  <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <label className="block text-sm font-bold text-blue-700 mb-2 uppercase tracking-wide">Full Name</label>
                  <p className="text-xl text-gray-900 font-bold">{session.user.name || "Not provided"}</p>
                </div>
              </div>
            </div>
            
            {/* Email Field */}
            <div className="group">
              <div className="flex items-start space-x-4 p-6 rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-100 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/10 hover:border-emerald-200">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/25 group-hover:scale-110 transition-transform duration-300">
                  <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <label className="block text-sm font-bold text-emerald-700 mb-2 uppercase tracking-wide">Email Address</label>
                  <p className="text-xl text-gray-900 font-bold break-all">{session.user.email}</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Role Field - Full Width */}
          <div className="mt-8 group">
            <div className="flex items-start space-x-4 p-6 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10 hover:border-purple-200">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-500/25 group-hover:scale-110 transition-transform duration-300">
                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <label className="block text-sm font-bold text-purple-700 mb-3 uppercase tracking-wide">Account Role</label>
                <span className={`inline-flex items-center px-6 py-3 rounded-xl text-base font-bold transition-all duration-300 hover:scale-105 ${getRoleBadgeColor(session.user.role || 'BUYER')}`}>
                  <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {session.user.role || "BUYER"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type MenuKey = "account" | "apps" | "logout";

export default function DashboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  // ✅ Get initial section from query param or fallback to "account"
  const initialSection = (searchParams.get("section") as MenuKey) || "account";
  const [activeSection, setActiveSection] = useState<MenuKey>(initialSection);

  
  // ✅ Update URL when a section is selected via sidebar
  const handleSectionChange = useCallback(
    (section: MenuKey) => {
      setActiveSection(section);
      const url = new URL(window.location.href);
      url.searchParams.set("section", section);
      window.history.replaceState({}, "", url.toString());
    },
    []
  );

  // ✅ Keep UI in sync if the query param changes 
  useEffect(() => {
    const section = (searchParams.get("section") as MenuKey) || "account";
    setActiveSection(section);
  }, [searchParams]);

  // If not logged in, redirect to login
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // If "logout" is selected, trigger sign out
  useEffect(() => {
    if (activeSection === "logout") {
      signOut({ callbackUrl: "/" });
    }
  }, [activeSection]);

  if (status === "loading" || status === "unauthenticated") return null;

  function renderSection() {
    switch (activeSection) {
      case "account":
        return <AccountSection />;
      case "apps":
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold mb-4">My Applications</h2>
            <ApplicationsTable />
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <SidebarProvider>
      {/* ✅ Pass updated onSelect */}
      <AppSidebar onSelect={handleSectionChange} />

      <SidebarInset>
        <header className="flex h-16 items-center gap-2 border-b px-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>Dashboard</BreadcrumbPage>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>
                  {activeSection === "account"
                    ? "Account"
                    : "My Applications"}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <div className="flex-1 overflow-auto p-4">{renderSection()}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
