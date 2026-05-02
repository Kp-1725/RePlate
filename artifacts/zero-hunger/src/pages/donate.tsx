import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useDonateLogic } from "@/services/donate.service";
import { motion } from "framer-motion";
import { Leaf } from "lucide-react";
import { useLocation } from "wouter";

const donateSchema = z.object({
  foodName: z.string().min(2, "Name must be at least 2 characters"),
  foodType: z.string().min(2, "Type must be specified"),
  quantity: z.coerce.number().positive("Quantity must be positive"),
  unit: z.string().min(1, "Unit is required"),
  expiryTime: z.string().min(1, "Expiry time is required"),
  pickupAddress: z.string().min(5, "Address is required"),
  pickupLat: z.number().optional(),
  pickupLng: z.number().optional(),
  notes: z.string().optional(),
});

export default function Donate() {
  const { createFoodListing, onSubmit } = useDonateLogic();

  const form = useForm<z.infer<typeof donateSchema>>({
    resolver: zodResolver(donateSchema),
    defaultValues: {
      foodName: "",
      foodType: "",
      quantity: 1,
      unit: "kg",
      expiryTime: "",
      pickupAddress: "",
      pickupLat: undefined,
      pickupLng: undefined,
      notes: "",
    },
  });

  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [selectedPos, setSelectedPos] = useState<[number, number] | null>(null);
  const mapRef = useRef<any>(null);

  // onSubmit handled by useDonateLogic

  return (
    <div className="space-y-6 pb-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-primary/20 p-3 rounded-2xl text-primary">
          <Leaf className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Donate Food</h1>
          <p className="text-muted-foreground">
            List surplus food for immediate rescue.
          </p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="border-card-border shadow-sm">
          <CardHeader>
            <CardTitle>Food Details</CardTitle>
            <CardDescription>
              Provide accurate information to help match this food quickly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="foodName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Food Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Sourdough Bread"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="foodType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Baked Goods" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Quantity</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="10" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="unit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit</FormLabel>
                        <FormControl>
                          <Input placeholder="kg, loaves, boxes" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="expiryTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expiry Date & Time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} />
                      </FormControl>
                      <CardDescription className="text-xs">
                        When must this be consumed or collected by?
                      </CardDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="pickupAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pickup Address</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="123 Main St, City"
                          maxLength={200}
                          {...field}
                        />
                      </FormControl>
                      <div className="mt-2 flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setMapModalOpen(true)}
                        >
                          Pick on map
                        </Button>
                        <div className="text-sm text-muted-foreground">
                          {form.getValues("pickupLat") &&
                          form.getValues("pickupLng") ? (
                            <span>
                              Selected:{" "}
                              {form.getValues("pickupLat")?.toFixed(5)},{" "}
                              {form.getValues("pickupLng")?.toFixed(5)}
                            </span>
                          ) : (
                            <span>No coordinates selected</span>
                          )}
                        </div>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Pickup instructions, allergens, etc."
                          maxLength={1000}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createFoodListing.isPending}
                >
                  {createFoodListing.isPending ? "Listing..." : "List Donation"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </motion.div>

      {mapModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-background w-[90%] max-w-3xl rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold">Select Pickup Location</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    navigator.geolocation?.getCurrentPosition(
                      (pos) => {
                        const lat = pos.coords.latitude;
                        const lng = pos.coords.longitude;
                        setSelectedPos([lat, lng]);
                        if (mapRef.current) {
                          mapRef.current.setView([lat, lng], 15);
                        }
                      },
                      () => {
                        // ignore
                      },
                    );
                  }}
                >
                  Locate me
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMapModalOpen(false)}
                >
                  Close
                </Button>
              </div>
            </div>

            <div className="h-72 rounded-md overflow-hidden">
              <MapContainer
                ref={mapRef as any}
                center={selectedPos ?? [40.7128, -74.006]}
                zoom={13}
                className="h-full w-full"
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <MapClickSetter
                  onClick={(lat, lng) => {
                    setSelectedPos([lat, lng]);
                  }}
                />
                {selectedPos && <Marker position={selectedPos} />}
              </MapContainer>
            </div>

            <div className="mt-3 flex justify-end">
              <Button
                onClick={() => {
                  if (selectedPos) {
                    form.setValue("pickupLat", selectedPos[0]);
                    form.setValue("pickupLng", selectedPos[1]);
                    form.setValue(
                      "pickupAddress",
                      `${selectedPos[0].toFixed(5)}, ${selectedPos[1].toFixed(5)}`,
                    );
                  }
                  setMapModalOpen(false);
                }}
              >
                Use this location
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// small helper component to listen for clicks on the map
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

function MapClickSetter({
  onClick,
}: {
  onClick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}
