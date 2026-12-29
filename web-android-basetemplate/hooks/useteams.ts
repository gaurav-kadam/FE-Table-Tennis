import { useCallback, useEffect, useState } from 'react';
import teamService from '../services/team/team.service';
import { Team } from '../services/team/team.type';

export const useTeams = (options?: {
  lazy?: boolean;
  isActive?: boolean;
  search?: string;
  page?: number;
  rowsPerPage?: number;
}) => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { isActive, search, page = 0, rowsPerPage = 10 } = options || {};

  const loadTeams = useCallback(async () => {
    setError(null);
    try {
      setLoading(true);
      const params: Record<string, unknown> = {
        page: page + 1,
        page_size: rowsPerPage,
      };

      if (isActive !== undefined) params.is_active = isActive;
      if (search) params.search = search;
      const response = await teamService.getTeams(params);
      if (!response.success || !Array.isArray(response.data?.items)) {
        throw new Error('Teams response did not contain a valid items list.');
      }
      const raw: Team[] = response.data.items;
      const serverTotal = response.data.total;
      const result = isActive !== undefined
        ? raw.filter((t) => !!t.is_active === isActive)
        : raw;
      setTeams(result);
      setTotal(serverTotal);
    } catch (err) {
      console.log('Fetch teams error:', err);
      setTeams([]);
      setTotal(0);
      setError(err instanceof Error ? err.message : 'Could not load teams. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [isActive, search, page, rowsPerPage]);

  useEffect(() => {
    if (options?.lazy) return;
    loadTeams();
  }, [loadTeams, options?.lazy]);

  return { teams, total, loading, error, reload: loadTeams };
};
