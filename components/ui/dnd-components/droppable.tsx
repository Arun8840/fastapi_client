import { useDroppable } from '@dnd-kit/react';
import { cn } from 'cn';
import React, { ComponentProps } from 'react';

interface DroppableProps {
  data: Record<string, string>,
  children: React.ReactNode,
  id: string,
  className?: string
}

const baseClass = "size-full"
export default function Droppable({ children, data, className, id }: DroppableProps) {

  const { ref } = useDroppable({
    id,
    data
  })

  return (
    <div ref={ref} className={cn(baseClass, className)}>
      {children}
    </div>
  );
}