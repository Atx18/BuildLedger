"use client";

import React, { ReactNode } from "react";
import { useSession } from "next-auth/react";
import Header from "@/components/ui/Header";

interface BookingsLayoutProps {
  children: ReactNode;
}

export default function BookingsLayout({ children }: BookingsLayoutProps) {
  const { status } = useSession();

  if (status === "unauthenticated") {
    return <Header openModalIfNotAuthenticated={true} />;
  }

  return (
    <>
      <Header openModalIfNotAuthenticated={false} />
      {children}
    </>
  );
}