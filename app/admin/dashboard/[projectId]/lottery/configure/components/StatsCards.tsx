"use client";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Users, Trophy } from "lucide-react";

interface StatsCardsProps {
  stats: {
    completedRound: number;
    totalParticipants: number;
    totalWinners: number;
  };
  loadingStats: boolean;
}

export default function StatsCards({ stats, loadingStats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed Round</CardTitle>
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {loadingStats ? (
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ) : (
            <>
              <div className="text-2xl font-bold text-green-600">
                {stats.completedRound > 0 ? `Round ${stats.completedRound}` : 'None'}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.completedRound > 0 ? 'Successfully finished' : 'No rounds completed'}
              </p>
            </>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {loadingStats ? (
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ) : (
            <>
              <div className="text-2xl font-bold">{stats.totalParticipants.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">All rounds</p>
            </>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Winners</CardTitle>
          <Trophy className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {loadingStats ? (
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ) : (
            <>
              <div className="text-2xl font-bold text-yellow-600">{stats.totalWinners}</div>
              <p className="text-xs text-muted-foreground">Available units allocated</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}