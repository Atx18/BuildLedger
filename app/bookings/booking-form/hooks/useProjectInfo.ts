import { useState, useEffect } from "react";
import { FormService } from "../services";
import { ProjectInfo } from "../types";

export const useProjectInfo = (
  queryProjectId: string | null,
  queryPhaseId: string | null
) => {
  const [projectInfo, setProjectInfo] = useState<ProjectInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!queryProjectId || !queryPhaseId) return;

    const fetchProjectPhase = async () => {
      try {
        setLoading(true);
        const data = await FormService.fetchProjectPhase(
          queryProjectId,
          queryPhaseId
        );
        setProjectInfo(data);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchProjectPhase();
  }, [queryProjectId, queryPhaseId]);

  return { projectInfo, loading, error };
};