import { useCallback, useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import matchService from '../services/match/match.service';
import type { Match } from '../services/match/match.type';

export const useMatches = (isComplete?: boolean, _search?: string, page = 0, rowsPerPage = 10) => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { tournament_code } = useLocalSearchParams<{ tournament_code?: string }>();

  const loadMatches = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        page: tournament_code ? 1 : page + 1,
        page_size: tournament_code ? 100 : rowsPerPage,
        ...(isComplete === undefined ? {} : { is_complete: isComplete }),
      };
      const response: any = await matchService.getMatches(params);
      const payload = response?.data ?? response;
      let items: Match[] = Array.isArray(payload?.items) ? payload.items : [];
      let count = Number(payload?.total ?? items.length);

      if (tournament_code) {
        const totalPages = Math.max(1, Number(payload?.total_pages ?? Math.ceil(count / 100)));
        for (let pageNumber = 2; pageNumber <= totalPages; pageNumber += 1) {
          const next: any = await matchService.getMatches({
            page: pageNumber,
            page_size: 100,
            ...(isComplete === undefined ? {} : { is_complete: isComplete }),
          });
          const nextPayload = next?.data ?? next;
          if (Array.isArray(nextPayload?.items)) items = items.concat(nextPayload.items);
        }
        items = items.filter((match) => match.tournament_code === tournament_code);
        count = items.length;
        items = items.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
      }
      setMatches(items);
      setTotal(count);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch matches.');
    } finally {
      setLoading(false);
    }
  }, [tournament_code, isComplete, page, rowsPerPage]);

  useEffect(() => { void loadMatches(); }, [loadMatches]);
  return { matches, total, loading, error, reload: loadMatches };
};
