"use client";

import React, { ReactNode, useEffect, useContext } from "react";
import { useRouter, useParams, usePathname } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { Role } from "@/types/role";
import { ProjectsProvider, ProjectsContext } from "./ProjectsContext";
import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";

// Function to generate dynamic breadcrumbs based on current path
function getBreadcrumbs(pathname: string) {
  const pageMapping = {
    'ProjectInfo': { section: 'Inventory Management', page: 'Project Info' },
    'PhaseInfo': { section: 'Inventory Management', page: 'Phases Info' },
    'UnitTypeInfo': { section: 'Inventory Management', page: 'Unit Type Info' },
    'UnitInfo': { section: 'Inventory Management', page: 'Unit Info' },
    'UnitTag': { section: 'Inventory Management', page: 'Unit Tags' },
    // Kit Management subpages
    'manage-kit': { section: 'Kit Management', page: 'Manage Kit' },
    'print-kit': { section: 'Kit Management', page: 'Print Kit' },
    'manage-applications': { section: 'Kit Management', page: 'Manage Applications' },
    // Lottery Management subpages
    'configure': { section: 'Lottery Management', page: 'Configure Lottery' },
    'results': { section: 'Lottery Management', page: 'Lottery Results' },
  };

  // Extract the page name from pathname
  const pathSegments = pathname.split('/');
  const currentPage = pathSegments[pathSegments.length - 1];
  
  // Get mapping or default
  const mapping = pageMapping[currentPage as keyof typeof pageMapping] || 
    { section: 'Building Your Project', page: 'Data Fetching' };
  
  return mapping;
}

function DashboardContent({ children }: { children: ReactNode }) {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const projectId = params.projectId as string | undefined;

  const { session, status } = useAuth();
  const projects = useContext(ProjectsContext);
  
  // Get dynamic breadcrumbs
  const breadcrumbs = getBreadcrumbs(pathname);

  useEffect(() => {
    if (status === "authenticated") {
      if (session?.user?.role !== Role.ADMIN) {
        router.push(
          session?.user?.role === Role.BUYER ? "/user/dashboard" : "/login"
        );
      }
    } else if (status === "unauthenticated") {
      router.push("/");
    }
  }, [session, status, router]);

  useEffect(() => {
    if (
      status === "authenticated" &&
      projects &&
      projects.length > 0 &&
      !projectId
    ) {
      router.replace(`/admin/dashboard/${projects[0].projectId}/ProjectInfo`);
    }
  }, [projects, projectId, router, status]);

  // const handlePublish = useCallback(() => {
  //   console.log("Publish clicked! Mark project as published in DB.");
  // }, []);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 items-center px-4 gap-2">
          <SidebarTrigger />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">{breadcrumbs.section}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>{breadcrumbs.page}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          {/* <div className="ml-auto">
            <Button onClick={handlePublish}>Publish</Button>
          </div> */}
        </header>
        <main className="p-4 flex-1 flex flex-col gap-4 overflow-hidden">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ProjectsProvider>
      <DashboardContent>{children}</DashboardContent>
    </ProjectsProvider>
  );
}