import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import ApplicationDesignRoot from "@/modules/applications/design";
import { redirect } from "next/navigation";
import { Suspense } from "react";

interface Params {
 params: Promise<{
  id: string;
 }>;
}

function FallbackSkeleton() {
 return <section className="p-4 flex flex-col gap-4">
  <Skeleton className="w-full h-10" />
  <div className="grid lg:grid-cols-12 gap-4">
   <Skeleton className="w-full col-span-full lg:col-span-2 h-10" />
   <Skeleton className="w-full h-10 col-span-full lg:col-span-8" />
   <Skeleton className="w-full h-10 col-span-full lg:col-span-2" />
  </div>

  <div className="grid lg:grid-cols-6 md:grid-cols-3 grid-cols-2 gap-4 *:w-full *:h-40">
   <Skeleton />
   <Skeleton />
   <Skeleton />
   <Skeleton />
  </div>

  <div className="grid lg:grid-cols-6 md:grid-cols-3 gap-4 *:w-full *:h-40">
   <Skeleton />
   <Skeleton />
   <Skeleton />
  </div>
 </section>
}

async function ApplicationId({ params }: Params) {
 const { id } = await params;

 if (!id) redirect('/applications')
 return <>
  <ApplicationDesignRoot appId={id} />
 </>;
}

export default function ApplicationDetailPage({ params }: Params) {
 return (
  <Suspense fallback={<Spinner />}>
   <ApplicationId params={params} />
  </Suspense>
 );
}