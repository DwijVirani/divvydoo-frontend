"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LogOut, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PageLoader } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { useGroup } from "@/hooks/use-groups";
import { useAuth } from "@/hooks";
import { leaveGroup } from "@/lib/api-client";

interface GroupSettingsPageProps {
  params: Promise<{ groupId: string }>;
}

export default function GroupSettingsPage({ params }: GroupSettingsPageProps) {
  const { groupId } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const { data: group, isLoading } = useGroup(groupId);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isLoading) {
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

  const currentMember = group.members?.find(
    (m) => m.user_id === user?.user_id
  );
  const isAdmin = currentMember?.role === "admin";
  const memberCount = group.members?.length ?? 0;

  async function handleLeaveGroup() {
    setIsLeaving(true);
    setError(null);

    try {
      const response = await leaveGroup({
        path: { id: groupId },
      });

      if (response.data) {
        router.push("/groups");
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error || "Failed to leave group"
        );
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLeaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button variant="ghost" className="-ml-4 mb-2" asChild>
          <Link href={`/groups/${groupId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Group Settings</h1>
        <p className="text-muted-foreground">{group.name}</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Group Info */}
      <Card>
        <CardHeader>
          <CardTitle>Group Information</CardTitle>
          <CardDescription>Details about this group</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Name</span>
            <span className="text-sm font-medium">{group.name}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Currency</span>
            <Badge variant="secondary">{group.currency || "USD"}</Badge>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Members</span>
            <span className="text-sm font-medium">{memberCount}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Your Role</span>
            <Badge variant={isAdmin ? "default" : "secondary"}>
              {isAdmin ? "Admin" : "Member"}
            </Badge>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Created</span>
            <span className="text-sm font-medium">
              {group.created_at
                ? new Date(group.created_at).toLocaleDateString()
                : "Unknown"}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>
            Irreversible actions for this group
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Leave Group</p>
              <p className="text-sm text-muted-foreground">
                {isAdmin && memberCount > 1
                  ? "Transfer admin role before leaving"
                  : "You will lose access to this group's expenses"}
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={isLeaving || (isAdmin && memberCount > 1)}
                >
                  {isLeaving && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  <LogOut className="mr-2 h-4 w-4" />
                  Leave Group
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Leave this group?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to leave {group.name}? You will no
                    longer have access to this group&apos;s expenses and
                    settlements.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleLeaveGroup}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Leave Group
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
