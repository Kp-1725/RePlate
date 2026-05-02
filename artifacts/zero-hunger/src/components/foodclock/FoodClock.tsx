import React, { useState, useEffect, useCallback } from "react";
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
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MapPin,
  Truck,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");

function apiUrl(path: string) {
  return `${API_BASE_URL}${path}`;
}

interface Donation {
  id: number;
  foodName: string;
  foodType: string;
  quantity: number;
  unit: string;
  urgency: "high" | "medium" | "low";
  urgencyColor: "red" | "yellow" | "green";
  expiryTime: string;
  pickupAddress?: string;
  distance: number;
  donor: {
    id: number;
    name: string;
    organizationName?: string;
  };
  matchId?: number;
}

interface DashboardSummary {
  totalSuggested: number;
  totalAccepted: number;
  totalRejected: number;
  acceptanceRate: string;
}

const sampleDonations: Donation[] = [
  {
    id: 201,
    foodName: "Emergency Meal Kits",
    foodType: "Prepared",
    quantity: 12,
    unit: "meals",
    urgency: "high",
    urgencyColor: "red",
    expiryTime: new Date(Date.now() + 75 * 60 * 1000).toISOString(),
    pickupAddress: "Downtown Shelter",
    distance: 1.8,
    donor: {
      id: 12,
      name: "Donor Demo",
      organizationName: "Donor Demo Kitchen",
    },
    matchId: 201,
  },
  {
    id: 202,
    foodName: "Fruit Care Packs",
    foodType: "Fruit",
    quantity: 10,
    unit: "kg",
    urgency: "medium",
    urgencyColor: "yellow",
    expiryTime: new Date(Date.now() + 3.5 * 60 * 60 * 1000).toISOString(),
    pickupAddress: "East Village Donation Hub",
    distance: 3.2,
    donor: {
      id: 12,
      name: "Donor Demo",
      organizationName: "Donor Demo Kitchen",
    },
    matchId: 202,
  },
  {
    id: 203,
    foodName: "Rice Pack",
    foodType: "Rice",
    quantity: 25,
    unit: "kg",
    urgency: "low",
    urgencyColor: "green",
    expiryTime: new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString(),
    pickupAddress: "123 Bot Street",
    distance: 5.4,
    donor: {
      id: 10,
      name: "Telegram Donor",
      organizationName: "Telegram Kitchen",
    },
    matchId: 203,
  },
];

const sampleSummary: DashboardSummary = {
  totalSuggested: 8,
  totalAccepted: 5,
  totalRejected: 1,
  acceptanceRate: "83",
};

