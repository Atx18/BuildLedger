// components/ui/Header.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { LayoutDashboard, LogOut, Menu, X, Home } from "lucide-react";
import LoginModal from "@/components/ui/LoginModal";
// import { useUser } from "@clerk/nextjs";


export default function Header({ openModalIfNotAuthenticated = false }) {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (openModalIfNotAuthenticated && status === "unauthenticated") {
      setIsLoginOpen(true);
    }
  }, [openModalIfNotAuthenticated, status]);
  
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // const { user } = useUser()

  const queryString = searchParams?.toString() ?? "";
  const fullCurrentUrl =
    queryString.length > 0 ? `${pathname}?${queryString}` : pathname;

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const dashboardHref =
    session?.user?.role === "ADMIN" ? "/admin/dashboard" : "/user/dashboard";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // User dropdown for desktop and mobile
  const userDropdown = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-300 hover:ring-2 hover:ring-indigo-200 transition"
          aria-label="User menu"
        >
          <Avatar className="h-10 w-10">
            {session?.user?.image ? (
              <AvatarImage
                src={session.user.image}
                alt={`${session.user.name}’s avatar`}
              />
            ) : (
              <AvatarFallback>
                {session?.user?.name
                  ? session.user.name.charAt(0).toUpperCase()
                  : "U"}
              </AvatarFallback>
            )}
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={4}
        className="w-48 bg-white shadow-lg rounded-lg py-1"
      >
        <DropdownMenuItem asChild className="flex items-center px-4 py-2 gap-2 hover:bg-gray-100 cursor-pointer transition">
          <Link href={dashboardHref}>
            <LayoutDashboard className="h-4 w-4 text-gray-600" />
            <span className="text-gray-800">Dashboard</span>
          </Link>
        </DropdownMenuItem>
        {/* <DropdownMenuItem
          onSelect={() => {
            router.push("#");
          }}
          className="flex items-center px-4 py-2 gap-2 hover:bg-gray-100 cursor-pointer transition"
        >
          <User className="h-4 w-4 text-gray-600" />
          <span className="text-gray-800">Account</span>
        </DropdownMenuItem> */}
        <DropdownMenuSeparator className="my-1" />
        <DropdownMenuItem
          onSelect={async () => {
            await signOut({ redirect: false });
          }}
          className="flex items-center px-4 py-2 gap-2 hover:bg-gray-100 cursor-pointer transition text-red-600"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled
          ? "bg-white/80 backdrop-blur-xl border-b border-white/20 shadow-lg"
          : "bg-transparent"
        }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center space-x-2 group cursor-pointer"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
              <Home className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-white" style={{
              textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000'
            }}>
              BuildLedger
            </span>
          </Link>
          {/* Login/User Button - Desktop */}
          <div className="hidden md:block">
            {status === "authenticated" && session?.user ? (
              userDropdown
            ) : (
              <>
                <button

                 onClick={() => setIsLoginOpen(true)}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-full font-medium hover:from-blue-600 hover:to-blue-800 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                
                >
                  Login
                </button>
                <LoginModal
                  isOpen={isLoginOpen}
                  onOpenChange={setIsLoginOpen}
                  callbackUrl={fullCurrentUrl}
                />
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden transition-all duration-300 overflow-hidden ${isMenuOpen ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
            }`}
        >
          <div className="py-4 space-y-4 bg-white/90 backdrop-blur-lg rounded-lg border border-white/20 mt-2">
            <div className="px-4">
              {status === "authenticated" && session?.user ? (
                userDropdown
              ) : (
                <>
                  <button
                    onClick={() => setIsLoginOpen(true)}
                    className="w-full px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-full font-medium hover:from-blue-600 hover:to-blue-800 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    Login
                  </button>
                  <LoginModal
                    isOpen={isLoginOpen}
                    onOpenChange={setIsLoginOpen}
                    callbackUrl={fullCurrentUrl}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
