'use client';

import {
  ArrowRight,
  Banknote,
  Calendar,
  Check,
  Loader2,
  X,
} from 'lucide-react';
import { useState } from 'react';

import type { Settlement } from '@/api/types.gen';
import { CurrencyDisplay } from '@/components/shared/currency-display';
import { UserAvatar } from '@/components/shared/user-avatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useAuth } from '@/hooks';
import { cancelSettlement, completeSettlement } from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface SettlementCardProps {
  settlement: Settlement;
  onStatusChange?: () => void;
}

const statusColors: Record<string, string> = {
  pending:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  completed:
    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  failed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
};

const methodLabels: Record<string, string> = {
  cash: 'Cash',
  bank_transfer: 'Bank Transfer',
  upi: 'UPI',
  paypal: 'PayPal',
  venmo: 'Venmo',
  other: 'Other',
};

export function SettlementCard({
  settlement,
  onStatusChange,
}: SettlementCardProps) {
  const { user } = useAuth();
  const [isCompleting, setIsCompleting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const isPayer = settlement.from_user_id === user?.user_id;
  const isRecipient = settlement.to_user_id === user?.user_id;
  const isPending = settlement.status === 'pending';

  const formattedDate = settlement.created_at
    ? new Date(settlement.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : '';

  async function handleComplete() {
    setIsCompleting(true);
    try {
      await completeSettlement({
        path: { id: settlement.settlement_id! },
      });
      onStatusChange?.();
    } catch (err) {
      console.error('Failed to complete settlement:', err);
    } finally {
      setIsCompleting(false);
    }
  }

  async function handleCancel() {
    setIsCancelling(true);
    try {
      await cancelSettlement({
        path: { id: settlement.settlement_id! },
      });
      onStatusChange?.();
    } catch (err) {
      console.error('Failed to cancel settlement:', err);
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UserAvatar
              name={isPayer ? settlement.to_user_id : settlement.from_user_id}
              size="md"
            />
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {isPayer ? 'You' : settlement.from_user_id}
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {isRecipient ? 'You' : settlement.to_user_id}
              </span>
            </div>
          </div>
          <Badge
            className={cn(
              'capitalize',
              statusColors[settlement.status ?? 'pending'],
            )}
          >
            {settlement.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {formattedDate}
            </div>
            <div className="flex items-center gap-1">
              <Banknote className="h-4 w-4" />
              {methodLabels[settlement.method ?? 'other']}
            </div>
          </div>
          <span className="text-lg font-semibold">
            <CurrencyDisplay
              amount={settlement.amount ?? 0}
              currency={settlement.currency}
            />
          </span>
        </div>

        {settlement.description && (
          <p className="text-sm text-muted-foreground">
            {settlement.description}
          </p>
        )}

        {isPending && (
          <div className="flex gap-2 pt-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  disabled={isCancelling}
                >
                  {isCancelling ? (
                    <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  ) : (
                    <X className="mr-1 h-4 w-4" />
                  )}
                  Cancel
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel settlement?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to cancel this settlement? This action
                    cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep it</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleCancel}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Cancel Settlement
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button
              size="sm"
              onClick={handleComplete}
              disabled={isCompleting}
              className="flex-1"
            >
              {isCompleting ? (
                <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              ) : (
                <Check className="mr-1 h-4 w-4" />
              )}
              Mark Complete
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
