import { useListUsers, useListMatches, useRunMatching, useGetDashboardStats, getListMatchesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function useAdminLogic() {
  const runMatching = useRunMatching();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleRunMatching = async () => {
    try {
      const result = await runMatching.mutateAsync();
      toast({ 
        title: "Matching Engine Completed", 
        description: `Found ${result.matches.length} matches, created ${result.deliveriesCreated} deliveries.` 
      });
      queryClient.invalidateQueries({ queryKey: getListMatchesQueryKey() });
    } catch (error: any) {
      toast({ title: "Matching Failed", description: error.message, variant: "destructive" });
    }
  };

  return {
    runMatching,
    handleRunMatching,
  };
}
