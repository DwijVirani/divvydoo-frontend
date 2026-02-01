'use client';

import { useEffect, useState } from 'react';

import type { MemberWithUser, PaidByItem } from '@/api/types.gen';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface Participant {
  user_id: string;
  name: string;
}

interface PayerSelectorProps {
  participants: MemberWithUser[];
  totalAmount: number;
  currency: string;
  value: PaidByItem[];
  onChange: (payers: PaidByItem[]) => void;
}

type PayerMode = 'single' | 'multiple';

export function PayerSelector({
  participants,
  totalAmount,
  currency,
  value,
  onChange,
}: PayerSelectorProps) {
  const [mode, setMode] = useState<PayerMode>(
    value.length > 1 ? 'multiple' : 'single',
  );
  const [singlePayer, setSinglePayer] = useState<string>(
    value[0]?.user_id ?? participants[0]?.user_id ?? '',
  );
  const [multiplePayments, setMultiplePayments] = useState<
    Record<string, number>
  >({});

  // Initialize multiple payments from existing value
  useEffect(() => {
    if (value.length > 1) {
      const payments: Record<string, number> = {};
      value.forEach(p => {
        payments[p.user_id] = p.amount;
      });
      setMultiplePayments(payments);
    }
  }, []);

  // Update parent when selection changes
  useEffect(() => {
    if (mode === 'single') {
      onChange([
        {
          user_id: singlePayer,
          amount: totalAmount,
        },
      ]);
    } else {
      const payers: PaidByItem[] = participants
        .filter(
          (p): p is MemberWithUser & { user_id: string } =>
            !!p.user_id && (multiplePayments[p.user_id] ?? 0) > 0,
        )
        .map(p => ({
          user_id: p.user_id,
          amount: multiplePayments[p.user_id] ?? 0,
        }));

      if (payers.length > 0) {
        onChange(payers);
      }
    }
  }, [
    mode,
    singlePayer,
    multiplePayments,
    totalAmount,
    participants,
    onChange,
  ]);

  const updateMultiplePayment = (
    userId: string | undefined,
    amount: number,
  ) => {
    if (!userId) return;
    setMultiplePayments(prev => ({
      ...prev,
      [userId]: amount,
    }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const multipleTotal = Object.values(multiplePayments).reduce(
    (sum, amount) => sum + amount,
    0,
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Paid By</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <Label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              className="w-4 h-4"
              checked={mode === 'single'}
              onChange={() => setMode('single')}
            />
            One person paid
          </Label>
          <Label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              className="w-4 h-4"
              checked={mode === 'multiple'}
              onChange={() => setMode('multiple')}
            />
            Multiple payers
          </Label>
        </div>

        {mode === 'single' ? (
          <RadioGroup
            value={singlePayer}
            onValueChange={setSinglePayer}
            className="space-y-2"
          >
            {participants.map(participant => {
              if (!participant.user_id) return null;
              return (
                <div
                  key={participant.user_id}
                  className="flex items-center gap-3 py-2"
                >
                  <RadioGroupItem
                    value={participant.user_id}
                    id={participant.user_id}
                  />
                  <Label
                    htmlFor={participant.user_id}
                    className="flex items-center gap-3 cursor-pointer"
                  >
                    <UserAvatar name={participant.name} size="sm" />
                    <span>{participant.name}</span>
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
        ) : (
          <div className="space-y-2 rounded-md border p-3">
            {participants.map(participant => {
              if (!participant.user_id) return null;
              return (
                <div
                  key={participant.user_id}
                  className="flex items-center justify-between py-2"
                >
                  <div className="flex items-center gap-3">
                    <UserAvatar name={participant.name} size="sm" />
                    <span className="text-sm">{participant.name}</span>
                  </div>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-28 h-8 text-sm"
                    placeholder="0.00"
                    value={multiplePayments[participant.user_id] ?? ''}
                    onChange={e =>
                      updateMultiplePayment(
                        participant.user_id,
                        parseFloat(e.target.value) || 0,
                      )
                    }
                  />
                </div>
              );
            })}
            <div className="text-sm text-muted-foreground pt-2 border-t">
              Total: {formatCurrency(multipleTotal)} /{' '}
              {formatCurrency(totalAmount)}
              {Math.abs(multipleTotal - totalAmount) > 0.01 && (
                <span className="text-destructive ml-2">
                  (Difference: {formatCurrency(totalAmount - multipleTotal)})
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
