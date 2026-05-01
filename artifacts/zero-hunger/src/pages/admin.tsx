import { useState } from "react";
import { useListUsers, useListMatches, useRunMatching, useGetDashboardStats, getListMatchesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Users, Zap, ShieldAlert, CheckCircle, XCircle } from "lucide-react";

export default function Admin() {
  const { data: users, isLoading: usersLoading } = useListUsers();
  const { data: matches, isLoading: matchesLoading } = useListMatches();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const runMatching = useRunMatching();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleRunMatching = async () => {
    try {
      const result = await runMatching.mutateAsync();
      toast({ 
        title: "Matching Engine Completed", 
        description: `Found ${result.matches.length} matches, created ${result.deliveriesCreated} deliveries.` 
      });
      queryClient.invalidateQueries({ queryKey: getListMatchesQueryKey() });
    } catch (error: any) {
      toast({ title: "Matching Failed", description: error.message, variant: "destructive" });
    }
  };

  const isLoading = usersLoading || matchesLoading || statsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map(i => <Card key={i} className="h-32 animate-pulse bg-muted/50" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary/20 p-2 rounded-xl text-primary">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Console</h1>
            <p className="text-muted-foreground">Platform oversight and matching operations.</p>
          </div>
        </div>
        <Button onClick={handleRunMatching} disabled={runMatching.isPending} className="gap-2">
          <Zap className="w-4 h-4" /> 
          {runMatching.isPending ? "Running Engine..." : "Run Smart Match"}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card border-card-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users?.length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Food Listings</CardTitle>
            <CheckCircle className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeFoodListings || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suggested Matches</CardTitle>
            <Zap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{matches?.filter(m => m.status === 'suggested').length || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="matches" className="w-full mt-6">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="matches">Smart Matches</TabsTrigger>
          <TabsTrigger value="users">User Directory</TabsTrigger>
        </TabsList>
        <TabsContent value="matches" className="mt-6">
          <Card className="border-card-border shadow-sm">
            <CardHeader>
              <CardTitle>Recent Matches</CardTitle>
              <CardDescription>Algorithmic pairings between donations and requests.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border/50">
                {matches?.map(match => (
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
                    key={match.id} 
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline">Match #{match.id}</Badge>
                        <Badge className={match.status === 'suggested' ? 'bg-blue-500' : match.status === 'accepted' ? 'bg-green-500' : 'bg-red-500'}>
                          {match.status}
                        </Badge>
                      </div>
                      <p className="font-medium">{match.allocatedQuantity} items matched</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Score: {(match.score * 100).toFixed(0)}% • Distance: {match.distance.toFixed(1)}km
                      </p>
                    </div>
                    <div className="text-sm">
                      <p><span className="text-muted-foreground">From:</span> {match.foodListing?.donor?.name || "Unknown Donor"} ({match.foodListing?.foodName})</p>
                      <p><span className="text-muted-foreground">To:</span> {match.request?.ngo?.name || "Unknown NGO"} ({match.request?.unit} needed)</p>
                    </div>
                  </motion.div>
                ))}
                {matches?.length === 0 && (
                  <div className="py-8 text-center text-muted-foreground">
                    No matches generated yet. Run the engine to find pairings.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="users" className="mt-6">
          <Card className="border-card-border shadow-sm">
            <CardHeader>
              <CardTitle>User Directory</CardTitle>
              <CardDescription>All registered users on the platform.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border/50">
                {users?.map(u => (
                  <div key={u.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{u.name}</p>
                      <p className="text-sm text-muted-foreground">{u.email}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="capitalize">{u.role}</Badge>
                      {u.organizationName && <p className="text-xs text-muted-foreground mt-1">{u.organizationName}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
