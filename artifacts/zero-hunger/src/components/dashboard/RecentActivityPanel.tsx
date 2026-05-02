import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format } from "date-fns";

interface RecentActivityPanelProps {
  items?: Array<{
    id: number;
    title: string;
    description: string;
    timestamp: string;
  }>;
}

export function RecentActivityPanel({ items }: RecentActivityPanelProps) {
  return (
    <Card className="col-span-3 bg-card border-card-border shadow-sm flex flex-col">
      <CardHeader className="border-b border-border/50 pb-4">
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest platform events</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto p-0">
        {items?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <p>No recent activity.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {items?.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className="p-4 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <p className="text-sm font-medium">{item.title}</p>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                    {format(new Date(item.timestamp), "MMM d, h:mm a")}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
