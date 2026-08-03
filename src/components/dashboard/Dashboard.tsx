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
      <div className="flex-none w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-surface border-b border-pale mb-6 select-none">
        {/* Header Title & Controls Group */}
        <div className="flex flex-col gap-4 w-full md:w-auto">
          {/* Section Title */}
          <h1 className="text-2xl font-bold text-black tracking-tight">
            {name}
          </h1>

          {/* Controls Row (Layout + Sort) */}
          <div className="flex items-center gap-3">
            {/* View Toggle Buttons */}
            <div className="flex items-center p-1 bg-white border border-pale rounded-lg shadow-xs">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (view !== "Card") {
                    setView("Card");
                  }
                }}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  view === "Card"
                    ? "bg-black text-white"
                    : "text-mid hover:text-black hover:bg-surface"
                }`}
                title="Card View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (view !== "List") {
                    setView("List");
                  }
                }}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  view === "List"
                    ? "bg-black text-white"
                    : "text-mid hover:text-black hover:bg-surface"
                }`}
                title="List View"
              >
                <TextAlignJustify className="w-4 h-4" />
              </button>
            </div>

            {/* Sort Select Control */}
            <Select
              value={sort}
              onValueChange={(v) => setSort(v as SortOption)}
            >
              <SelectTrigger className="w-48 h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-xs font-medium focus:border-black focus:outline-none transition-colors">
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                position="popper"
                className="bg-white border border-pale rounded-lg shadow-md"
              >
                <SelectGroup>
                  {sortOptions.map((sort) => (
                    <SelectItem
                      key={sort.value}
                      value={sort.value}
                      className="text-xs text-black cursor-pointer hover:bg-surface"
                    >
                      {sort.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Create Button */}
        <div className="flex items-center self-end md:self-center">
          <Button
            onClick={() => setDialogOpen(true)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-black text-white hover:bg-dark cursor-pointer transition-colors shadow-sm"
          >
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
