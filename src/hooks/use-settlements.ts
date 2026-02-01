'use client';

import { useCallback, useEffect, useState } from 'react';

import type { Settlement } from '@/api/types.gen';
import { getPendingSettlements, getSettlement } from '@/lib/api-client';

export function usePendingSettlements() {
  const [data, setData] = useState<Settlement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettlements = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getPendingSettlements();

      if (response.data) {
        setData(response.data);
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error ||
            'Failed to fetch settlements',
        );
      }
    } catch {
      setError('Failed to fetch settlements');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettlements();
  }, [fetchSettlements]);

  return { data, isLoading, error, refetch: fetchSettlements };
}

export function useSettlement(settlementId: string | undefined) {
  const [data, setData] = useState<Settlement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettlement = useCallback(async () => {
    if (!settlementId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await getSettlement({
        path: { id: settlementId },
      });

      if (response.data) {
        setData(response.data);
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error ||
            'Failed to fetch settlement',
        );
      }
    } catch {
      setError('Failed to fetch settlement');
    } finally {
      setIsLoading(false);
    }
  }, [settlementId]);

  useEffect(() => {
    fetchSettlement();
  }, [fetchSettlement]);

  return { data, isLoading, error, refetch: fetchSettlement };
}
