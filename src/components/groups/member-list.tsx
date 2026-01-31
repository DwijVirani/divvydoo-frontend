"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Trash2, Crown } from "lucide-react";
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
import { getGroupMembers, removeGroupMember } from "@/lib/api-client";
import type { MemberWithUser } from "@/api/types.gen";
import { useAuth } from "@/hooks";

interface MemberListProps {
  groupId: string;
  isAdmin: boolean;
  onMemberRemoved?: () => void;
}

export function MemberList({
  groupId,
  isAdmin,
  onMemberRemoved,
}: MemberListProps) {
  const { user: currentUser } = useAuth();
  const [members, setMembers] = useState<MemberWithUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getGroupMembers({
        path: { id: groupId },
      });

      if (response.data) {
        // Fetch user details for each member
        setMembers(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch members:", err);
    } finally {
      setIsLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  async function handleRemoveMember(memberId: string) {
    setRemovingId(memberId);
    try {
      await removeGroupMember({
        path: { id: groupId, memberId },
      });
      setMembers((prev) => prev.filter((m) => m.user_id !== memberId));
      onMemberRemoved?.();
    } catch (err) {
      console.error("Failed to remove member:", err);
    } finally {
      setRemovingId(null);
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Members</CardTitle>
        </CardHeader>
        <CardContent>
          <LoadingSpinner />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">
          Members ({members.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {members.map((member) => {
            const isCurrentUser = member.user_id === currentUser?.user_id;
            const memberName =
              member.name || member.user_id || "Unknown";

            return (
              <div
                key={member.user_id}
                className="flex items-center justify-between py-2"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar name={memberName} size="md" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {memberName}
                        {isCurrentUser && (
                          <span className="text-muted-foreground"> (You)</span>
                        )}
                      </span>
                      {member.role === "admin" && (
                        <Badge variant="secondary" className="text-xs">
                          <Crown className="h-3 w-3 mr-1" />
                          Admin
                        </Badge>
                      )}
                    </div>
                    {member.email && (
                      <p className="text-xs text-muted-foreground">
                        {member.email}
                      </p>
                    )}
                  </div>
                </div>

                {isAdmin && !isCurrentUser && member.role !== "admin" && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        disabled={removingId === member.user_id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove member?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to remove {memberName} from this
                          group? They will no longer have access to the group&apos;s
                          expenses.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleRemoveMember(member.user_id!)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Remove
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