export function FoodClock() {
  const { user } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<number | null>(null);

  const usingSampleDonations = !loading && donations.length === 0;
  const displayDonations = usingSampleDonations ? sampleDonations : donations;
  const displaySummary = summary ?? sampleSummary;

  const loadIncomingDonations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error(
          "Unauthorized: no login token found. Showing demo donations instead.",
        );
      }

      const response = await fetch(apiUrl("/api/foodclock/incoming"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const text = await response.text();
        if (response.status === 401) {
          throw new Error(
            "Unauthorized. Please login to load live donations. Showing demo data.",
          );
        }
        throw new Error(
          `Failed to load donations (${response.status}): ${text.trim().slice(0, 200)}`,
        );
      }

      const data = await response.json();
      setDonations(data.donations || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSummary = useCallback(async () => {
    try {
      const response = await fetch(apiUrl("/api/foodclock/summary"), {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) throw new Error("Failed to load summary");

      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          `Unexpected response type from summary endpoint: ${contentType || "unknown"}`,
        );
      }

      const data = await response.json();
      setSummary(data.summary);
    } catch (err) {
      console.error("Failed to load summary:", err);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "ngo") {
      loadIncomingDonations();
      loadSummary();

      // Refresh every 30 seconds
      const interval = setInterval(() => {
        loadIncomingDonations();
        loadSummary();
      }, 30000);

      return () => clearInterval(interval);
    }
    return undefined;
  }, [user, loadIncomingDonations, loadSummary]);

  const handleAcceptAndAssign = async (
    matchId: number,
    withVolunteer: boolean = false,
  ) => {
    setAcceptingId(matchId);
    try {
      const response = await fetch(apiUrl("/api/foodclock/accept-assign"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          matchId,
          volunteerId: withVolunteer ? user?.id : undefined,
        }),
      });

      if (!response.ok) throw new Error("Failed to accept donation");

      setDonations((prev) => prev.filter((d) => d.matchId !== matchId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setAcceptingId(null);
    }
  };

  const handleReject = async (matchId: number) => {
    try {
      const response = await fetch(apiUrl(`/api/foodclock/reject/${matchId}`), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) throw new Error("Failed to reject donation");

      setDonations((prev) => prev.filter((d) => d.matchId !== matchId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  };

  const getUrgencyStyles = (urgency: "high" | "medium" | "low") => {
    switch (urgency) {
      case "high":
        return "bg-red-50 border-red-200";
      case "medium":
        return "bg-yellow-50 border-yellow-200";
      default:
        return "bg-green-50 border-green-200";
    }
  };

  const getUrgencyBadge = (urgency: "high" | "medium" | "low") => {
    switch (urgency) {
      case "high":
        return (
          <Badge className="bg-red-500">
            <AlertTriangle className="w-3 h-3 mr-1" />
            High Priority
          </Badge>
        );
      case "medium":
        return (
          <Badge className="bg-yellow-500 text-black">
            <Clock className="w-3 h-3 mr-1" />
            Medium Priority
          </Badge>
        );
      default:
        return (
          <Badge className="bg-green-500">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Low Priority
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

    if (hours < 0) return "Expired!";
    if (hours === 0) return `${minutes}m left`;
    return `${hours}h ${minutes}m left`;
  };

  const highUrgency = displayDonations.filter((d) => d.urgency === "high");
  const mediumUrgency = displayDonations.filter((d) => d.urgency === "medium");
  const lowUrgency = displayDonations.filter((d) => d.urgency === "low");

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold text-foreground">FoodClock</h1>
        <p className="text-foreground/60">
          Real-time incoming donations dashboard with urgency color-coding.
        </p>
        <div className="rounded-xl border border-border bg-background p-4 text-sm text-foreground/80 space-y-2">
          <p>
            <span className="font-semibold">What it does:</span> displays live
            donation requests and their expiry status so NGOs can prioritize
            pickups.
          </p>
          <p>
            <span className="font-semibold">How it works:</span> fetches
            incoming donation data, shows totals and urgency breakdowns, and
            allows accepting or rejecting requests.
          </p>
          <p>
            <span className="font-semibold">Why it matters:</span> this page
            helps teams act quickly on donations that need immediate collection.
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

      {/* Summary Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-foreground/70">
              Suggested
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {displaySummary.totalSuggested}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-foreground/70">
              Accepted
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {displaySummary.totalAccepted}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-foreground/70">
              Rejected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              {displaySummary.totalRejected}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-foreground/70">
              Acceptance Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {displaySummary.acceptanceRate}%
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Donations by Urgency */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-6"
      >
        {/* High Urgency */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              High Priority ({highUrgency.length})
            </h2>
            <Button
              onClick={loadIncomingDonations}
              disabled={loading}
              variant="outline"
              size="sm"
            >
              Refresh
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {highUrgency.length > 0 ? (
              highUrgency.map((donation, idx) => (
                <DonationCard
                  key={`high-${donation.matchId ?? donation.id}-${idx}`}
                  donation={donation}
                  idx={idx}
                  onAccept={() =>
                    handleAcceptAndAssign(donation.matchId || donation.id, true)
                  }
                  onReject={() => handleReject(donation.matchId || donation.id)}
                  accepting={acceptingId === donation.matchId}
                />
              ))
            ) : (
              <p className="text-foreground/60 col-span-2">
                No high priority donations at this moment
              </p>
            )}
          </div>
        </div>

        {/* Medium Urgency */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-yellow-600 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Medium Priority ({mediumUrgency.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mediumUrgency.length > 0 ? (
              mediumUrgency.map((donation, idx) => (
                <DonationCard
                  key={`medium-${donation.matchId ?? donation.id}-${idx}`}
                  donation={donation}
                  idx={idx}
                  onAccept={() =>
                    handleAcceptAndAssign(
                      donation.matchId || donation.id,
                      false,
                    )
                  }
                  onReject={() => handleReject(donation.matchId || donation.id)}
                  accepting={acceptingId === donation.matchId}
                />
              ))
            ) : (
              <p className="text-foreground/60 col-span-2">
                No medium priority donations
              </p>
            )}
          </div>
        </div>

        {/* Low Urgency */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-green-600 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            Low Priority ({lowUrgency.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lowUrgency.length > 0 ? (
              lowUrgency.map((donation, idx) => (
                <DonationCard
                  key={`low-${donation.matchId ?? donation.id}-${idx}`}
                  donation={donation}
                  idx={idx}
                  onAccept={() =>
                    handleAcceptAndAssign(
                      donation.matchId || donation.id,
                      false,
                    )
                  }
                  onReject={() => handleReject(donation.matchId || donation.id)}
                  accepting={acceptingId === donation.matchId}
                />
              ))
            ) : (
              <p className="text-foreground/60 col-span-2">
                No low priority donations
              </p>
            )}
          </div>
        </div>
      </motion.div>

      {donations.length === 0 && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <p className="text-foreground/60 mb-4">
            No incoming donations at the moment
          </p>
          <Button onClick={loadIncomingDonations} variant="outline">
            Check for new donations
          </Button>
        </motion.div>
      )}
    </div>
  );
}

function DonationCard({
  donation,
  idx,
  onAccept,
  onReject,
  accepting,
}: {
  donation: Donation;
  idx: number;
  onAccept: () => void;
  onReject: () => void;
  accepting: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * idx }}
    >
      <Card className="h-full">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <CardTitle className="text-lg">{donation.foodName}</CardTitle>
              <CardDescription>{donation.foodType}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground/70">
              {donation.quantity} {donation.unit}
            </span>
            <Badge variant="outline">{donation.foodType}</Badge>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-foreground/70">
              <Clock className="w-4 h-4" />
              <span className="font-semibold text-red-600">
                {donation.expiryTime.split("T")[1]?.substring(0, 5) || "Time"}{" "}
                today
              </span>
            </div>

            <div className="flex items-center gap-2 text-foreground/70">
              <MapPin className="w-4 h-4" />
              <span>{donation.distance.toFixed(1)} km away</span>
            </div>

            <div className="flex items-center gap-2 text-foreground/70">
              <Truck className="w-4 h-4" />
              <span>
                {donation.donor.organizationName || donation.donor.name}
              </span>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              onClick={onAccept}
              disabled={accepting}
              className="flex-1 bg-primary text-primary-foreground"
              size="sm"
            >
              {accepting ? "Processing..." : "Accept & Assign"}
            </Button>
            <Button
              onClick={onReject}
              variant="outline"
              size="sm"
              className="px-3"
            >
              Reject
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default FoodClock;
