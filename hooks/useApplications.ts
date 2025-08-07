import { useState, useEffect, useCallback } from "react";
import { ApplicationKitAPI } from "@/types/ApplicationKit";

export const useApplications = (
  projectId: string | undefined,
  selectedPhase: string | null,
  generationBatchId: string | null,
  currentPhase: string | null,
  page: number,
  pageSize: number,
  sortField: string,
  sortDirection: 'asc' | 'desc',
  searchQuery: string,
  selectedStatuses: string[],
  selectedBrokers: string[],
  selectedMode: string
) => {
  const [applications, setApplications] = useState<ApplicationKitAPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (!projectId) return;
      let res, data;
      if (generationBatchId) {
        if (!currentPhase) return;
        res = await fetch(
          `/api/project/${projectId}/phases/${currentPhase}/offlineApplications/generate?generationBatchId=${generationBatchId}`
        );
        data = await res.json();
        setApplications(data?.data?.kits || []);
        setTotalCount(data?.data?.kits?.length || 0);
        setTotalPages(Math.ceil((data?.data?.kits?.length || 0) / pageSize));
      } else {
        // Build query parameters for API pagination
        const params = new URLSearchParams();
        params.append('projectId', projectId);
        if (selectedPhase && selectedPhase !== "all") {
          params.append('phaseId', selectedPhase);
        }
        params.append('page', page.toString());
        params.append('limit', pageSize.toString());
        params.append('sortBy', sortField);
        params.append('sortOrder', sortDirection);
        
        // Add search filter by applicationId
        if (searchQuery.trim()) {
          params.append('search', searchQuery.trim());
        }
        
        // Add status filters (multiple values supported)
        if (selectedStatuses.length > 0) {
          selectedStatuses.forEach(status => {
            params.append('status', status);
          });
        }
        
        // Add broker filters (multiple values supported)
        if (selectedBrokers.length > 0) {
          selectedBrokers.forEach(broker => {
            params.append('brokerName', broker);
          });
        }
        
        // Add mode filter
        if (selectedMode !== "all") {
          params.append('mode', selectedMode);
        }
        
        params.append('isAdmin', 'true');
        res = await fetch(`/api/applications/getall?${params.toString()}`);
        data = await res.json();
        
        // Handle paginated response structure
        if (data.data && data.data.data) {
          setApplications(data.data.data || []);
          setTotalCount(data.data.pagination?.total || 0);
          setTotalPages(data.data.pagination?.totalPages || 1);
        } else {
          setApplications(data.data || []);
          setTotalCount(data.data?.length || 0);
          setTotalPages(Math.ceil((data.data?.length || 0) / pageSize));
        }
      }
    } catch {
      setError("Failed to fetch applications");
    } finally {
      setLoading(false);
    }
  }, [projectId, generationBatchId, currentPhase, selectedPhase, page, pageSize, sortField, sortDirection, searchQuery, selectedStatuses, selectedBrokers, selectedMode]);

  useEffect(() => {
    if (selectedPhase !== null) {
      fetchApplications();
    }
  }, [fetchApplications, selectedPhase]);

  return { applications, loading, error, totalCount, totalPages, refetch: fetchApplications };
};