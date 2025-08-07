// app/providers.tsx
"use client";

import { SessionProvider } from "next-auth/react";
import { AuthProvider } from "./context/AuthContext";
import { BookingProvider } from "./context/BookingContext";
// import { ClerkProvider } from "@clerk/nextjs";
import { FormProvider } from "./context/FormContext";
import type { Session } from "next-auth";

interface ProvidersProps {
  children: React.ReactNode;
  session: Session | null;
}

export function Providers({ children, session }: ProvidersProps) {
  return (
      <SessionProvider session={session}>
        <AuthProvider>
          <BookingProvider>
            <FormProvider>{children}</FormProvider>
          </BookingProvider>
        </AuthProvider>
      </SessionProvider>
  );
}
