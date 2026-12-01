import { useEffect } from "react";
import { useGetComponents } from "@/service/query/pages-query";
import type { ComponentResponse } from "@/types";
import { usePageStore } from ".";

const EMPTY_COMPONENTS: ComponentResponse[] = [];

export function usePageStoreHydrator(pageId: string) {
  const { data, isLoading, isError, error } = useGetComponents(pageId);
  const hydrateComponents = usePageStore((state) => state.hydrateComponents);

  const components = data?.data ?? EMPTY_COMPONENTS;

  useEffect(() => {
    hydrateComponents(components);
  }, [hydrateComponents, components]);

  return { isLoading, isError, error };
}
