import { useListDeliveries } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useDeliveriesLogic } from "@/services/deliveries.service";
import { getStatusIcon } from "@/utils/deliveries";
import { useAuth } from "@/contexts/AuthContext";
import { getMapsDirectionsUrl } from "@/lib/map-utils";

// use shared helper

export default function Deliveries() {
  const { data: deliveries, isLoading } = useListDeliveries();
  const { updateDelivery, handleStatusChange, user } = useDeliveriesLogic();
  const { user: authUser } = useAuth();
  const role = authUser?.role ?? user?.role;
  const isVolunteer = role === "volunteer";

  const canSeeIdentifiers = (
    delivery: NonNullable<typeof deliveries>[number],
  ) => role !== "donor" || delivery.foodListing?.donorId === authUser?.id;

  const pickupMapUrl = (delivery: NonNullable<typeof deliveries>[number]) =>
    getMapsDirectionsUrl(
      delivery.foodListing?.pickupLat,
      delivery.foodListing?.pickupLng,
      delivery.foodListing?.pickupAddress ?? delivery.foodListing?.foodName,
    );

  const dropoffMapUrl = (delivery: NonNullable<typeof deliveries>[number]) =>
    getMapsDirectionsUrl(
      delivery.request?.lat,
      delivery.request?.lng,
      delivery.request?.address ??
        delivery.request?.ngo?.organizationName ??
        delivery.request?.ngo?.name,
      true,
    );

  const renderStatusActions = (
    delivery: NonNullable<typeof deliveries>[number],
  ) => {
    const busy =
      updateDelivery.isPending && updateDelivery.variables?.id === delivery.id;

    if (!isVolunteer) {
      return (
        <Select
          value={delivery.status}
          onValueChange={(val) => handleStatusChange(delivery.id, val)}
          disabled={busy}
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
      );
    }

    return (
      <div className="space-y-2">
        {delivery.status === "pending" && (
          <Button
            size="sm"
            onClick={() => handleStatusChange(delivery.id, "assigned")}
            disabled={busy}
            className="w-full"
          >
            Claim Delivery
          </Button>
        )}
        {delivery.status === "assigned" && (
          <Button
            size="sm"
            onClick={() => handleStatusChange(delivery.id, "picked")}
            disabled={busy}
            className="w-full"
          >
            Mark Picked Up
          </Button>
        )}
        {delivery.status === "picked" && (
          <Button
            size="sm"
            onClick={() => handleStatusChange(delivery.id, "in_transit")}
            disabled={busy}
            className="w-full"
          >
            Start Transit
          </Button>
        )}
        {(delivery.status === "in_transit" ||
          delivery.status === "assigned") && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleStatusChange(delivery.id, "delivered")}
            disabled={busy}
            className="w-full"
          >
            Mark Delivered
          </Button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Delivery Board</h1>
          <p className="text-muted-foreground">
            Track and manage active food rescues.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="h-32 animate-pulse bg-muted/50" />
          ))}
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
                      <Badge
                        variant="outline"
                        className="mt-2 capitalize bg-background"
                      >
                        {delivery.status.replace("_", " ")}
                      </Badge>
                      {delivery.volunteer && (
                        <p className="text-xs text-muted-foreground mt-2 font-medium">
                          Driver: {delivery.volunteer.name}
                        </p>
                      )}
                      {canSeeIdentifiers(delivery) && (
                        <div className="mt-3 flex flex-wrap justify-center gap-2 text-[11px]">
                          <Badge variant="secondary">
                            Food #{delivery.foodListingId}
                          </Badge>
                          <Badge variant="secondary">
                            Request #{delivery.requestId}
                          </Badge>
                          <Badge variant="secondary">
                            Delivery #{delivery.id}
                          </Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex-1 grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                          Pickup From
                        </h4>
                        <p className="font-medium text-foreground">
                          {delivery.foodListing?.donor?.organizationName ||
                            delivery.foodListing?.donor?.name}
                        </p>
                        <p className="text-sm mt-1">
                          {delivery.foodListing?.pickupAddress}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Item: {delivery.foodListing?.foodName} (
                          {delivery.allocatedQuantity}{" "}
                          {delivery.foodListing?.unit})
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Food ID: {delivery.foodListingId}
                        </p>
                        {pickupMapUrl(delivery) && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="mt-3"
                            asChild
                          >
                            <a
                              href={pickupMapUrl(delivery)!}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open pickup in Maps
                            </a>
                          </Button>
                        )}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                          Deliver To
                        </h4>
                        <p className="font-medium text-foreground">
                          {delivery.request?.ngo?.organizationName ||
                            delivery.request?.ngo?.name}
                        </p>
                        <p className="text-sm mt-1">
                          {delivery.request?.address}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Request ID: {delivery.requestId}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Created:{" "}
                          {format(
                            new Date(delivery.createdAt),
                            "MMM d, h:mm a",
                          )}
                        </p>
                        {dropoffMapUrl(delivery) && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="mt-3"
                            asChild
                          >
                            <a
                              href={dropoffMapUrl(delivery)!}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open drop-off in Maps
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="p-4 md:w-1/4 bg-muted/10 border-t md:border-t-0 md:border-l border-border/50 flex flex-col justify-center space-y-2">
                      <p className="text-sm font-medium mb-1">
                        {isVolunteer ? "Volunteer Actions" : "Update Status"}
                      </p>
                      {renderStatusActions(delivery)}
                      {isVolunteer && (
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Claim the delivery, mark pickup at the food location,
                          then complete it once dropped off.
                        </p>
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
