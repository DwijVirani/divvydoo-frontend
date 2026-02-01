'use client';

import { ArrowRight, Users } from 'lucide-react';
import Link from 'next/link';

import type { PeerBalance } from '@/api/types.gen';
import { CurrencyDisplay } from '@/components/shared/currency-display';
import { EmptyState } from '@/components/shared/empty-state';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface PeerBalanceListProps {
  peerBalances: PeerBalance[];
  currency?: string;
}

export function PeerBalanceList({
  peerBalances,
  currency = 'USD',
}: PeerBalanceListProps) {
  if (peerBalances.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Balances with Friends</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={Users}
            title="No balances yet"
            description="Add expenses with friends to see your balances here"
          />
        </CardContent>
      </Card>
    );
  }

  // Separate into who owes you and who you owe
  const youAreOwed = peerBalances.filter(p => (p.balance ?? 0) > 0);
  const youOwe = peerBalances.filter(p => (p.balance ?? 0) < 0);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Balances with Friends</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/settlements">
            Settle up
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {youAreOwed.length > 0 && (
          <div>
            <p className="text-sm font-medium text-green-600 dark:text-green-400 mb-2">
              Owed to you
            </p>
            <div className="space-y-2">
              {youAreOwed.map(peer => (
                <PeerBalanceItem
                  key={peer.peer_id}
                  peer={peer}
                  currency={currency}
                />
              ))}
            </div>
          </div>
        )}

        {youOwe.length > 0 && (
          <div>
            <p className="text-sm font-medium text-red-600 dark:text-red-400 mb-2">
              You owe
            </p>
            <div className="space-y-2">
              {youOwe.map(peer => (
                <PeerBalanceItem
                  key={peer.peer_id}
                  peer={peer}
                  currency={currency}
                />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PeerBalanceItem({
  peer,
  currency,
}: {
  peer: PeerBalance;
  currency: string;
}) {
  const isPositive = (peer.balance ?? 0) > 0;

  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <UserAvatar name={peer.peer_name} size="sm" />
        <span className="text-sm font-medium">
          {peer.peer_name || 'Unknown'}
        </span>
      </div>
      <span
        className={cn(
          'text-sm font-semibold',
          isPositive
            ? 'text-green-600 dark:text-green-400'
            : 'text-red-600 dark:text-red-400',
        )}
      >
        <CurrencyDisplay
          amount={Math.abs(peer.balance ?? 0)}
          currency={currency}
        />
      </span>
    </div>
  );
}
