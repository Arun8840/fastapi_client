import {
  BookOpen,
  DatabaseZap,
  Play,
  Plus,
  Send,
  WavesLadder,
} from "lucide-react";
import type React from "react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import Draggable from "@/components/ui/dnd-components/draggable";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function ShowToolTip({
  children,
  label,
}: {
  children: React.ReactElement;
  label: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

const workflowComponents = [
  {
    label: "Step",
    type: "step",
    icon: WavesLadder,
  },
  {
    label: "Page",
    type: "page",
    icon: BookOpen,
  },
  {
    label: "Table",
    type: "table",
    icon: DatabaseZap,
  },
];

export default function DesignTool() {
  return (
    <div className="z-10 size-fit absolute bottom-10 left-1/2 -translate-x-1/2">
      <ButtonGroup className="bg-card shadow">
        <ShowToolTip label="Run">
          <Button size={"icon-lg"} variant={"outline"} type="button">
            <Play className="stroke-green-600 fill-green-500" />
          </Button>
        </ShowToolTip>

        <Popover>
          <PopoverTrigger
            render={
              <Button size={"icon-lg"} variant={"outline"} type="button">
                <Plus />
              </Button>
            }
          />
          <PopoverContent align="center" side="top">
            <div className="grid grid-cols-3 gap-2">
              {workflowComponents?.map((comp, compIdx) => {
                const { icon, ...rest } = comp;
                return (
                  <Draggable
                    id={`${comp?.label}_${compIdx}`}
                    data={rest}
                    className="p-1 w-full flex items-center gap-2 bg-secondary border cursor-move active:cursor-grab"
                    key={`${comp?.label}_${compIdx}`}
                  >
                    <comp.icon size={18} className="text-muted-foreground" />
                    {comp?.label}
                  </Draggable>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>

        <ShowToolTip label="Publish">
          <Button size={"icon-lg"} variant={"outline"} type="button">
            <Send className="fill-sky-600 stroke-primary" />
          </Button>
        </ShowToolTip>
      </ButtonGroup>
    </div>
  );
}
