import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Play, Plus, Send } from 'lucide-react';
import type React from 'react';


function ShowToolTip({ children, label }: { children: React.ReactElement, label: string }) {
 return <Tooltip>
  <TooltipTrigger render={children} />
  <TooltipContent>{label}</TooltipContent>
 </Tooltip>
}

const workflowComponents = [
 {
  label: "Step",
  type: "step",
 }
]

export default function DesignTool() {
 return (
  <div className='z-10 size-fit absolute bottom-10 left-1/2 -translate-x-1/2'>
   <ButtonGroup>
    <ShowToolTip label='Run'>
     <Button size={"icon-lg"} variant={"outline"} type='button'><Play className='stroke-green-600 fill-green-500' /></Button>
    </ShowToolTip>



    <Popover>
     <PopoverTrigger render={<Button size={"icon-lg"} variant={"outline"} type='button'><Plus /></Button>} />
     <PopoverContent align='center' side='top'>
      {workflowComponents?.map((comp, compIdx) => {
       return <Badge className='p-4' variant={"secondary"} key={`${comp?.label}_${compIdx}`}>
        {comp?.label}
       </Badge>
      })}
     </PopoverContent>
    </Popover>


    <ShowToolTip label='Publish'>
     <Button size={"icon-lg"} variant={"outline"} type='button'><Send className='fill-sky-600 stroke-primary' /></Button>
    </ShowToolTip>
   </ButtonGroup>
  </div>
 );
}