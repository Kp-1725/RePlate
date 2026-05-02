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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  MapPin,
  Truck,
  Navigation,
  Clock,
  DollarSign,
} from "lucide-react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import L from "leaflet";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");

function apiUrl(path: string) {
  return `${API_BASE_URL}${path}`;
}

interface RouteNode {
  id: string;
  lat: number;
  lng: number;
  type: "pickup" | "delivery" | "volunteer";
  name?: string;
}

interface OptimizedRoute {
  route: string[];
  nodes: RouteNode[];
  totalDistance: number;
  totalTimeMinutes: number;
  stopsCount: number;
}

const sampleRoute: OptimizedRoute = {
  route: ["pickup_1", "delivery_1", "pickup_2", "delivery_2"],
  nodes: [
    {
      id: "pickup_1",
      type: "pickup",
      name: "Donor Demo Kitchen",
      lat: 40.73061,
      lng: -73.935242,
    },
    {
      id: "delivery_1",
      type: "delivery",
      name: "Downtown Shelter",
      lat: 40.7128,
      lng: -74.006,
    },
    {
      id: "pickup_2",
      type: "pickup",
      name: "East Village Donation Hub",
      lat: 40.732,
      lng: -73.935,
    },
    {
      id: "delivery_2",
      type: "delivery",
      name: "Harlem Community Center",
      lat: 40.72,
      lng: -73.995,
    },
  ],
  totalDistance: 8.8,
  totalTimeMinutes: 65,
  stopsCount: 4,
};

