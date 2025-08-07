// src/components/PropertyDetailsTabs.tsx
"use client";

import React from "react";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import {
  MapPin,
  Camera,
  FileText,
  Calculator,
  Phone,
  Trees,
} from "lucide-react";
import { UnitTypeConfig } from "@/types/UnitTypeConfig";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import { useBooking } from "@/app/context/BookingContext";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AmenitiesTab from "@/components/ui/amenitiestab";
import { PropertyDetailsTabsLoader } from "./loader";
import { logger } from "@/middlewares/logger";
const TABS = [
  // { id: "overview", label: "Overview", icon: Home },
  { id: "floorplans", label: "Floor Plans", icon: FileText },
  { id: "amenities", label: "Amenities", icon: Trees },
  { id: "gallery", label: "Gallery", icon: Camera },
  { id: "location", label: "Location", icon: MapPin },
  { id: "pricing", label: "Pricing", icon: Calculator },
];

interface Project {
  amenities: string[];
}

function PropertyDetailsTabs() {
  const router = useRouter();
  const params = useParams() as { projectId: string };
  const searchParams = useSearchParams();
  const projectId = params.projectId;
  const phaseId = searchParams.get("phaseId") || "";
  const { setBooking } = useBooking();

  const [activeTab, setActiveTab] = useState("floorplans");
  const [unitTypes, setUnitTypes] = useState<UnitTypeConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState("");
  const [, setProject] = useState<Project | null>(null);
  useEffect(() => {
    async function fetchUnitTypes() {
      if (!projectId || !phaseId) {
        setError("Missing projectId or phaseId");
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/project/${projectId}/phases/${phaseId}/unit-type`);
        if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
        const json = await res.json();
        const allUnits: UnitTypeConfig[] = Array.isArray(json.data) ? json.data : [];
        setUnitTypes(allUnits);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
      } finally {
        setLoading(false);
      }
    }
    fetchUnitTypes();
  }, [projectId, phaseId]);

  useEffect(() => {
    async function fetchProjectDetails() {
      if (!projectId) return;

      try {
        const res = await fetch(`/api/project/${projectId}`);
        if (!res.ok) throw new Error('Failed to fetch project details');
        const data = await res.json();
        setProject(data.data);
      } catch (err) {
        logger.error('Error fetching project details:', err as Error);
      }
    }

    fetchProjectDetails();
  }, [projectId]);

  // Group by “{bhk}BHK+{toiletCount}T+{studyRooms}SR”
  const groups: Record<string, UnitTypeConfig[]> = {};
  unitTypes.forEach((u) => {
    const key = `${u.bhk}BHK+${u.toilets.length}T+${u.studyRooms}SR`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(u);
  });
  const groupKeys = Object.keys(groups);

  // Set initial active group if not set
  useEffect(() => {
    if (groupKeys.length > 0 && !activeGroup) {
      setActiveGroup(groupKeys[0]);
    }
  }, [activeGroup, groupKeys]);

  const handleBookClick = (unitTypeMongoId:string,unitTypeId: string,projectMongoId: string, phaseMongoId: string) => {
       setBooking({
      projectId:   projectMongoId,
      phaseId:     phaseMongoId,
      unitTypeId:  unitTypeMongoId,
      unitId:      "",
    });
    const encoded = encodeURIComponent(unitTypeId);
    router.push(
      `/unit/inventory?projectId=${projectId}&phaseId=${phaseId}&unitTypeId=${encoded}&limit=30`
    );
  };


  // Example: gallery images from floorPlan/isometricView
  const galleryImages = unitTypes
    .flatMap((u) => [u.floorPlan, u.isometricView])
    .filter(Boolean);


  if (loading) {
    return <PropertyDetailsTabsLoader />;
  }
  // Group amenities by category

  const renderTabContent = () => {
    if (error) {
      return <p className="text-red-500">Error: {error}</p>;
    }
    if (unitTypes.length === 0) {
      return <p className="text-gray-600">No unit types found for this phase.</p>;
    }

    switch (activeTab) {
      case "floorplans":
        return (
          <div className="space-y-8">
            <h3 className="text-2xl font-bold text-gray-900">Floor Plans</h3>

            <Tabs
              defaultValue={groupKeys[0]}
              value={activeGroup}
              onValueChange={(val) => setActiveGroup(val)}
            >
              <TabsList className="bg-gray-100 rounded-md p-1 mb-6">
                {groupKeys.map((grp) => {
                  const isActive = activeGroup === grp;
                  return (
                    <TabsTrigger
                      key={grp}
                      value={grp}
                      className={`px-4 py-2 text-sm font-medium rounded-md ${isActive
                        ? "bg-white text-gray-900 shadow"
                        : "text-gray-600 hover:bg-gray-200"
                        }`}
                    >
                      {grp}
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {groupKeys.map((grp) => (
                <TabsContent key={grp} value={grp}>
                  <div className="space-y-4">
                    {groups[grp].map((utc) => (
                      <div
                        key={utc.unitTypeId}
                        className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center border border-gray-200 rounded-lg p-4"
                      >
                        <div className="col-span-1 ">
                    <div className="text-gray-800 font-medium">{utc.label}</div>
                    <div className="text-sm text-gray-600 mt-1">
                      {utc.bhk} {utc.bhk > 1 ? 'bedrooms' : 'bedroom'} , {utc.toilets.length} {utc.toilets.length > 1 ? 'toilets' : 'toilet'}
                    </div>
                    <div className="text-sm text-gray-600">
                      {utc.studyRooms} {utc.studyRooms > 1 ? 'studyRooms' : 'studyRoom'}
                    </div>
                  </div>

                        {/* Floor Plan with Dialog */}
                        <div className="col-span-1 flex justify-center">
                          <Dialog>
                            <DialogTrigger asChild>
                              <div className="h-24 w-36 cursor-pointer overflow-hidden rounded-md border border-gray-200">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={utc.floorPlan}
                                  alt={`Floor Plan ${utc.unitTypeId}`}
                                  className="h-full w-full object-cover rounded-md"
                                />
                              </div>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-3xl">
                              <DialogHeader>
                                <DialogTitle>Floor Plan</DialogTitle>
                                <DialogClose asChild>
                                </DialogClose>
                              </DialogHeader>
                              <div className="mt-4 flex justify-center">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={utc.floorPlan}
                                  alt={`Floor Plan ${utc.unitTypeId}`}
                                  className="max-h-[80vh] w-auto object-contain"
                                />
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>

                        {/* Isometric View with Dialog */}
                        <div className="col-span-1 flex justify-center">
                          <Dialog>
                            <DialogTrigger asChild>
                              <div className="h-24 w-36 cursor-pointer overflow-hidden rounded-md border border-gray-200">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={utc.isometricView}
                                  alt={`Isometric View ${utc.unitTypeId}`}
                                  className="h-full w-full object-cover rounded-md"
                                />
                              </div>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-3xl">
                              <DialogHeader>
                                <DialogTitle>Isometric View</DialogTitle>
                                <DialogClose asChild>
                                </DialogClose>
                              </DialogHeader>
                              <div className="mt-4 flex justify-center">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={utc.isometricView}
                                  alt={`Isometric View ${utc.unitTypeId}`}
                                  className="max-h-[80vh] w-auto object-contain"
                                />
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>

                        <div className="col-span-1 text-gray-700 text-sm">
                          <p className="mb-1">
                            <span className="font-semibold">Saleable Area:</span>{" "}
                            {utc.saleableArea} sq.ft
                          </p>
                          <p className="mb-1">
                            <span className="font-semibold">Built-Up Area:</span>{" "}
                            {utc.builtUpArea} sq.ft
                          </p>
                          <p className="mb-1">
                            <span className="font-semibold">Carpet Area:</span>{" "}
                            {utc.carpetArea} sq.ft
                          </p>
                         
                        </div>

                        <div className="col-span-1 flex justify-center">
                          <Button onClick={() => handleBookClick(utc._id, utc.unitTypeId, utc.projectId,utc.phaseId )}>
                            View
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        );
      case "amenities":

        return <AmenitiesTab />;
      case "gallery":
        return (
          <div className="space-y-8">
            <h3 className="text-2xl font-bold text-gray-900">Project Gallery</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryImages.map((img, idx) => (
                <div
                  key={idx}
                  className="relative group overflow-hidden rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img}
                    alt={`Gallery ${idx + 1}`}
                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                    <Camera className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case "location":
        return (
          <div className="space-y-8">
            <h3 className="text-2xl font-bold text-gray-900">Prime Location</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl">
                  <h4 className="text-xl font-bold text-gray-900 mb-4">Connectivity</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Nearby Railway Station</span>
                      <span className="font-semibold text-blue-600">--</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Airport</span>
                      <span className="font-semibold text-blue-600">--</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">IT Parks</span>
                      <span className="font-semibold text-blue-600">--</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Shopping Malls</span>
                      <span className="font-semibold text-blue-600">--</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-200 rounded-2xl h-96 flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Interactive Map Coming Soon</p>
                </div>
              </div>
            </div>
          </div>
        );
      case "pricing":
        return (
          <div className="space-y-8">
            <h3 className="text-2xl font-bold text-gray-900">Pricing & Payment Plans</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl">
                <h4 className="text-xl font-bold text-gray-900 mb-4">Payment Schedule</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600">Booking Amount</span>
                    <span className="font-semibold">--</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600">On Agreement</span>
                    <span className="font-semibold">--</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600">During Construction</span>
                    <span className="font-semibold">--</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600">On Possession</span>
                    <span className="font-semibold">--</span>
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl">
                <h4 className="text-xl font-bold text-gray-900 mb-4">EMI Calculator</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Loan Amount
                    </label>
                    <input
                      type="range"
                      className="w-full"
                      min="1000000"
                      max="10000000"
                      defaultValue="5000000"
                    />
                    <div className="flex justify-between text-sm text-gray-500 mt-1">
                      <span>₹10L</span>
                      <span>₹1Cr</span>
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-lg">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Estimated EMI</p>
                      <p className="text-2xl font-bold text-green-600">--</p>
                      <p className="text-xs text-gray-500">
                        *Interest rate: 8.5% for 20 years
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <section className="py-16 bg-gradient-to-br from-slate-50 to-blue-50/30 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-200/20 rounded-full filter blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-200/20 rounded-full filter blur-3xl"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center mb-12">
          <div className="bg-white/70 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-2 shadow-lg">
            <div className="flex flex-wrap gap-2">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${activeTab === tab.id
                      ? "bg-gradient-to-r from-blue-500 to-blue-700 text-white shadow-lg transform scale-105"
                      : "text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white/70 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-8 shadow-2xl">
          {renderTabContent()}
        </div>

        {/* Contact CTA */}
        <div className="mt-12 text-center">
          <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">Interested in this project?</h3>
            <p className="text-blue-100 mb-6">
              Get in touch with our sales team for personalized assistance
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
              <button className="flex items-center justify-center space-x-2 px-8 py-3 bg-white text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transform hover:scale-105 transition-all duration-300">
                <Phone className="w-5 h-5" />
                <span>Call Now</span>
              </button>
              <button className="px-8 py-3 border-2 border-white/30 text-white rounded-xl font-semibold hover:bg-white/10 backdrop-blur-lg transition-all duration-300">
                Request Callback
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


function PropertyDetailsTabsWithSuspense() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading...</div>}>
      <PropertyDetailsTabs />
    </Suspense>
  );
}
export default PropertyDetailsTabsWithSuspense;