"use client";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useConfigurationEditorStore } from "@/stores/editor/useConfigurationEditor";
import React, { useState } from "react";
import CreateComponentDialog from "../dialog/component/CreateComponentDialog";
import { Plus } from "lucide-react";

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
    <div className="h-full w-full">
      <div className="justify-between">
        <span>Component</span>
        <button
          onClick={() => {
            setOpenCreate(true);
          }}
        >
          <Plus />
        </button>
      </div>
      <div className="h-190 w-full overflow-y-auto scrollbar-gutter-stable pr-4 bg-amber-50 ">
        {/* Stater Component */}
        <div className="my-2">
          <div>
            <span
              onClick={() => {
                toggleGroup("Starter");
              }}
              className="cursor-pointer"
            >
              Starter
            </span>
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
                      className={`cursor-pointer wrap-break-word ${selectedComponentId === c.id ? "font-bold" : ""}`}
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
            <span
              onClick={() => {
                toggleGroup("Transform");
              }}
              className="cursor-pointer "
            >
              Transform
            </span>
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
                      className={`cursor-pointer wrap-break-word ${selectedComponentId === c.id ? "font-bold" : ""}`}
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
            <span
              onClick={() => toggleGroup("Terminator")}
              className="cursor-pointer"
            >
              Terminator
            </span>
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
                        className={`cursor-pointer wrap-break-word ${selectedComponentId === c.id ? "font-bold" : ""}`}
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
