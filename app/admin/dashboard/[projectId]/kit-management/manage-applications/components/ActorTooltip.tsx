import React, { useState } from "react";
import { AuditTrailEntry } from "@/types/ApplicationKit";

interface ActorTooltipProps {
  actor: AuditTrailEntry['actor'];
  children: React.ReactNode;
}

export const ActorTooltip = ({ actor, children }: ActorTooltipProps) => {
  const [isVisible, setIsVisible] = useState(false);
  
  return (
    <div 
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      <div className="cursor-help">
        {children}
      </div>
      
      {isVisible && (
        <div className="absolute z-50 bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg min-w-[200px] animate-in fade-in duration-200">
          {/* Arrow */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
          
          {/* Content */}
          <div className="space-y-1">
            <div className="font-semibold text-white">Actor Details</div>
            <div className="flex items-center gap-2">
              <span className="text-gray-300">Name:</span>
              <span className="text-white font-medium">{actor?.name || 'System'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-300">Role:</span>
              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                actor?.role === 'admin' ? 'bg-purple-600 text-purple-100' :
                actor?.role === 'buyer' ? 'bg-blue-600 text-blue-100' :
                'bg-gray-600 text-gray-100'
              }`}>
                {actor?.role || 'system'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-300">User ID:</span>
              <span className="text-white font-mono text-xs">{actor?.userId || 'N/A'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};