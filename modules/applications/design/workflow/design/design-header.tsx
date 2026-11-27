import { Badge } from '@/components/ui/badge';
import { WorkflowResponse } from '@/types';
import { DiagramFlowVertical } from 'lucide-react';
import React, { memo } from 'react';

interface DesignHeaderProps {
 info: Omit<WorkflowResponse, "nodes">
}
export default memo(({ info }: DesignHeaderProps) => {

 const isDraft = info?.status === "draft"
 return (
  <header className='absolute top-0 left-0 z-5 w-full p-3'>
   <div className='flex items-center gap-2'>
    <DiagramFlowVertical size={18} className='text-primary' />
    <h1 className='font-semibold text-lg'>{info?.title || "Untitled Workflow"}</h1>
    <Badge variant={isDraft ? "secondary" : "default"} className='capitalize'>{info?.status}</Badge>
   </div>
  </header>
 );
})