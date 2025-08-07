"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History, Trophy, ChevronRight } from "lucide-react";

interface LotteryRound {
  round: number;
  participants: number;
  winners: number;
  date: string;
}

interface LotteryRoundsProps {
  lotteryRounds: LotteryRound[];
  loadingStats: boolean;
  onCreateLottery: () => void;
  onRoundClick: (round: number) => void;
}

export default function LotteryRounds({ 
  lotteryRounds, 
  loadingStats, 
  onCreateLottery, 
  onRoundClick 
}: LotteryRoundsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Lottery Rounds
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loadingStats ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-gray-200 rounded"></div>
                    <div>
                      <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-32"></div>
                    </div>
                  </div>
                  <div className="h-3 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        ) : lotteryRounds.length > 0 ? (
          <>
            {lotteryRounds.map((round) => (
              <div 
                key={round.round} 
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => onRoundClick(round.round)}
              >
                <div className="flex items-center gap-3">
                  <Trophy className="w-4 h-4 text-gray-500" />
                  <div>
                    <h4 className="font-medium">Round {round.round}</h4>
                    <p className="text-sm text-gray-500">
                      {round.participants} participants • {round.winners} winners
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">
                    {new Date(round.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            ))}
          </>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Trophy className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No lottery rounds completed yet</p>
            <Button className="mt-2" onClick={onCreateLottery}>Create Your First Lottery</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}