import { Handle } from "@xyflow/react";
import { cn } from "cn";
import ActionGroup, {
  type ActionGroupOptionTypes,
} from "@/components/ui/action-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWorkflowMutations } from "@/service/mutations";
import { useWorkflowStore } from "@/stores/workflow";
import type { NodeWrapperProps } from "../types";

export default function NodeWrapper({
  id,
  header,
  children,
  edgeHandlers,
  isPending = false
}: NodeWrapperProps) {
  const { removeNode } = useWorkflowMutations();
  const selectedId = useWorkflowStore((s) => s.setSelectedId);

  const isProcessing = removeNode.isPending || isPending

  const handleRemoveNode = () => {
    removeNode.mutate(id);
  };

  const handleModify = () => {
    selectedId?.(id);
  };
  const actions: ActionGroupOptionTypes[] = [
    {
      label: "Info",
      icon: "Info",
      trigger: () => console.log("comming soon!"),
      url: null,
    },
    {
      label: "Modify",
      icon: "Pencil",
      trigger: handleModify,
      url: null,
    },
    {
      label: "Delete",
      icon: "Trash",
      trigger: handleRemoveNode,
      url: null,
      variant: "destructive",
    },
  ];
  return (
    <div
      data-pending={isProcessing}
      className="data-[pending=true]:pointer-events-none data-[pending=true]:opacity-50 transition-opacity group/step min-w-md max-w-lg"
    >
      {edgeHandlers?.map((edgeHandler) => (
        <Handle
          key={edgeHandler.id}
          id={edgeHandler.id}
          type={edgeHandler.type}
          position={edgeHandler.position}
          isConnectable={edgeHandler.isConnectable ?? true}
          className={cn(
            "bg-green-500! border-green-600! rounded! size-2.5!",
            edgeHandler?.className,
          )}
        >
          {edgeHandler.render}
        </Handle>
      ))}
      <Card className="w-full min-w-80 hover:shadow-lg transition-shadow">
        <CardHeader className="flex items-center justify-between">
          <CardTitle>
            {header || <h1 className="flex-1 line-clamp-2">
              {"Untitled Step"}
            </h1>}
          </CardTitle>
          <div className="opacity-0 group-hover/step:opacity-100 transition-opacity ">
            <ActionGroup actions={actions} className="nodrag" />
          </div>
        </CardHeader>

        {/* //* table,pages */}
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  );
}
