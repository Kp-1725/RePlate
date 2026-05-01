import { useState } from "react";
import { useListRequests, useCreateRequest, getListRequestsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { format } from "date-fns";

const requestSchema = z.object({
  requiredQuantity: z.coerce.number().positive(),
  unit: z.string().min(1),
  urgency: z.enum(["low", "medium", "high"]),
  address: z.string().min(5),
  notes: z.string().optional(),
});

export default function Requests() {
  const { data: requests, isLoading } = useListRequests();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createRequest = useCreateRequest();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      requiredQuantity: 10,
      unit: "kg",
      urgency: "medium",
      address: "",
      notes: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof requestSchema>) => {
    try {
      await createRequest.mutateAsync({
        data: {
          ...values,
          lat: 40.7128 + (Math.random() - 0.5) * 0.1,
          lng: -74.0060 + (Math.random() - 0.5) * 0.1,
        }
      });
      toast({ title: "Request Created", description: "We will notify you when a match is found." });
      setIsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: getListRequestsQueryKey() });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "high": return "bg-red-500 text-white border-red-500";
      case "medium": return "bg-orange-500 text-white border-orange-500";
      case "low": return "bg-green-500 text-white border-green-500";
      default: return "bg-gray-500 text-white";
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Food Requests</h1>
          <p className="text-muted-foreground">Manage and view open requests from NGOs.</p>
        </div>
        {(user?.role === "ngo" || user?.role === "admin") && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" /> New Request
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create Food Request</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="requiredQuantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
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
                            <Input placeholder="kg, boxes..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="urgency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Urgency</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select urgency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low (Next 48h)</SelectItem>
                            <SelectItem value="medium">Medium (Next 24h)</SelectItem>
                            <SelectItem value="high">High (Immediate)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Address</FormLabel>
                        <FormControl>
                          <Input placeholder="Full address" {...field} />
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
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Specific needs, timing..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={createRequest.isPending}>
                    {createRequest.isPending ? "Creating..." : "Submit Request"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => <Card key={i} className="h-48 animate-pulse bg-muted/50" />)}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {requests?.map((req) => (
            <Card key={req.id} className="border-card-border shadow-sm flex flex-col">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{req.requiredQuantity} {req.unit}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{req.ngo?.organizationName || req.ngo?.name}</p>
                  </div>
                  <Badge className={getUrgencyColor(req.urgency)}>{req.urgency}</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2 text-sm mb-4">
                  <p><strong>Status:</strong> <Badge variant="outline">{req.status}</Badge></p>
                  <p className="truncate"><strong>Location:</strong> {req.address}</p>
                  <p><strong>Created:</strong> {format(new Date(req.createdAt), "MMM d, h:mm a")}</p>
                  {req.notes && <p className="text-muted-foreground line-clamp-2 mt-2">{req.notes}</p>}
                </div>
                <div className="mt-auto">
                  <div className="w-full bg-secondary/30 rounded-full h-2.5 mb-1">
                    <div 
                      className="bg-primary h-2.5 rounded-full" 
                      style={{ width: `${Math.min(100, (req.filledQuantity / req.requiredQuantity) * 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-right text-muted-foreground">{req.filledQuantity} / {req.requiredQuantity} {req.unit} filled</p>
                </div>
              </CardContent>
            </Card>
          ))}
          {requests?.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-xl">
              No active requests found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
