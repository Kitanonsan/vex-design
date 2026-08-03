"use client";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useConfigurationEditorStore } from "@/stores/editor/useConfigurationEditor";
import React, { useState } from "react";
import CreateComponentDialog from "../dialog/component/CreateComponentDialog";
import { Plus, ChevronDown, ChevronRight, CirclePlus } from "lucide-react";

export default function ComponentList() {
  const { configuration, configurationState } = useConfigurationStore();
  const { selectedComponentId, setSelectedComponentId } =
    useConfigurationEditorStore();

  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const toggleGroup = (group: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(group) ? next.delete(group) : next.add(group);
      return next;
    });
  };

  const [openCreate, setOpenCreate] = useState(false);

  return (
    <div className="h-full w-full bg-white p-3 rounded-xl border border-pale shadow-sm select-none">
      {/* Header */}
      <div className="flex h-10 justify-between mb-2 px-1 items-center border-b border-light-grey">
        <span className="font-bold text-black text-base">Component</span>
        <div className="flex-1 flex items-center justify-end">
          <button
            onClick={() => {
              setOpenCreate(true);
            }}
            className="px-3 py-1 text-xs font-medium rounded-md bg-black text-white hover:bg-dark cursor-pointer transition-colors shadow-sm"
          >
            + Add
          </button>
        </div>
      </div>

      {/* Component List */}
      <div className="h-190 w-full overflow-y-auto scrollbar-gutter-stable pr-4">
        {/* Starter Component */}
        <div className="my-2">
          <div>
            <div
              onClick={() => toggleGroup("Starter")}
              className="cursor-pointer font-bold text-black hover:text-dark flex items-center justify-between py-1"
            >
              <span>Starter</span>
              {collapsed.has("Starter") ? (
                <ChevronRight className="w-4 h-4 text-grey" />
              ) : (
                <ChevronDown className="w-4 h-4 text-grey" />
              )}
            </div>
          </div>
          <div>
            {!collapsed.has("Starter") &&
              configuration
                ?.getComponentRegistry()
                .getStarterComponents()
                .map((c) => (
                  <div
                    key={c.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedComponentId(c.id);
                    }}
                  >
                    <p
                      className={`cursor-pointer wrap-break-word py-0.5 transition-colors ${
                        selectedComponentId === c.id
                          ? "font-bold text-black"
                          : "text-mid hover:text-dark"
                      }`}
                    >
                      {c.name}
                    </p>
                  </div>
                ))}
          </div>
        </div>

        {/* Transform Component */}
        <div className="my-2">
          <div>
            <div
              onClick={() => toggleGroup("Transform")}
              className="cursor-pointer font-bold text-black hover:text-dark flex items-center justify-between py-1"
            >
              <span>Transform</span>
              {collapsed.has("Transform") ? (
                <ChevronRight className="w-4 h-4 text-grey" />
              ) : (
                <ChevronDown className="w-4 h-4 text-grey" />
              )}
            </div>
          </div>
          <div>
            {!collapsed.has("Transform") &&
              configuration
                ?.getComponentRegistry()
                .getTransformComponents()
                .map((c) => (
                  <div
                    key={c.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedComponentId(c.id);
                    }}
                  >
                    <p
                      className={`cursor-pointer wrap-break-word py-0.5 transition-colors ${
                        selectedComponentId === c.id
                          ? "font-bold text-black"
                          : "text-mid hover:text-dark"
                      }`}
                    >
                      {c.name}
                    </p>
                  </div>
                ))}
          </div>
        </div>

        {/* Terminator Component */}
        <div className="my-2">
          <div>
            <div
              onClick={() => toggleGroup("Terminator")}
              className="cursor-pointer font-bold text-black hover:text-dark flex items-center justify-between py-1"
            >
              <span>Terminator</span>
              {collapsed.has("Terminator") ? (
                <ChevronRight className="w-4 h-4 text-grey" />
              ) : (
                <ChevronDown className="w-4 h-4 text-grey" />
              )}
            </div>
            <div>
              {!collapsed.has("Terminator") &&
                configuration
                  ?.getComponentRegistry()
                  .getTerminatorComponents()
                  .map((c) => (
                    <div
                      key={c.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedComponentId(c.id);
                      }}
                    >
                      <p
                        className={`cursor-pointer wrap-break-word py-0.5 transition-colors ${
                          selectedComponentId === c.id
                            ? "font-bold text-black"
                            : "text-mid hover:text-dark"
                        }`}
                      >
                        {c.name}
                      </p>
                    </div>
                  ))}
            </div>
          </div>
        </div>
      </div>

      <CreateComponentDialog
        open={openCreate}
        onClose={() => {
          setOpenCreate(false);
        }}
      />
    </div>
  );
}
