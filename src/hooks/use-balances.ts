'use client';

import { useCallback, useEffect, useState } from 'react';

import type { UserBalanceSummary } from '@/api/types.gen';
import { getUserBalances } from '@/lib/api-client';

export function useBalances(userId: string | undefined) {
  const [data, setData] = useState<UserBalanceSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBalances = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await getUserBalances({
        path: { id: userId },
      });

      if (response.data) {
        setData(response.data);
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error ||
            'Failed to fetch balances',
        );
      }
    } catch {
      setError('Failed to fetch balances');
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  return { data, isLoading, error, refetch: fetchBalances };
}
