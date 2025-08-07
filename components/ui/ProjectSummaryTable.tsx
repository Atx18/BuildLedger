// src/components/ProjectSummaryTable.tsx
"use client";

import React from "react";
import { useState, useEffect, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  Home,
  Maximize,
  Square,
  IndianRupee,
  Calendar,
} from "lucide-react";
import { PropertyTypeItem } from "@/types/Project";
import { PropertyDetailsTabsLoader } from "./loader";
interface ApiResponse {
  data: {
    projectId: string;
    phaseId: string;
    propertyTypeSummary: PropertyTypeItem[];
  };
}

function ProjectSummaryTable() {
  const params = useParams() as { projectId: string };
  const searchParams = useSearchParams();
  const projectId = params.projectId;
  const phaseId = searchParams.get("phaseId") || "";

  const [items, setItems] = useState<PropertyTypeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPropertyTypes() {
      if (!projectId || !phaseId) {
        setError("Missing projectId or phaseId in URL");
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(
          `/api/project/${projectId}/phases/propertyTypes?phaseId=${phaseId}`
        );
        if (!res.ok) {
          throw new Error(`Fetch failed: ${res.status}`);
        }
        const json: ApiResponse = await res.json();
        setItems(json.data.propertyTypeSummary);
        if (json.data.propertyTypeSummary.length > 0) {
          const firstType = json.data.propertyTypeSummary[0];
          setSelectedUnit(
            `${firstType.bhk}BHK+${firstType.toilets}T+${firstType.studyRooms}SR`
          );
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
      } finally {
        setLoading(false);
      }
    }
    fetchPropertyTypes();
  }, [projectId, phaseId]);

  if (loading) {
    return <PropertyDetailsTabsLoader />
  }

  if (error) {
    return (
      <section className="w-full bg-white py-8">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-red-500">Error: {error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100/30 rounded-full filter blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-100/30 rounded-full filter blur-3xl"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4 relative">
            Project Unit Details
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-blue-500 to-blue-700 rounded-full"></div>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Explore our thoughtfully designed units with premium specifications and
            modern amenities
          </p>
        </div>

        {/* Interactive Table */}
        <div className="bg-white/70 backdrop-blur-xl border border-gray-200/50 rounded-3xl shadow-2xl overflow-hidden">
          {/* Table Header */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-700 text-white">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6">
              <div className="flex items-center space-x-2">
                <Home className="w-5 h-5" />
                <span className="font-semibold">Property Type</span>
              </div>
              <div className="flex items-center space-x-2">
                <Maximize className="w-5 h-5" />
                <span className="font-semibold">Built-up Area</span>
              </div>
              <div className="flex items-center space-x-2">
                <Square className="w-5 h-5" />
                <span className="font-semibold">Carpet Area</span>
              </div>
              <div className="flex items-center space-x-2">
                <IndianRupee className="w-5 h-5" />
                <span className="font-semibold">Price Range</span>
              </div>
            </div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-gray-200">
            {items.map((unit) => {
              const type = `${unit.bhk}BHK+${unit.toilets}T+${unit.studyRooms}SR`;
              const builtUp =
                unit.builtUpAreaRange.min === unit.builtUpAreaRange.max
                  ? `${unit.builtUpAreaRange.min} sq.ft.`
                  : `${unit.builtUpAreaRange.min} - ${unit.builtUpAreaRange.max} sq.ft.`;
              const carpet =
                unit.carpetAreaRange.min === unit.carpetAreaRange.max
                  ? `${unit.carpetAreaRange.min} sq.ft.`
                  : `${unit.carpetAreaRange.min} - ${unit.carpetAreaRange.max} sq.ft.`;
              const priceRange =
                unit.priceRange.min === unit.priceRange.max
                  ? `₹${unit.priceRange.min.toLocaleString()}`
                  : `₹${unit.priceRange.min.toLocaleString()} - ₹${unit.priceRange.max.toLocaleString()}`;
              // You can add pricePerSqft, available, status if your API provides them

              return (
                <div
                  key={type}
                  className={`grid grid-cols-2 md:grid-cols-4 gap-4 p-6 hover:bg-blue-50/50 transition-all duration-300 cursor-pointer group ${selectedUnit === type
                      ? "bg-blue-50/70 border-l-4 border-blue-500"
                      : ""
                    }`}
                  onClick={() => setSelectedUnit(type)}
                >
                  <div className="space-y-1">
                    <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {type}
                    </p>
                    {/* You can show status/available here if needed */}
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-gray-800">{builtUp}</p>
                    {/* <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <TrendingUp className="w-3 h-3" />
                      <span>{unit.pricePerSqft}/sq.ft</span>
                    </div> */}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{carpet}</p>
                    <p className="text-sm text-gray-500">Super built-up</p>
                  </div>
                  <div>
                    <p className="font-bold text-lg bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                      {priceRange}
                    </p>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Calendar className="w-3 h-3" />
                      <span>EMI info</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Footer */}
          <div className="bg-gray-50/50 p-6">
            <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
              <div className="text-sm text-gray-600">
                <span className="font-semibold">Note:</span> Prices are subject to
                change. Contact for latest pricing.
              </div>
              <div className="flex space-x-3">
                <button className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg font-medium hover:from-blue-600 hover:to-blue-800 transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg">
                  Get Price Quote
                </button>
                <button className="px-6 py-2 border-2 border-blue-500 text-blue-600 rounded-lg font-medium hover:bg-blue-500 hover:text-white transition-all duration-300">
                  Compare Units
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProjectSummaryTableWithSuspense() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading...</div>}>
      <ProjectSummaryTable />
    </Suspense>
  );
}

export default ProjectSummaryTableWithSuspense;
