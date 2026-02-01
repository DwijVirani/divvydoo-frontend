'use client';

import { ArrowRight, Calendar, Receipt } from 'lucide-react';
import Link from 'next/link';

import type { Expense } from '@/api/types.gen';
import { CurrencyDisplay } from '@/components/shared/currency-display';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface RecentActivityProps {
  expenses: Expense[];
}

export function RecentActivity({ expenses }: RecentActivityProps) {
  if (expenses.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={Receipt}
            title="No recent expenses"
            description="Add your first expense to get started"
            action={
              <Button asChild>
                <Link href="/expenses/new">Add Expense</Link>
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
        <CardTitle className="text-lg">Recent Activity</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/expenses">
            View all
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {expenses && expenses.length > 0 && (
          <div className="space-y-4">
            {expenses?.slice(0, 5).map(expense => (
              <ExpenseItem key={expense.expense_id} expense={expense} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ExpenseItem({ expense }: { expense: Expense }) {
  const formattedDate = expense.created_at
    ? new Date(expense.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : '';

  return (
    <Link
      href={`/expenses/${expense.expense_id}`}
      className="flex items-center justify-between py-2 hover:bg-muted/50 -mx-2 px-2 rounded-md transition-colors"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="rounded-full bg-muted p-2 shrink-0">
          <Receipt className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{expense.title}</p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {formattedDate}
          </div>
        </div>
      </div>
      <span className="text-sm font-semibold shrink-0 ml-2">
        <CurrencyDisplay
          amount={expense.amount ?? 0}
          currency={expense.currency}
        />
      </span>
    </Link>
  );
}
