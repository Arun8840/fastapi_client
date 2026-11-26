import { useQuery } from "@tanstack/react-query";
import { pageKeys } from "../keys/pages-keys";
import { pageServices } from "../controller/pages.service";

export const useGetPages = (appId: string) => {
  return useQuery({
    queryKey: [...pageKeys.all, appId],
    queryFn: () => pageServices.getAll(appId),
  });
};
