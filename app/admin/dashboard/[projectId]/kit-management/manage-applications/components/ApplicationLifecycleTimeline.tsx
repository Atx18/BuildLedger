import React, { useState, useEffect, useMemo } from "react";
import { ActorTooltip } from "./ActorTooltip";
import { APPLICATION_STATUS_OPTIONS } from "@/schemas/config/enums";
import { getStatusIcon, getStatusColor } from "@/lib/applicationStatusUtils";
import { AuditTrailEntry } from "@/types/ApplicationKit";

interface AuditTrailEntryWithLoop extends AuditTrailEntry {
  isLoop?: boolean;
}

interface TimelineNodeProps {
  entry: AuditTrailEntryWithLoop;
  isLast: boolean;
  isLoop?: boolean;
  isVertical?: boolean;
}

const TimelineNode = ({ 
  entry, 
  isLast, 
  isLoop = false,
  isVertical = false 
}: TimelineNodeProps) => {
  const statusLabel = APPLICATION_STATUS_OPTIONS.find(opt => opt.value === entry.status)?.label || entry.status;
  const statusIcon = getStatusIcon(entry.status);
  const statusColor = getStatusColor(entry.status);
  
  return (
    <div className={`relative flex ${isVertical ? 'flex-col' : 'flex-row'} items-center`}>
      {/* Status Node */}
      <div className={`relative z-10 flex items-center gap-3 p-4 rounded-lg border-2 ${statusColor} ${isLoop ? 'border-dashed' : 'border-solid'} bg-white shadow-sm min-w-[280px]`}>
        <div className="text-2xl">{statusIcon}</div>
        <div className="flex-1">
          <div className="font-semibold text-sm flex items-center gap-2">
            {statusLabel}
            {isLoop && <span className="text-xs">♻️</span>}
          </div>
          <ActorTooltip actor={entry.actor}>
            <div className="text-xs text-gray-600 mt-1">
              By {entry.actor?.name || 'System'} ({entry.actor?.role || 'unknown'})
            </div>
          </ActorTooltip>
          <div className="text-xs text-gray-500">
            {new Date(entry.timestamp).toLocaleString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            })}
          </div>
          {entry.notes && (
            <div className="text-xs text-gray-700 mt-2 p-2 bg-gray-50 rounded border-l-2 border-gray-300">
              📝 {entry.notes}
            </div>
          )}
        </div>
      </div>
      
      {/* Connection Line */}
      {!isLast && (
        <div className={`${isVertical ? 'w-0.5 h-8 ml-6' : 'h-0.5 w-8'} ${isLoop ? 'bg-dashed border-t-2 border-dashed border-gray-300' : 'bg-gray-300'}`} />
      )}
    </div>
  );
};

interface ApplicationLifecycleTimelineProps {
  auditTrail: AuditTrailEntry[];
}

export const ApplicationLifecycleTimeline = ({ auditTrail }: ApplicationLifecycleTimelineProps) => {
  const [isVertical, setIsVertical] = useState(false);
  
  // Detect screen size for responsive layout
  useEffect(() => {
    const checkScreenSize = () => {
      setIsVertical(window.innerWidth < 1024);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);
  
  // Detect loops and revisits
  const processedTrail = useMemo((): AuditTrailEntryWithLoop[] => {
    const statusCounts: Record<string, number> = {};
    return auditTrail.map(entry => {
      statusCounts[entry.status] = (statusCounts[entry.status] || 0) + 1;
      return {
        ...entry,
        isLoop: statusCounts[entry.status] > 1
      };
    });
  }, [auditTrail]);
  
  if (!auditTrail || auditTrail.length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-gray-500">
        <div className="text-center">
          <div className="text-4xl mb-2">📋</div>
          <div>No status history available</div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Application Lifecycle</h3>
          <p className="text-sm text-gray-600">Complete status history with actor details</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>Layout:</span>
          <button
            onClick={() => setIsVertical(!isVertical)}
            className="px-2 py-1 rounded border hover:bg-gray-50"
          >
            {isVertical ? '📱 Vertical' : '🖥️ Horizontal'}
          </button>
        </div>
      </div>
      
      {/* Timeline */}
      <div className={`${isVertical ? 'space-y-4' : 'flex items-center gap-4 overflow-x-auto pb-4 overflow-y-visible p-1'} ${!isVertical && auditTrail.length > 4 ? 'min-w-max' : ''}`} style={{ paddingTop: '60px', marginTop: '-60px' }}>
        {processedTrail.map((entry, index) => (
          <TimelineNode
            key={`${entry.status}-${entry.timestamp}-${index}`}
            entry={entry}
            isLast={index === processedTrail.length - 1}
            isLoop={entry.isLoop}
            isVertical={isVertical}
          />
        ))}
      </div>
    </div>
  );
};