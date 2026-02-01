import { Suspense } from 'react';

import { SettlementForm } from '@/components/settlements/settlement-form';
import { PageLoader } from '@/components/shared/loading-spinner';

export const metadata = {
  title: 'Record Payment - DivvyDoo',
  description: 'Record a payment to settle up with friends',
};

export default function NewSettlementPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Record Payment</h1>
        <p className="text-muted-foreground">
          Record a payment to settle your balance
        </p>
      </div>
      <Suspense fallback={<PageLoader />}>
        <SettlementForm />
      </Suspense>
    </div>
  );
}
