"use client";
import React, { useMemo, useState } from "react";
import { Detail } from "@/shared/types/detail/Detail";
import {
  SortOption,
  sortOptions,
  ViewOption,
} from "@/shared/types/option/Option";
import { sortDetail } from "./sortDetail";
import { TextAlignJustify, LayoutGrid } from "lucide-react";
import CardLayout from "./CardLayout";
import ListLayout from "./ListLayout";
import Empty from "./Empty";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface DashboardProps {
  name: "Project" | "Configuration";
  details: Detail[];
  view: ViewOption;
  setView: (view: ViewOption) => void;
  sort: SortOption;
  setSort: (sort: SortOption) => void;
  onClick: (id: string) => void;
  onDelete: (id: string) => void;
  onExport: (id: string) => void;
  onImport: (id: string) => void;
  dialog?: (open: boolean, onClose: () => void) => React.ReactNode;
}

export default function Dashboard({
  name,
  details,
  view,
  setView,
  sort,
  setSort,
  onClick,
  onDelete,
  onExport,
  onImport,
  dialog,
}: DashboardProps) {
  const [dialgoOpen, setDialogOpen] = useState(false);

  const sorted = useMemo(() => sortDetail(details, sort), [details, sort]);

  return (
    <div className="flex flex-col h-full w-full p-10 scrollbar-gutter-stable overflow-y-auto  bg-surface ">
      {/* Header Section (View control, Sort control, Import, and Create.) */}
      <div className="flex-none h-40 w-full grid grid-cols-[50%_50%] bg-light-grey mb-5">
        {/* Header */}
        <div className="grid grid-rows-2 gap-1">
          <div className="content-center pl-5 pt-2">
            <p className="text-4xl text-left">{name}</p>
          </div>
          {/* Layout control */}
          <div className="grid grid-cols-[10%_10%_80%]">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (view !== "Card") {
                  setView("Card");
                }
              }}
            >
              <LayoutGrid className={`${view === "Card" ? "bg-white" : ""}`} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (view !== "List") {
                  setView("List");
                }
              }}
            >
              <TextAlignJustify
                className={`${view === "List" ? "bg-white" : ""}`}
              />
            </button>
            {/* Sort control */}
            <Select
              value={sort}
              onValueChange={(v) => setSort(v as SortOption)}
            >
              <SelectTrigger className="w-full max-w-50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectGroup>
                  {sortOptions.map((sort) => (
                    <SelectItem key={sort.value} value={sort.value}>
                      {sort.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
        {/* Creat Button */}
        <div className="flex items-center justify-end px-8">
          <Button className="w-50 max-w-50" onClick={() => setDialogOpen(true)}>
            + {name}
          </Button>
        </div>
      </div>

      {/* Detail Section (Card or List) */}
      <div className="w-full h-auto">
        {sorted.length === 0 ? (
          <Empty />
        ) : view === "Card" ? (
          <CardLayout
            details={sorted}
            onClick={onClick}
            onDelete={onDelete}
            onExport={onExport}
          />
        ) : (
          <ListLayout
            details={sorted}
            onClick={onClick}
            onDelete={onDelete}
            onExport={onExport}
          />
        )}
      </div>

      {/* Dialog Section */}
      {dialog?.(dialgoOpen, () => {
        setDialogOpen(false);
      })}
    </div>
  );
}
