'use client';

import { Calendar, Receipt, Users } from 'lucide-react';
import Link from 'next/link';

import type { Expense } from '@/api/types.gen';
import { CurrencyDisplay } from '@/components/shared/currency-display';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface ExpenseCardProps {
  expense: Expense;
  showGroup?: boolean;
}

export function ExpenseCard({ expense, showGroup = false }: ExpenseCardProps) {
  const formattedDate = expense.created_at
    ? new Date(expense.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const splitTypeLabels: Record<string, string> = {
    equal: 'Split equally',
    exact: 'Exact amounts',
    percentage: 'By percentage',
    shares: 'By shares',
  };

  return (
    <Link href={`/expenses/${expense.expense_id}`}>
      <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-2">
                <Receipt className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium">{expense.title}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {formattedDate}
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold">
                <CurrencyDisplay
                  amount={expense.amount ?? 0}
                  currency={expense.currency}
                />
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {splitTypeLabels[expense.split?.type ?? 'equal']}
              </Badge>
              {showGroup && expense.group_id && (
                <Badge variant="outline">
                  <Users className="h-3 w-3 mr-1" />
                  Group
                </Badge>
              )}
            </div>
            <span className="text-sm text-muted-foreground">
              {expense.split?.details?.length ?? 0} people
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
