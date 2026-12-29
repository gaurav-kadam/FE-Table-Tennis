import { useCallback, useEffect, useState } from 'react';
import officialService from '../services/official/official.service';
import { Official } from '../services/official/official.type';

export const useOfficials = (options?: {
  lazy?: boolean;
  isActive?: boolean;
  search?: string;
  page?: number;
  rowsPerPage?: number;
}) => {
  const [officials, setOfficials] = useState<Official[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { isActive, search, page = 0, rowsPerPage = 10 } = options || {};

  const loadOfficials = useCallback(async () => {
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
      const response = await officialService.getOfficials(params);
      const data = response?.data?.data ?? response?.data ?? response;
      const raw: Official[] = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
      const serverTotal: number = data?.total ?? raw.length;
      const result = isActive !== undefined
        ? raw.filter((o) => !!o.is_active === isActive)
        : raw;
      setOfficials(result);
      setTotal(serverTotal);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch officials');
    } finally {
      setLoading(false);
    }
  }, [isActive, page, rowsPerPage]);

  useEffect(() => {
    if (options?.lazy) return;
    loadOfficials();
  }, [loadOfficials, options?.lazy]);

  return { officials, total, loading, error, reload: loadOfficials };
};
