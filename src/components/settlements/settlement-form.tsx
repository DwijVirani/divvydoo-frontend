"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserAvatar } from "@/components/shared/user-avatar";
import { CurrencyDisplay } from "@/components/shared/currency-display";
import { useAuth, useBalances } from "@/hooks";
import { createSettlement } from "@/lib/api-client";

const currencies = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
  { value: "INR", label: "INR" },
  { value: "CAD", label: "CAD" },
  { value: "AUD", label: "AUD" },
];

const paymentMethods = [
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "upi", label: "UPI" },
  { value: "paypal", label: "PayPal" },
  { value: "venmo", label: "Venmo" },
  { value: "other", label: "Other" },
];

const settlementSchema = z.object({
  to_user_id: z.string().min(1, "Please select who you're paying"),
  amount: z.number().positive("Amount must be greater than 0"),
  currency: z.string().min(1, "Currency is required"),
  method: z.enum([
    "cash",
    "bank_transfer",
    "upi",
    "paypal",
    "venmo",
    "other",
  ]),
  description: z.string().optional(),
});

type SettlementFormValues = z.infer<typeof settlementSchema>;

// Add Textarea to shadcn imports if not available
function TextareaFallback(props: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      {...props}
    />
  );
}

export function SettlementForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { data: balances } = useBalances(user?.user_id);

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Get people you owe money to
  const peopleYouOwe =
    balances?.peer_balances?.filter((p) => (p.balance ?? 0) < 0) ?? [];

  const preSelectedUser = searchParams.get("to");

  const form = useForm<SettlementFormValues>({
    resolver: zodResolver(settlementSchema),
    defaultValues: {
      to_user_id: preSelectedUser ?? "",
      amount: 0,
      currency: balances?.currency ?? "USD",
      method: "cash",
      description: "",
    },
  });

  const watchToUser = form.watch("to_user_id");

  // Get suggested amount when user is selected
  const selectedPeer = peopleYouOwe.find((p) => p.peer_id === watchToUser);
  const suggestedAmount = selectedPeer ? Math.abs(selectedPeer.balance ?? 0) : 0;

  // Update amount when user changes
  useEffect(() => {
    if (suggestedAmount > 0 && form.getValues("amount") === 0) {
      form.setValue("amount", suggestedAmount);
    }
  }, [suggestedAmount]);

  async function onSubmit(values: SettlementFormValues) {
    if (!user?.user_id) {
      setError("You must be logged in to create a settlement");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await createSettlement({
        body: {
          from_user_id: user.user_id,
          to_user_id: values.to_user_id,
          amount: values.amount,
          currency: values.currency,
          method: values.method,
          description: values.description || undefined,
        },
      });

      if (response.data?.settlement_id) {
        router.push("/settlements");
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error ||
            "Failed to create settlement"
        );
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Record a Payment</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="to_user_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pay To</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a person" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {peopleYouOwe.length === 0 ? (
                        <SelectItem value="" disabled>
                          No outstanding balances
                        </SelectItem>
                      ) : (
                        peopleYouOwe.map((peer) => (
                          <SelectItem key={peer.peer_id} value={peer.peer_id!}>
                            <div className="flex items-center gap-2">
                              <span>{peer.peer_name ?? peer.peer_id}</span>
                              <span className="text-muted-foreground">
                                (You owe{" "}
                                <CurrencyDisplay
                                  amount={Math.abs(peer.balance ?? 0)}
                                  currency={balances?.currency}
                                />
                                )
                              </span>
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedPeer && (
              <div className="flex items-center justify-between p-3 rounded-md bg-muted">
                <div className="flex items-center gap-3">
                  <UserAvatar name={selectedPeer.peer_name} size="sm" />
                  <span className="text-sm">
                    {selectedPeer.peer_name ?? selectedPeer.peer_id}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">You owe</p>
                  <p className="font-semibold text-red-600 dark:text-red-400">
                    <CurrencyDisplay
                      amount={Math.abs(selectedPeer.balance ?? 0)}
                      currency={balances?.currency}
                    />
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Currency</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {currencies.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="method"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Method</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {paymentMethods.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note (Optional)</FormLabel>
                  <FormControl>
                    <TextareaFallback
                      placeholder="Add a note..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading} className="flex-1">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Record Payment
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
