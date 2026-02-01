'use client';

import { ArrowLeft, Plus, Receipt, Settings } from 'lucide-react';
import Link from 'next/link';
import { use } from 'react';

import { AddMemberDialog } from '@/components/groups/add-member-dialog';
import { MemberList } from '@/components/groups/member-list';
import { CurrencyDisplay } from '@/components/shared/currency-display';
import { EmptyState } from '@/components/shared/empty-state';
import { PageLoader } from '@/components/shared/loading-spinner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks';
import { useGroupExpenses } from '@/hooks/use-expenses';
import { useGroup } from '@/hooks/use-groups';

interface GroupDetailPageProps {
  params: Promise<{ groupId: string }>;
}

export default function GroupDetailPage({ params }: GroupDetailPageProps) {
  const { groupId } = use(params);
  const { user } = useAuth();
  const {
    data: group,
    isLoading: groupLoading,
    refetch: refetchGroup,
  } = useGroup(groupId);
  const { data: expenses, isLoading: expensesLoading } =
    useGroupExpenses(groupId);

  if (groupLoading) {
    return <PageLoader />;
  }

  if (!group) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" asChild>
          <Link href="/groups">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Groups
          </Link>
        </Button>
        <EmptyState
          title="Group not found"
          description="The group you're looking for doesn't exist or you don't have access to it."
        />
      </div>
    );
  }

  // Check if current user is admin
  const currentMember = group.members?.find(m => m.user_id === user?.user_id);
  const isAdmin = currentMember?.role === 'admin';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Button variant="ghost" className="-ml-4 mb-2" asChild>
            <Link href="/groups">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">{group.name}</h1>
          <p className="text-muted-foreground">
            {group.members?.length || 0} members | {group.currency || 'USD'}
          </p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <AddMemberDialog groupId={groupId} onMemberAdded={refetchGroup} />
          )}
          <Button variant="outline" asChild>
            <Link href={`/groups/${groupId}/settings`}>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Link>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="expenses">
        <TabsList>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Button asChild>
              <Link href={`/expenses/new?groupId=${groupId}`}>
                <Plus className="mr-2 h-4 w-4" />
                Add Expense
              </Link>
            </Button>
          </div>

          {expensesLoading ? (
            <Card>
              <CardContent className="py-6 space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : expenses.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No expenses yet"
              description="Add your first expense to this group"
              action={
                <Button asChild>
                  <Link href={`/expenses/new?groupId=${groupId}`}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Expense
                  </Link>
                </Button>
              }
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Expenses ({expenses.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {expenses.map(expense => (
                    <Link
                      key={expense.expense_id}
                      href={`/expenses/${expense.expense_id}`}
                      className="flex items-center justify-between py-2 hover:bg-muted/50 -mx-2 px-2 rounded-md transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-full bg-muted p-2">
                          <Receipt className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{expense.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {expense.created_at
                              ? new Date(
                                  expense.created_at,
                                ).toLocaleDateString()
                              : ''}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold">
                        <CurrencyDisplay
                          amount={expense.amount ?? 0}
                          currency={expense.currency}
                        />
                      </span>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="members" className="mt-4">
          <MemberList
            groupId={groupId}
            isAdmin={isAdmin}
            onMemberRemoved={refetchGroup}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
