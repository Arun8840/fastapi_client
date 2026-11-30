import { Handle, type Node, type NodeProps, Position } from "@xyflow/react";
import { memo } from "react";
import ActionGroup, {
  type ActionGroupOptionTypes,
} from "@/components/ui/action-group";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { RandomAvatar } from "@/components/ui/random-avatar";
import { useWorkflowMutations } from "@/service/mutations";
import { useWorkflowStore } from "@/stores/workflow";

type StepData = { label?: string; kind?: string };
type StepNode = Node<StepData, "step">;

export default memo(({ data, id }: NodeProps<StepNode>) => {
  const { removeNode } = useWorkflowMutations();
  const selectedId = useWorkflowStore((s) => s.setSelectedId);

  const handleRemoveNode = () => {
    removeNode.mutate(id);
  };

  const handleModify = () => {
    selectedId?.(id);
  };

  const actions: ActionGroupOptionTypes[] = [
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
      data-pending={removeNode.isPending}
      className="data-[pending=true]:pointer-events-none data-[pending=true]:opacity-50 transition-opacity "
    >
      <Handle
        type="target"
        position={Position.Top}
        onConnect={(params) => console.log("handle onConnect", params)}
        isConnectable={true}
        className="bg-green-500! border-green-600! rounded! size-2.5!"
      />
      <Card className="w-full min-w-80">
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <div className="border size-fit rounded-full">
              <RandomAvatar value={id} type="glass" size={25} radius={50} />
            </div>
            <h1 className="flex-1 line-clamp-2">
              {data?.label || "Untitled Step"}
            </h1>
          </CardTitle>
          <ActionGroup actions={actions} className="nodrag" />
        </CardHeader>
      </Card>
      <Handle
        position={Position.Bottom}
        type="source"
        className="bg-green-500! border-green-600! rounded! size-2.5!"
      />
    </div>
  );
});
