'use client';

import { Equal, TrendingDown, TrendingUp } from 'lucide-react';

import { CurrencyDisplay } from '@/components/shared/currency-display';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface BalanceCardProps {
  totalBalance: number;
  currency?: string;
}

export function BalanceCard({
  totalBalance,
  currency = 'USD',
}: BalanceCardProps) {
  const isPositive = totalBalance > 0;
  const isNegative = totalBalance < 0;
  const isZero = totalBalance === 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Total Balance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'rounded-full p-2',
              isPositive && 'bg-green-100 dark:bg-green-900',
              isNegative && 'bg-red-100 dark:bg-red-900',
              isZero && 'bg-muted',
            )}
          >
            {isPositive && (
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
            )}
            {isNegative && (
              <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
            )}
            {isZero && <Equal className="h-5 w-5 text-muted-foreground" />}
          </div>
          <div>
            <p
              className={cn(
                'text-2xl font-bold',
                isPositive && 'text-green-600 dark:text-green-400',
                isNegative && 'text-red-600 dark:text-red-400',
              )}
            >
              <CurrencyDisplay
                amount={totalBalance}
                currency={currency}
                showSign={true}
              />
            </p>
            <p className="text-sm text-muted-foreground">
              {isPositive && 'You are owed'}
              {isNegative && 'You owe'}
              {isZero && "You're all settled up!"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
