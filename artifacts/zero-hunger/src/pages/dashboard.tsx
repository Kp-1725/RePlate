import {
  useGetDashboardStats,
  useGetExpiringSoon,
  useGetRecentActivity,
  useListFoodListings,
  useListRequests,
} from "@workspace/api-client-react";
import { motion } from "framer-motion";
import {
  Package,
  Truck,
  Users,
  Leaf,
  ClipboardList,
  Clock3,
  HeartHandshake,
  Navigation,
  MapPinned,
  ShieldCheck,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DashboardStatCard } from "@/components/dashboard/DashboardStatCard";
import { ExpiringSoonPanel } from "@/components/dashboard/ExpiringSoonPanel";
import { RecentActivityPanel } from "@/components/dashboard/RecentActivityPanel";
import { UrgentRequestsPanel } from "@/components/dashboard/UrgentRequestsPanel";
import ReverseDemand from "@/components/dashboard/ReverseDemand.jsx";
import { APP_ROUTES } from "@/constants/routes";
import { useAuth } from "@/contexts/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: expiringSoon, isLoading: expiringLoading } =
    useGetExpiringSoon();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();
  const { data: requests, isLoading: requestsLoading } = useListRequests({
    status: "open",
    urgency: "high",
  });
  const { data: activeFood, isLoading: foodLoading } = useListFoodListings({
    status: "available",
  });

  const isLoading =
    statsLoading ||
    expiringLoading ||
    activityLoading ||
    requestsLoading ||
    foodLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-muted/50 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  const role = user?.role ?? "donor";
  const isDonor = role === "donor";
  const isNgo = role === "ngo";
  const isVolunteer = role === "volunteer";
  const isAdmin = role === "admin";

  const featureCards = {
    donor: [
      {
        title: "Donate surplus",
        description: "Post new food listings and manage your donations.",
        href: APP_ROUTES.DONATE,
        icon: HeartHandshake,
      },
      {
        title: "View deliveries",
        description: "Track where your donations are going.",
        href: APP_ROUTES.DELIVERIES,
        icon: Truck,
      },
      {
        title: "Browse the map",
        description: "See active food and delivery activity near you.",
        href: APP_ROUTES.MAP,
        icon: MapPinned,
      },
    ],
    ngo: [
      {
        title: "Create delivery job",
        description: "Choose a nearby donor match and generate a delivery.",
        href: APP_ROUTES.FOODBRIDGE,
        icon: ClipboardList,
      },
      {
        title: "FoodClock",
        description: "Manage urgent donations by expiry time.",
        href: APP_ROUTES.FOODCLOCK,
        icon: Clock3,
      },
      {
        title: "Requests",
        description: "Create and track NGO demand requests.",
        href: APP_ROUTES.REQUESTS,
        icon: ShieldCheck,
      },
    ],
    volunteer: [
      {
        title: "Deliveries",
        description: "Pick up, route, and complete assigned deliveries.",
        href: APP_ROUTES.DELIVERIES,
        icon: Truck,
      },
      {
        title: "ExpiryRoute",
        description: "Optimize your route before food spoils.",
        href: APP_ROUTES.EXPIRY_ROUTE,
        icon: Navigation,
      },
      {
        title: "Map overview",
        description: "See current pickups and drop-offs across the city.",
        href: APP_ROUTES.MAP,
        icon: MapPinned,
      },
    ],
    admin: [
      {
        title: "Platform control",
        description: "Access all operational modules from one place.",
        href: APP_ROUTES.ADMIN,
        icon: ShieldCheck,
      },
      {
        title: "Smart matching",
        description: "Run matching, view FoodBridge, and assign deliveries.",
        href: APP_ROUTES.FOODBRIDGE,
        icon: ClipboardList,
      },
      {
        title: "Operations dashboard",
        description: "Monitor urgent food, routes, and volunteer activity.",
        href: APP_ROUTES.FOODCLOCK,
        icon: Clock3,
      },
    ],
  } as const;

  const visibleFeatures =
    featureCards[role as keyof typeof featureCards] ?? featureCards.donor;

  const visiblePanels = {
    donor: {
      expiringSoon: true,
      recentActivity: true,
      urgentRequests: false,
      reverseDemand: false,
    },
    ngo: {
      expiringSoon: true,
      recentActivity: true,
      urgentRequests: true,
      reverseDemand: true,
    },
    volunteer: {
      expiringSoon: false,
      recentActivity: true,
      urgentRequests: false,
      reverseDemand: false,
    },
    admin: {
      expiringSoon: true,
      recentActivity: true,
      urgentRequests: true,
      reverseDemand: true,
    },
  } as const;

  const panelAccess =
    visiblePanels[role as keyof typeof visiblePanels] ?? visiblePanels.donor;

  return (
    <div className="space-y-8 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-foreground/60 mt-1 capitalize">
            {role} workspace
          </p>
        </div>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      >
        <motion.div variants={item}>
          <DashboardStatCard
            title="Meals Delivered"
            value={stats?.totalMealsDelivered || 0}
            icon={Package}
          />
        </motion.div>
        <motion.div variants={item}>
          <DashboardStatCard
            title="Food Saved (kg)"
            value={stats?.totalFoodSavedKg || 0}
            icon={Leaf}
          />
        </motion.div>
        <motion.div variants={item}>
          <DashboardStatCard
            title="Active Deliveries"
            value={stats?.pendingDeliveries || 0}
            icon={Truck}
          />
        </motion.div>
        <motion.div variants={item}>
          <DashboardStatCard
            title="Active Volunteers"
            value={stats?.activeVolunteers || 0}
            icon={Users}
          />
        </motion.div>
      </motion.div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Your features
            </h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleFeatures.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link key={feature.href} href={feature.href}>
                <div className="h-full rounded-2xl border border-card-border bg-card p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 cursor-pointer">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground">
                        {feature.title}
                      </h3>
                      <p className="mt-1 text-sm text-foreground/60 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Button variant="outline" size="sm" className="w-full">
                      Open
                    </Button>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Available food
            </h2>
            <p className="text-sm text-foreground/60">
              Live card view of all currently available listings.
            </p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {activeFood?.length ? (
            activeFood.map((food) => {
              const expiry = new Date(food.expiryTime).toLocaleString();
              const locationLabel =
                food.pickupAddress ||
                `Lat ${food.pickupLat.toFixed(3)}, Lng ${food.pickupLng.toFixed(3)}`;
              const foodKey = (food as any)._id ?? food.id;
              return (
                <Card key={foodKey} className="overflow-hidden">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-semibold">
                      {food.foodName} · {food.foodType}
                    </CardTitle>
                    <CardDescription className="text-xs text-foreground/60">
                      {food.quantity} {food.unit} ·{" "}
                      {food.status.replace(/_/g, " ")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Pickup
                      </p>
                      <p className="text-sm text-foreground/70">
                        {locationLabel}
                      </p>
                    </div>
                    {food.notes ? (
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Notes
                        </p>
                        <p className="text-sm text-foreground/70">
                          {food.notes}
                        </p>
                      </div>
                    ) : null}
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-foreground/60">
                      <span>Expires: {expiry}</span>
                      <span>{food.donor?.organization || "Donor"}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-foreground/60">
              No available food listings right now.
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {panelAccess.expiringSoon && <ExpiringSoonPanel items={expiringSoon} />}
        {panelAccess.recentActivity && <RecentActivityPanel items={activity} />}
      </div>

      {panelAccess.urgentRequests && requests && requests.length > 0 && (
        <UrgentRequestsPanel items={requests} />
      )}

      {panelAccess.reverseDemand && <ReverseDemand />}
    </div>
  );
}
