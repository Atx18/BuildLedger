"use client";

import React, { ReactNode, useEffect, useState } from "react";
import { Project } from "@/types/Project";

export const ProjectsContext = React.createContext<Project[] | null>(null);

interface ProjectsProviderProps {
  children: ReactNode;
}
export function ProjectsProvider({ children }: ProjectsProviderProps) {
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    async function loadProjects() {
      try {
        const response = await fetch("/api/project?offset=0&limit=10 &isAdmin=true");
        if (!response.ok) {
          throw new Error(`Network response was not ok: ${response.statusText}`);
        }
        const json = await response.json();
        const apiProjects = (json.data.projects as Project[]) || [];
        setProjects(apiProjects);
      } catch (error) {
        console.error("Failed to load projects:", error);
      }
    }

    loadProjects();
  }, []);

  return (
    <ProjectsContext.Provider value={projects}>
      {children}
    </ProjectsContext.Provider>
  );
}