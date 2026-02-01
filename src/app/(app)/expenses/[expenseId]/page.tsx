'use client';

import { ArrowLeft, Calendar, Receipt, Users } from 'lucide-react';
import Link from 'next/link';
import { use } from 'react';

import { CurrencyDisplay } from '@/components/shared/currency-display';
import { EmptyState } from '@/components/shared/empty-state';
import { PageLoader } from '@/components/shared/loading-spinner';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks';
import { useExpense } from '@/hooks/use-expenses';
import { useGroup } from '@/hooks/use-groups';

interface ExpenseDetailPageProps {
  params: Promise<{ expenseId: string }>;
}

export default function ExpenseDetailPage({ params }: ExpenseDetailPageProps) {
  const { expenseId } = use(params);
  const { user } = useAuth();
  const { data: expense, isLoading } = useExpense(expenseId);
  const { data: group } = useGroup(expense?.group_id ?? undefined);

  if (isLoading) {
    return <PageLoader />;
  }

  if (!expense) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" asChild>
          <Link href="/expenses">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Expenses
          </Link>
        </Button>
        <EmptyState
          title="Expense not found"
          description="The expense you're looking for doesn't exist or you don't have access to it."
        />
      </div>
    );
  }

  const splitTypeLabels: Record<string, string> = {
    equal: 'Split equally',
    exact: 'Exact amounts',
    percentage: 'By percentage',
    shares: 'By shares',
  };

  const formattedDate = expense.created_at
    ? new Date(expense.created_at).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  // Calculate what current user owes/is owed
  const currentUserSplit = expense.split?.details?.find(
    d => d.user_id === user?.user_id,
  );
  const currentUserPaid = expense.paid_by?.find(
    p => p.user_id === user?.user_id,
  );
  const userOwes =
    (currentUserSplit?.value ?? 0) - (currentUserPaid?.amount ?? 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button variant="ghost" className="-ml-4 mb-2" asChild>
          <Link
            href={
              expense.group_id ? `/groups/${expense.group_id}` : '/expenses'
            }
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-primary/10 p-3">
            <Receipt className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{expense.title}</h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {formattedDate}
              </div>
              {group && (
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {group.name}
                </div>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">
              <CurrencyDisplay
                amount={expense.amount ?? 0}
                currency={expense.currency}
              />
            </p>
            {userOwes !== 0 && (
              <p
                className={
                  userOwes > 0
                    ? 'text-sm text-red-600 dark:text-red-400'
                    : 'text-sm text-green-600 dark:text-green-400'
                }
              >
                {userOwes > 0 ? 'You owe ' : 'You get back '}
                <CurrencyDisplay
                  amount={Math.abs(userOwes)}
                  currency={expense.currency}
                />
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Paid By */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Paid By</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expense.paid_by?.map(payer => (
                <div
                  key={payer.user_id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <UserAvatar name={payer.user_id} size="sm" />
                    <span className="text-sm">
                      {payer.user_id === user?.user_id ? 'You' : payer.user_id}
                    </span>
                  </div>
                  <span className="text-sm font-medium">
                    <CurrencyDisplay
                      amount={payer.amount}
                      currency={expense.currency}
                    />
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Split Details */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Split Details</CardTitle>
            <Badge variant="secondary">
              {splitTypeLabels[expense.split?.type ?? 'equal']}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expense.split?.details?.map(detail => {
                let displayValue: React.ReactNode;
                const amount = expense.amount ?? 0;

                switch (expense.split?.type) {
                  case 'percentage':
                    displayValue = (
                      <>
                        {detail.value}% (
                        <CurrencyDisplay
                          amount={(amount * detail.value) / 100}
                          currency={expense.currency}
                        />
                        )
                      </>
                    );
                    break;
                  case 'shares':
                    const totalShares =
                      expense.split?.details?.reduce(
                        (sum, d) => sum + d.value,
                        0,
                      ) ?? 1;
                    displayValue = (
                      <>
                        {detail.value} shares (
                        <CurrencyDisplay
                          amount={(amount * detail.value) / totalShares}
                          currency={expense.currency}
                        />
                        )
                      </>
                    );
                    break;
                  default:
                    displayValue = (
                      <CurrencyDisplay
                        amount={detail.value}
                        currency={expense.currency}
                      />
                    );
                }

                return (
                  <div
                    key={detail.user_id}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <UserAvatar name={detail.user_id} size="sm" />
                      <span className="text-sm">
                        {detail.user_id === user?.user_id
                          ? 'You'
                          : detail.user_id}
                      </span>
                    </div>
                    <span className="text-sm font-medium">{displayValue}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
