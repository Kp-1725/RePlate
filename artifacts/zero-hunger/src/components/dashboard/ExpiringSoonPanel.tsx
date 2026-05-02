import { differenceInHours, format } from "date-fns";
import { AlertTriangle, Clock, Leaf } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { APP_ROUTES } from "@/constants/routes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function getUrgencyBadge(expiryTime: string) {
  const hours = differenceInHours(new Date(expiryTime), new Date());
  if (hours < 1)
    return (
      <Badge variant="destructive" className="bg-red-500">
        Expiring Now
      </Badge>
    );
  if (hours <= 3)
    return (
      <Badge variant="destructive" className="bg-orange-500">
        Expiring Soon
      </Badge>
    );
  if (hours <= 12)
    return (
      <Badge variant="default" className="bg-yellow-500 text-black">
        Today
      </Badge>
    );
  return <Badge variant="secondary">Later</Badge>;
}

interface ExpiringSoonPanelProps {
  items?: Array<{
    id: number;
    foodName: string;
    expiryTime: string;
    quantity: number;
    unit: string;
  }>;
}

export function ExpiringSoonPanel({ items }: ExpiringSoonPanelProps) {
  return (
    <Card className="col-span-4 bg-card border-card-border shadow-sm flex flex-col">
      <CardHeader className="border-b border-border/50 pb-4">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          Expiring Soon
        </CardTitle>
        <CardDescription>Food that needs immediate attention</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto p-0">
        {items?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
            <Leaf className="w-8 h-8 mb-2 opacity-50" />
            <p>No items expiring soon.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {items?.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
              >
                <div>
                  <div className="font-semibold text-foreground flex flex-wrap items-center gap-2">
                    <span>Food #{item.id}</span>
                    {item.foodName}
                    {getUrgencyBadge(item.expiryTime)}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Expires at {format(
                      new Date(item.expiryTime),
                      "h:mm a",
                    )} • {item.quantity} {item.unit}
                  </div>
                </div>
                <Link href={APP_ROUTES.MY_LISTINGS}>
                  <Button variant="secondary" size="sm">
                    Manage
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
