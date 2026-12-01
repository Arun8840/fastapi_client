import {
  type QueryClient,
  queryOptions,
  useQuery,
} from "@tanstack/react-query";
import { pageServices } from "../controller/pages.service";
import { pageKeys } from "../keys/pages-keys";

export const pageComponentsOptions = (
  pageId: string,
  headers?: Record<string, string>,
) =>
  queryOptions({
    queryKey: pageKeys.get_components(pageId),
    queryFn: () => pageServices.get_page_components(pageId, headers),
    enabled: !!pageId,
    staleTime: 30_000,
  });

export const prefetchGetPageComponents = (
  queryClient: QueryClient,
  pageId: string,
  headers?: Record<string, string>,
) => queryClient.prefetchQuery(pageComponentsOptions(pageId, headers));

export const useGetPages = (appId: string) => {
  return useQuery({
    queryKey: [...pageKeys.all, appId],
    queryFn: () => pageServices.getAll(appId),
  });
};

export const useGetComponents = (pageId: string) => {
  return useQuery(pageComponentsOptions(pageId));
};
