"use client"
import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Star, Calendar, Users, Award, IndianRupee } from 'lucide-react';
import { useParams, useSearchParams } from "next/navigation";
import { PropertyTypeItem } from "@/types/Project";
import { ProjectDetailSkeleton } from "./loader";
interface ProjectDetails {
  name: string;
  location: string;
  microLocation: string;
  startingPrice: number;
  projectImageUrl: string;
  developerName: string;
  amenities: string[];
  currentPhase: string;
  dateOfCompletion: string;
}

interface ApiResponse {
  data: {
    projectId: string;
    phaseId: string;
    propertyTypeSummary: PropertyTypeItem[];
  };
}

const ProjectHero: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const params = useParams() as { projectId: string };
  const searchParams = useSearchParams();
  const projectId = params.projectId;
  const phaseId = searchParams.get("phaseId") || "";

  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [propertyTypes, setPropertyTypes] = useState<PropertyTypeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.pageYOffset;
      const rate = scrolled * -0.3;

      if (heroRef.current) {
        heroRef.current.style.transform = `translateY(${rate}px)`;
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function fetchProjectDetails() {
      try {
        // Fetch project details
        const projectRes = await fetch(`/api/project/${projectId}`);
        if (!projectRes.ok) throw new Error('Failed to fetch project details');
        const projectData = await projectRes.json();
        setProject(projectData.data);

        // Fetch property types
        const propertyTypesRes = await fetch(
          `/api/project/${projectId}/phases/propertyTypes?phaseId=${phaseId}`
        );
        if (!propertyTypesRes.ok) throw new Error('Failed to fetch property types');
        const propertyTypesData: ApiResponse = await propertyTypesRes.json();
        setPropertyTypes(propertyTypesData.data.propertyTypeSummary);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    }

    if (projectId) {
      fetchProjectDetails();
    }
  }, [projectId, phaseId]);

  if (loading) return <ProjectDetailSkeleton />;
  if (error) return <div>Error: {error}</div>;
  if (!project) return <div>No project data found</div>;

  // Calculate configuration (available BHKs)
  const availableBHKs = Array.from(new Set(propertyTypes.map(pt => pt.bhk)))
    .sort((a, b) => a - b)
    .map(bhk => `${bhk} BHK`)
    .join(", ");

  // Calculate price range
  const priceRange = propertyTypes.length > 0 ? {
    min: Math.min(...propertyTypes.map(pt => pt.priceRange.min)),
    max: Math.max(...propertyTypes.map(pt => pt.priceRange.max))
  } : { min: project.startingPrice, max: project.startingPrice };

  return (
    <section className="relative h-[108vh] overflow-hidden">
      {/* Parallax Background */}
      <div
        ref={heroRef}
        className="absolute inset-0 w-full h-[100%] bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('${project.projectImageUrl}')`
        }}
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-blue-800/70 to-indigo-900/80" />

      {/* Content */}
      <div className="relative z-20 flex flex-col justify-center h-full px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Project Info */}
            <div className="space-y-6 animate-fade-in-up">
              {/* Project Badge */}
              <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-lg border border-white/20 rounded-full px-4 py-2">
                <Award className="w-4 h-4 text-yellow-400" />
                <span className="text-white text-sm font-medium">Premium Project</span>
              </div>

              {/* Project Title */}
              <h1 className="text-4xl lg:text-6xl font-bold text-white leading-tight">
                <span className="bg-gradient-to-r from-white via-blue-100 to-blue-200 bg-clip-text text-transparent">
                  {project.name}
                </span>
              </h1>

              {/* Location */}
              <div className="flex items-center space-x-2 text-blue-200">
                <MapPin className="w-5 h-5" />
                <span className="text-lg">{project.microLocation}, {project.location}</span>
              </div>

              {/* Key Features */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Users className="w-5 h-5 text-green-400" />
                    <span className="text-white font-semibold">Configuration</span>
                  </div>
                  <p className="text-lg font-bold text-white">{availableBHKs}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Calendar className="w-5 h-5 text-blue-400" />
                    <span className="text-white font-semibold">Possession</span>
                  </div>
                  <p className="text-lg font-bold text-white">
                    {new Date(project.dateOfCompletion).toLocaleString('default', { month: 'long', year: 'numeric' })}
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <IndianRupee className="w-5 h-5 text-purple-400" />
                    <span className="text-white font-semibold">Price Range</span>
                  </div>
                  <p className="text-lg font-bold text-white">
                    ₹{(priceRange.min / 100000).toFixed(1)}L - ₹{(priceRange.max / 100000).toFixed(1)}L
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <span className="text-white font-semibold">Developer</span>
                  </div>
                  <p className="text-lg font-bold text-white">{project.developerName}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                <button className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-800 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl">
                  Schedule Site Visit
                </button>
                <button className="px-8 py-3 border-2 border-white/30 text-white rounded-xl font-semibold hover:bg-white/10 backdrop-blur-lg transition-all duration-300">
                  Download Brochure
                </button>
              </div>
            </div>

            {/* Project Stats */}
            {/* <div className="space-y-6 animate-fade-in-up animation-delay-300">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">Project Highlights</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-200">Configuration</span>
                    <span className="text-white font-semibold">{availableBHKs}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-blue-200">Price Range</span>
                    <span className="text-white font-semibold">
                      ₹{(priceRange.min / 100000).toFixed(1)}L - ₹{(priceRange.max / 100000).toFixed(1)}L
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-blue-200">Amenities</span>
                    <span className="text-white font-semibold">{project.amenities?.length || 0}+</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-blue-200">Possession</span>
                    <span className="text-white font-semibold">
                      {new Date(project.dateOfCompletion).toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectHero;