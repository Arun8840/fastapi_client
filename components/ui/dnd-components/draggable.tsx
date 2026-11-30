import { useDraggable } from '@dnd-kit/react';
import { cn } from 'cn';
import React from 'react';

interface DraggableProps {
 data: Record<string, string>,
 children: React.ReactNode,
 id: string,
 className?: string
}

const baseClass = "size-fit rounded"
export default function Draggable({ children, data, className, id }: DraggableProps) {

 const { ref } = useDraggable({
  id,
  data
 })

 return (
  <div ref={ref} className={cn(baseClass, className)}>
   {children}
  </div>
 );
}