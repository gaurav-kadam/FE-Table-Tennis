import { useEffect, useState } from 'react';
import dashboardService, { type DashboardCounts } from '../services/dashboard/dashboard.service';

// Interface matching the FastAPI payload structure
export interface ModuleStats {
  active: number;
  inactive: number;
  total: number;
}

export interface DashboardData {
  tournament: ModuleStats;
  team: ModuleStats;
  official: ModuleStats;
  match: ModuleStats;
  player: ModuleStats; // Added player stats
}

export const useDashboard = () => {
  
  const [stats, setStats] = useState<DashboardData>({
    tournament: { active: 0, inactive: 0, total: 0 },
    team: { active: 0, inactive: 0, total: 0 },
    official: { active: 0, inactive: 0, total: 0 },
    match: { active: 0, inactive: 0, total: 0 },
    player: { active: 0, inactive: 0, total: 0 },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await dashboardService.getDashboardSummary();
      if (!response.success || !response.data) {
        throw new Error('Dashboard response did not contain summary data.');
      }

      const toModuleStats = ({ active, inactive, all }: DashboardCounts): ModuleStats => ({
        active,
        inactive,
        total: all,
      });
      setStats((current) => ({
        ...current,
        tournament: toModuleStats(response.data.tournament),
        player: toModuleStats(response.data.player),
        official: toModuleStats(response.data.official),
        match: toModuleStats(response.data.match),
      }));
    } catch (err: any) {
      setError(err.message || 'Something went wrong while fetching dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardStats();
  }, []);

  return {
    stats,
    loading,
    error,
    reload: loadDashboardStats,
  };
};
