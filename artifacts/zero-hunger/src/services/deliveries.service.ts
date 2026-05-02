import { useListDeliveries, useUpdateDeliveryStatus, getListDeliveriesQueryKey, UpdateDeliveryStatusBodyStatus } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

export function useDeliveriesLogic() {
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

  return {
    updateDelivery,
    handleStatusChange,
    user,
  };
}
