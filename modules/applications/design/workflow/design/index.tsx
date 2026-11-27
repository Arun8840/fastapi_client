"use client"


import { useGetWorkflowInfo } from '@/service/query';
import CanvaSection from './design-canva';
import { Skeleton } from '@/components/ui/skeleton';
import ErrorState from '@/components/ui/error-state';
import DesignHeader from './design-header';
import { WorkflowResponse } from '@/types';

interface WorkflowDesignRootProps {
 appId: string,
 workflowId: string
}


function CanvaSkeleton() {
 return <section className='size-full relative flex flex-col p-4'>
  <Skeleton className='w-full h-10' />
  <div className='flex-1 flex flex-col items-center justify-center gap-2'>
   {Array.from({ length: 5 }).map((_, skIdx) => {
    return <Skeleton key={skIdx} className='w-48 h-20' />
   })}
  </div>

  {/* //* controls */}
  <Skeleton className='w-10 h-40 absolute left-0 bottom-0 -translate-y-1/2' />
 </section>
}

export default function WorkflowDesignRoot({ appId, workflowId }: WorkflowDesignRootProps) {

 const { data, isLoading, isError, error } = useGetWorkflowInfo(workflowId)

 if (isLoading) return <CanvaSkeleton />

 if (isError) return <ErrorState message={error?.message} />

 const { nodes, edges, ...info } = data?.data as WorkflowResponse
 return (
  <section className='size-full relative'>
   <DesignHeader info={info} />
   <CanvaSection nodes={nodes || []} edges={edges || []} />
  </section>
 );
}