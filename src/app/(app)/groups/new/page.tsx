import { GroupForm } from "@/components/groups/group-form";

export const metadata = {
  title: "Create Group - DivvyDoo",
  description: "Create a new expense sharing group",
};

export default function NewGroupPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Group</h1>
        <p className="text-muted-foreground">
          Start a new group to split expenses with friends
        </p>
      </div>
      <GroupForm />
    </div>
  );
}
