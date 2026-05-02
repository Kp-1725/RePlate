import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  Clock,
  MapPin,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");

function apiUrl(path: string) {
  return `${API_BASE_URL}${path}`;
}

interface Match {
  id: number;
  foodName: string;
  quantity: number;
  unit: string;
  urgency: "high" | "medium" | "low";
  distance: number;
  matchScore: number;
  food: {
    foodName: string;
    quantity: number;
    unit: string;
    expiryTime: string;
  };
  donor: {
    name: string;
    organizationName?: string;
  };
}

const sampleMatches: Match[] = [
  {
    id: 101,
    foodName: "Fresh Salad Boxes",
    quantity: 20,
    unit: "kg",
    urgency: "high",
    distance: 2.1,
    matchScore: 92,
    food: {
      foodName: "Fresh Salad Boxes",
      quantity: 20,
      unit: "kg",
      expiryTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
    },
    donor: {
      name: "Donor Demo Kitchen",
      organizationName: "Donor Demo Kitchen",
    },
  },
  {
    id: 102,
    foodName: "Fruit Care Packs",
    quantity: 12,
    unit: "kg",
    urgency: "medium",
    distance: 3.7,
    matchScore: 78,
    food: {
      foodName: "Fruit Care Packs",
      quantity: 12,
      unit: "kg",
      expiryTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    },
    donor: {
      name: "Green Harvest",
      organizationName: "Green Harvest Foods",
    },
  },
  {
    id: 103,
    foodName: "Prepared Meal Trays",
    quantity: 18,
    unit: "meals",
    urgency: "low",
    distance: 5.3,
    matchScore: 64,
    food: {
      foodName: "Prepared Meal Trays",
      quantity: 18,
      unit: "meals",
      expiryTime: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    },
    donor: {
      name: "Community Kitchen",
      organizationName: "Community Kitchen",
    },
  },
];

