"use client";

import React, { useState, useEffect, useRef } from "react";
import ProjectCard from "@/components/ui/ProjectCard";
import { RawProject, ProjectDetail, PropertyTypeItem } from "@/types/Project";
import { logger } from "@/middlewares/logger";
import { ProjectCardLoader } from "./loader";

interface ProjectListAPIResponse {
  data: {
    projects: RawProject[];
    total: number;
    offset: number;
    limit: number;
  };
}
export default function ProjectsSection() {
  
  const [projects, setProjects] = useState<(ProjectDetail & { propertyTypes?: PropertyTypeItem[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCards, setVisibleCards] = useState<number[]>([]);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cardIndex = parseInt(entry.target.getAttribute('data-index') || '0');
            setVisibleCards(prev => [...prev, cardIndex]);
          }
        });
      },
      { threshold: 0.2 }
    );

    const cards = sectionRef.current?.querySelectorAll('.project-card');
    cards?.forEach(card => observer.observe(card));

    return () => observer.disconnect();
  }, [loading]);
  useEffect(() => {
    async function fetchProjectsAndDetails() {
      try {
        const res = await fetch("/api/project?offset=0&limit=10");
        if (!res.ok) {
          throw new Error(`Fetch failed with status ${res.status}`);
        }
        const json: ProjectListAPIResponse = await res.json();
        const rawArray = Array.isArray(json.data.projects) ? json.data.projects : [];

        // If your API returns propertyTypes, map them here. Otherwise, fetch them as needed.
        const baseProjects = (rawArray as RawProject[]).map((p) => ({
          id: p._id,
          projectId: p.projectId,
          imageSrc: p.projectImageUrl || "",
          title: p.name,
          location: p.location,
          microLocation: p.microLocation,
          completionDate: new Date(p.dateOfCompletion).toLocaleString("default", {
            month: "long",
            year: "numeric",
          }),
          price: `₹ ${(p.startingPrice ?? 0).toLocaleString()}`,
          developer: p.developerName,
          currentPhase: typeof p.currentPhase === "string"
            ? p.currentPhase
            : (p.currentPhase as { _id: string })?._id ?? "",
          amenities: Array.isArray(p.amenities) ? p.amenities : [],
          saleableMin: 0, // Fill with real data if available
          saleableMax: 0, // Fill with real data if available
          startingPrice: p.provisionalBookingAmount ?? 0,
          // propertyTypes: p.propertyTypes || [], // Uncomment if your API provides this
        }));

        const detailedProjects = await Promise.all(
          baseProjects.map(async (proj) => {
            let saleableMin = Infinity;
            let saleableMax = 0;
            let propertyTypes = [];

            try {
              const ptRes = await fetch(
                `/api/project/${proj.projectId}/phases/propertyTypes?phaseId=${proj.currentPhase}`
              );
              if (ptRes.ok) {
                const ptJson = await ptRes.json();
                propertyTypes = ptJson.data.propertyTypeSummary || [];

                // Calculate min/max from propertyTypes
                propertyTypes.forEach((it: PropertyTypeItem) => {
                  if (it.saleableAreaRange) {
                    saleableMin = Math.min(saleableMin, it.saleableAreaRange.min);
                    saleableMax = Math.max(saleableMax, it.saleableAreaRange.max);
                  }
                });

                if (saleableMin === Infinity) {
                  saleableMin = 0;
                  saleableMax = 0;
                }
              }
            } catch (err) {
              logger.error('Error fetching property types:', err as Error);
              saleableMin = 0;
              saleableMax = 0;
            }

            return {
              ...proj,
              saleableMin,
              saleableMax,
              propertyTypes // Add this
            };
          })
        );

        setProjects(detailedProjects);
      } catch (err) {
        logger.error("Error fetching projects:", err as Error);
      } finally {
        setLoading(false);
      }
    }

    fetchProjectsAndDetails();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-16 lg:py-24 bg-gradient-to-br from-slate-50 to-blue-50/30 relative overflow-hidden"
    >
      {/* Background Elements */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-200/20 rounded-full filter blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-200/20 rounded-full filter blur-3xl"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-block">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4 relative">
              Total Projects
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-blue-500 to-blue-700 rounded-full"></div>
            </h2>
          </div>
          <div className="flex items-center justify-center space-x-2 mt-6">
            <span className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              {String(projects.length).padStart(2, "0")}
            </span>
            <span className="text-xl text-gray-600 font-medium">Project(s)</span>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
          {loading ? (
            // Show loading cards
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="project-card">
                <ProjectCardLoader />
              </div>
            ))
          ) : (
            projects.map((project, index) => (
              <div
                key={project.id}
                data-index={index}
                className={`project-card transform transition-all duration-1000 ${visibleCards.includes(index)
                  ? "translate-y-0 opacity-100"
                  : "translate-y-12 opacity-0"
                  }`}
                style={{
                  transitionDelay: `${index * 200}ms`,
                }}
              >
                <ProjectCard
                  project={project}
                  propertyTypes={project.propertyTypes || []}
                />
              </div>
            ))
          )}
        </div>

        {/* View All Button */}
        <div className="text-center mt-16">
          <button className="group relative px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-full font-semibold text-lg hover:from-blue-600 hover:to-blue-800 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-2xl overflow-hidden">
            <span className="relative z-10">View All Projects</span>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-800 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
          </button>
        </div>
      </div>
    </section>
  );
}
