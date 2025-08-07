import { FormHeaderProps } from "../types";

export const FormHeader = ({
  projectName,
  location,
  microLocation,
  loading,
}: FormHeaderProps) => (
  <div className="text-center">
    <h2 className="text-2xl font-semibold">BOOKING PROCESS</h2>
    <p className="text-lg font-medium mt-2">
      {loading
        ? "Loading project name..."
        : projectName || "Project name unavailable"}
    </p>
    <p className="text-sm text-gray-500">
      {loading
        ? "Loading location..."
        : location
        ? microLocation
          ? `${microLocation}, ${location}`
          : location
        : "Location unavailable"}
    </p>
  </div>
);