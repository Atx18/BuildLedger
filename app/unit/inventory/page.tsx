// app/unit/inventory/page.tsx
"use client";

import { useSearchParams } from "next/navigation";
import Header from "@/components/ui/Header";
import AvailableUnitsSection from "@/components/ui/AvailableUnitsSection";
import { Suspense } from "react";
import { FullPageLoader } from "@/components/ui/loader";
function AvailableUnitsPage() {
  const searchParams = useSearchParams();

  // These three must exist as query params:
  const projectId = searchParams.get("projectId") || "";
  const phaseId = searchParams.get("phaseId") || "";
  const unitTypeId = searchParams.get("unitTypeId") || "";

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* Divider line below the header */}
      <hr className="border-gray-200 w-full mt-20" />
      <AvailableUnitsSection
        projectId={projectId}
        phaseId={phaseId}
        unitTypeId={unitTypeId}
      />
    </div>
  );
}


function AvailableUnitsPageWithSuspense() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <AvailableUnitsPage />
    </Suspense>
  );
}
export default AvailableUnitsPageWithSuspense;