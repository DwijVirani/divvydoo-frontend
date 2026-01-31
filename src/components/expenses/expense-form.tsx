"use client";

import { useState, useEffect, useCallback } from "react";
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
import { SplitSelector } from "./split-selector";
import { PayerSelector } from "./payer-selector";
import { useAuth, useBalances } from "@/hooks";
import { createExpense, getGroupMembers, getUser } from "@/lib/api-client";
import type { ExpenseSplit, PaidByItem, GroupMember } from "@/api/types.gen";

const currencies = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
  { value: "INR", label: "INR" },
  { value: "CAD", label: "CAD" },
  { value: "AUD", label: "AUD" },
];

const expenseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  amount: z.number().positive("Amount must be greater than 0"),
  currency: z.string().min(1, "Currency is required"),
  group_id: z.string().optional(),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

interface Participant {
  user_id: string;
  name: string;
}

export function ExpenseForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { data: balances } = useBalances(user?.user_id);

  const groupIdParam = searchParams.get("groupId");

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [participantsLoading, setParticipantsLoading] = useState(false);

  const [paidBy, setPaidBy] = useState<PaidByItem[]>([]);
  const [split, setSplit] = useState<ExpenseSplit>({
    type: "equal",
    details: [],
  });

  // Get available groups from balances
  const availableGroups = balances?.group_balances ?? [];

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: "",
      amount: 0,
      currency: "USD",
      group_id: groupIdParam ?? "personal",
    },
  });

  const watchAmount = form.watch("amount");
  const watchCurrency = form.watch("currency");
  const watchGroupId = form.watch("group_id");

  // Fetch participants when group changes
  useEffect(() => {
    async function fetchParticipants() {
      if (!watchGroupId || watchGroupId === "personal") {
        // Personal expense - just include current user
        if (user) {
          setParticipants([
            { user_id: user.user_id!, name: user.name ?? "You" },
          ]);
          setPaidBy([{ user_id: user.user_id!, amount: watchAmount || 0 }]);
        }
        return;
      }

      setParticipantsLoading(true);
      try {
        const membersResponse = await getGroupMembers({
          path: { id: watchGroupId },
        });

        if (membersResponse.data) {
          // Fetch user details for each member
          const participantsWithNames = await Promise.all(
            membersResponse.data.map(async (member: GroupMember) => {
              try {
                const userResponse = await getUser({
                  path: { id: member.user_id! },
                });
                return {
                  user_id: member.user_id!,
                  name: userResponse.data?.name ?? member.user_id!,
                };
              } catch {
                return {
                  user_id: member.user_id!,
                  name: member.user_id!,
                };
              }
            })
          );
          setParticipants(participantsWithNames);

          // Set default payer as current user
          if (user?.user_id) {
            setPaidBy([{ user_id: user.user_id, amount: watchAmount || 0 }]);
          }
        }
      } catch (err) {
        console.error("Failed to fetch participants:", err);
      } finally {
        setParticipantsLoading(false);
      }
    }

    fetchParticipants();
  }, [watchGroupId, user]);

  // Update payer amount when total changes
  useEffect(() => {
    if (paidBy.length === 1) {
      setPaidBy([{ ...paidBy[0], amount: watchAmount || 0 }]);
    }
  }, [watchAmount]);

  // Memoize the split change handler
  const handleSplitChange = useCallback((newSplit: ExpenseSplit) => {
    setSplit(newSplit);
  }, []);

  // Memoize the payer change handler
  const handlePayerChange = useCallback((newPayers: PaidByItem[]) => {
    setPaidBy(newPayers);
  }, []);

  async function onSubmit(values: ExpenseFormValues) {
    if (participants.length === 0) {
      setError("Please wait for participants to load");
      return;
    }

    if (paidBy.length === 0 || paidBy.every((p) => p.amount === 0)) {
      setError("Please specify who paid for this expense");
      return;
    }

    if (split.details.length === 0) {
      setError("Please specify how to split the expense");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await createExpense({
        body: {
          title: values.title,
          amount: values.amount,
          currency: values.currency,
          group_id: values.group_id === "personal" ? undefined : values.group_id,
          paid_by: paidBy,
          split: split,
        },
      });

      if (response.data?.expense_id) {
        if (values.group_id && values.group_id !== "personal") {
          router.push(`/groups/${values.group_id}`);
        } else {
          router.push("/expenses");
        }
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error ||
            "Failed to create expense"
        );
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Expense Details</CardTitle>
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
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input placeholder="Dinner at restaurant" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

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
                          onChange={(e) =>
                            field.onChange(e.target.valueAsNumber || 0)
                          }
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
                name="group_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Group (Optional)</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Personal expense" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="personal">Personal expense</SelectItem>
                        {availableGroups.map((group) => (
                          <SelectItem
                            key={group.group_id}
                            value={group.group_id!}
                          >
                            {group.group_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Payer selector */}
      {participantsLoading ? (
        <Card>
          <CardContent className="py-8">
            <div className="flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      ) : participants.length > 0 ? (
        <PayerSelector
          participants={participants}
          totalAmount={watchAmount || 0}
          currency={watchCurrency}
          value={paidBy}
          onChange={handlePayerChange}
        />
      ) : null}

      {/* Split selector */}
      {participantsLoading ? (
        <Card>
          <CardContent className="py-8">
            <div className="flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      ) : participants.length > 0 ? (
        <SplitSelector
          participants={participants}
          totalAmount={watchAmount || 0}
          currency={watchCurrency}
          value={split}
          onChange={handleSplitChange}
        />
      ) : null}

      {/* Submit buttons */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading || participantsLoading}
          className="flex-1"
          onClick={form.handleSubmit(onSubmit)}
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create Expense
        </Button>
      </div>
    </div>
  );
}
