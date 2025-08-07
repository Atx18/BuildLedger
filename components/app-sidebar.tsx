"use client";

import * as React from "react";
import {
  Building,
  AudioWaveform,
  Command,
  GalleryVerticalEnd,
  Group,
  Settings,
  Package,
  Dice6,
} from "lucide-react";
import { useParams, usePathname } from "next/navigation";
import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { ProjectsContext } from "@/app/admin/dashboard/ProjectsContext";

const LOGO_OPTIONS = [
  GalleryVerticalEnd,
  AudioWaveform,
  Command,
];

export function AppSidebar(
  props: React.ComponentProps<typeof Sidebar>
): React.ReactElement {
  const { projectId } = useParams() as { projectId?: string };
  const pathname = usePathname();
  const projects = React.useContext(ProjectsContext);

  const teams = React.useMemo(() => {
    if (!projects) return [];
    return projects.map((p) => ({
      name: p.name.trim(),
      ProjectId: p.projectId,
      logo: LOGO_OPTIONS[Math.floor(Math.random() * LOGO_OPTIONS.length)],
    }));
  }, [projects]);

  const navMain = React.useMemo(
    () => [
      {
        title: "Inventory Management",
        icon: Building,
        url: "#",
        isActive: pathname.includes("/ProjectInfo") || pathname.includes("/PhaseInfo") || pathname.includes("/UnitTypeInfo") || pathname.includes("/UnitInfo") || pathname.includes("/UnitTag"),
        items: [
          {
            title: "Project Info",
            url: projectId
              ? `/admin/dashboard/${projectId}/ProjectInfo`
              : "#",
            isActive: pathname.includes("/ProjectInfo"),
          },
          {
            title: "Phases Info",
            url: projectId
              ? `/admin/dashboard/${projectId}/PhaseInfo`
              : "#",
            isActive: pathname.includes("/PhaseInfo"),
          },
          {
            title: "Unit Type Info",
            url: projectId
              ? `/admin/dashboard/${projectId}/UnitTypeInfo`
              : "#",
            isActive: pathname.includes("/UnitTypeInfo"),
          },
          {
            title: "Unit Info",
            url: projectId
              ? `/admin/dashboard/${projectId}/UnitInfo`
              : "#",
            isActive: pathname.includes("/UnitInfo"),
          },
          {
            title: "Unit Tags",
            url: projectId
              ? `/admin/dashboard/${projectId}/UnitTag`
              : "#",
            isActive: pathname.includes("/UnitTag"),
          },
        ],
      },
      {
        title: "Kit Management",
        icon: Package,
        url: "#",
        isActive: pathname.includes("/kit-management"),
        items: [
          {
            title: "Manage Applications",
            url: projectId
              ? `/admin/dashboard/${projectId}/kit-management/manage-applications`
              : "#",
            isActive: pathname.includes("/manage-applications"),
          },
          {
            title: "Print Kit",
            url: projectId
              ? `/admin/dashboard/${projectId}/kit-management/print-kit`
              : "#",
            isActive: pathname.includes("/print-kit"),
          },
          {
            title: "Manage Kit",
            url: projectId
              ? `/admin/dashboard/${projectId}/kit-management/manage-kit`
              : "#",
            isActive: pathname.includes("/manage-kit"),
          },
        ],
      },
      {
        title: "Lottery Management",
        icon: Dice6,
        url: "#",
        isActive: pathname.includes("/lottery"),
        items: [
          {
            title: "Configure Lottery",
            url: projectId
              ? `/admin/dashboard/${projectId}/lottery/configure`
              : "#",
            isActive: pathname.includes("/lottery/configure"),
          },
          {
            title: "Lottery Results",
            url: projectId
              ? `/admin/dashboard/${projectId}/lottery/results`
              : "#",
            isActive: pathname.includes("/lottery/results"),
          },
        ],
      },
    ],
    [projectId, pathname]
  );

  const navProjects = React.useMemo(
    () => [
      { name: "Team Management", url: "#", icon: Group },
      { name: "Settings", url: "#", icon: Settings },
    ],
    []
  );

  return (
    <Sidebar 
      collapsible="icon" 
      className="border-r border-sidebar-border bg-sidebar"
      {...props}
    >
      <SidebarHeader className="border-b border-sidebar-border/50 bg-sidebar">
        {teams.length > 0 ? (
          <TeamSwitcher teams={teams} />
        ) : (
          <div className="flex items-center justify-center p-4 text-sidebar-foreground/70">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-sidebar-accent rounded-full animate-pulse" />
              <span className="text-sm font-medium">Loading projects...</span>
            </div>
          </div>
        )}
      </SidebarHeader>
      <SidebarContent className="bg-sidebar">
        <div className="space-y-2">
          <NavMain items={navMain} />
          <div className="px-2">
            <div className="h-px bg-sidebar-border/30 my-2" />
          </div>
          <NavProjects projects={navProjects} />
        </div>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/50 bg-sidebar">
        <NavUser />
      </SidebarFooter>
      <SidebarRail className="bg-sidebar-border/20" />
    </Sidebar>
  );
}
