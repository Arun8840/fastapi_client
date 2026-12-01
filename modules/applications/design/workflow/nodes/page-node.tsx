import { type Node, type NodeProps, Position } from "@xyflow/react";
import { Layers2 } from "lucide-react";
import { memo } from "react";
import { Field, FieldContent, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EdgesOptions } from "../types";
import NodeWrapper from "./node-wrapper";

type PageData = { label?: string; kind?: string; order: number };
type PageNode = Node<PageData, "step">;

export default memo(({ data, id }: NodeProps<PageNode>) => {
  const edgeHandlers: EdgesOptions[] = [
    {
      type: "target" as const,
      position: Position.Left,
      id: `${id}_target_left_page`,
      className: "bg-amber-200! border-amber-400!",
    },
    {
      type: "source" as const,
      position: Position.Right,
      id: `${id}_source_right_table`,
      className: "bg-pink-200! border-pink-400!",
    },
  ];

  return (
    <NodeWrapper
      edgeHandlers={edgeHandlers}
      id={id}
      order={data?.order || 0}
      label={data?.label || ""}
    >
      <Field>
        <FieldLabel>
          <Layers2 size={18} className="text-muted-foreground" />
          Page
        </FieldLabel>
        <FieldContent>
          <Select>
            <SelectTrigger className={"w-full nodrag"}>
              <SelectValue placeholder="Connect a form" />
            </SelectTrigger>
            <SelectContent align="center">
              <SelectItem value="no-form">No form founded</SelectItem>
            </SelectContent>
          </Select>
        </FieldContent>
      </Field>
    </NodeWrapper>
  );
});
