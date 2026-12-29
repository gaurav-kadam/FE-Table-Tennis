import { useCallback, useEffect, useState } from 'react';
import playerService from '../services/player/player.service';
import type { Player } from '../services/player/player.type';

export const usePlayers = (isActive?: boolean, page = 0, rowsPerPage = 10) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadPlayers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await playerService.getPlayers({
        page: page + 1,
        page_size: rowsPerPage,
        ...(isActive === undefined ? {} : { is_active: isActive }),
      });
      const data = response?.data?.data ?? response?.data ?? response;
      const rows = Array.isArray(data?.items) ? data.items : [];
      setPlayers(rows);
      setTotal(Number(data?.total ?? rows.length));
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load players.');
    } finally {
      setLoading(false);
    }
  }, [isActive, page, rowsPerPage]);

  useEffect(() => { loadPlayers(); }, [loadPlayers]);

  return { players, total, loading, error, reload: loadPlayers };
};
