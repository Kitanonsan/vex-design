"use client";
import React, { useMemo, useState } from "react";
import {
  CirclePlus,
  Trash,
  Trash2,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { Dimension } from "@/core/entities/dimension/Dimension";
import KatexSymbol from "@/components/katex/KatexSymbol";
import CreateDimensionDialog from "./dialog/create-dialog/CreateDimensionDialog";
import { Unit } from "@/core/entities/unit/Unit";
import { UnitRegistry } from "@/core/entities/unit/UnitRegistry";
import { DimensionRegistry } from "@/core/entities/dimension/DimensionRegistry";
import KatexDimensionFormula, {
  createKatexDimensionFormula,
} from "@/components/katex/KatexDimensionFormula";
import CreateUnitDialog from "./dialog/create-dialog/CreateUnitDialog";
import { Parameter } from "@/core/entities/configuration/parameter/Parameter";
import KatexUnit from "@/components/katex/KatexUnit";
import { ParameterRegistry } from "@/core/entities/configuration/parameter/ParameterRegistry";
import CreateParameterDialog from "./dialog/create-dialog/CreateParameterDialog";
import DeleteDimensionDialog from "./dialog/delete-dialog/DeleteDimensionDialog";
import DeleteUnitDialog from "./dialog/delete-dialog/DeleteUnitDialog";
import DeleteParameterDialog from "./dialog/delete-dialog/DeleteParameterDialog";

function SectionHeader({
  name,
  dialog,
}: {
  name: string;
  dialog?: (open: boolean, onClose: () => void) => React.ReactNode;
}) {
  const [openDialog, setOpenDialog] = useState(false);

  return (
    <div className="flex flex-row h-16 w-full justify-between items-center px-4 bg-white border-b border-pale select-none">
      {/* Section name */}
      <div className="flex-1 flex items-center">
        <p className="text-base font-semibold text-black tracking-wide">
          {name}
        </p>
      </div>

      {/* Create button */}
      <div className="flex-1 flex items-center justify-end">
        <button
          onClick={() => {
            setOpenDialog(true);
          }}
          className="px-3 py-1 text-xs font-medium rounded-md bg-black text-white hover:bg-dark cursor-pointer transition-colors shadow-sm"
        >
          + Add
        </button>
      </div>

      {/* Create dialog */}
      {dialog?.(openDialog, () => {
        setOpenDialog(false);
      })}
    </div>
  );
}

function DimensionDetail({
  dimension,
  onDelete,
}: {
  dimension: Dimension;
  onDelete: () => void;
}) {
  return (
    <div className="w-full grid grid-cols-[10%_45%_45%] gap-2 items-center mt-3 mb-3 select-none">
      {/* Delete button */}
      <div className="mx-auto my-auto">
        <button
          onClick={() => onDelete()}
          className="opacity-0 hover:opacity-100 text-light-grey hover:text-red-500 hover:bg-red-50 cursor-pointer transition-all duration-200 p-1 rounded-md"
        >
          <Trash2 className="font-bold" />
        </button>
      </div>

      {/* Dimension symbol */}
      <div className="items-center">
        <KatexSymbol
          symbol={dimension.symbol}
          className=""
          option={{
            renderParagraph: true,
            className: "text-center bg-white",
          }}
        />
      </div>

      {/* Dimension name */}
      <div className="">
        <p className="text-center text-sm font-bold text-black wrap-break-word px-2">
          {dimension.name}
        </p>
      </div>
    </div>
  );
}

function DimensionList({
  dimensionRegistry,
}: {
  dimensionRegistry: DimensionRegistry;
}) {
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [dimensionToDelete, setDimensionToDelete] = useState<{
    dimensionId: string;
    dimensionName: string;
  }>({ dimensionId: "", dimensionName: "" });

  const openDialog = (dimensionId: string, dimensionName: string) => {
    setDimensionToDelete({ dimensionId, dimensionName });
    setOpenDeleteDialog(true);
  };

  const closeDialog = () => {
    setDimensionToDelete({ dimensionId: "", dimensionName: "" });
    setOpenDeleteDialog(false);
  };

  return (
    <div className="h-190 w-full overflow-x-hidden scrollbar-gutter-stable overflow-y-auto pr-4">
      {dimensionRegistry.getDimensions().map((dimension) => (
        <DimensionDetail
          key={dimension.id}
          dimension={dimension}
          onDelete={() => {
            openDialog(dimension.id, dimension.name);
          }}
        />
      ))}

      <DeleteDimensionDialog
        open={openDeleteDialog}
        onClose={() => {
          closeDialog();
        }}
        dimensionId={dimensionToDelete.dimensionId}
        dimensionName={dimensionToDelete.dimensionName}
      />
    </div>
  );
}

function UnitDetail({ unit, onDelete }: { unit: Unit; onDelete: () => void }) {
  return (
    <div className="w-full grid grid-cols-[5%_30%_30%_25%_10%] gap-1 items-center mt-3 mb-3 pr-8">
      {/* Delete button */}
      <div className="mx-auto my-auto">
        <button
          onClick={() => {
            onDelete();
          }}
          className="opacity-0 hover:opacity-100 text-light-grey hover:text-red-500 hover:bg-red-50 cursor-pointer transition-all duration-200 p-1 rounded-md"
        >
          <Trash2 className="font-bold" />
        </button>
      </div>

      {/* Unit symbol */}
      <div className="items-center">
        <KatexSymbol
          symbol={unit.symbol}
          className=""
          option={{
            renderParagraph: true,
            className: "text-center bg-white",
          }}
        />
      </div>

      {/* Unit name */}
      <div className="">
        <p className="text-center text-sm font-bold text-black wrap-break-word px-2 ">
          {unit.name}
        </p>
      </div>

      {/* Unit conversion factor*/}
      <div className="">
        <p className="text-center text-sm text-black wrap-break-word px-2 ">
          {unit.conversionFactor}
        </p>
      </div>

      {/* Unit prefixable property */}
      <div className="">
        <p
          className={`text-center text-xs px-2 py-0.5 rounded-full font-medium ${
            unit.isPrefixable ? "text-green-400 bg-gray-50" : "text-grey"
          }`}
        >
          {unit.isPrefixable ? "Yes" : "No"}
        </p>
      </div>
    </div>
  );
}

function UnitList({
  unitRegistry,
  dimensionRegistry,
}: {
  unitRegistry: UnitRegistry;
  dimensionRegistry: DimensionRegistry;
}) {
  const { configuration, configurationState } = useConfigurationStore();

  const unitsGroupByDimension = useMemo(() => {
    const groupMap = new Map<string, { units: Unit[] }>();
    for (const unit of unitRegistry.getUnits()) {
      const dimensionFormula = createKatexDimensionFormula(
        unit.derivedDimension,
        dimensionRegistry,
      );
      if (!groupMap.has(dimensionFormula)) {
        groupMap.set(dimensionFormula, { units: [unit] });
      } else {
        groupMap.get(dimensionFormula)!.units.push(unit);
      }
    }
    return Array.from(groupMap.entries()).sort(
      ([a, groupAUnits], [b, groupBUnits]) => {
        if (a === "\\text{Dimensionless}") return -1;
        if (b === "\\text{Dimensionless}") return 1;
        return a.length - b.length;
      },
    );
  }, [configurationState]);

  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const toggleGroup = (group: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(group) ? next.delete(group) : next.add(group);
      return next;
    });
  };

  //Delete Unit Dialog
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [unitToDelete, setUnitToDelete] = useState<{
    unitId: string;
    unitName: string;
  }>({ unitId: "", unitName: "" });

  const openDeleteUnitDialog = (unitId: string, unitName: string) => {
    setUnitToDelete({ unitId, unitName });
    setOpenDeleteDialog(true);
  };

  const closeDeleteUnitDialog = () => {
    setOpenDeleteDialog(false);
    setUnitToDelete({ unitId: "", unitName: "" });
  };

  return (
    <div className="h-190 w-full overflow-x-hidden scrollbar-gutter-stable overflow-y-auto select-none space-y-3">
      {unitsGroupByDimension.map(([group, units]) => {
        const isCollapsed = collapsed.has(group);
        return (
          <div key={group} className="w-full">
            {/* Accordion Header */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                toggleGroup(group);
              }}
              className="grid grid-cols-[95%_5%] w-full items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-surface transition-colors"
            >
              <KatexDimensionFormula
                dimensionFormula={group}
                option={{
                  renderParagraph: true,
                  className: "font-bold text-black text-base",
                }}
              />
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4 text-grey" />
              ) : (
                <ChevronDown className="w-4 h-4 text-grey" />
              )}
            </div>

            {/* Unit Details List */}
            {!isCollapsed && (
              <div className="pt-1 space-y-1">
                {units.units.map((unit) => (
                  <UnitDetail
                    key={unit.id}
                    unit={unit}
                    onDelete={() => {
                      openDeleteUnitDialog(unit.id, unit.name);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}

      <DeleteUnitDialog
        open={openDeleteDialog}
        onClose={() => {
          closeDeleteUnitDialog();
        }}
        unitId={unitToDelete.unitId}
        unitName={unitToDelete.unitName}
      />
    </div>
  );
}

function ParameterDetail({
  parameter,
  unitRegistry,
  onDelete,
}: {
  parameter: Parameter;
  unitRegistry: UnitRegistry;
  onDelete: () => void;
}) {
  return (
    <div className="w-full grid grid-cols-[5%_10%_20%_20%_25%_20%] gap-1 items-center mt-3 mb-3 pr-8">
      {/* Delete button */}
      <div className="mx-auto my-auto">
        <button
          onClick={() => {
            onDelete();
          }}
          className="opacity-0 hover:opacity-100 text-light-grey hover:text-red-500 hover:bg-red-50 cursor-pointer transition-all duration-200 p-1 rounded-md"
        >
          <Trash2 className="font-bold" />
        </button>
      </div>

      {/* Parameter symbol */}
      <div className="items-center">
        <KatexSymbol
          symbol={parameter.symbol}
          className=""
          option={{
            renderParagraph: true,
            className: "text-center bg-white",
          }}
        />
      </div>

      {/* Parameter name */}
      <div className="">
        <p className="text-center text-sm text-black font-bold wrap-break-word px-2">
          {parameter.name}
        </p>
      </div>

      {/* Parameter variable name*/}
      <div className="">
        <p className="text-center text-sm text-dark font-mono wrap-break-word px-2">
          {parameter.variableName}
        </p>
      </div>

      {/* Parameter description*/}
      <div className="">
        <p className="text-center text-xs text-mid wrap-break-word px-2">
          {parameter.getDescription()}
        </p>
      </div>

      {/* Parameter unit */}
      <div className="items-center">
        <KatexUnit
          unit={parameter.derivedUnit}
          unitRegistry={unitRegistry}
          className=""
          option={{
            renderParagraph: true,
            className: "text-center bg-white",
          }}
        />
      </div>
    </div>
  );
}

function ParameterList({
  parameterRegistry,
  unitRegistry,
}: {
  parameterRegistry: ParameterRegistry;
  unitRegistry: UnitRegistry;
}) {
  const { configuration, configurationState } = useConfigurationStore();

  const parametersGroup = useMemo(() => {
    const groupMap = new Map<string, { parameters: Parameter[] }>();
    for (const parameter of parameterRegistry.getParameters()) {
      if (!groupMap.has(parameter.group)) {
        groupMap.set(parameter.group, { parameters: [parameter] });
      } else {
        groupMap.get(parameter.group)!.parameters.push(parameter);
      }
    }
    return Array.from(groupMap.entries()).sort(
      ([a, parameterA], [b, parameterB]) => {
        if (a === "Unassigned") return -1;
        if (b === "Unassigned") return 1;
        return a.length - b.length;
      },
    );
  }, [configurationState]);

  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const toggleGroup = (group: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(group) ? next.delete(group) : next.add(group);
      return next;
    });
  };

  //Delete Parameter Dialog
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [parameterToDelete, setParameterToDelete] = useState<{
    parameterId: string;
    parameterName: string;
  }>({ parameterId: "", parameterName: "" });

  const openDeleteParameterDialog = (
    parameterId: string,
    parameterName: string,
  ) => {
    setParameterToDelete({ parameterId, parameterName });
    setOpenDeleteDialog(true);
  };

  const closeDeleteParameterDialog = () => {
    setOpenDeleteDialog(false);
    setParameterToDelete({ parameterId: "", parameterName: "" });
  };

  return (
    <div className="h-190 w-full overflow-y-auto overflow-x-hidden scrollbar-gutter-stable  select-none space-y-3">
      {parametersGroup.map(([group, parameters]) => {
        const isCollapsed = collapsed.has(group);
        return (
          <div key={group} className="w-full">
            {/* Accordion Header */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                toggleGroup(group);
              }}
              className="grid grid-cols-[95%_5%] items-center p-2 rounded-lg cursor-pointer hover:bg-surface transition-colors"
            >
              <p className="font-semibold text-black text-base wrap-break-word">
                {group}
              </p>
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4 text-grey" />
              ) : (
                <ChevronDown className="w-4 h-4 text-grey" />
              )}
            </div>

            {/* Parameter Details List */}
            {!isCollapsed && (
              <div className="pt-1 space-y-1">
                {parameters.parameters.map((parameter) => (
                  <ParameterDetail
                    key={parameter.id}
                    parameter={parameter}
                    unitRegistry={unitRegistry}
                    onDelete={() => {
                      openDeleteParameterDialog(parameter.id, parameter.name);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}

      <DeleteParameterDialog
        open={openDeleteDialog}
        onClose={() => {
          closeDeleteParameterDialog();
        }}
        parameterId={parameterToDelete.parameterId}
        parameterName={parameterToDelete.parameterName}
      />
    </div>
  );
}

export default function ParameterContent() {
  const { configuration, configurationState } = useConfigurationStore();

  return (
    <div className="h-full w-full flex flex-row gap-5">
      {/* Dimension section */}
      <div className="flex-1 h-full w-full rounded-xl bg-white overflow-hidden shadow-md p-2">
        <div className="flex flex-col h-full w-full">
          {/* Header */}
          <SectionHeader
            name="Dimension"
            dialog={(open, onClose) => (
              <CreateDimensionDialog open={open} onClose={onClose} />
            )}
          />
          {/* List */}
          <div className="flex-1 w-full h-full p-2 ">
            {configuration ? (
              <DimensionList
                dimensionRegistry={configuration.getDimensionRegistry()}
              />
            ) : (
              <></>
            )}
          </div>
        </div>
      </div>

      {/* Unit section */}
      <div className="flex-2 h-full w-full rounded-xl bg-white overflow-hidden shadow-md p-2">
        <div className="flex flex-col h-full w-full">
          {/* Header */}
          <SectionHeader
            name="Unit"
            dialog={(open, onClose) => (
              <CreateUnitDialog open={open} onClose={onClose} />
            )}
          />
          {/* List */}
          <div className="flex-1 w-full h-full p-2">
            {configuration ? (
              <UnitList
                unitRegistry={configuration.getUnitRegistry()}
                dimensionRegistry={configuration.getDimensionRegistry()}
              />
            ) : (
              <></>
            )}
          </div>
        </div>
      </div>

      {/* Parameter section */}
      <div className="flex-2 h-full w-full rounded-xl bg-white overflow-hidden shadow-md p-2">
        <div className="flex flex-col h-full w-full">
          {/* Parameter header */}
          <SectionHeader
            name="Parameter"
            dialog={(open, onClose) => (
              <CreateParameterDialog open={open} onClose={onClose} />
            )}
          />
          {/* Parameter list*/}
          <div className="flex-1 w-full h-auto p-2">
            {configuration ? (
              <ParameterList
                parameterRegistry={configuration.getParameterRegistry()}
                unitRegistry={configuration.getUnitRegistry()}
              />
            ) : (
              <></>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
