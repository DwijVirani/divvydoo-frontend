"use client";

import Link from "next/link";
import { Plus, ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SettlementCard } from "@/components/settlements/settlement-card";
import { EmptyState } from "@/components/shared/empty-state";
import { usePendingSettlements } from "@/hooks/use-settlements";

export default function SettlementsPage() {
  const { data: settlements, isLoading, refetch } = usePendingSettlements();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Settlements</h1>
          <p className="text-muted-foreground">
            Record and track payments between friends
          </p>
        </div>
        <Button asChild>
          <Link href="/settlements/new">
            <Plus className="mr-2 h-4 w-4" />
            Record Payment
          </Link>
        </Button>
      </div>

      {/* Settlements list */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <div className="flex-1" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : settlements.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No pending settlements"
          description="Record a payment to settle up with friends"
          action={
            <Button asChild>
              <Link href="/settlements/new">
                <Plus className="mr-2 h-4 w-4" />
                Record Payment
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {settlements.map((settlement) => (
            <SettlementCard
              key={settlement.settlement_id}
              settlement={settlement}
              onStatusChange={refetch}
            />
          ))}
        </div>
      )}
    </div>
  );
}
