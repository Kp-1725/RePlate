import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface UrgentRequestsPanelProps {
  items?: Array<{
    id: number;
    requiredQuantity: number;
    unit: string;
    address?: string | null;
    ngo?: { organizationName?: string | null; name?: string } | null;
  }>;
}

export function UrgentRequestsPanel({ items }: UrgentRequestsPanelProps) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <div>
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
            {items.slice(0, 3).map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
              >
                <div>
                  <div className="font-semibold text-foreground flex flex-wrap items-center gap-2">
                    <span>Request #{item.id}</span>
                    {item.requiredQuantity} {item.unit} needed
                    <Badge variant="destructive" className="bg-red-500">
                      High Priority
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {item.ngo?.organizationName ||
                      item.ngo?.name ||
                      "Unknown NGO"}{" "}
                    • {item.address}
                  </div>
                </div>
                <Link href="/requests">
                  <Button variant="outline" size="sm">
                    Details
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
