import { Suspense } from 'react';

import { ExpenseForm } from '@/components/expenses/expense-form';
import { PageLoader } from '@/components/shared/loading-spinner';

export const metadata = {
  title: 'Add Expense - DivvyDoo',
  description: 'Add a new expense',
};

export default function NewExpensePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Add Expense</h1>
        <p className="text-muted-foreground">
          Record a new expense and split it with friends
        </p>
      </div>
      <Suspense fallback={<PageLoader />}>
        <ExpenseForm />
      </Suspense>
    </div>
  );
}
