"use client";
import React, { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";


import { useParams, useRouter } from "next/navigation";

import ConfigureLotteryFormModal from "../ConfigureLotteryFormModal";
import ViewLotteryConfigModal from "../ViewLotteryConfigModal";
import EditLotteryConfigModal from "../EditLotteryConfigModal";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfigType, AuditTrailItem } from '../ViewLotteryConfigModal';
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertCircle,
  Plus
} from "lucide-react";
import StatsCards from './components/StatsCards';
import QuickActions from './components/QuickActions';
import LotteryRounds from './components/LotteryRounds';
import LotteryConfigTable from './components/LotteryConfigTable';


// Actor Tooltip Component
const ActorTooltip = ({ 
  actor, 
  children 
}: { 
  actor: { userId?: string; name?: string; role?: string } | string; 
  children: React.ReactNode;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  
  // Handle both string (legacy) and object actor formats
  const actorData = typeof actor === 'string' 
    ? { name: actor, role: 'unknown', userId: actor }
    : actor || { name: 'System', role: 'system', userId: 'system' };
  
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
              <span className="text-white font-medium">{actorData.name || 'System'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-300">Role:</span>
              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                actorData.role === 'admin' ? 'bg-purple-600 text-purple-100' :
                actorData.role === 'buyer' ? 'bg-blue-600 text-blue-100' :
                'bg-gray-600 text-gray-100'
              }`}>
                {actorData.role || 'system'}
              </span>
            </div>
            {actorData.userId && (
              <div className="flex items-center gap-2">
                <span className="text-gray-300">ID:</span>
                <span className="text-gray-100 font-mono text-xs">{actorData.userId}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Get status color helper
const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'configured':
    case 'created':
      return 'bg-green-100 text-green-800';
    case 'updated':
      return 'bg-blue-100 text-blue-800';
    case 'deleted':
      return 'bg-red-100 text-red-800';
    case 'triggered':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Get status icon helper
const getStatusIcon = (status: string) => {
  switch (status.toLowerCase()) {
    case 'configured':
    case 'created':
      return '✅';
    case 'updated':
      return '🔄';
    case 'deleted':
      return '❌';
    case 'triggered':
      return '🎯';
    default:
      return '📝';
  }
};

function ViewHistoryModal({ open, onClose, auditTrail }: { open: boolean; onClose: () => void; auditTrail: AuditTrailItem[] }) {
  const [timelineView, setTimelineView] = useState(false);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 bg-white/30 backdrop-blur-sm" />
        <DialogContent className="max-w-7xl w-full rounded-xl shadow-xl p-0 bg-white overflow-hidden">
          <DialogTitle className="sr-only">Lottery Configuration History</DialogTitle>
          
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-gray-800">
                  📜 Configuration History
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Complete audit trail and change history
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-600">View:</span>
                <button
                  onClick={() => setTimelineView(true)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    timelineView
                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  🌿 Timeline
                </button>
                <button
                  onClick={() => setTimelineView(false)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    !timelineView
                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  📋 Table
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="max-h-[70vh] overflow-auto">
            {(!auditTrail || auditTrail.length === 0) ? (
              <div className="p-6 text-center text-gray-500">
                <div className="text-4xl mb-2">📋</div>
                <div>No audit trail found</div>
              </div>
            ) : timelineView ? (
              <div className="p-6">
                <div className="space-y-4">
                  {auditTrail.map((item: AuditTrailItem, idx: number) => (
                    <div key={item._id || idx} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-b-0">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                        {getStatusIcon(item.status)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                            {item.status}
                          </span>
                          <span className="text-xs text-gray-500">
                            {item.timestamp ? new Date(item.timestamp).toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true
                            }) : '-'}
                          </span>
                        </div>
                        <ActorTooltip actor={item.actor}>
                          <div className="text-sm text-gray-600">
                            By {typeof item.actor === 'string' ? item.actor : (item.actor?.name || 'System')}
                          </div>
                        </ActorTooltip>
                        {item.notes && (
                          <div className="text-sm text-gray-700 mt-1">{item.notes}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-6">
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-gray-50 text-gray-700">
                      <tr>
                        <th className="px-4 py-3 border-b font-semibold">Status</th>
                        <th className="px-4 py-3 border-b font-semibold">Timestamp</th>
                        <th className="px-4 py-3 border-b font-semibold">User</th>
                        <th className="px-4 py-3 border-b font-semibold">Role</th>
                        <th className="px-4 py-3 border-b font-semibold">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditTrail.map((item: AuditTrailItem, idx: number) => (
                        <tr
                          key={item._id || idx}
                          className={`${idx % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-blue-50 transition-colors`}
                        >
                          <td className="px-4 py-3 border-b">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{getStatusIcon(item.status)}</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                                {item.status}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 border-b text-gray-600">
                            {item.timestamp
                              ? new Date(item.timestamp).toLocaleString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  hour12: true
                                })
                              : "-"}
                          </td>
                          <td className="px-4 py-3 border-b">
                            <ActorTooltip actor={item.actor}>
                              <span>
                                {typeof item.actor === 'string' 
                                  ? item.actor 
                                  : (item.actor?.name || 'System')
                                }
                              </span>
                            </ActorTooltip>
                          </td>
                          <td className="px-4 py-3 border-b">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              (typeof item.actor === 'object' ? item.actor?.role : 'unknown') === 'admin' ? 'bg-purple-100 text-purple-800' :
                              (typeof item.actor === 'object' ? item.actor?.role : 'unknown') === 'buyer' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {typeof item.actor === 'object' ? (item.actor?.role || 'system') : 'unknown'}
                            </span>
                          </td>
                          <td className="px-4 py-3 border-b text-gray-600">
                            {item.notes || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}

const formatDate = (dateString?: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
const getRelativeTime = (dateString?: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  if (diffMinutes > 0) return `${diffMinutes}m ago`;
  return 'Just now';
};

export default function ConfigureLotteryPage() {
  const { projectId } = useParams();
  // Remove hardcoded phaseList and tableData
  const [phaseList, setPhaseList] = useState<{ id: string; label: string }[]>([]);
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('');
  const [loadingPhases, setLoadingPhases] = useState(false);
  const [tableData, setTableData] = useState<ConfigType[]>([]);
  const [showConfigForm, setShowConfigForm] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyAuditTrail, setHistoryAuditTrail] = useState<AuditTrailItem[]>([]);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewConfigId, setViewConfigId] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editConfigId, setEditConfigId] = useState<string | null>(null);
  const [error] = useState<string | null>(null);

  // Add state for stats and recent lotteries
  const [stats, setStats] = useState({
    completedRound: 0,
    totalParticipants: 0,
    totalWinners: 0,
  });
  const [loadingStats, setLoadingStats] = useState(false);
  const [availableApplications, setAvailableApplications] = useState(0);
  const [availableUnits, setAvailableUnits] = useState(0);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [loadingUnits, setLoadingUnits] = useState(false);
  const [lotteryRounds, setLotteryRounds] = useState<Array<{
    round: number;
    participants: number;
    winners: number;
    date: string;
  }>>([]);

  // Add state for trigger loading and results
  const [triggerLoading, setTriggerLoading] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);
  const [triggerRound, setTriggerRound] = useState(1);
  const [resetLoading, setResetLoading] = useState(false);
  const router = useRouter();
  // Remove: const { setResults } = useLotteryResults();

  // Fetch phaseList on component mount
  useEffect(() => {
    const fetchPhases = async () => {
      setLoadingPhases(true);
      try {
        const res = await fetch(`/api/project/${projectId}/phases`);
        if (!res.ok) throw new Error('Failed to fetch phases');
        const { data, success } = await res.json();
        if (!success || !data) throw new Error('Failed to fetch phases');
        setPhaseList(data.map((p: { phaseId: string; name: string }) => ({ id: p.phaseId, label: p.name })));
        setSelectedPhaseId(data[0]?.phaseId || '');
      } catch (error) {
        console.error('Error fetching phases:', error);
        alert('Failed to load phases');
      } finally {
        setLoadingPhases(false);
      }
    };
    fetchPhases();
  }, [projectId]);

  // Fetch lottery configs when phase changes
  useEffect(() => {
    if (!projectId || !selectedPhaseId) return;
    const fetchConfigs = async () => {
      try {
        const res = await fetch(`/api/project/${projectId}/phases/${selectedPhaseId}/lottery`, { credentials: 'include' });
        const { data, success } = await res.json();
        if (success && Array.isArray(data)) {
          setTableData(data);
        } else {
          setTableData([]);
        }
      } catch {
        setTableData([]);
      }
    };
    fetchConfigs();
  }, [projectId, selectedPhaseId, showConfigForm]); // refetch after add

  // Handler for saving configuration (POST API)
  const handleSaveConfiguration = async (payload: Partial<ConfigType>) => {
    try {
      const res = await fetch(`/api/project/${projectId}/phases/${selectedPhaseId}/lottery`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to save configuration');
      setShowConfigForm(false);
      // TODO: Refresh table data from API when available
    } catch {
      alert('Failed to save configuration');
    }
  };

  // Dummy handlers for actions
  const handleEdit = (row: ConfigType) => {
    setEditConfigId(row._id);
    setShowEditModal(true);
  };
  const handleView = (row: ConfigType) => {
    setViewConfigId(row._id);
    setShowViewModal(true);
  };
  const handleDelete = (row: ConfigType) => alert('Delete (dummy)'+row);
  const handleViewHistory = (row: ConfigType) => {
    setHistoryAuditTrail(row.auditTrail || []);
    setShowHistoryModal(true);
  };

  // Find the config for the selected phase
  const phaseConfig = tableData.length > 0 ? tableData[0] : null;
  const canCreateLottery = !phaseConfig;
  const canTriggerLottery = !!phaseConfig;
  const canViewResults = hasTriggered && !!phaseConfig;

  const handleTriggerLottery = async () => {
    if (!phaseConfig) return;
    setTriggerLoading(true);
    try {
      const res = await fetch(`/api/project/${projectId}/phases/${selectedPhaseId}/lottery/trigger`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lotteryConfigId: phaseConfig._id }),
      });
      const data = await res.json();
      if (data.success) {
        setHasTriggered(true);
        setTriggerRound(prev => prev + 1);
        // Refresh the page data by re-running the existing results check
        if (phaseConfig) {
          setTimeout(() => {
            // Re-trigger the useEffect by updating a dependency
            window.location.reload();
          }, 1000);
        }
      } else {
        alert('Failed to trigger lottery');
      }
    } catch {
      alert('Failed to trigger lottery');
    } finally {
      setTriggerLoading(false);
    }
  };

  const handleViewResults = () => {
    if (!canViewResults || !phaseConfig) return;
    router.push(`/admin/dashboard/${projectId}/lottery/results?configId=${phaseConfig._id}`);
  };

  // Development only - Reset function
  const handleResetForTesting = async () => {
    if (!projectId || !selectedPhaseId) return;
    setResetLoading(true);
    
    try {
      let unitUpdateCount = 0;
      let applicationUpdateCount = 0;
      
      // 1. Fetch all units for this project/phase
      const unitsResponse = await fetch(`/api/project/${projectId}/phases/${selectedPhaseId}/unit?limit=1000`, {
        credentials: 'include'
      });
      
      if (unitsResponse.ok) {
        const unitsData = await unitsResponse.json();
        console.log('Units API Response:', unitsData); // Debug log
        
        // Try different possible data structures
        let units = [];
        if (unitsData.success && unitsData.data) {
          // Check if data has units property (based on UnitService structure)
          if (unitsData.data.units && Array.isArray(unitsData.data.units)) {
            units = unitsData.data.units;
          } else if (unitsData.data.data && Array.isArray(unitsData.data.data)) {
            units = unitsData.data.data;
          } else if (Array.isArray(unitsData.data)) {
            units = unitsData.data;
          }
        }
        
        console.log('Extracted units:', units);
        
        if (Array.isArray(units) && units.length > 0) {
          // Update each unit to available
          for (const unit of units) {
            // Use unitId (custom field) instead of _id (MongoDB ObjectId)
            const unitIdentifier = unit.unitId || unit._id;
            try {
              const updateResponse = await fetch(`/api/project/${projectId}/phases/${selectedPhaseId}/unit/${unitIdentifier}`, {
                method: 'PUT',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                  allocationState: 'available'
                }),
              });
              if (updateResponse.ok) {
                unitUpdateCount++;
              } else {
                console.error(`Failed to update unit ${unitIdentifier}: ${updateResponse.status} ${updateResponse.statusText}`);
              }
            } catch (error) {
              console.error(`Failed to update unit ${unitIdentifier}:`, error);
            }
          }
        } else {
          console.log('No units found or units is not an array');
        }
      } else {
        console.error('Units API request failed:', unitsResponse.status, unitsResponse.statusText);
      }

      // 2. Fetch all applications for this project
      const applicationsResponse = await fetch(`/api/project/${projectId}/applications?limit=1000`, {
        credentials: 'include'
      });

      if (applicationsResponse.ok) {
        const applicationsData = await applicationsResponse.json();
        console.log('Applications API Response:', applicationsData); // Debug log
        
        // Try different possible data structures
        let applications = [];
        if (applicationsData.success && applicationsData.data) {
          // Check if data has nested structure
          if (applicationsData.data.data && Array.isArray(applicationsData.data.data)) {
            applications = applicationsData.data.data;
          } else if (Array.isArray(applicationsData.data)) {
            applications = applicationsData.data;
          }
        }
        
        console.log('Extracted applications:', applications);
        
        if (Array.isArray(applications) && applications.length > 0) {
          // Update each application to lottery_pool
          for (const application of applications) {
            try {
              const updateResponse = await fetch(`/api/applications/${application._id}`, {
                method: 'PUT',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                  status: 'lottery_pool',
                  notes: 'Reset for testing purposes'
                }),
              });
              if (updateResponse.ok) {
                applicationUpdateCount++;
              } else {
                console.error(`Failed to update application ${application._id}: ${updateResponse.status} ${updateResponse.statusText}`);
              }
            } catch (error) {
              console.error(`Failed to update application ${application._id}:`, error);
            }
          }
        } else {
          console.log('No applications found or applications is not an array');
        }
      } else {
        console.error('Applications API request failed:', applicationsResponse.status, applicationsResponse.statusText);
      }

      alert(`Successfully reset ${unitUpdateCount} units and ${applicationUpdateCount} applications for testing`);
      // Refresh the available counts
      window.location.reload();
      
    } catch (error) {
      console.error('Error resetting data for testing:', error);
      alert('Failed to reset data for testing');
    } finally {
      setResetLoading(false);
    }
  };

  // Check for existing lottery results when phaseConfig is available
  useEffect(() => {
    if (!phaseConfig || !projectId || !selectedPhaseId) return;
    
    const checkExistingResults = async () => {
      setLoadingStats(true);
      try {
        const res = await fetch(`/api/project/${projectId}/phases/${selectedPhaseId}/lottery/results?configId=${phaseConfig._id}`, {
          credentials: 'include'
        });
        const { data, success } = await res.json();
        
        if (success && Array.isArray(data) && data.length > 0) {
          setHasTriggered(true);
          // Find the highest trigger number to determine the next round
          const triggerNumbers = data.map((result: { triggerNumber: number }) => result.triggerNumber);
          const maxTriggerNumber = Math.max(...triggerNumbers);
          setTriggerRound(maxTriggerNumber + 1);
          
          // Calculate stats from the data
          const totalParticipants = data.length;
          const totalWinners = data.filter((result: { state: string }) => result.state === 'Win').length;
          const completedRound = maxTriggerNumber;
          
          setStats({
            completedRound,
            totalParticipants,
            totalWinners,
          });

          // Group data by trigger number to create rounds
          const roundsMap = new Map();
          data.forEach((result: { triggerNumber: number; state: string; createdAt: string }) => {
            const round = result.triggerNumber;
            if (!roundsMap.has(round)) {
              roundsMap.set(round, {
                round,
                participants: 0,
                winners: 0,
                date: result.createdAt,
              });
            }
            const roundData = roundsMap.get(round);
            roundData.participants++;
            if (result.state === 'Win') {
              roundData.winners++;
            }
          });

          // Convert to array and sort by round number descending
          const rounds = Array.from(roundsMap.values()).sort((a, b) => b.round - a.round);
          setLotteryRounds(rounds);
        } else {
          setHasTriggered(false);
          setTriggerRound(1);
          setStats({
            completedRound: 0,
            totalParticipants: 0,
            totalWinners: 0,
          });
          setLotteryRounds([]);
        }
      } catch (error) {
        console.error('Error checking existing results:', error);
        setHasTriggered(false);
        setTriggerRound(1);
        setStats({
          completedRound: 0,
          totalParticipants: 0,
          totalWinners: 0,
        });
        setLotteryRounds([]);
      } finally {
        setLoadingStats(false);
      }
    };

    checkExistingResults();
  }, [phaseConfig, projectId, selectedPhaseId]);

  // Fetch available applications and units for next round
  useEffect(() => {
    if (!projectId || !selectedPhaseId) return;

    const fetchAvailableData = async () => {
      setLoadingApplications(true);
      setLoadingUnits(true);
      
      try {
        // Fetch available applications (status: lottery_pool)
        const applicationsRes = await fetch(`/api/project/${projectId}/applications?status=lottery_pool`, {
          credentials: 'include'
        });
        if (applicationsRes.ok) {
          const applicationsData = await applicationsRes.json();
          if (applicationsData.success && applicationsData.data?.totalCount !== undefined) {
            setAvailableApplications(applicationsData.data.totalCount);
          } else if (applicationsData.success && applicationsData.data?.data && Array.isArray(applicationsData.data.data)) {
            setAvailableApplications(applicationsData.data.data.length);
          } else if (applicationsData.success && Array.isArray(applicationsData.data)) {
            setAvailableApplications(applicationsData.data.length);
          }
        }
      } catch (error) {
        console.error('Error fetching available applications:', error);
        setAvailableApplications(0);
      } finally {
        setLoadingApplications(false);
      }

      try {
        // Fetch available units (allocationState: available)
        const unitsRes = await fetch(`/api/project/${projectId}/phases/${selectedPhaseId}/unit?allocationState=available`, {
          credentials: 'include'
        });
        if (unitsRes.ok) {
          const unitsData = await unitsRes.json();
          if (unitsData.success && unitsData.data?.totalCount !== undefined) {
            setAvailableUnits(unitsData.data.totalCount);
          } else if (unitsData.success && unitsData.data?.data && Array.isArray(unitsData.data.data)) {
            setAvailableUnits(unitsData.data.data.length);
          } else if (unitsData.success && Array.isArray(unitsData.data)) {
            setAvailableUnits(unitsData.data.length);
          }
        }
      } catch (error) {
        console.error('Error fetching available units:', error);
        setAvailableUnits(0);
      } finally {
        setLoadingUnits(false);
      }
    };

    fetchAvailableData();
  }, [projectId, selectedPhaseId]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Lottery Management</h1>
          <p className="text-gray-500 mt-1">
            Manage lottery draws, unit allocations, and prize distributions for your project
          </p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setShowConfigForm(true)} disabled={!canCreateLottery}>
            <Plus className="w-4 h-4 mr-2" />
            Create Lottery
          </Button>
        </div>
      </div>
      
      {/* Phase Selection */}
      <div className="flex items-center space-x-2">
        <Label className="whitespace-nowrap">Phase</Label>
        <Select value={selectedPhaseId} onValueChange={setSelectedPhaseId} disabled={loadingPhases}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={loadingPhases ? 'Loading...' : 'Select phase'} />
          </SelectTrigger>
          <SelectContent>
            {phaseList.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.label} {p.id}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={() => setShowConfigForm(true)} disabled={!canCreateLottery}>
          + Add Lottery Configuration
        </Button>
      </div>
      
      {/* Lottery Configuration Table */}
      <LotteryConfigTable
        tableData={tableData}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onViewHistory={handleViewHistory}
        onCreateLottery={() => setShowConfigForm(true)}
        formatDate={formatDate}
        getRelativeTime={getRelativeTime}
      />
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {/* Stats Cards */}
      <StatsCards stats={stats} loadingStats={loadingStats} />
      {/* Quick Actions and Lottery Rounds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickActions
          canCreateLottery={canCreateLottery}
          canTriggerLottery={canTriggerLottery}
          canViewResults={canViewResults}
          triggerLoading={triggerLoading}
          hasTriggered={hasTriggered}
          triggerRound={triggerRound}
          availableApplications={availableApplications}
          availableUnits={availableUnits}
          loadingApplications={loadingApplications}
          loadingUnits={loadingUnits}
          onCreateLottery={() => setShowConfigForm(true)}
          onTriggerLottery={handleTriggerLottery}
          onViewResults={handleViewResults}
          onResetForTesting={handleResetForTesting}
          resetLoading={resetLoading}
        />
        <LotteryRounds
          lotteryRounds={lotteryRounds}
          loadingStats={loadingStats}
          onCreateLottery={() => setShowConfigForm(true)}
          onRoundClick={(round) => {
            if (phaseConfig) {
              router.push(`/admin/dashboard/${projectId}/lottery/results?configId=${phaseConfig._id}&round=${round}`);
            }
          }}
        />
      </div>
      {/* Modals (Add, View, Edit, History) */}
      {showConfigForm && (
        <Dialog open={showConfigForm} onOpenChange={setShowConfigForm}>
          <DialogPortal>
            <DialogOverlay className="fixed inset-0 bg-white/30 backdrop-blur-sm" />
            <DialogContent className="bg-white rounded-lg p-6 max-w-6xl mx-auto w-full max-h-[90vh] overflow-y-auto">
              <DialogTitle>Add Lottery Configuration</DialogTitle>
              <ConfigureLotteryFormModal
                projectId={String(projectId) || ''}
                phaseId={selectedPhaseId || ''}
                onSave={handleSaveConfiguration}
                onCancel={() => setShowConfigForm(false)}
              />
            </DialogContent>
          </DialogPortal>
        </Dialog>
      )}
      <ViewHistoryModal open={showHistoryModal} onClose={() => setShowHistoryModal(false)} auditTrail={historyAuditTrail} />
      <ViewLotteryConfigModal
        open={showViewModal}
        onClose={() => setShowViewModal(false)}
        projectId={String(projectId) || ''}
        phaseId={selectedPhaseId || ''}
        configId={viewConfigId || ''}
      />
      {showEditModal && (
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogPortal>
            <DialogOverlay className="fixed inset-0 bg-white/30 backdrop-blur-sm" />
            <DialogContent className="bg-white rounded-lg p-6 max-w-6xl mx-auto w-full max-h-[90vh] overflow-y-auto">
              <DialogTitle>Edit Lottery Configuration</DialogTitle>
              <EditLotteryConfigModal
                open={true}
                onClose={() => setShowEditModal(false)}
                projectId={String(projectId) || ''}
                phaseId={selectedPhaseId || ''}
                configId={editConfigId || ''}
                onSuccess={() => {
                  setShowEditModal(false);
                  // Refresh table
                  const fetchConfigs = async () => {
                    try {
                      const res = await fetch(`/api/project/${projectId}/phases/${selectedPhaseId}/lottery`, { credentials: 'include' });
                      const { data, success } = await res.json();
                      if (success && Array.isArray(data)) {
                        setTableData(data);
                      } else {
                        setTableData([]);
                      }
                    } catch {
                      setTableData([]);
                    }
                  };
                  fetchConfigs();
                }}
              />
            </DialogContent>
          </DialogPortal>
        </Dialog>
      )}
    </div>
  );
}