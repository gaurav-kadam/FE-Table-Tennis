import { useCallback, useEffect, useState } from 'react';
import tournamentService from '../services/tournament/tournamment.service';
import { Tournament } from '../services/tournament/tournament.type';

export const useTournaments = (isActive?: boolean, search?: string, page = 0, rowsPerPage = 10) => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadTournaments = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
     const params: Record<string, any> = {
  page: page + 1,
  page_size: rowsPerPage,
};

if (isActive !== undefined) {
  params.is_active = isActive;
}
      const response = await tournamentService.getTournaments(params);
      const data = response?.data?.data ?? response?.data ?? response;
      const raw: Tournament[] = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
      const serverTotal: number = data?.total ?? raw.length;
      const result = isActive !== undefined
        ? raw.filter((t) => !!t.is_active === isActive)
        : raw;
      setTournaments(result);
      setTotal(serverTotal);
    } catch (err: any) {
      setError(err.message || 'Something went wrong while fetching tournaments');
    } finally {
      setLoading(false);
    }
  }, [isActive, page, rowsPerPage]);

  useEffect(() => {
    loadTournaments();
  }, [loadTournaments]);

  return { tournaments, total, loading, error, reload: loadTournaments };
};
