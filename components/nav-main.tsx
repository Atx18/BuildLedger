"use client"

import { ChevronRight, type LucideIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import Link from "next/link"
export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
      isActive?: boolean
    }[]
  }[]
}) {
  return (
    <SidebarGroup>
      <div className="px-3 py-2">
        <h4 className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
          Management
        </h4>
      </div>
      <SidebarMenu>
        {items.map((item, index) => (
          <Collapsible
            key={item.title}
            asChild
            defaultOpen={item.isActive}
            className="group/collapsible"
          >
            <SidebarMenuItem className={`${index > 0 ? 'mt-1' : ''}`}>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton 
                  tooltip={item.title} 
                  className={`group/item transition-all duration-200 hover:bg-sidebar-accent/50 ${item.isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : ""}`}
                >
                  {item.icon && <item.icon className={`transition-colors ${item.isActive ? "text-sidebar-accent-foreground" : ""}`} />}
                  <span className={item.isActive ? "font-semibold" : ""}>{item.title}</span>
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub className="ml-4 border-l border-sidebar-border/30 pl-2 space-y-1">
                  {item.items?.map((subItem) => (
                    <SidebarMenuSubItem key={subItem.title}>
                      <SidebarMenuSubButton 
                        asChild 
                        className={`transition-all duration-200 hover:bg-sidebar-accent/50 ${subItem.isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : ""}`}
                      >
                        <Link href={subItem.url} className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full transition-colors ${subItem.isActive ? "bg-sidebar-accent-foreground" : "bg-transparent"}`} />
                          <span className={subItem.isActive ? "font-semibold" : ""}>{subItem.title}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
