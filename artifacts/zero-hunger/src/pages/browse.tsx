import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { APP_ROUTES } from "@/constants/routes";

export default function BrowseListings() {
  return (
    <div className="space-y-6 pb-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Browse Listings</h1>
          <p className="text-muted-foreground">
            Filter and claim nearby food listings.
          </p>
        </div>
        <Link href={APP_ROUTES.MAP}>
          <Button variant="outline">Open Map</Button>
        </Link>
      </div>

      <Card className="p-6">
        <h3 className="font-semibold">Filters</h3>
        <div className="mt-3 flex gap-2">
          <Button variant="outline">Nearby</Button>
          <Button variant="outline">Food Type</Button>
          <Button variant="outline">Quantity</Button>
        </div>
        <p className="text-sm text-muted-foreground mt-4">
          Listing cards and claim flows are available on the map and deliveries
          pages.
        </p>
      </Card>
    </div>
  );
}
