import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { APP_ROUTES } from "@/constants/routes";
import { Link } from "wouter";

export default function Impact() {
  // Placeholder stats — will be wired to backend metrics later
  const stats = {
    dailyMeals: 24,
    weeklyMeals: 310,
    monthlyMeals: 1200,
    yearlyMeals: 14500,
    co2Kg: 820,
  };

  return (
    <div className="space-y-6 pb-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Impact Tracker</h1>
          <p className="text-muted-foreground">
            Your contribution to reducing food waste and feeding communities.
          </p>
        </div>
        <Link href={APP_ROUTES.MY_LISTINGS}>
          <Badge variant="outline">View My Listings</Badge>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6">
          <h3 className="text-sm text-muted-foreground">Meals</h3>
          <div className="text-3xl font-bold mt-2">{stats.dailyMeals}</div>
          <p className="text-sm text-muted-foreground mt-1">Today</p>
        </Card>
        <Card className="p-6">
          <h3 className="text-sm text-muted-foreground">CO₂ Saved (approx)</h3>
          <div className="text-3xl font-bold mt-2">{stats.co2Kg} kg</div>
          <p className="text-sm text-muted-foreground mt-1">Since joining</p>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="font-semibold">Badges</h3>
        <div className="mt-3 flex gap-2">
          <Badge>100 meals saved</Badge>
          <Badge>Zero Waste Hero</Badge>
        </div>
        <p className="text-sm text-muted-foreground mt-3">
          Gamified metrics and progress will be connected to your real activity.
        </p>
      </Card>
    </div>
  );
}
