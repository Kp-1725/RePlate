import { Truck, MapPin, PackageOpen, CheckCircle } from "lucide-react";

export function getStatusIcon(status: string) {
  switch(status) {
    case "pending": return <PackageOpen className="w-5 h-5 text-muted-foreground" />;
    case "assigned": return <MapPin className="w-5 h-5 text-blue-500" />;
    case "picked": return <PackageOpen className="w-5 h-5 text-orange-500" />;
    case "in_transit": return <Truck className="w-5 h-5 text-primary" />;
    case "delivered": return <CheckCircle className="w-5 h-5 text-green-500" />;
    default: return <PackageOpen className="w-5 h-5" />;
  }
}
