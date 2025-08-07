"use client";


import { signOut } from "next-auth/react";
import { useAuth } from "../context/AuthContext";
import { Role } from "@/types/role"; 
// import { UserButton, useUser } from "@clerk/nextjs";



export default function Navigation() {
  const { session } = useAuth();
  // const { user } = useUser();
  return (
    <nav className="bg-primary text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center">
          <span className="font-bold text-xl">
            {session?.user?.role === Role.ADMIN
              ? "Admin Dashboard"
              : "User Dashboard"}
          </span>
        </div>
        
        <div className="flex items-center space-x-4">
          <span>Hello, {session?.user?.name || session?.user?.email}</span>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="bg-red-600 hover:bg-red-700 text-white py-1 px-3 rounded"
          >
            Sign Out
          </button>
          
        </div>
      </div>
    </nav>
  );
}