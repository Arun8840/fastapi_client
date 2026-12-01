import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { cookies } from "next/headers";
import PageDesignRoot from "@/modules/applications/design/pages/design";
import { getQueryClient } from "@/service/query/get-query-client";
import { prefetchGetPageComponents } from "@/service/query/pages-query";

interface ParamsProps {
  params: Promise<{
    id: string;
    pageId: string;
  }>;
}

export default async function PageDetailsPage({ params }: ParamsProps) {
  const { pageId } = await params;
  const queryClient = getQueryClient();
  const cookieHeader = (await cookies()).toString();
  const headers = cookieHeader ? { Cookie: cookieHeader } : undefined;

  await prefetchGetPageComponents(queryClient, pageId, headers);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageDesignRoot pageId={pageId} />
    </HydrationBoundary>
  );
}
