import { Suspense } from "react";
import LoadingState from "@/components/ui/loading-state";
import ApplicationsRoot from "@/modules/applications";

export default function ApplicationPage() {
  return (
    <Suspense
      fallback={<LoadingState message="Loading Application" />}
      key="application-root"
    >
      <ApplicationsRoot />
    </Suspense>
  );
}
