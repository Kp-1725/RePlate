import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");

  return (
    <div className="space-y-6 pb-8 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">Your account details</p>
      </div>

      <Card className="p-6">
        <div className="grid gap-4">
          <label className="text-sm text-muted-foreground">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input px-3 py-2 rounded border"
          />
          <label className="text-sm text-muted-foreground">Email</label>
          <div className="text-sm">{user?.email || "-"}</div>
          <label className="text-sm text-muted-foreground">Role</label>
          <div className="text-sm capitalize">{user?.role || "-"}</div>
          <div className="mt-4">
            <Button>Save</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
