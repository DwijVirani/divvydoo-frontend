'use client';

import { useEffect, useState } from 'react';

import type {
  ExpenseSplit,
  MemberWithUser,
  SplitDetail,
} from '@/api/types.gen';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SplitSelectorProps {
  participants: MemberWithUser[];
  totalAmount: number;
  currency: string;
  value: ExpenseSplit;
  onChange: (split: ExpenseSplit) => void;
}

type SplitType = 'equal' | 'exact' | 'percentage' | 'shares';

export function SplitSelector({
  participants,
  totalAmount,
  currency,
  value,
  onChange,
}: SplitSelectorProps) {
  const [splitType, setSplitType] = useState<SplitType>(
    (value.type as SplitType) || 'equal',
  );
  const [selectedParticipants, setSelectedParticipants] = useState<Set<string>>(
    new Set(
      value.details?.map(d => d.user_id) ??
        participants.map(p => p.user_id).filter((id): id is string => !!id),
    ),
  );
  const [customValues, setCustomValues] = useState<Record<string, number>>({});

  // Initialize custom values from existing split details
  useEffect(() => {
    if (value.details) {
      const values: Record<string, number> = {};
      value.details.forEach(d => {
        values[d.user_id] = d.value;
      });
      setCustomValues(values);
    }
  }, [value.details]);

  // Update parent when split changes
  useEffect(() => {
    const selectedArray = Array.from(selectedParticipants);
    let details: SplitDetail[] = [];

    if (splitType === 'equal') {
      const perPerson =
        selectedArray.length > 0 ? totalAmount / selectedArray.length : 0;
      details = selectedArray.map(userId => ({
        user_id: userId,
        value: perPerson,
      }));
    } else {
      details = selectedArray.map(userId => ({
        user_id: userId,
        value: customValues[userId] ?? 0,
      }));
    }

    onChange({
      type: splitType,
      details,
    });
  }, [splitType, selectedParticipants, customValues, totalAmount, onChange]);

  const toggleParticipant = (userId: string | undefined) => {
    const newSelected = new Set(selectedParticipants);
    if (!userId) return;
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedParticipants(newSelected);
  };

  const updateCustomValue = (userId: string | undefined, value: number) => {
    if (!userId) return;
    setCustomValues(prev => ({
      ...prev,
      [userId]: value,
    }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  // Calculate display values based on split type
  const getDisplayValue = (userId: string): string => {
    if (!selectedParticipants.has(userId)) return '-';

    const count = selectedParticipants.size;

    switch (splitType) {
      case 'equal':
        return count > 0 ? formatCurrency(totalAmount / count) : '-';
      case 'exact':
        return formatCurrency(customValues[userId] ?? 0);
      case 'percentage':
        const pct = customValues[userId] ?? 0;
        return `${pct}% (${formatCurrency((totalAmount * pct) / 100)})`;
      case 'shares':
        const totalShares = Array.from(selectedParticipants).reduce(
          (sum, id) => sum + (customValues[id] ?? 0),
          0,
        );
        const shares = customValues[userId] ?? 0;
        const shareAmount =
          totalShares > 0 ? (totalAmount * shares) / totalShares : 0;
        return `${shares} shares (${formatCurrency(shareAmount)})`;
      default:
        return '-';
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Split Options</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Split Type</Label>
          <Select
            value={splitType}
            onValueChange={v => setSplitType(v as SplitType)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="equal">Split Equally</SelectItem>
              <SelectItem value="exact">Exact Amounts</SelectItem>
              <SelectItem value="percentage">By Percentage</SelectItem>
              <SelectItem value="shares">By Shares</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Participants</Label>
          <div className="space-y-2 rounded-md border p-3">
            {participants.map(participant => {
              if (!participant.user_id) return null;
              const isSelected = selectedParticipants.has(participant.user_id);

              return (
                <div
                  key={participant.user_id}
                  className="flex items-center justify-between py-2"
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() =>
                        toggleParticipant(participant.user_id)
                      }
                    />
                    <UserAvatar name={participant.name} size="sm" />
                    <span className="text-sm">{participant.name}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {splitType !== 'equal' && isSelected && (
                      <Input
                        type="number"
                        min="0"
                        step={splitType === 'percentage' ? '1' : '0.01'}
                        className="w-24 h-8 text-sm"
                        placeholder={
                          splitType === 'exact'
                            ? '0.00'
                            : splitType === 'percentage'
                              ? '0%'
                              : '0'
                        }
                        value={customValues[participant.user_id] ?? ''}
                        onChange={e =>
                          updateCustomValue(
                            participant.user_id,
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    )}
                    <span className="text-sm text-muted-foreground w-24 text-right">
                      {getDisplayValue(participant.user_id)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {splitType !== 'equal' && (
          <div className="text-sm text-muted-foreground">
            {splitType === 'exact' && (
              <p>
                Total:{' '}
                {formatCurrency(
                  Array.from(selectedParticipants).reduce(
                    (sum, id) => sum + (customValues[id] ?? 0),
                    0,
                  ),
                )}{' '}
                / {formatCurrency(totalAmount)}
              </p>
            )}
            {splitType === 'percentage' && (
              <p>
                Total:{' '}
                {Array.from(selectedParticipants).reduce(
                  (sum, id) => sum + (customValues[id] ?? 0),
                  0,
                )}
                % / 100%
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
