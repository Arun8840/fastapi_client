import { Layers, Route } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PageResponse } from "@/types";

const getLastUpdated = (value: string) => {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function PageCard({ page }: { page: PageResponse }) {
  return (
    <Card className="flex h-full flex-col transition-shadow hover:shadow-md relative">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-3">
          <Button variant={"secondary"} size={"icon-lg"} type="button">
            <Layers />
          </Button>
          <span className="min-w-0 flex-1 truncate text-base font-semibold">
            {page.title}
          </span>
          <Badge variant="secondary" className="capitalize">
            {page.status}
          </Badge>
        </CardTitle>
        <CardDescription>
          <p className="line-clamp-1 text-sm text-muted-foreground">
            {page.description}
          </p>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Badge variant="secondary">
          <Route className="text-primary" />: {page.path}
        </Badge>
      </CardContent>
      <CardFooter>
        <span className="text-xs text-muted-foreground">
          Edited {getLastUpdated(page.updated_at)}
        </span>
      </CardFooter>

      <Link
        className="absolute inset-0"
        href={`/application/${page?.app_id}/page/${page?.id}`}
      />
    </Card>
  );
}
