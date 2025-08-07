"use client";
import Header from "@/components/ui/Header";
import ProjectSummaryTable from "@/components/ui/ProjectSummaryTable";
import PropertyDetailsTabs from "@/components/ui/PropertyDetailsTabs";
import ProjectHero from "@/components/ui/projectsummaryhero";
import Footer from "@/components/ui/footer";
import { Suspense } from "react";
import { FullPageLoader } from "@/components/ui/loader";
function ProjectPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header />
      <ProjectHero />
      <hr className="border-gray-200 w-full" />
      <ProjectSummaryTable />
      <PropertyDetailsTabs />
      <Footer />
    </div>
  );
}

function ProjectPageWithSuspense() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <ProjectPage />
    </Suspense>
  );
}

export default ProjectPageWithSuspense;