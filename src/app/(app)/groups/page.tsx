"use client";

import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { GroupCard } from "@/components/groups/group-card";
import { EmptyState } from "@/components/shared/empty-state";
import { useAuth } from "@/hooks";
import { useBalances } from "@/hooks/use-balances";
import { useGroups } from "@/hooks/use-groups";

export default function GroupsPage() {
  const { user } = useAuth();
  const { data: balances, isLoading: balancesLoading } = useBalances(
    user?.user_id
  );

  // Get group IDs from balances
  const groupIds =
    balances?.group_balances?.map((g) => g.group_id).filter(Boolean) as
      | string[]
      | undefined;

  const { data: groups, isLoading: groupsLoading } = useGroups(groupIds ?? []);

  const isLoading = balancesLoading || groupsLoading;

  // Create a map of group balances for quick lookup
  const balanceMap = new Map(
    balances?.group_balances?.map((g) => [g.group_id, g.balance]) ?? []
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Groups</h1>
          <p className="text-muted-foreground">
            Manage your expense sharing groups
          </p>
        </div>
        <Button asChild>
          <Link href="/groups/new">
            <Plus className="mr-2 h-4 w-4" />
            New Group
          </Link>
        </Button>
      </div>

      {/* Groups list */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-5 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No groups yet"
          description="Create a group to start splitting expenses with friends"
          action={
            <Button asChild>
              <Link href="/groups/new">
                <Plus className="mr-2 h-4 w-4" />
                Create your first group
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <GroupCard
              key={group.group_id}
              group={group}
              balance={balanceMap.get(group.group_id)}
              currency={balances?.currency}
            />
          ))}
        </div>
      )}
    </div>
  );
}
