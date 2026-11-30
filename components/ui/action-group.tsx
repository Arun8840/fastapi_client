import { cn } from "cn";
import { EllipsisVertical, icons } from "lucide-react";
import Link from "next/link";
import { memo } from "react";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";

type LucideIconName = keyof typeof icons;

export type ActionGroupOptionTypes = {
  label: string;
  icon?: LucideIconName;
  trigger: () => void;
  url?: string | null;
  variant?: "default" | "destructive";
};

interface ActionGroupProps {
  actions: ActionGroupOptionTypes[];
  className?: string;
}

export default memo(({ actions, className }: ActionGroupProps) => {
  const hasActions = Array.isArray(actions) && actions?.length > 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button size={"icon-sm"} variant="ghost" className={cn(className)}>
            <EllipsisVertical />
          </Button>
        }
      />
      <DropdownMenuContent>
        {hasActions ? (
          actions?.map((action, actionIdx) => {
            const Icon = action.icon ? icons[action.icon] : null;
            return (
              <DropdownMenuItem
                key={`${action?.label}_${actionIdx}`}
                onClick={() => action?.trigger?.()}
                render={action?.url ? <Link href={action?.url} /> : undefined}
                variant={action?.variant || "default"}
              >
                {Icon && <Icon />} {action.label}
              </DropdownMenuItem>
            );
          })
        ) : (
          <DropdownMenuItem>Actions not found !</DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
});
