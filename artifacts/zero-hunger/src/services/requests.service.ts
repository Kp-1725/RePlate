import { useCreateRequest, getListRequestsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export function useRequestsLogic() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createRequest = useCreateRequest();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const onSubmit = async (values: any) => {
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

  return {
    createRequest,
    onSubmit,
    isDialogOpen,
    setIsDialogOpen,
  };
}
