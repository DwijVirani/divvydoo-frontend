'use client';

import { useCallback, useEffect, useState } from 'react';

import type { Expense } from '@/api/types.gen';
import {
  getExpense,
  getGroupExpenses,
  getUserExpenses,
} from '@/lib/api-client';

export function useUserExpenses(
  userId: string | undefined,
  options?: { limit?: number; offset?: number },
) {
  const [data, setData] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await getUserExpenses({
        path: { id: userId },
        query: {
          limit: options?.limit ?? 20,
          offset: options?.offset ?? 0,
        },
      });

      if (response.data) {
        setData(Array.isArray(response.data) ? response.data : []);
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error ||
            'Failed to fetch expenses',
        );
      }
    } catch {
      setError('Failed to fetch expenses');
    } finally {
      setIsLoading(false);
    }
  }, [userId, options?.limit, options?.offset]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  return { data, isLoading, error, refetch: fetchExpenses };
}

export function useGroupExpenses(
  groupId: string | undefined,
  options?: { limit?: number; offset?: number },
) {
  const [data, setData] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = useCallback(async () => {
    if (!groupId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await getGroupExpenses({
        path: { id: groupId },
        query: {
          limit: options?.limit ?? 20,
          offset: options?.offset ?? 0,
        },
      });

      if (response.data) {
        setData(Array.isArray(response.data) ? response.data : []);
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error ||
            'Failed to fetch expenses',
        );
      }
    } catch {
      setError('Failed to fetch expenses');
    } finally {
      setIsLoading(false);
    }
  }, [groupId, options?.limit, options?.offset]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  return { data, isLoading, error, refetch: fetchExpenses };
}

export function useExpense(expenseId: string | undefined) {
  const [data, setData] = useState<Expense | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExpense = useCallback(async () => {
    if (!expenseId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await getExpense({
        path: { id: expenseId },
      });

      if (response.data) {
        setData(response.data);
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error ||
            'Failed to fetch expense',
        );
      }
    } catch {
      setError('Failed to fetch expense');
    } finally {
      setIsLoading(false);
    }
  }, [expenseId]);

  useEffect(() => {
    fetchExpense();
  }, [fetchExpense]);

  return { data, isLoading, error, refetch: fetchExpense };
}
