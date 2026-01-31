"use client";

import { useAuth } from "@/hooks";
import { useBalances } from "@/hooks/use-balances";
import { useUserExpenses } from "@/hooks/use-expenses";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { PeerBalanceList } from "@/components/dashboard/peer-balance-list";
import { GroupBalanceList } from "@/components/dashboard/group-balance-list";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { PageLoader } from "@/components/shared/loading-spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function DashboardPage() {
  const { user } = useAuth();
  const userId = user?.user_id;

  const { data: balances, isLoading: balancesLoading } = useBalances(userId);
  const { data: expenses, isLoading: expensesLoading } = useUserExpenses(
    userId,
    { limit: 5 }
  );

  if (!userId) {
    return <PageLoader />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.name?.split(" ")[0] || "there"}!
        </p>
      </div>

      {/* Balance Card */}
      {balancesLoading ? (
        <Card>
          <CardHeader className="pb-2">
            <Skeleton className="h-4 w-24" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-10 w-32" />
          </CardContent>
        </Card>
      ) : (
        <BalanceCard
          totalBalance={balances?.total_balance ?? 0}
          currency={balances?.currency}
        />
      )}

      {/* Main content grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Peer Balances */}
        {balancesLoading ? (
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-40" />
            </CardHeader>
            <CardContent className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-6 w-6 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </CardContent>
          </Card>
        ) : (
          <PeerBalanceList
            peerBalances={balances?.peer_balances ?? []}
            currency={balances?.currency}
          />
        )}

        {/* Group Balances */}
        {balancesLoading ? (
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </CardContent>
          </Card>
        ) : (
          <GroupBalanceList
            groupBalances={balances?.group_balances ?? []}
            currency={balances?.currency}
          />
        )}
      </div>

      {/* Recent Activity */}
      {expensesLoading ? (
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <RecentActivity expenses={expenses} />
      )}
    </div>
  );
}
