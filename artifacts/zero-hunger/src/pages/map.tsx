import { useGetMapData } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

// Custom icons using color-coded SVGs
const foodIcon = new L.DivIcon({
  html: `<div style="background-color: #B1C07B; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.3);"></div>`,
  className: "",
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const requestIcon = new L.DivIcon({
  html: `<div style="background-color: #AA856B; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.3);"></div>`,
  className: "",
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const deliveryIcon = new L.DivIcon({
  html: `<div style="background-color: #7B8DC0; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.3);"></div>`,
  className: "",
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export default function Map() {
  const { data, isLoading } = useGetMapData();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Live Map</h1>
        <Card className="h-[600px] animate-pulse bg-muted/50" />
      </div>
    );
  }

  // Default center (can be calculated based on data in a real app)
  const defaultCenter: [number, number] = [40.7128, -74.0060]; // NYC as fallback

  return (
    <div className="space-y-6 pb-8 h-[calc(100vh-2rem)] flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Live Map</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full bg-[#B1C07B]" /> Food Available
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full bg-[#AA856B]" /> NGO Requests
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full bg-[#7B8DC0]" /> Active Deliveries
          </div>
        </div>
      </div>

      <Card className="flex-1 overflow-hidden border-card-border shadow-sm relative z-0">
        <MapContainer center={defaultCenter} zoom={12} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {data?.foodListings?.map(food => (
            <Marker key={`food-${food.id}`} position={[food.pickupLat, food.pickupLng]} icon={foodIcon}>
              <Popup>
                <div className="p-1">
                  <h3 className="font-bold">{food.foodName}</h3>
                  <p className="text-sm text-muted-foreground">{food.quantity} {food.unit}</p>
                  <p className="text-xs mt-1">Expires: {format(new Date(food.expiryTime), "PPp")}</p>
                </div>
              </Popup>
            </Marker>
          ))}

          {data?.requests?.map(req => (
            <Marker key={`req-${req.id}`} position={[req.lat, req.lng]} icon={requestIcon}>
              <Popup>
                <div className="p-1">
                  <h3 className="font-bold">Need: {req.requiredQuantity} {req.unit}</h3>
                  <Badge variant="outline" className="mt-1">{req.urgency} Urgency</Badge>
                  <p className="text-xs mt-1">{req.address}</p>
                </div>
              </Popup>
            </Marker>
          ))}
          
          {/* Deliveries would normally show intermediate points or moving markers, we'll place them at destination for simplicity */}
          {data?.deliveries?.filter(d => d.request?.lat && d.request?.lng).map(del => (
            <Marker key={`del-${del.id}`} position={[del.request!.lat, del.request!.lng]} icon={deliveryIcon}>
              <Popup>
                <div className="p-1">
                  <h3 className="font-bold">Delivery #{del.id}</h3>
                  <p className="text-sm">Status: {del.status}</p>
                  <p className="text-xs mt-1">{del.allocatedQuantity} items</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </Card>
    </div>
  );
}
