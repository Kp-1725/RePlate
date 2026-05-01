import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useCreateFoodListing } from "@workspace/api-client-react";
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
  notes: z.string().optional(),
});

export default function Donate() {
  const { toast } = useToast();
  const createFoodListing = useCreateFoodListing();
  const [, setLocation] = useLocation();

  const form = useForm<z.infer<typeof donateSchema>>({
    resolver: zodResolver(donateSchema),
    defaultValues: {
      foodName: "",
      foodType: "",
      quantity: 1,
      unit: "kg",
      expiryTime: "",
      pickupAddress: "",
      notes: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof donateSchema>) => {
    try {
      await createFoodListing.mutateAsync({
        data: {
          ...values,
          // Mock lat/lng for simplicity, in a real app this would use geocoding
          pickupLat: 40.7128 + (Math.random() - 0.5) * 0.1,
          pickupLng: -74.0060 + (Math.random() - 0.5) * 0.1,
        }
      });
      toast({ title: "Donation Listed", description: "Your food donation is now available for matching." });
      setLocation("/dashboard");
    } catch (error: any) {
      toast({ title: "Failed to list donation", description: error.message || "An error occurred", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 pb-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-primary/20 p-3 rounded-2xl text-primary">
          <Leaf className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Donate Food</h1>
          <p className="text-muted-foreground">List surplus food for immediate rescue.</p>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Card className="border-card-border shadow-sm">
          <CardHeader>
            <CardTitle>Food Details</CardTitle>
            <CardDescription>Provide accurate information to help match this food quickly.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="foodName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Food Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Sourdough Bread" {...field} />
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
                      <CardDescription className="text-xs">When must this be consumed or collected by?</CardDescription>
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
                        <Input placeholder="123 Main St, City" {...field} />
                      </FormControl>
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
                        <Textarea placeholder="Pickup instructions, allergens, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={createFoodListing.isPending}>
                  {createFoodListing.isPending ? "Listing..." : "List Donation"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
