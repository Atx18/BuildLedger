"use client";

import * as React from "react";
import { useSession, signOut } from "next-auth/react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  User,
  LogOut,
  AppWindow,
} from "lucide-react"; // ✅ Elegant icons from Lucide

type MenuKey = "account" | "apps" | "logout";

interface Props {
  onSelect: (key: MenuKey) => void;
}

export function AppSidebar({ onSelect }: Props) {
  const { data: session } = useSession();
  const user = session?.user;

  return (
    <Sidebar
      collapsible="icon"
      className="w-60 bg-white/70 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-200 p-3"
    >
      {/* Header */}
      <SidebarHeader className="flex items-center gap-3 px-4 py-5">
        <Avatar className="h-10 w-10 ring-2 ring-gray-100">
          {user?.image ? (
            <AvatarImage src={user.image} alt={user.name ?? "User avatar"} />
          ) : (
            <AvatarFallback className="bg-gray-200 text-gray-600">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </AvatarFallback>
          )}
        </Avatar>
        <div className="truncate">
          <p className="text-gray-900 font-semibold">{user?.name ?? "Guest"}</p>
        </div>
      </SidebarHeader>

      {/* Menu */}
      <SidebarContent className="mt-2">
        <SidebarMenu className="space-y-1 list-none">
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => onSelect("account")}
              className="flex items-center gap-2 w-full px-4 py-2 rounded-lg text-gray-700 hover:bg-indigo-50 transition-all"
            >
              <User className="w-5 h-5 text-indigo-600" />
              Account
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => onSelect("apps")}
              className="flex items-center gap-2 w-full px-4 py-2 rounded-lg text-gray-700 hover:bg-indigo-50 transition-all"
            >
              <AppWindow className="w-5 h-5 text-indigo-600" />
              My Applications
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <div className="my-3 border-t border-gray-200" />

        <SidebarMenu className="list-none">
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => {
                onSelect("logout");
                signOut({ callbackUrl: "/" });
              }}
              className="flex items-center gap-2 w-full px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-all"
            >
              <LogOut className="w-5 h-5 text-red-500" />
              Logout
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>

      {/* Footer (optional) */}
      <SidebarFooter className="px-4 py-3 text-xs text-gray-400 text-center">
        RELMS © 2025
      </SidebarFooter>
    </Sidebar>
  );
}