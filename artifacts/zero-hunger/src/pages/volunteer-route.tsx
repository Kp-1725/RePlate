import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import { Card } from "@/components/ui/card";
import { APP_ROUTES } from "@/constants/routes";
import { Link } from "wouter";

export default function VolunteerRoute() {
  // Sample route points — replace with real assigned deliveries later
  const route = [
    [40.7128, -74.006],
    [40.7169, -74.0384],
    [40.67037, -74.0039],
  ] as [number, number][];

  return (
    <div className="space-y-6 pb-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Route Map</h1>
          <p className="text-muted-foreground">
            Simulated pickup → drop route for assigned deliveries.
          </p>
        </div>
        <Link href={APP_ROUTES.DELIVERIES}>
          <span className="text-sm underline">Open Deliveries</span>
        </Link>
      </div>

      <Card className="h-96 overflow-hidden">
        <MapContainer center={route[0]} zoom={12} className="h-full w-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {route.map((p, i) => (
            <Marker key={i} position={p} />
          ))}
          <Polyline positions={route} color="#2dd4bf" />
        </MapContainer>
      </Card>
    </div>
  );
}
