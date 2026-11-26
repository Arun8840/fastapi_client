"use client";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModalDrawer } from "@/components/ui/drawer/index";
import ErrorState from "@/components/ui/error-state";
import LoadingState from "@/components/ui/loading-state";

import { useDrawerState } from "@/hooks/use-drawer-state";
import { useGetApplications } from "@/service/query";
import ApplicationForm from "./create";
import ApplicationCard from "./application-card";



export default function ApplicationsRoot() {
  const { data, isLoading, isError, error } = useGetApplications();

  const applications = data?.data || [];

  const { isOpen, open, setIsOpen, close } = useDrawerState({
    value: "create-app",
  });

  const renderCards = applications.map((app) => (
    <ApplicationCard app={app} key={app.id} />
  ));

  if (isLoading) return <LoadingState message="Loading Application" />;
  if (isError) return <ErrorState message={error?.message} />;

  return (
    <section className="p-4">
      <ModalDrawer
        open={isOpen}
        setOpen={setIsOpen}
        title="Application"
        description="Create a new application"
      >
        <ApplicationForm close={close} />
      </ModalDrawer>

      <div className="space-y-4">
        {/* header */}
        <div className="p-2 rounded-md flex justify-between items-center">
          <h1 className="font-medium text-lg">Applications</h1>

          <Button onClick={open} type="button" size={"lg"}>
            <Plus /> Create Application
          </Button>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
          {renderCards}
        </div>
      </div>
    </section>
  );
}
