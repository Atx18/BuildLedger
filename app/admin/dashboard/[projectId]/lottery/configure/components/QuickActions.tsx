"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Plus, Play, Trophy, RefreshCw } from "lucide-react";

interface QuickActionsProps {
  canCreateLottery: boolean;
  canTriggerLottery: boolean;
  canViewResults: boolean;
  triggerLoading: boolean;
  hasTriggered: boolean;
  triggerRound: number;
  availableApplications: number;
  availableUnits: number;
  loadingApplications: boolean;
  loadingUnits: boolean;
  onCreateLottery: () => void;
  onTriggerLottery: () => void;
  onViewResults: () => void;
  onResetForTesting?: () => void;
  resetLoading?: boolean;
}

export default function QuickActions({
  canCreateLottery,
  canTriggerLottery,
  canViewResults,
  triggerLoading,
  hasTriggered,
  triggerRound,
  availableApplications,
  availableUnits,
  loadingApplications,
  loadingUnits,
  onCreateLottery,
  onTriggerLottery,
  onViewResults,
  onResetForTesting,
  resetLoading = false,
}: QuickActionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          variant="outline" 
          className="w-full justify-start h-12 text-base font-medium border-2 hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 shadow-sm hover:shadow-md" 
          onClick={onCreateLottery} 
          disabled={!canCreateLottery}
        >
          <Plus className="w-5 h-5 mr-3" />
          Create New Lottery
        </Button>
        
        <Button 
          variant="outline" 
          className="w-full justify-start h-12 text-base font-medium border-2 hover:border-green-400 hover:bg-green-50 transition-all duration-200 shadow-sm hover:shadow-md" 
          onClick={canTriggerLottery ? onTriggerLottery : undefined} 
          disabled={!canTriggerLottery || triggerLoading}
        >
          <Play className="w-5 h-5 mr-3" />
          {triggerLoading ? 'Triggering...' : hasTriggered ? `Re-Trigger Round ${triggerRound}` : 'Trigger Lottery'}
        </Button>
        
        <Button 
          variant="outline" 
          className="w-full justify-start h-12 text-base font-medium border-2 hover:border-purple-400 hover:bg-purple-50 transition-all duration-200 shadow-sm hover:shadow-md" 
          onClick={canViewResults ? onViewResults : undefined} 
          disabled={!canViewResults}
        >
          <Trophy className="w-5 h-5 mr-3" />
          View Results
        </Button>
        
        {/* Development Only - Reset Button */}
        {process.env.NODE_ENV === 'development' && onResetForTesting && (
          <Button 
            variant="outline" 
            className="w-full justify-start h-12 text-base font-medium border-2 border-orange-300 hover:border-orange-400 hover:bg-orange-50 transition-all duration-200 shadow-sm hover:shadow-md text-orange-700" 
            onClick={onResetForTesting} 
            disabled={resetLoading}
          >
            <RefreshCw className={`w-5 h-5 mr-3 ${resetLoading ? 'animate-spin' : ''}`} />
            {resetLoading ? 'Resetting...' : 'Reset for Testing (DEV ONLY)'}
          </Button>
        )}
        
        {/* Available Applications and Units */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-sm text-gray-600 mb-1">
              Available Applications{hasTriggered ? ` for Round ${triggerRound}` : ''}
            </div>
            {loadingApplications ? (
              <div className="animate-pulse">
                <div className="h-6 bg-gray-200 rounded"></div>
              </div>
            ) : (
              <div className="text-lg font-semibold">{availableApplications}</div>
            )}
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-sm text-gray-600 mb-1">
              Available Units{hasTriggered ? ` for Round ${triggerRound}` : ''}
            </div>
            {loadingUnits ? (
              <div className="animate-pulse">
                <div className="h-6 bg-gray-200 rounded"></div>
              </div>
            ) : (
              <div className="text-lg font-semibold">{availableUnits}</div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}