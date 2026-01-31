"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, UserPlus, Search, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { addGroupMember, lookupUser } from "@/lib/api-client";
import type { UserLookupResult } from "@/api/types.gen";

const addMemberSchema = z.object({
  query: z.string().min(1, "Email or phone number is required"),
});

type AddMemberFormValues = z.infer<typeof addMemberSchema>;

interface AddMemberDialogProps {
  groupId: string;
  onMemberAdded?: () => void;
}

export function AddMemberDialog({
  groupId,
  onMemberAdded,
}: AddMemberDialogProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [foundUser, setFoundUser] = useState<UserLookupResult | null>(null);

  const form = useForm<AddMemberFormValues>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: {
      query: "",
    },
  });

  async function onSearch(values: AddMemberFormValues) {
    setIsSearching(true);
    setError(null);
    setFoundUser(null);

    try {
      const response = await lookupUser({
        query: { q: values.query },
      });

      if (response.data) {
        setFoundUser(response.data);
      } else if (response.error) {
        const errorMsg = (response.error as { error?: string })?.error;
        if (errorMsg?.includes("not found")) {
          setError("No user found with this email or phone number");
        } else {
          setError(errorMsg || "Failed to find user");
        }
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSearching(false);
    }
  }

  async function onAddMember() {
    if (!foundUser?.user_id) return;

    setIsAdding(true);
    setError(null);

    try {
      const response = await addGroupMember({
        path: { id: groupId },
        body: {
          user_id: foundUser.user_id,
          role: "member",
        },
      });

      if (response.data) {
        form.reset();
        setFoundUser(null);
        setOpen(false);
        onMemberAdded?.();
      } else if (response.error) {
        setError(
          (response.error as { error?: string })?.error || "Failed to add member"
        );
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsAdding(false);
    }
  }

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen);
    if (!isOpen) {
      form.reset();
      setFoundUser(null);
      setError(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" />
          Add Member
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a Member</DialogTitle>
          <DialogDescription>
            Search for a user by their email address or phone number.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSearch)} className="space-y-4">
            <FormField
              control={form.control}
              name="query"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email or Phone</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input
                        placeholder="Enter email or phone number"
                        {...field}
                        disabled={!!foundUser}
                      />
                    </FormControl>
                    {!foundUser && (
                      <Button type="submit" disabled={isSearching} size="icon">
                        {isSearching ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Search className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                  </div>
                  <FormDescription>
                    The user must already have an account
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {foundUser && (
              <div className="rounded-lg border p-4 bg-muted/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{foundUser.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {foundUser.email}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFoundUser(null);
                      form.reset();
                    }}
                  >
                    Change
                  </Button>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isSearching || isAdding}
              >
                Cancel
              </Button>
              {foundUser && (
                <Button
                  type="button"
                  onClick={onAddMember}
                  disabled={isAdding}
                >
                  {isAdding ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="mr-2 h-4 w-4" />
                  )}
                  Add Member
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
