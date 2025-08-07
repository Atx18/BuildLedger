"use client"

import {
  Folder,
  Forward,
  MoreHorizontal,
  Trash2,
  type LucideIcon,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import Link from "next/link"
import * as React from "react"
import { usePathname} from "next/navigation";

export function NavProjects({
  projects,
}: {
  projects: {
    name: string
    url: string
    icon: LucideIcon
    subItems?: { title: string; url: string }[]
  }[]
}) {
  const { isMobile } = useSidebar();
  const pathname = usePathname();


  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <div className="px-3 py-2">
        <h4 className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
          Administration
        </h4>
      </div>
      <SidebarMenu>
        {projects.map((item) => (
          <SidebarMenuItem key={item.name}>
            <SidebarMenuButton 
              asChild 
              isActive={pathname === item.url}
              className="transition-all duration-200 hover:bg-sidebar-accent/50"
            >
              <Link href={item.url} className="flex items-center gap-2">
                <item.icon className={`transition-colors ${pathname === item.url ? "text-sidebar-accent-foreground" : ""}`} />
                <span className={`transition-all ${pathname === item.url ? "font-semibold" : ""}`}>{item.name}</span>
              </Link>
            </SidebarMenuButton>
            {/* Enhanced dropdown menu for other actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuAction showOnHover className="transition-all duration-200 hover:bg-sidebar-accent/50">
                  <MoreHorizontal />
                  <span className="sr-only">More</span>
                </SidebarMenuAction>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-48 rounded-lg shadow-lg border-sidebar-border"
                side={isMobile ? "bottom" : "right"}
                align={isMobile ? "end" : "start"}
              >
                <DropdownMenuItem className="hover:bg-sidebar-accent transition-colors">
                  <Folder className="text-muted-foreground" />
                  <span>View {item.name}</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-sidebar-accent transition-colors">
                  <Forward className="text-muted-foreground" />
                  <span>Share {item.name}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="hover:bg-destructive/10 text-destructive hover:text-destructive transition-colors">
                  <Trash2 className="text-destructive" />
                  <span>Delete {item.name}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        ))}
        <SidebarMenuItem>
          <SidebarMenuButton className="text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-all duration-200">
            <MoreHorizontal className="text-sidebar-foreground/70" />
            <span>More</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}
