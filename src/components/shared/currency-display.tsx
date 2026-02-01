import { cn } from '@/lib/utils';

interface CurrencyDisplayProps {
  amount: number;
  currency?: string;
  className?: string;
  showSign?: boolean;
}

export function CurrencyDisplay({
  amount,
  currency = 'USD',
  className,
  showSign = false,
}: CurrencyDisplayProps) {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  });

  const formattedAmount = formatter.format(Math.abs(amount));
  const isPositive = amount > 0;
  const isNegative = amount < 0;

  return (
    <span
      className={cn(
        showSign && isPositive && 'text-green-600 dark:text-green-400',
        showSign && isNegative && 'text-red-600 dark:text-red-400',
        className,
      )}
    >
      {showSign && isPositive && '+'}
      {showSign && isNegative && '-'}
      {formattedAmount}
    </span>
  );
}
