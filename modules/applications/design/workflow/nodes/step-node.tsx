import { type Node, type NodeProps, Position } from "@xyflow/react";
import { Mail, UsersRound, WavesLadder } from "lucide-react";
import type React from "react";
import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { EdgesOptions, NodeDataProps } from "../types";
import NodeWrapper from "./node-wrapper";

type StepNode = Node<NodeDataProps, "step">;

function WithToolTip({
  children,
  title,
}: {
  children: React.ReactElement;
  title: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{title ?? "Untitled"}</TooltipContent>
    </Tooltip>
  );
}

export default memo(({ data, id }: NodeProps<StepNode>) => {
  const isNotFirst = data?.order !== 1;

  const edgeHandlers: EdgesOptions[] = [
    ...(isNotFirst
      ? [
        {
          type: "target" as const,
          position: Position.Top,
          id: `${id}_target_top`,
          className: "bg-green-500! border-green-600! size-2.5!",
        },
        isNotFirst && {
          type: "source" as const,
          position: Position.Right,
          id: `${id}_source_right_page`,
          className: "bg-amber-200! border-amber-400! size-fit! p-1!",
        },
      ]
      : []),
    {
      type: "source" as const,
      position: Position.Bottom,
      id: `${id}_source_bottom`,
      className: "bg-green-500! border-green-600! size-2.5!",
    },
  ];

  return (
    <NodeWrapper
      id={id}
      header={<div className="flex items-center gap-2">
        <WavesLadder className="text-green-300 size-5" />
        <h1 className="text-lg">{data?.label || "Untitled"}{data?.order}</h1>
      </div>}
      edgeHandlers={edgeHandlers}
    >
      <div className="flex flex-wrap items-center gap-2">
        <WithToolTip title="Attached Roles">
          <Badge variant={"secondary"} size={"lg"} className="nodrag">
            <UsersRound />
          </Badge>
        </WithToolTip>

        <WithToolTip title="Send Mail Notifications">
          <Badge variant={"secondary"} size={"lg"} className="nodrag">
            <Mail />
          </Badge>
        </WithToolTip>
      </div>
    </NodeWrapper>
  );
});
