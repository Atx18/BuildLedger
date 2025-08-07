"use client";
import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UnitTypeDetails } from "@/types/UnitTypeConfig";
import { Unit } from "@/types/Unit";
import {
  ChevronRightIcon,
  RulerIcon,
  HomeIcon,
  CheckIcon,
  XIcon,
} from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import LoginModal from "@/components/ui/LoginModal";


export interface AvailableUnitsSectionProps {
  projectId: string;
  phaseId: string;
  unitTypeId: string;
  phaseLabel?: string;
}

export default function AvailableUnitsSection({
  projectId,
  phaseId,
  unitTypeId,
  phaseLabel,
}: AvailableUnitsSectionProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [units, setUnits] = useState<Unit[]>([]);
  const [unitTypeDetails, setUnitTypeDetails] =
    useState<UnitTypeDetails | null>(null);
  const [projectAmenities, setProjectAmenities] = useState<string[]>([]);
  const [projectName, setProjectName] = useState<string>("");
  const [projectImageUrl, setProjectImageUrl] = useState<string>("");
  const [phaseName, setPhaseName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);

    const searchParams = useSearchParams();


   const prId = searchParams.get("projectId") ?? "";
  const phId = searchParams.get("phaseId") ?? "";

  useEffect(() => {
    async function fetchAllData() {
      if (!projectId || !phaseId || !unitTypeId) {
        setError("Missing projectId, phaseId, or unitTypeId");
        setLoading(false);
        return;
      }

      try {
        const [projectRes, inventoryRes, unitTypeRes, phaseRes] =
          await Promise.all([
            fetch(`/api/project/${projectId}`),
            fetch(
              `/api/project/${projectId}/phases/${phaseId}/unit/inventory?&unitTypeId=${encodeURIComponent(
                unitTypeId
              )}&limit=30`
            ),
            fetch(
              `/api/project/${projectId}/phases/${phaseId}/unit-type/${encodeURIComponent(
                unitTypeId
              )}`
            ),
            fetch(
              `/api/project/${projectId}/phases?phaseId=${encodeURIComponent(
                phaseId
              )}`
            ),
          ]);

        if (!projectRes.ok)
          throw new Error(`Project fetch failed: ${projectRes.status}`);
        if (!inventoryRes.ok)
          throw new Error(`Inventory fetch failed: ${inventoryRes.status}`);
        if (!unitTypeRes.ok)
          throw new Error(`UnitType fetch failed: ${unitTypeRes.status}`);
        if (!phaseRes.ok)
          throw new Error(`Phase fetch failed: ${phaseRes.status}`);

        // Project payload
        const projectJson = await projectRes.json();
        const projectPayload = projectJson.data ?? projectJson;
        setProjectName(projectPayload.name || "");
        setProjectImageUrl(projectPayload.projectImageUrl || "");
        setProjectAmenities(
          Array.isArray(projectPayload.amenities)
            ? projectPayload.amenities
            : []
        );

        // Inventory payload
        const inventoryJson = await inventoryRes.json();
        const invPayload = inventoryJson.data ?? inventoryJson;
        const fetchedUnits: Unit[] = Array.isArray(invPayload.units)
          ? invPayload.units
          : [];
        setUnits(fetchedUnits);
        if (fetchedUnits.length > 0) setSelectedUnitId(fetchedUnits[0].unitId);

        // UnitType payload
        const unitTypeJson = await unitTypeRes.json();
        const utPayload = unitTypeJson.data ?? unitTypeJson;
        setUnitTypeDetails(utPayload);

        // Phase payload
        const phaseJson = await phaseRes.json();
        const phasePayload = phaseJson.data ?? phaseJson;
        setPhaseName(phasePayload.name || phaseId);
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    }

    fetchAllData();
  }, [projectId, phaseId, unitTypeId]);

  const [filterTags, setFilterTags] = useState<string[]>([]);
  const userId = session?.user?.id;
  console.log(userId);

  async function handleSubmitDev() {

    if (status === "authenticated") {
      router.push(`/bookings/booking-form?projectId=${prId}&phaseId=${phId}`);
    } else {
      setIsLoginOpen(true);
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async function handleSubmitUser() {
    try {
      const res = await fetch("/api/applications", {
        method: "GET",
        credentials: "include", // sending cookies (session token)
      });

      if (!res.ok) {
        const data = await res.json();
        console.log(data);
        throw new Error(data?.error || "Failed to check existing application");
      }

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result?.error || "Failed to check existing applications"
        );
      }

      const applications = result.data;
      if (applications?.length > 0) {
        alert(
          "You’ve already filled an application. Please wait until further notifications."
        );
        return;
      }

   
      if (status === "authenticated") {
        router.push(`/bookings/booking-form?projectId=${prId}&phaseId=${phId}`);
      } else {
        setIsLoginOpen(true);
      }
    } catch (err) {
      console.error("Error during pre-check:", err);
      alert("Something went wrong. Please try again later.");
    }
  }

  const filteredUnits = useMemo(
    () =>
      units.filter(
        (u) =>
          filterTags.length === 0 ||
          filterTags.every((tag) => u.unitTags.includes(tag))
      ),
    [units, filterTags]
  );
  const allTags = useMemo(
    () => Array.from(new Set(units.flatMap((u) => u.unitTags))),
    [units]
  );
  const selectedUnit = units.find((u) => u.unitId === selectedUnitId) ?? null;

  const formatCurrency = (value: number) =>
    `INR ${value.toLocaleString("en-IN")}`;

  if (loading) {
    return (
      <section className="w-full bg-white py-10">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-gray-600 text-lg">Loading available units…</p>
        </div>
      </section>
    );
  }
  if (error) {
    return (
      <section className="w-full bg-white py-10">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-red-500 text-lg">Error: {error}</p>
        </div>
      </section>
    );
  }

  const humanPhase = phaseName || phaseLabel || phaseId;
  const friendlyTypeLabel = unitTypeDetails?.label
    ? unitTypeDetails.label.replace(/Type\s*-\s*/, "Type ")
    : "";

  return (
    <>
      <section className="w-full bg-white py-10">
        <div className="max-w-7xl mx-auto px-6 space-y-8 font-sans">
          {unitTypeDetails && (
            <div className="flex flex-col md:flex-row gap-6">
              {/* BIG ISOMETRIC VIEW */}
              <div className="flex-1 min-h-0 min-w-0 overflow-hidden rounded-3xl">
                {/* force 3:1 aspect via padding-bottom */}
                <div className="relative h-0 pb-[33.333%] overflow-hidden">
                  <Dialog>
                    <DialogTrigger asChild>
                      <div className="cursor-pointer w-full h-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={unitTypeDetails.isometricView}
                          alt={`Isometric view for ${friendlyTypeLabel}`}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-4xl">
                      <DialogHeader>
                        <DialogTitle>Isometric View</DialogTitle>
                        <DialogClose asChild></DialogClose>
                      </DialogHeader>
                      <div className="mt-4 flex justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={unitTypeDetails.isometricView}
                          alt={`Isometric view for ${friendlyTypeLabel}`}
                          className="max-h-[80vh] w-auto object-contain"
                        />
                      </div>
                    </DialogContent>
                  </Dialog>

                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 to-transparent p-2">
                    <p className="text-white text-sm">
                      {friendlyTypeLabel} | {unitTypeDetails?.bhk ?? ""}{" "}
                      {(unitTypeDetails?.bhk ?? 0) > 1 ? "Bedrooms" : "Bedroom"}
                      , {unitTypeDetails?.studyRooms ?? 0}{" "}
                      {(unitTypeDetails?.studyRooms ?? 0) > 1
                        ? "StudyRooms"
                        : "StudyRoom"}
                      , {unitTypeDetails?.toilets?.length ?? 0}{" "}
                      {(unitTypeDetails?.toilets?.length ?? 0) > 1
                        ? "Toilets"
                        : "Toilet"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <Card className="w-32 h-32 overflow-hidden">
                  <Dialog>
                    <DialogTrigger asChild>
                      <div className="h-32 w-32 cursor-pointer overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={unitTypeDetails.floorPlan}
                          alt="Floor Plan"
                          className="object-contain w-full h-full"
                        />
                      </div>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-3xl">
                      <DialogHeader>
                        <DialogTitle>Floor Plan</DialogTitle>
                        <DialogClose asChild></DialogClose>
                      </DialogHeader>
                      <div className="mt-4 flex justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={unitTypeDetails.floorPlan}
                          alt="Floor Plan"
                          className="max-h-[80vh] w-auto object-contain"
                        />
                      </div>
                    </DialogContent>
                  </Dialog>
                </Card>
                {projectImageUrl && (
                  <Card className="w-32 h-32 overflow-hidden border-2 border-indigo-500">
                    <Dialog>
                      <DialogTrigger asChild>
                        <div className="h-32 w-32 cursor-pointer overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={projectImageUrl}
                            alt={`${projectName} Image`}
                            className="object-contain w-full h-full"
                          />
                        </div>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-3xl">
                        <DialogHeader>
                          <DialogTitle>Project Image</DialogTitle>
                          <DialogClose asChild></DialogClose>
                        </DialogHeader>
                        <div className="mt-4 flex justify-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={projectImageUrl}
                            alt={`${projectName} Image`}
                            className="max-h-[80vh] w-auto object-contain"
                          />
                        </div>
                      </DialogContent>
                    </Dialog>
                  </Card>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <h1 className="text-3xl font-semibold text-gray-900">
              {projectName}{" "}
              <span className="text-indigo-600">
                | {humanPhase} | {friendlyTypeLabel}
              </span>
            </h1>
            <p className="text-gray-700">
              Property Configuration:{" "}
              <span className="font-medium">
                {unitTypeDetails?.bhk ?? ""}{" "}
                {(unitTypeDetails?.bhk ?? 0) > 1 ? "Bedrooms" : "Bedroom"}
              </span>
              ,{" "}
              <span className="font-medium">
                {unitTypeDetails?.studyRooms ?? 0}{" "}
                {(unitTypeDetails?.studyRooms ?? 0) > 1
                  ? "StudyRooms"
                  : "StudyRoom"}
              </span>
              ,{" "}
              <span className="font-medium">
                {unitTypeDetails?.toilets?.length ?? 0}{" "}
                {(unitTypeDetails?.toilets?.length ?? 0) > 1
                  ? "Toilets"
                  : "Toilet"}
              </span>
              , <span className="font-medium">1-Hall, 1-Kitchen</span>
            </p>
            <p className="text-gray-700">
              <RulerIcon className="inline h-4 w-4 text-gray-500" /> Built-up
              area:{" "}
              <span className="font-semibold">
                {unitTypeDetails?.builtUpArea} SQ.FT
              </span>
              &nbsp;&nbsp;
              <RulerIcon className="inline h-4 w-4 text-gray-500" /> Carpet
              area:{" "}
              <span className="font-semibold">
                {unitTypeDetails?.carpetArea} SQ.FT
              </span>
              &nbsp;&nbsp;
              <RulerIcon className="inline h-4 w-4 text-gray-500" /> Saleable
              area:{" "}
              <span className="font-semibold">
                {unitTypeDetails?.saleableArea} SQ.FT
              </span>
            </p>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {filterTags.map((tag) => (
                <Badge
                  key={tag}
                  className="bg-indigo-600 text-white px-3 py-1 font-medium flex items-center gap-1"
                >
                  {tag}
                  <button
                    onClick={() =>
                      setFilterTags(filterTags.filter((t) => t !== tag))
                    }
                    className="inline"
                  >
                    <XIcon className="h-3 w-3" />
                  </button>
                </Badge>
              ))}

              {filterTags.length > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setFilterTags([])}
                  className="text-gray-600 hover:bg-gray-100"
                >
                  Clear All
                </Button>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                >
                  {filterTags.length
                    ? `${filterTags.length} Filter${
                        filterTags.length > 1 ? "s" : ""
                      }`
                    : "Filter Tags"}
                  <ChevronRightIcon className="h-4 w-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-48">
                {allTags.map((tag) => (
                  <DropdownMenuItem
                    key={tag}
                    onSelect={() => {
                      if (!filterTags.includes(tag)) {
                        setFilterTags([...filterTags, tag]);
                      }
                    }}
                  >
                    {tag}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Available Units</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea>
                    <Table className="w-full">
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="border px-4 py-2 text-left text-gray-600 text-sm font-medium">
                            Apartment Number
                          </TableHead>
                          <TableHead className="border px-4 py-2 text-left text-gray-600 text-sm font-medium">
                            Tower
                          </TableHead>
                          <TableHead className="border px-4 py-2 text-left text-gray-600 text-sm font-medium">
                            Floor
                          </TableHead>
                          <TableHead className="border px-4 py-2 text-left text-gray-600 text-sm font-medium">
                            Unit Tags
                          </TableHead>
                          <TableHead className="border px-4 py-2 text-left text-gray-600 text-sm font-medium">
                            Price
                          </TableHead>
                          <TableHead className="border px-4 py-2 text-center text-gray-600 text-sm font-medium">
                            Status
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUnits.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              className="border px-4 py-6 text-center text-gray-500"
                            >
                              No units found for this selection.
                            </TableCell>
                          </TableRow>
                        ) : (
                          filteredUnits.map((unit) => {
                            const isSelected = unit.unitId === selectedUnitId;
                            return (
                              <TableRow
                                key={unit.unitId}
                                onClick={() => setSelectedUnitId(unit.unitId)}
                                className={`
                                  cursor-pointer hover:bg-gray-50 
                                  ${
                                    isSelected
                                      ? "bg-indigo-50 border-l-4 border-indigo-600"
                                      : ""
                                  }
                                `}
                              >
                                <TableCell className="border px-4 py-3 text-gray-900 text-base">
                                  {unit.apartmentNumber}
                                </TableCell>
                                <TableCell className="border px-4 py-3 text-gray-900 text-base">
                                  {unit.tower}
                                </TableCell>
                                <TableCell className="border px-4 py-3 text-gray-900 text-base">
                                  {unit.floor}
                                </TableCell>
                                <TableCell className="border px-4 py-3 text-gray-900 text-base">
                                  {unit.unitTags.join(", ")}
                                </TableCell>
                                <TableCell className="border px-4 py-3 text-indigo-600 font-semibold text-base">
                                  {formatCurrency(unit.price)}
                                </TableCell>
                                <TableCell className="border px-4 py-3 text-center text-sm">
                                  <Badge
                                    className={`px-2 py-0.5 text-sm ${
                                      unit.unitStatus === "Active"
                                        ? "bg-green-100 text-green-700"
                                        : "bg-gray-100 text-gray-500"
                                    }`}
                                  >
                                    {unit.unitStatus}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            );
                          })
                        )}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </CardContent>
                {/* Pagination removed */}
              </Card>
            </div>

            <div className="space-y-4">
              {selectedUnit ? (
                <Card className="border-indigo-600">
                  <CardHeader className="space-y-1">
                    <CardTitle className="text-lg text-indigo-600">
                      {selectedUnit.apartmentNumber}, Tower {selectedUnit.tower}
                      , Floor {selectedUnit.floor}
                    </CardTitle>
                    <p className="text-sm text-gray-500">
                      Unit ID: {selectedUnit.unitId}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-2xl font-bold text-indigo-700">
                      Total Price: {formatCurrency(selectedUnit.price)}
                    </p>
                    <Button variant="link" className="text-indigo-600 text-sm">
                      View Price Breakup
                    </Button>

                    <Button
                      size="lg"
                      className="w-full bg-indigo-600 hover:bg-indigo-700"
                      onClick={handleSubmitDev}
                    >
                      Book Now
                    </Button>

                    <LoginModal
                      isOpen={isLoginOpen}
                      onOpenChange={setIsLoginOpen}
                      callbackUrl="/bookings/booking-form"
                    />
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="text-gray-500">
                    Select a unit from the table to see details here.
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
            <Card>
              <CardHeader>
                <CardTitle>
                  <HomeIcon className="inline h-5 w-5 text-indigo-600 mr-2" />
                  Amenities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {projectAmenities.map((amenity) => (
                    <li key={amenity} className="flex items-center gap-2">
                      <CheckIcon className="h-4 w-4 text-green-600" />
                      <span className="text-gray-700">{amenity}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
