import { memo } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldContent, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RandomAvatar } from '@/components/ui/random-avatar';



type StepData = { label?: string; kind?: string };
type StepNode = Node<StepData, "step">;


const triggerOptions = [
 {
  value: "onStart",
  label: "On Start"
 },
 {
  value: "onCompleted",
  label: "On Completed"
 },
 {
  value: "onFailed",
  label: "On Failed"
 },
]



export default memo(({ data, id, isConnectable, type, }: NodeProps<StepNode>) => {

 return (
  <div>
   <Handle
    type="target"
    position={Position.Top}
    onConnect={(params) => console.log('handle onConnect', params)}
    isConnectable={true}
    className='bg-green-500! border-green-600! rounded! size-2.5!'
   />
   <Card className='w-full min-w-72'>
    <CardHeader>
     <CardTitle className='flex items-center gap-2'>
      <div className='border size-fit rounded-full'>
       <RandomAvatar
        value={id}
        type='glass'
        size={25}
        radius={50}
       />
      </div>
      <h1>{data?.label || "Untitled Step"}</h1>
     </CardTitle>
    </CardHeader>
    <CardContent>
     <Field>
      <FieldLabel>Event Type :</FieldLabel>
      <FieldContent>
       <Select items={triggerOptions} >
        <SelectTrigger className="w-full nodrag">
         <SelectValue placeholder="Theme" />
        </SelectTrigger>
        <SelectContent>
         <SelectGroup>
          {triggerOptions.map((item) => (
           <SelectItem key={item.value} value={item.value}>
            {item.label}
           </SelectItem>
          ))}
         </SelectGroup>
        </SelectContent>
       </Select >
      </FieldContent>
     </Field>
    </CardContent>
   </Card>
   <Handle
    position={Position.Bottom}
    type="source"
    className='bg-green-500! border-green-600! rounded! size-2.5!'
   />
  </div>
 );
});

