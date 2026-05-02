import { useGetMapData } from "@workspace/api-client-react";

export function useMapLogic() {
  const { data, isLoading } = useGetMapData();
  // Add more map-related logic here if needed
  return { data, isLoading };
}
