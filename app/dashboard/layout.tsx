"use client";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";
import { Role } from "@/types/role";



export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role === Role.ADMIN) {
      router.push("/admin");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  return <>{children}</>;
}

