import { useQuery } from "@tanstack/react-query";
import { getList } from "@/lib/api";
function usePaginatedQuery(endpoint, params = {}) {
  return useQuery({ queryKey: ["list", endpoint, params], queryFn: () => getList(endpoint, params) });
}
export {
  usePaginatedQuery
};
