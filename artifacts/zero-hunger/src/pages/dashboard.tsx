import { useGetDashboardStats, useGetExpiringSoon, useGetRecentActivity, useListRequests } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format, differenceInHours } from "date-fns";
import { Leaf, Package, Truck, Users, AlertTriangle, Clock, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";

function getUrgencyBadge(expiryTime: string) {
  const hours = differenceInHours(new Date(expiryTime), new Date());
  if (hours < 1) return <Badge variant="destructive" className="bg-red-500">Expiring Now</Badge>;
  if (hours <= 3) return <Badge variant="destructive" className="bg-orange-500">Expiring Soon</Badge>;
  if (hours <= 12) return <Badge variant="default" className="bg-yellow-500 text-black">Today</Badge>;
  return <Badge variant="secondary">Later</Badge>;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: expiringSoon, isLoading: expiringLoading } = useGetExpiringSoon();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();
  const { data: requests, isLoading: requestsLoading } = useListRequests({ status: "open", urgency: "high" });

  const isLoading = statsLoading || expiringLoading || activityLoading || requestsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse bg-muted/50">
              <CardHeader className="h-24"></CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-8 pb-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      >
        <motion.div variants={item}>
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Meals Delivered</CardTitle>
              <Package className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalMealsDelivered || 0}</div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Food Saved (kg)</CardTitle>
              <Leaf className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalFoodSavedKg || 0}</div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Deliveries</CardTitle>
              <Truck className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.pendingDeliveries || 0}</div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Volunteers</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.activeVolunteers || 0}</div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 bg-card border-card-border shadow-sm flex flex-col">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Expiring Soon
            </CardTitle>
            <CardDescription>Food that needs immediate attention</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto p-0">
            {expiringSoon?.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
                <Leaf className="w-8 h-8 mb-2 opacity-50" />
                <p>No items expiring soon.</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {expiringSoon?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                    <div>
                      <div className="font-semibold text-foreground flex items-center gap-2">
                        {item.foodName}
                        {getUrgencyBadge(item.expiryTime)}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Expires at {format(new Date(item.expiryTime), "h:mm a")} • {item.quantity} {item.unit}
                      </div>
                    </div>
                    <Link href="/donate">
                      <Button variant="secondary" size="sm">Manage</Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3 bg-card border-card-border shadow-sm flex flex-col">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest platform events</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto p-0">
             {activity?.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <p>No recent activity.</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {activity?.map((item) => (
                  <div key={item.id} className="p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start justify-between">
                      <p className="text-sm font-medium">{item.title}</p>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {format(new Date(item.timestamp), "MMM d, h:mm a")}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {requests && requests.length > 0 && (
        <motion.div variants={item} initial="hidden" animate="show">
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
              <div>
                <CardTitle>Urgent Requests</CardTitle>
                <CardDescription>High priority needs from NGOs</CardDescription>
              </div>
              <Link href="/requests">
                <Button variant="ghost" size="sm" className="gap-2">
                  View All <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {requests.slice(0, 3).map((req) => (
                  <div key={req.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                    <div>
                      <div className="font-semibold text-foreground flex items-center gap-2">
                        {req.requiredQuantity} {req.unit} needed
                        <Badge variant="destructive" className="bg-red-500">High Priority</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {req.ngo?.organizationName || req.ngo?.name || "Unknown NGO"} • {req.address}
                      </div>
                    </div>
                    <Link href="/requests">
                      <Button variant="outline" size="sm">Details</Button>
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
