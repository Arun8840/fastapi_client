"use client";

import { useEffect, useState } from "react";
import ErrorState from "@/components/ui/error-state";
import LoadingState from "@/components/ui/loading-state";
import { usePageStore } from "@/stores/pages";
import { usePageStoreHydrator } from "@/stores/pages/hydrator";
import { ComponentRegistry } from "./registry";

interface Props {
  pageId: string;
}

export default function PageDesignRoot({ pageId }: Props) {
  const { isLoading, isError, error } = usePageStoreHydrator(pageId);
  const components = usePageStore((state) => state.components);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (isError && mounted) return <ErrorState message={error?.message} />;
  if (!mounted || isLoading)
    return (
      <LoadingState className="flex flex-col gap-2">
        <p className="text-muted-foreground">
          Please wait while we load your components
        </p>
      </LoadingState>
    );

  return (
    <section className="container mx-auto p-3">
      {components.length === 0 ? (
        <p className="text-sm text-muted-foreground">No components yet.</p>
      ) : (
        components?.map((comp) => {
          const RenderedComponent =
            ComponentRegistry?.[
              comp.componentType as keyof typeof ComponentRegistry
            ];
          return <RenderedComponent key={comp.id} {...comp} />;
        })
      )}
    </section>
  );
}
