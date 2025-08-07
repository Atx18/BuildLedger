import React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { APPLICATION_STATUS_OPTIONS } from "@/schemas/config/enums";

interface ApplicationFiltersProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  selectedPhase: string | null;
  setSelectedPhase: (value: string) => void;
  phases: { id: string; label: string }[];
  selectedMode: string;
  setSelectedMode: (value: string) => void;
  selectedStatuses: string[];
  setSelectedStatuses: (value: string[]) => void;
  selectedBrokers: string[];
  setSelectedBrokers: (value: string[]) => void;
  availableStatuses: string[];
  availableBrokers: string[];
  filterOptionsLoading: boolean;
  setPage: (page: number) => void;
  selectedIds: string[];
  onPrint: () => void;
  onDownloadPDF: () => void;
}

export const ApplicationFilters = ({
  searchQuery,
  setSearchQuery,
  selectedPhase,
  setSelectedPhase,
  phases,
  selectedMode,
  setSelectedMode,
  selectedStatuses,
  setSelectedStatuses,
  selectedBrokers,
  setSelectedBrokers,
  availableStatuses,
  availableBrokers,
  filterOptionsLoading,
  setPage,
  selectedIds,
  onPrint,
  onDownloadPDF,
}: ApplicationFiltersProps) => {
  return (
    <div className="flex flex-wrap gap-4 px-6 @xl/main:flex-row @xl/main:items-center @xl/main:gap-6 min-w-0 overflow-hidden">
      {/* Search Bar */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground shrink-0">Search</span>
        <div className="relative">
          <input
            type="text"
            placeholder="Search by Application ID..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="w-[200px] @lg/main:w-[250px] h-9 pl-8 pr-8 border border-gray-300 rounded-md text-sm placeholder-gray-500 focus:outline-none focus:border-gray-400"
          />
          <svg
            className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery("");
                setPage(1);
              }}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Phase Filter */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground shrink-0">Phase</span>
        <Select
          value={selectedPhase || (phases[0]?.id ?? "all")}
          onValueChange={(v) => {
            setSelectedPhase(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[120px] @lg/main:w-[160px]">
            {phases.find((p) => p.id === selectedPhase)?.label || "Select Phase"}
          </SelectTrigger>
          <SelectContent>
            {phases.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Mode Filter */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground shrink-0">Mode</span>
        <Select
          value={selectedMode}
          onValueChange={(v) => {
            setSelectedMode(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[130px] @lg/main:w-[140px]">
            <span className="truncate">
              {selectedMode === "all" ? "All Modes" : selectedMode === "online" ? "Online" : "Offline"}
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Modes</SelectItem>
            <SelectItem value="online">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Online
                </span>
              </div>
            </SelectItem>
            <SelectItem value="offline">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                  Offline
                </span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Status Filter */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground shrink-0">Status</span>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="w-[140px] @lg/main:w-[160px] justify-start text-left font-normal"
            >
              <span className="truncate flex-1">
                {selectedStatuses.length === 0
                  ? "All Statuses"
                  : selectedStatuses.length === 1
                  ? APPLICATION_STATUS_OPTIONS.find(opt => opt.value === selectedStatuses[0])?.label || selectedStatuses[0]
                  : `${selectedStatuses.length} selected`}
              </span>
              <svg className="ml-auto h-4 w-4 opacity-50 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0" align="start">
            <div className="p-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Filter by Status</span>
                {selectedStatuses.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedStatuses([]);
                      setPage(1);
                    }}
                    className="h-6 px-2 text-xs"
                  >
                    Clear
                  </Button>
                )}
              </div>
              <div className="space-y-2 max-h-[200px] overflow-y-auto">
                {filterOptionsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin h-4 w-4 border-2 border-gray-300 border-t-gray-600 rounded-full"></div>
                    <span className="ml-2 text-sm text-gray-500">Loading...</span>
                  </div>
                ) : availableStatuses.length === 0 ? (
                  <div className="text-sm text-gray-500 py-2">No statuses available</div>
                ) : (
                  availableStatuses.map((status) => {
                    const statusOption = APPLICATION_STATUS_OPTIONS.find(opt => opt.value === status);
                    return (
                      <div key={status} className="flex items-center space-x-2">
                        <Checkbox
                          id={`status-${status}`}
                          checked={selectedStatuses.includes(status)}
                          onCheckedChange={(checked) => {
                            if (checked === true && status) {
                              setSelectedStatuses([...selectedStatuses, status]);
                            } else if (status) {
                              setSelectedStatuses(selectedStatuses.filter(s => s !== status));
                            }
                            setPage(1);
                          }}
                        />
                        <label
                          htmlFor={`status-${status}`}
                          className="text-sm cursor-pointer flex-1"
                        >
                          {statusOption?.label || status}
                        </label>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Broker Filter */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground shrink-0">Broker</span>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="w-[140px] @lg/main:w-[160px] justify-start text-left font-normal"
            >
              <span className="truncate flex-1">
                {selectedBrokers.length === 0
                  ? "All Brokers"
                  : selectedBrokers.length === 1
                  ? selectedBrokers[0]
                  : `${selectedBrokers.length} selected`}
              </span>
              <svg className="ml-auto h-4 w-4 opacity-50 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0" align="start">
            <div className="p-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Filter by Broker</span>
                {selectedBrokers.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedBrokers([]);
                      setPage(1);
                    }}
                    className="h-6 px-2 text-xs"
                  >
                    Clear
                  </Button>
                )}
              </div>
              <div className="space-y-2 max-h-[200px] overflow-y-auto">
                {filterOptionsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin h-4 w-4 border-2 border-gray-300 border-t-gray-600 rounded-full"></div>
                    <span className="ml-2 text-sm text-gray-500">Loading...</span>
                  </div>
                ) : availableBrokers.length === 0 ? (
                  <div className="text-sm text-gray-500 py-2">No brokers available</div>
                ) : (
                  availableBrokers.map((broker) => (
                    <div key={broker} className="flex items-center space-x-2">
                      <Checkbox
                        id={`broker-${broker}`}
                        checked={selectedBrokers.includes(broker)}
                        onCheckedChange={(checked) => {
                          if (checked === true && broker) {
                            setSelectedBrokers([...selectedBrokers, broker]);
                          } else if (broker) {
                            setSelectedBrokers(selectedBrokers.filter(b => b !== broker));
                          }
                          setPage(1);
                        }}
                      />
                      <label
                        htmlFor={`broker-${broker}`}
                        className="text-sm cursor-pointer flex-1"
                      >
                        {broker}
                      </label>
                    </div>
                  ))
                )}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Action Buttons */}
      {selectedIds.length > 0 && (
        <div className="flex gap-2 @xl/main:ml-auto">
          <Button size="sm" onClick={onPrint}>
            <span className="hidden sm:inline">Print</span>
            <span className="sm:hidden">📄</span> ({selectedIds.length})
          </Button>
          <Button size="sm" onClick={onDownloadPDF}>
            <span className="hidden sm:inline">Download PDF</span>
            <span className="sm:hidden">📥</span>
          </Button>
        </div>
      )}
    </div>
  );
};