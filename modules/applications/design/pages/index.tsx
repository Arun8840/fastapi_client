"use client";


import { ModalDrawer } from "@/components/ui/drawer/index";
import ErrorState from "@/components/ui/error-state";
import { useDrawerState } from "@/hooks/use-drawer-state";
import PageForm from "./create";
import PageCard from "./page-card";
import { useGetPages } from "@/service/query";
import PageCardSkeleton from "./pages-card-skeleton";



const gridClassName =
    "grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4";

const skeletonIds = ["1", "2", "3"];

export default function PagesRoot({ appId }: { appId: string }) {
    const { isOpen, close } = useDrawerState("create-page");
    const { data, isLoading, isError, error } = useGetPages(appId);
    const pages = data?.data || [];

    return (
        <section className="w-full space-y-4">
            <h1 className="font-medium">Pages</h1>
            <ModalDrawer
                open={isOpen}
                setOpen={(o) => !o && close()}
                title="Page"
                description="Create a new page"
            >
                <PageForm appId={appId} close={close} />
            </ModalDrawer>

            {isLoading ? (
                <div className={gridClassName}>
                    {skeletonIds.map((id) => (
                        <PageCardSkeleton key={id} />
                    ))}
                </div>
            ) : isError ? (
                <ErrorState className="h-40" message={error?.message} />
            ) : pages.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    No pages yet. Create one to get started.
                </p>
            ) : (
                <div className={gridClassName}>
                    {pages.map((page) => (
                        <PageCard key={page.id} page={page} />
                    ))}
                </div>
            )}
        </section>
    );
}
