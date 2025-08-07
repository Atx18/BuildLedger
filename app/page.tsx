"use client";

import React, { Suspense } from "react";
import Header from "@/components/ui/Header";
import ProjectsSection from "@/components/ui/ProjectsSection";
import Footer from "@/components/ui/footer";
import HeroSection from "@/components/ui/herosection";
// import { useUser } from "@clerk/nextjs";
function Home() {

  // const user = useUser();
  // console.log("User:", user);
  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      <Header />
      <HeroSection />
      <hr className="border-gray-300 w-full my-2" />
      <ProjectsSection />
      <Footer />
    </div>
  );
}

function HomeWithSuspense() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading...</div>}>
      <Home />
    </Suspense>
  );
}
export default HomeWithSuspense;
