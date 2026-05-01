import { useListDeliveries, useUpdateDeliveryStatus, getListDeliveriesQueryKey, UpdateDeliveryStatusBodyStatus } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Truck, MapPin, PackageOpen, CheckCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function Deliveries() {
  const { data: deliveries, isLoading } = useListDeliveries();
  const updateDelivery = useUpdateDeliveryStatus();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      await updateDelivery.mutateAsync({
        id,
        data: { status: newStatus as UpdateDeliveryStatusBodyStatus, volunteerId: user?.id }
      });
      toast({ title: "Status Updated", description: `Delivery is now ${newStatus}` });
      queryClient.invalidateQueries({ queryKey: getListDeliveriesQueryKey() });
    } catch (error: any) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case "pending": return <PackageOpen className="w-5 h-5 text-muted-foreground" />;
      case "assigned": return <MapPin className="w-5 h-5 text-blue-500" />;
      case "picked": return <PackageOpen className="w-5 h-5 text-orange-500" />;
      case "in_transit": return <Truck className="w-5 h-5 text-primary" />;
      case "delivered": return <CheckCircle className="w-5 h-5 text-green-500" />;
      default: return <PackageOpen className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Delivery Board</h1>
          <p className="text-muted-foreground">Track and manage active food rescues.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Card key={i} className="h-32 animate-pulse bg-muted/50" />)}
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {deliveries?.map((delivery) => (
              <motion.div
                key={delivery.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                layout
              >
                <Card className="border-card-border shadow-sm overflow-hidden">
                  <div className="flex flex-col md:flex-row">
                    <div className="p-4 md:w-1/4 bg-muted/20 border-b md:border-b-0 md:border-r border-border/50 flex flex-col justify-center items-center text-center">
                      {getStatusIcon(delivery.status)}
                      <Badge variant="outline" className="mt-2 capitalize bg-background">{delivery.status.replace("_", " ")}</Badge>
                      {delivery.volunteer && (
                        <p className="text-xs text-muted-foreground mt-2 font-medium">
                          Driver: {delivery.volunteer.name}
                        </p>
                      )}
                    </div>
                    <div className="p-4 flex-1 grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Pickup From</h4>
                        <p className="font-medium text-foreground">{delivery.foodListing?.donor?.organizationName || delivery.foodListing?.donor?.name}</p>
                        <p className="text-sm mt-1">{delivery.foodListing?.pickupAddress}</p>
                        <p className="text-xs text-muted-foreground mt-1">Item: {delivery.foodListing?.foodName} ({delivery.allocatedQuantity} {delivery.foodListing?.unit})</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Deliver To</h4>
                        <p className="font-medium text-foreground">{delivery.request?.ngo?.organizationName || delivery.request?.ngo?.name}</p>
                        <p className="text-sm mt-1">{delivery.request?.address}</p>
                        <p className="text-xs text-muted-foreground mt-1">Created: {format(new Date(delivery.createdAt), "MMM d, h:mm a")}</p>
                      </div>
                    </div>
                    <div className="p-4 md:w-1/4 bg-muted/10 border-t md:border-t-0 md:border-l border-border/50 flex flex-col justify-center space-y-2">
                      <p className="text-sm font-medium mb-1">Update Status</p>
                      <Select 
                        value={delivery.status} 
                        onValueChange={(val) => handleStatusChange(delivery.id, val)}
                        disabled={updateDelivery.isPending && updateDelivery.variables?.id === delivery.id}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="assigned">Assigned</SelectItem>
                          <SelectItem value="picked">Picked Up</SelectItem>
                          <SelectItem value="in_transit">In Transit</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                        </SelectContent>
                      </Select>
                      {user?.role === "volunteer" && delivery.status === "pending" && (
                        <Button 
                          size="sm" 
                          onClick={() => handleStatusChange(delivery.id, "assigned")}
                          disabled={updateDelivery.isPending}
                        >
                          Claim Delivery
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
          {deliveries?.length === 0 && (
            <div className="py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-xl">
              No active deliveries found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
