import { useGetDashboardStats } from "@workspace/api-client-react";

export function useLandingLogic() {
  const { data, isLoading } = useGetDashboardStats();
  return { data, isLoading };
}
