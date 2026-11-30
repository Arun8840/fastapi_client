import { DragDropProvider, type DragEndEvent } from "@dnd-kit/react";
import { useReactFlow } from "@xyflow/react";
import { memo } from "react";
import { useWorkflowMutations } from "@/service/mutations";
import type { CreateNodeRequest } from "@/types";
import { toast } from "../toast";

export default memo(
  ({ children, tempId }: { children: React.ReactNode; tempId: string }) => {
    const { addNode } = useWorkflowMutations();
    const { screenToFlowPosition } = useReactFlow();

    const onDragEnd = (event: DragEndEvent) => {
      const { source, target, position } = event.operation;
      if (event.canceled || !source || !target) return;

      const nativeEvent = event.nativeEvent as PointerEvent | undefined;
      const x = nativeEvent?.clientX ?? position.current.x;
      const y = nativeEvent?.clientY ?? position.current.y;
      const flowPosition = screenToFlowPosition({ x, y });

      const compType = source?.data?.type || "step";
      const title = source?.data?.label || "Untitled";
      const req: CreateNodeRequest = {
        data: {
          label: title,
        },
        position: flowPosition,
        type: compType,
        workflow_id: tempId,
      };
      addNode.mutate(req, {
        onSuccess() {
          toast.add({
            type: "success",
            description: "Node created successfully",
          });
        },
        onError(error) {
          toast.add({
            type: "error",
            description: error?.message,
          });
        },
      });
    };

    return (
      <DragDropProvider onDragEnd={onDragEnd}>{children}</DragDropProvider>
    );
  },
);