export function ExpiryRoute() {
  const [foodListingIds, setFoodListingIds] = useState<string>("11,9,8");
  const [ngoIds, setNgoIds] = useState<string>("11");
  const [volunteerId, setVolunteerId] = useState<string>("13");
  const [route, setRoute] = useState<OptimizedRoute | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([51.505, -0.09]);

  const optimizeRoute = async () => {
    setLoading(true);
    setError(null);

    try {
      const foodIds = foodListingIds
        .split(",")
        .map((id) => parseInt(id.trim()))
        .filter((id) => !isNaN(id));
      const ngos = ngoIds
        .split(",")
        .map((id) => parseInt(id.trim()))
        .filter((id) => !isNaN(id));

      if (foodIds.length === 0 || ngos.length === 0) {
        setError("Please enter valid food listing IDs and NGO IDs");
        setLoading(false);
        return;
      }

      const response = await fetch(apiUrl("/api/expiry-route/optimize"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          foodListingIds: foodIds,
          ngoIds: ngos,
          volunteerId: volunteerId ? parseInt(volunteerId) : undefined,
        }),
      });

      const contentType = response.headers.get("content-type") ?? "";
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `Failed to optimize route (${response.status}): ${text.trim().slice(0, 200)}`,
        );
      }

      if (
        !contentType.includes("application/json") &&
        !contentType.includes("+json")
      ) {
        const text = await response.text();
        throw new Error(
          `Expected JSON response for route optimization, got HTML or text: ${text
            .trim()
            .slice(0, 200)}`,
        );
      }

      const data = await response.json();
      setRoute(data.route);

      // Set map center to first node
      if (data.route.nodes && data.route.nodes.length > 0) {
        const firstNode = data.route.nodes[0];
        if (firstNode?.lat && firstNode?.lng) {
          setMapCenter([firstNode.lat, firstNode.lng]);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const assignVolunteerToRoute = async () => {
    if (!route || !volunteerId) {
      setError("Please select a volunteer");
      return;
    }

    try {
      const response = await fetch(apiUrl("/api/expiry-route/assign"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          volunteerId: parseInt(volunteerId),
          route,
        }),
      });

      const contentType = response.headers.get("content-type") ?? "";
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `Failed to assign route (${response.status}): ${text.trim().slice(0, 200)}`,
        );
      }

      if (
        !contentType.includes("application/json") &&
        !contentType.includes("+json")
      ) {
        const text = await response.text();
        throw new Error(
          `Expected JSON response for route assignment, got HTML or text: ${text
            .trim()
            .slice(0, 200)}`,
        );
      }

      await response.json();
      alert("Route assigned successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  };

  const getNodeMarkerColor = (type: string) => {
    switch (type) {
      case "pickup":
        return "#ff6b6b"; // red
      case "delivery":
        return "#4ecdc4"; // teal
      case "volunteer":
        return "#45b7d1"; // blue
      default:
        return "#999";
    }
  };

  const getNodeIcon = (type: string) => {
    const baseMarker = L.divIcon({
      className: "custom-marker",
      html: `<div style="background-color: ${getNodeMarkerColor(type)}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 14px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">
        ${type === "pickup" ? "P" : type === "delivery" ? "D" : "V"}
      </div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });
    return baseMarker;
  };

  // Build polyline coordinates from route
  const polylineCoords: L.LatLngTuple[] =
    route?.nodes?.map((node) => [node.lat, node.lng]) || [];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold text-foreground">ExpiryRoute</h1>
        <p className="text-foreground/60">
          Optimize delivery routes considering food expiry time and travel
          distance.
        </p>
        <div className="rounded-xl border border-border bg-background p-4 text-sm text-foreground/80 space-y-2">
          <p>
            <span className="font-semibold">What it does:</span> creates the
            fastest delivery path for urgent donations and assigned NGO pickups.
          </p>
          <p>
            <span className="font-semibold">How it works:</span> sends selected
            food listings and NGO IDs to the optimizer, then shows route steps,
            distances, and stop order.
          </p>
          <p>
            <span className="font-semibold">Why it matters:</span> this page
            helps volunteers minimize travel time while preserving food quality.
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

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Calculate Optimal Route</CardTitle>
            <CardDescription>
              Enter food listing IDs and NGO IDs to find the best delivery route
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Food Listing IDs (comma-separated)
              </label>
              <Input
                placeholder="e.g., 1,2,3"
                value={foodListingIds}
                onChange={(e) => setFoodListingIds(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                NGO IDs (comma-separated)
              </label>
              <Input
                placeholder="e.g., 10,11,12"
                value={ngoIds}
                onChange={(e) => setNgoIds(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Volunteer ID (optional)
              </label>
              <Input
                placeholder="e.g., 5"
                value={volunteerId}
                onChange={(e) => setVolunteerId(e.target.value)}
              />
            </div>

            <Button
              onClick={optimizeRoute}
              disabled={loading}
              className="w-full bg-primary text-primary-foreground"
            >
              {loading ? "Calculating..." : "Optimize Route"}
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {!route && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="space-y-4"
        >
          <Card>
            <CardHeader>
              <CardTitle>Sample route preview</CardTitle>
              <CardDescription>
                Example optimized route for demo purposes when live route data
                is not yet available.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-4">
                  <p className="text-sm text-foreground/70">Total Distance</p>
                  <div className="text-2xl font-bold">
                    {sampleRoute.totalDistance.toFixed(1)} km
                  </div>
                </Card>
                <Card className="p-4">
                  <p className="text-sm text-foreground/70">Estimated Time</p>
                  <div className="text-2xl font-bold">
                    {Math.ceil(sampleRoute.totalTimeMinutes / 60)}h{" "}
                    {sampleRoute.totalTimeMinutes % 60}m
                  </div>
                </Card>
                <Card className="p-4">
                  <p className="text-sm text-foreground/70">Stops</p>
                  <div className="text-2xl font-bold">
                    {sampleRoute.stopsCount}
                  </div>
                </Card>
              </div>
              <div className="space-y-2">
                {sampleRoute.nodes.map((node, idx) => (
                  <div
                    key={node.id}
                    className="flex items-center gap-3 p-3 bg-card-border rounded-lg"
                  >
                    <Badge
                      variant="outline"
                      className={
                        node.type === "pickup"
                          ? "bg-red-100 text-red-800"
                          : node.type === "delivery"
                            ? "bg-teal-100 text-teal-800"
                            : "bg-blue-100 text-blue-800"
                      }
                    >
                      {idx + 1}
                    </Badge>
                    <div>
                      <div className="font-semibold capitalize">
                        {node.type}
                      </div>
                      <div className="text-sm text-foreground/60">
                        {node.name}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
      {route && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {/* Route Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-foreground/70">
                  Total Distance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {route.totalDistance.toFixed(1)} km
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-foreground/70">
                  Est. Time
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  {Math.ceil(route.totalTimeMinutes / 60)}h{" "}
                  {route.totalTimeMinutes % 60}m
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-foreground/70">
                  Stops
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {route.stopsCount}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Map */}
          <Card>
            <CardHeader>
              <CardTitle>Route Visualization</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg overflow-hidden h-96 bg-secondary/20">
                <MapContainer
                  center={mapCenter}
                  zoom={12}
                  style={{ width: "100%", height: "100%" }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap contributors"
                  />

                  {/* Route polyline */}
                  {polylineCoords.length > 1 && (
                    <Polyline
                      positions={polylineCoords}
                      color="#45b7d1"
                      weight={3}
                      opacity={0.7}
                    />
                  )}

                  {/* Markers */}
                  {route.nodes?.map((node, idx) => (
                    <Marker
                      key={node.id}
                      position={[node.lat, node.lng]}
                      icon={getNodeIcon(node.type)}
                    >
                      <Popup>
                        <div>
                          <div className="font-bold">
                            {node.type === "pickup"
                              ? "Pickup"
                              : node.type === "delivery"
                                ? "Delivery"
                                : "Start"}
                          </div>
                          <div className="text-sm">Stop {idx + 1}</div>
                          {node.name && (
                            <div className="text-xs">{node.name}</div>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            </CardContent>
          </Card>

          {/* Route Sequence */}
          <Card>
            <CardHeader>
              <CardTitle>Delivery Sequence</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {route.nodes?.map((node, idx) => (
                  <motion.div
                    key={node.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx }}
                    className="flex items-center gap-3 p-2 bg-card-border/30 rounded-lg"
                  >
                    <Badge
                      variant="outline"
                      className={`${
                        node.type === "pickup"
                          ? "bg-red-100 text-red-800"
                          : node.type === "delivery"
                            ? "bg-teal-100 text-teal-800"
                            : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {idx + 1}
                    </Badge>
                    <div className="flex-1">
                      <span className="font-medium capitalize">
                        {node.type}
                      </span>
                      {node.name && (
                        <span className="text-sm text-foreground/60 ml-2">
                          {node.name}
                        </span>
                      )}
                    </div>
                    {idx < (route.nodes?.length || 0) - 1 && (
                      <span className="text-xs text-foreground/50">→</span>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Assign Volunteer Button */}
          {volunteerId && (
            <Button
              onClick={assignVolunteerToRoute}
              className="w-full bg-primary text-primary-foreground"
              size="lg"
            >
              <Truck className="w-4 h-4 mr-2" />
              Assign Route to Volunteer
            </Button>
          )}
        </motion.div>
      )}
    </div>
  );
}

export default ExpiryRoute;
