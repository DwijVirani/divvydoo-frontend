'use client';

import { ArrowRight, Users } from 'lucide-react';
import Link from 'next/link';

import type { Group } from '@/api/types.gen';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface GroupCardProps {
  group: Group;
  balance?: number;
  currency?: string;
}

export function GroupCard({
  group,
  balance,
  currency = 'USD',
}: GroupCardProps) {
  const memberCount = group.members?.length ?? 0;
  const hasBalance = balance !== undefined && balance !== 0;
  const isPositive = balance && balance > 0;

  return (
    <Link href={`/groups/${group.group_id}`}>
      <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-2">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">{group.name}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {memberCount} {memberCount === 1 ? 'member' : 'members'}
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Badge variant="secondary">{group.currency || 'USD'}</Badge>
            {hasBalance && (
              <span
                className={
                  isPositive
                    ? 'text-green-600 dark:text-green-400 text-sm font-medium'
                    : 'text-red-600 dark:text-red-400 text-sm font-medium'
                }
              >
                {isPositive ? '+' : '-'}
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: currency,
                }).format(Math.abs(balance))}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