export function FoodBridge() {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const hasLiveMatches = matches.length > 0;
  const effectiveMatches = hasLiveMatches ? matches : sampleMatches;
  const showingSampleMatches = !loading && matches.length === 0;

  useEffect(() => {
    if (user?.role === "ngo") {
      loadMatches();
    }
  }, [user]);

  const loadMatches = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(apiUrl("/api/foodbridge/matches"), {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          Accept: "application/json",
        },
      });

      const contentType = response.headers.get("content-type") ?? "";
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `Failed to load matches (${response.status}): ${text.trim().slice(0, 200)}`,
        );
      }

      if (
        !contentType.includes("application/json") &&
        !contentType.includes("+json")
      ) {
        const text = await response.text();
        throw new Error(
          `Expected JSON response for matches, got HTML or text: ${text
            .trim()
            .slice(0, 200)}`,
        );
      }

      const data = await response.json();
      setMatches(data.matches || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptMatch = async (matchId: number) => {
    try {
      const response = await fetch(
        apiUrl(`/api/foodbridge/accept/${matchId}`),
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      );

      const contentType = response.headers.get("content-type") ?? "";
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `Failed to accept match (${response.status}): ${text.trim().slice(0, 200)}`,
        );
      }

      if (
        !contentType.includes("application/json") &&
        !contentType.includes("+json")
      ) {
        const text = await response.text();
        throw new Error(
          `Expected JSON response when accepting match, got HTML or text: ${text
            .trim()
            .slice(0, 200)}`,
        );
      }

      await response.json();
      setMatches((prev) => prev.filter((m) => m.id !== matchId));
      setSelectedMatch(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case "high":
        return (
          <Badge variant="destructive" className="bg-red-500">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Expires Soon
          </Badge>
        );
      case "medium":
        return (
          <Badge variant="secondary" className="bg-yellow-500 text-black">
            <Clock className="w-3 h-3 mr-1" />
            Medium Urgency
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-green-600 border-green-600">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Safe
          </Badge>
        );
    }
  };

  const getExpiryCountdown = (expiryTime: string): string => {
    const expiry = new Date(expiryTime);
    const now = new Date();
    const diff = expiry.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours < 0) return "Expired";
    if (hours === 0) return `${minutes}m left`;
    return `${hours}h ${minutes}m left`;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold text-foreground">FoodBridge</h1>
        <p className="text-foreground/60">
          Smart surplus matcher connecting food to nearby NGOs.
        </p>
        <div className="rounded-xl border border-border bg-background p-4 text-sm text-foreground/80 space-y-2">
          <p>
            <span className="font-semibold">What it does:</span> finds active
            food donation matches and ranks them by urgency, distance, and
            partner fit.
          </p>
          <p>
            <span className="font-semibold">How it works:</span> loads NGO match
            opportunities, shows available items, and lets admins accept a match
            to create a delivery record.
          </p>
          <p>
            <span className="font-semibold">Why it matters:</span> this page
            helps you move surplus food quickly to organizations that can
            receive it before expiry.
          </p>
          <p className="text-sm text-foreground/70">
            Live demo login:{" "}
            <span className="font-semibold">ngo@replate.local</span> /{" "}
            <span className="font-semibold">Password123!</span>
          </p>
        </div>
      </motion.div>

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-destructive/10 border border-destructive rounded-lg p-4 flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-destructive" />
          <span className="text-destructive">{error}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-foreground/70">
                Available Matches
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {effectiveMatches.length}
              </div>
              <p className="text-xs text-foreground/50 mt-1">
                {showingSampleMatches
                  ? "Showing demo opportunities until live matches appear."
                  : "Waiting for your action"}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-foreground/70">
                High Urgency
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-500">
                {effectiveMatches.filter((m) => m.urgency === "high").length}
              </div>
              <p className="text-xs text-foreground/50 mt-1">
                Expires in &lt;2 hrs
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-foreground/70">
                Avg Distance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {effectiveMatches.length > 0
                  ? (
                      effectiveMatches.reduce((sum, m) => sum + m.distance, 0) /
                      effectiveMatches.length
                    ).toFixed(1)
                  : "0"}
                km
              </div>
              <p className="text-xs text-foreground/50 mt-1">
                To NGO locations
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Matches List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">
            Available Matches
          </h2>
          <Button
            onClick={loadMatches}
            disabled={loading}
            variant="outline"
            size="sm"
          >
            {loading ? "Loading..." : "Refresh"}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {effectiveMatches.map((match, idx) => (
            <motion.div
              key={match.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * idx }}
            >
              <Card
                className={`cursor-pointer transition-all ${
                  selectedMatch?.id === match.id
                    ? "ring-2 ring-primary"
                    : "hover:border-primary/50"
                }`}
                onClick={() =>
                  setSelectedMatch(
                    selectedMatch?.id === match.id ? null : match,
                  )
                }
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {match.food?.foodName || "Food Item"}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {match.food?.quantity} {match.food?.unit}
                      </CardDescription>
                    </div>
                    {getUrgencyIcon(match.urgency)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-foreground/70">
                    <Clock className="w-4 h-4" />
                    <span>
                      {getExpiryCountdown(
                        match.food?.expiryTime || new Date().toISOString(),
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-foreground/70">
                    <MapPin className="w-4 h-4" />
                    <span>{match.distance.toFixed(1)} km away</span>
                  </div>

                  <div className="bg-card-border rounded p-2 text-xs">
                    <div className="font-semibold text-foreground mb-1">
                      Match Score
                    </div>
                    <div className="w-full bg-secondary/30 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, match.matchScore)}%`,
                        }}
                      ></div>
                    </div>
                    <div className="text-foreground/60 mt-1">
                      {match.matchScore.toFixed(0)}/100
                    </div>
                  </div>

                  {selectedMatch?.id === match.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="pt-2 border-t border-card-border space-y-2"
                    >
                      <p className="text-sm text-foreground/70">
                        <span className="font-semibold">Donor:</span>{" "}
                        {match.donor?.organizationName || match.donor?.name}
                      </p>
                      <Button
                        onClick={() => handleAcceptMatch(match.id)}
                        className="w-full bg-primary text-primary-foreground"
                        size="sm"
                      >
                        Accept & Create Delivery
                      </Button>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default FoodBridge;
