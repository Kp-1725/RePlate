import { useCreateFoodListing } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export function useDonateLogic() {
  const { toast } = useToast();
  const createFoodListing = useCreateFoodListing();
  const [, setLocation] = useLocation();

  const onSubmit = async (values: any) => {
    try {
      await createFoodListing.mutateAsync({
        data: {
          ...values,
          pickupLat: values?.pickupLat ?? 40.7128 + (Math.random() - 0.5) * 0.1,
          pickupLng: values?.pickupLng ?? -74.006 + (Math.random() - 0.5) * 0.1,
        },
      });
      toast({
        title: "Donation Listed",
        description: "Your food donation is now available for matching.",
      });
      setLocation("/dashboard");
    } catch (error: any) {
      toast({
        title: "Failed to list donation",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    }
  };

  return {
    createFoodListing,
    onSubmit,
  };
}
