'use client';

import { ArrowRight, Users } from 'lucide-react';
import Link from 'next/link';

import type { GroupBalance } from '@/api/types.gen';
import { CurrencyDisplay } from '@/components/shared/currency-display';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface GroupBalanceListProps {
  groupBalances: GroupBalance[];
  currency?: string;
}

export function GroupBalanceList({
  groupBalances,
  currency = 'USD',
}: GroupBalanceListProps) {
  if (groupBalances.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Group Balances</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={Users}
            title="No groups yet"
            description="Create or join a group to start splitting expenses"
            action={
              <Button asChild>
                <Link href="/groups/new">Create Group</Link>
              </Button>
            }
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Group Balances</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/groups">
            View all
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {groupBalances.map(group => (
            <GroupBalanceItem
              key={group.group_id}
              group={group}
              currency={currency}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function GroupBalanceItem({
  group,
  currency,
}: {
  group: GroupBalance;
  currency: string;
}) {
  const balance = group.balance ?? 0;
  const isPositive = balance > 0;
  const isNegative = balance < 0;

  return (
    <Link
      href={`/groups/${group.group_id}`}
      className="flex items-center justify-between py-2 hover:bg-muted/50 -mx-2 px-2 rounded-md transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-primary/10 p-2">
          <Users className="h-4 w-4 text-primary" />
        </div>
        <span className="text-sm font-medium">
          {group.group_name || 'Unknown Group'}
        </span>
      </div>
      <span
        className={cn(
          'text-sm font-semibold',
          isPositive && 'text-green-600 dark:text-green-400',
          isNegative && 'text-red-600 dark:text-red-400',
          !isPositive && !isNegative && 'text-muted-foreground',
        )}
      >
        {balance === 0 ? (
          'Settled'
        ) : (
          <CurrencyDisplay
            amount={balance}
            currency={currency}
            showSign={true}
          />
        )}
      </span>
    </Link>
  );
}
