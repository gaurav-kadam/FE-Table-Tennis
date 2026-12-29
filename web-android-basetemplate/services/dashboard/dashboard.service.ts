import ApiService from '../api/api.service';

export interface DashboardCounts {
  active: number;
  inactive: number;
  all: number;
}

export interface DashboardSummaryResponse {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    tournament: DashboardCounts;
    player: DashboardCounts;
    official: DashboardCounts;
    match: DashboardCounts;
    logged_in_user: Record<string, unknown>;
  };
  errors: unknown[] | null;
}

class DashboardService {
    
  async getDashboardSummary() {
    return ApiService.get<DashboardSummaryResponse>('/dashboard/summary');
  }
}

export default new DashboardService();
