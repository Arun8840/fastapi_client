import { memo } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldContent, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RandomAvatar } from '@/components/ui/random-avatar';
import ActionGroup from '@/components/ui/action-group';
import { Pencil } from 'lucide-react';



type StepData = { label?: string; kind?: string };
type StepNode = Node<StepData, "step">;




export default memo(({ data, id, isConnectable, type, }: NodeProps<StepNode>) => {

    const actions = [
        {
            label: "Modify",
            icon: "Pencil" as const,
            trigger: () => console.log("hello"),
            url: null
        }
    ]
    return (
        <div>
            <Handle
                type="target"
                position={Position.Top}
                onConnect={(params) => console.log('handle onConnect', params)}
                isConnectable={true}
                className='bg-green-500! border-green-600! rounded! size-2.5!'
            />
            <Card className='w-full min-w-80'>
                <CardHeader className='flex items-center justify-between'>
                    <CardTitle className='flex items-center gap-2'>
                        <div className='border size-fit rounded-full'>
                            <RandomAvatar
                                value={id}
                                type='glass'
                                size={25}
                                radius={50}
                            />
                        </div>
                        <h1 className='flex-1 line-clamp-2'>{data?.label || "Untitled Step"}</h1>
                    </CardTitle>
                    <ActionGroup actions={actions} className='nodrag' />
                </CardHeader>

            </Card>
            <Handle
                position={Position.Bottom}
                type="source"
                className='bg-green-500! border-green-600! rounded! size-2.5!'
            />
        </div>
    );
});

