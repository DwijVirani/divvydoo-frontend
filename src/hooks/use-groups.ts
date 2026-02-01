'use client';

import { useCallback, useEffect, useState } from 'react';

import type { Group } from '@/api/types.gen';
import { getGroup, getUserGroups } from '@/lib/api-client';

// Hook to fetch all groups for the authenticated user
export function useUserGroups() {
  const [data, setData] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getUserGroups();

      if (response.data) {
        // Ensure data is always an array
        setData(Array.isArray(response.data) ? response.data : []);
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error ||
            'Failed to fetch groups',
        );
        setData([]);
      }
    } catch (_err) {
      setError('Failed to fetch groups');
      setData([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  return { data, isLoading, error, refetch: fetchGroups };
}

export function useGroup(groupId: string | undefined) {
  const [data, setData] = useState<Group | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroup = useCallback(async () => {
    if (!groupId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await getGroup({
        path: { id: groupId },
      });

      if (response.data) {
        setData(response.data);
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error ||
            'Failed to fetch group',
        );
      }
    } catch {
      setError('Failed to fetch group');
    } finally {
      setIsLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchGroup();
  }, [fetchGroup]);

  return { data, isLoading, error, refetch: fetchGroup };
}

// Hook to fetch multiple groups by their IDs
export function useGroups(groupIds: string[]) {
  const [data, setData] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Serialize groupIds to avoid reference comparison issues
  const groupIdsKey = groupIds.join(',');

  const fetchGroups = useCallback(async () => {
    if (groupIds.length === 0) {
      setData([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const responses = await Promise.all(
        groupIds.map(id => getGroup({ path: { id } })),
      );

      const groups = responses.filter(r => r.data).map(r => r.data as Group);

      setData(groups);
    } catch {
      setError('Failed to fetch groups');
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupIdsKey]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  return { data, isLoading, error, refetch: fetchGroups };
}
