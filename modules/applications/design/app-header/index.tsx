"use client";

import {
    ChevronDownIcon,
    Filter,
    GitBranch,
    Layout,
    Plus,
    Search,
} from "lucide-react";
import React, { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useDrawerState } from "@/hooks/use-drawer-state";

interface FilterDropdownProps {
    label: string;
    value: string;
    options: readonly string[];
    onValueChange: (value: string) => void;
}

function FilterDropdown({
    label,
    value,
    options,
    onValueChange,
}: FilterDropdownProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        type="button"
                        variant="outline"
                        className="min-w-36 justify-between gap-2"
                    >
                        <span className="flex min-w-0 items-center gap-1.5">
                            <Filter className="text-muted-foreground" />
                            <span className="text-muted-foreground">{label}:</span>
                            <span className="truncate font-medium capitalize">{value}</span>
                        </span>
                        <ChevronDownIcon className="text-muted-foreground" />
                    </Button>
                }
            />
            <DropdownMenuContent align="start" className="w-40">
                <DropdownMenuRadioGroup
                    value={value}
                    onValueChange={(nextValue) => onValueChange(String(nextValue))}
                >
                    {options.map((option) => (
                        <DropdownMenuRadioItem
                            key={option}
                            value={option}
                            className="capitalize"
                        >
                            {option}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function Action({ onCreateWorkflow, onCreatePage }: { onCreateWorkflow: () => void; onCreatePage: () => void }) {
    return (
        <ButtonGroup>
            <Button type="button" onClick={onCreatePage}>
                <Plus />
                New Page
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            type="button"
                            aria-label="More create options"
                            className="px-2"
                        >
                            <ChevronDownIcon />
                        </Button>
                    }
                />
                <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuGroup>
                        <DropdownMenuItem onClick={onCreateWorkflow}>
                            <GitBranch />
                            Create Workflow
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <Layout />
                            Create Table
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </ButtonGroup>
    );
}

const statusOptions = [
    "all",
    "active",
    "inactive",
    "draft",
    "published",
    "retired",
];

const typeOptions = ["all", "pages", "workflows", "tables"];

export default function ApplicationHeader() {
    const { open: openCreateWorkflow } = useDrawerState();
    const { open: openCreatePage } = useDrawerState();


    return (
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="min-w-0 truncate text-lg font-semibold">
                Application Name
            </h1>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-1 sm:justify-end">
                <div className="relative w-full sm:max-w-64">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search applications..."
                        aria-label="Search applications"
                        className="pl-8"
                    />
                </div>

                <FilterDropdown
                    label="Status"
                    value={"all"}
                    options={statusOptions}
                    onValueChange={(e) => console.log(e)}
                />
                <FilterDropdown
                    label="Type"
                    value={"pages"}
                    options={typeOptions}
                    onValueChange={(e) => console.log(e)}
                />
                <Action onCreateWorkflow={() => openCreateWorkflow("workflow")} onCreatePage={() => openCreatePage("page")} />
            </div>
        </header>
    );
}
