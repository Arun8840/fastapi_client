import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PageResponse } from "@/types";
import { DiagramFlowVertical } from "lucide-react";

const getLastUpdated = (value: string) => {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function PageCard({
  page,
}: {
  page: PageResponse;
}) {
  return (
    <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-3">
          <Button variant={"secondary"} size={"icon-lg"} type="button">
            <DiagramFlowVertical className="text-primary" />
          </Button>
          <span className="min-w-0 flex-1 truncate text-base font-semibold">
            {page.title}
          </span>
          <Badge variant="secondary" className="capitalize">
            {page.status}
          </Badge>
        </CardTitle>
        <CardDescription>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {page.description}
          </p>
        </CardDescription>
      </CardHeader>

      <CardFooter>
        <span className="text-xs text-muted-foreground">
          Edited {getLastUpdated(page.updated_at)}
        </span>
      </CardFooter>
    </Card>
  );
}
