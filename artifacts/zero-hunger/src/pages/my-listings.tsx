import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { APP_ROUTES } from "@/constants/routes";

export default function MyListings() {
  return (
    <div className="space-y-6 pb-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Listings</h1>
          <p className="text-muted-foreground">
            Manage your active and past donations.
          </p>
        </div>
        <Link href={APP_ROUTES.DONATE}>
          <Button>➕ Add Listing</Button>
        </Link>
      </div>

      <Card className="border-card-border shadow-sm p-6">
        <h3 className="font-semibold">No listings yet</h3>
        <p className="text-sm text-muted-foreground mt-2">
          This view will list your donations with their status (Available,
          Claimed, Completed).
        </p>
        <div className="mt-4">
          <Link href={APP_ROUTES.DONATE}>
            <Button variant="outline">Create your first listing</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
