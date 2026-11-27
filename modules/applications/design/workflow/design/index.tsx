"use client"


import { useGetWorkflowInfo } from '@/service/query';
import CanvaSection from './design-canva';
import { Skeleton } from '@/components/ui/skeleton';
import ErrorState from '@/components/ui/error-state';
import DesignHeader from './design-header';
import { WorkflowResponse } from '@/types';
import LoadingState from '@/components/ui/loading-state';

interface WorkflowDesignRootProps {
 appId: string,
 workflowId: string
}




export default function WorkflowDesignRoot({ appId, workflowId }: WorkflowDesignRootProps) {

 const { data, isLoading, isError, error } = useGetWorkflowInfo(workflowId)

 if (isLoading) return <LoadingState message='Please wait while we load your workflow' />

 if (isError) return <ErrorState message={error?.message} />

 const { nodes, edges, ...info } = data?.data as WorkflowResponse
 return (
  <section className='size-full relative'>
   <DesignHeader info={info} />
   <CanvaSection nodes={nodes || []} edges={edges || []} />
  </section>
 );
}