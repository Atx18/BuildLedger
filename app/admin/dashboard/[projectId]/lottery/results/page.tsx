"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Trophy,
  Users,
  Target,
  TrendingUp,
  ArrowLeft,
  Download,
  Filter,
  Search,
  Medal,
  Crown,
  Star,
  Award,
  Zap,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import Link from "next/link";

interface LotteryResult {
  _id: string;
  applicationId: string;
  lotteryConfigId: string;
  state: "Win" | "Loss";
  lotteryRank: number;
  unitId?: {
    apartmentNumber?: string;
    _id: string;
  } | string;
  score: number;
  triggerNumber: number;
  allocationState: "accept" | "temporaryHold" | "reject" | "waitlist";
  createdAt: string;
  updatedAt: string;
}

interface ResultsStats {
  totalResults: number;
  winners: number;
  losers: number;
  totalTriggers: number;
  averageScore: number;
  highestScore: number;
}

export default function LotteryResultsPage() {
  const { projectId } = useParams();
  const searchParams = useSearchParams();
  const configId = searchParams.get("configId");
  const selectedRoundFromUrl = searchParams.get("round");

  const [results, setResults] = useState<LotteryResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTrigger, setSelectedTrigger] = useState<number | "all">("all");
  const [selectedState, setSelectedState] = useState<string>("all");
  const [stats, setStats] = useState<ResultsStats>({
    totalResults: 0,
    winners: 0,
    losers: 0,
    totalTriggers: 0,
    averageScore: 0,
    highestScore: 0,
  });

  const fetchResults = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/project/${projectId}/phases/1/lottery/results?configId=${configId}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch lottery results");
      }

      const data = await response.json();
      if (data.success) {
        setResults(data.data);
        calculateStats(data.data);
      } else {
        throw new Error(data.message || "Failed to load results");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [projectId, configId]);

  useEffect(() => {
    if (!configId) {
      setError("No lottery configuration ID provided");
      setLoading(false);
      return;
    }
    fetchResults();
  }, [configId, fetchResults]);

  useEffect(() => {
    if (selectedRoundFromUrl) {
      setSelectedTrigger(parseInt(selectedRoundFromUrl));
    }
  }, [selectedRoundFromUrl]);

  const calculateStats = (resultsData: LotteryResult[]) => {
    const winners = resultsData.filter((r) => r.state === "Win");
    const losers = resultsData.filter((r) => r.state === "Loss");
    const triggerNumbers = [...new Set(resultsData.map((r) => r.triggerNumber))];
    const scores = resultsData.map((r) => r.score);

    setStats({
      totalResults: resultsData.length,
      winners: winners.length,
      losers: losers.length,
      totalTriggers: triggerNumbers.length,
      averageScore: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
      highestScore: scores.length > 0 ? Math.max(...scores) : 0,
    });
  };

  const getFilteredResults = () => {
    return results.filter((result) => {
      const triggerMatch = selectedTrigger === "all" || result.triggerNumber === selectedTrigger;
      const stateMatch = selectedState === "all" || result.state.toLowerCase() === selectedState;
      return triggerMatch && stateMatch;
    });
  };

  const getTriggerNumbers = () => {
    return [...new Set(results.map((r) => r.triggerNumber))].sort((a, b) => a - b);
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-4 h-4 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-4 h-4 text-gray-400" />;
    if (rank === 3) return <Award className="w-4 h-4 text-amber-600" />;
    if (rank <= 10) return <Star className="w-4 h-4 text-blue-500" />;
    return <Trophy className="w-4 h-4 text-gray-400" />;
  };

  const getStateIcon = (state: string, allocationState: string) => {
    if (state === "Win") return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (allocationState === "waitlist") return <Clock className="w-4 h-4 text-yellow-500" />;
    return <XCircle className="w-4 h-4 text-red-500" />;
  };

  const getStateBadge = (state: string, allocationState: string) => {
    if (allocationState === "accept") {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Selected</Badge>;
    }
    if (allocationState === "waitlist") {
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Not Selected</Badge>;
    }
    return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Not Selected</Badge>;
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="mb-6">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="mb-6">
          <Link href={`/admin/dashboard/${projectId}/lottery/configure`}>
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Configure
            </Button>
          </Link>
        </div>
        <Alert className="border-red-200 bg-red-50">
          <XCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const filteredResults = getFilteredResults();

  return (
    <div className="container mx-auto py-8 px-4 bg-gradient-to-br from-blue-50 via-white to-purple-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <Link href={`/admin/dashboard/${projectId}/lottery/configure`}>
          <Button variant="ghost" className="mb-4 hover:bg-blue-100">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Configure
          </Button>
        </Link>
        
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Trophy className="w-8 h-8 text-yellow-500" />
              Lottery Results
            </h1>
            <p className="text-gray-600">
              Comprehensive view of all lottery outcomes and participant rankings
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export Results
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-100 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              Total Winners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.winners}</div>
            <p className="text-xs text-green-100 mt-1">
              {stats.totalResults > 0 ? ((stats.winners / stats.totalResults) * 100).toFixed(1) : 0}% of participants
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-100 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Total Participants
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalResults}</div>
            <p className="text-xs text-blue-100 mt-1">
              Across {stats.totalTriggers} lottery rounds
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-100 flex items-center gap-2">
              <Target className="w-4 h-4" />
              Highest Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.highestScore.toFixed(2)}</div>
            <p className="text-xs text-purple-100 mt-1">
              Best participant score
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-orange-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Average Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageScore.toFixed(2)}</div>
            <p className="text-xs text-orange-100 mt-1">
              Mean participant score
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Trigger Round:</label>
              <select
                value={selectedTrigger}
                onChange={(e) => setSelectedTrigger(e.target.value === "all" ? "all" : parseInt(e.target.value))}
                className="px-3 py-1 border rounded-md text-sm bg-white"
              >
                <option value="all">All Rounds</option>
                {getTriggerNumbers().map((num) => (
                  <option key={num} value={num}>
                    Round {num}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Result:</label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="px-3 py-1 border rounded-md text-sm bg-white"
              >
                <option value="all">All Results</option>
                <option value="win">Winners Only</option>
                <option value="loss">Non-Winners Only</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Table */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-500" />
              Lottery Results ({filteredResults.length})
            </span>
            {selectedTrigger !== "all" && (
              <Badge variant="outline" className="text-blue-600 border-blue-200">
                Round {selectedTrigger}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-16">Rank</TableHead>
                  <TableHead>Application ID</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Apartment</TableHead>
                  <TableHead>Round</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredResults.map((result) => (
                  <TableRow
                    key={result._id}
                    className={`hover:bg-gray-50 transition-colors ${
                      result.state === "Win" ? "bg-green-50" : ""
                    }`}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {getRankIcon(result.lotteryRank)}
                        #{result.lotteryRank}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {result.applicationId}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStateIcon(result.state, result.allocationState)}
                        <Badge className={result.state === "Win" ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-red-100 text-red-800 hover:bg-red-200"}>
                          {result.state}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor:
                              result.score >= 0.75
                                ? "#10b981"
                                : result.score >= 0.5
                                ? "#f59e0b"
                                : "#ef4444",
                          }}
                        />
                        {result.score.toFixed(2)}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {result.unitId ? (
                        <div className="text-blue-600">
                          {typeof result.unitId === 'object' && result.unitId.apartmentNumber 
                            ? result.unitId.apartmentNumber 
                            : typeof result.unitId === 'string' 
                              ? result.unitId 
                              : 'No unit allotted in this round'
                          }
                        </div>
                      ) : (
                        <span className="text-gray-400">No unit allotted in this round</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        Round {result.triggerNumber}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {getStateBadge(result.state, result.allocationState)}
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {new Date(result.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filteredResults.length === 0 && (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No results found matching your filters</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}