import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { RandomAvatar } from '@/components/ui/random-avatar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ApplicationResponse } from '@/types';
import { ArrowUpRight, Copy, EllipsisVertical, LucideIcon, QuestionMark, Trash } from 'lucide-react';

interface ApplicationCardProps {
 app: ApplicationResponse
}

type Actions = {
 label: string,
 icon?: LucideIcon,
 url?: string | null,
 variant?: "default" | "destructive",
 onClick?: () => void
}
interface ActionGroupProps {
 actions: Actions[]
}

const getLastUpdated = (value: string) => {
 return new Date(value).toLocaleDateString("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
 });
};


function ActionGroup({ actions }: ActionGroupProps) {

 return (
  <DropdownMenu>
   <DropdownMenuTrigger render={
    <Button type='button' variant={"ghost"} size={"icon-sm"} className={"absolute top-2 right-2 z-2"}>
     <EllipsisVertical />
    </Button>} />
   <DropdownMenuContent className={"w-full max-w-md"}>
    {
     actions?.map((item, index) => {
      const Icon = item?.icon || QuestionMark;
      const url = item?.url;
      return <DropdownMenuItem
       variant={item?.variant ?? "default"}
       key={`${item?.label}_${index}`}
       onClick={() => item?.onClick?.()}
       render={url ? <Link href={url} /> : undefined}
      >
       <Icon /> {item.label}
      </DropdownMenuItem>
     })
    }
   </DropdownMenuContent>
  </DropdownMenu>
 )
}


export default function ApplicationCard({ app }: ApplicationCardProps) {
 const { id, title, updated_at, created_by, description } = app;

 const actions = [
  {
   label: `Open ${title}`,
   url: `/application/${id}`,
   icon: ArrowUpRight
  },
  {
   label: "Duplicate",
   icon: Copy,
   onClick: () => console.log("dublicate", id)
  },
  {
   label: "Delete",
   url: `/application/${id}`,
   icon: Trash,
   variant: "destructive",
   onClick: () => console.log("delete", id)
  }
 ]

 return (
  <Card className="flex h-full flex-col transition-shadow hover:shadow-md relative">
   <CardHeader className="pb-2">
    <CardTitle className="flex items-center gap-3">
     <RandomAvatar
      value={id || "Untitled"}
      type="shapeGrid"
      radius={10}
      size={32}
     />
     <h3 className="min-w-0 flex-1 truncate text-base font-semibold">
      {title}
     </h3>
    </CardTitle>
    <CardDescription>
     <p className="line-clamp-2 text-sm text-muted-foreground">
      {description}
     </p>
    </CardDescription>
   </CardHeader>

   <CardFooter className="flex items-center justify-between">
    <span className="text-xs text-muted-foreground">
     Edited {getLastUpdated(updated_at)}
    </span>

    <Tooltip>
     <TooltipTrigger className={"border rounded-full"}>
      <RandomAvatar value={created_by} type="character" size={24} />
     </TooltipTrigger>
     <TooltipContent>{created_by || "Unknown"}</TooltipContent>
    </Tooltip>
   </CardFooter>

   <ActionGroup actions={actions as ActionGroupProps["actions"]} />
  </Card>
 );
}