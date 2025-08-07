// Pagination request parameters
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// Pagination response metadata
export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Generic paginated response
export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

// Application-specific pagination request
export interface ApplicationPaginationParams extends PaginationParams {
  unitId?: string;
  projectId?: string;
  phaseId?: string;
  generationBatchId?: string;
  status?: string | string[];
  mode?: string;
  search?: string; // Search by applicationId
  brokerName?: string | string[];
}

// Default pagination values
export const DEFAULT_PAGINATION = {
  page: 1,
  limit: 10,
  sortBy: "createdAt",
  sortOrder: "desc" as const,
};

// Max pagination limits
export const PAGINATION_LIMITS = {
  maxLimit: 100,
  minLimit: 1,
  defaultLimit: 10,
} as const;
