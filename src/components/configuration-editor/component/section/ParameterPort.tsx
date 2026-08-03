"use client";

import KatexSymbol from "@/components/katex/KatexSymbol";
import KatexUnit from "@/components/katex/KatexUnit";
import {
  isStarterComponent,
  isTerminatorComponent,
  isTransformComponent,
} from "@/core/entities/configuration/component/ComponentGuards";
import { Parameter } from "@/core/entities/configuration/parameter/Parameter";
import { UnitRegistry } from "@/core/entities/unit/UnitRegistry";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useConfigurationEditorStore } from "@/stores/editor/useConfigurationEditor";
import { Trash2 } from "lucide-react";
import CreateLocalParameterDialog from "../dialog/local-parameter/CreateLocalParameter";
import { useState } from "react";
import { Port } from "@/core/entities/configuration/component/port/Port";
import {
  isComputationalBidirectionalPort,
  isComputationalInputPort,
} from "@/core/entities/configuration/component/port/ComputationalPort/ComputationalGuards";
import StarterCreatePortDialog from "../dialog/port/StarterCreatePortDialog";
import TerminatorCreatePortDialog from "../dialog/port/TerminatorCreatePortDialog";
import TransformCreatePortDialog from "../dialog/port/TransformCreatePortDialog";

function LocalParameterDetail({
  parameter,
  unitRegistry,
}: {
  parameter: Parameter;
  unitRegistry: UnitRegistry;
}) {
  return (
    <div className="w-full grid grid-cols-[10%_20%_20%_25%_25%] gap-1 items-center mt-3 mb-3 pb-2">
      {/* Delete button */}
      <div className="mx-auto my-auto flex items-center justify-center">
        <button className="opacity-0 hover:opacity-100 text-light-grey hover:text-red-500 cursor-pointer transition-opacity duration-200 p-1 rounded-md">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Parameter symbol */}
      <div className="justify-center items-center">
        <KatexSymbol
          symbol={parameter.symbol}
          className=""
          option={{
            renderParagraph: true,
            className: "text-center text-black font-medium text-xs",
          }}
        />
      </div>

      {/* Parameter name */}
      <div className="">
        <p className="text-center wrap-break-word text-xs text-dark px-2">
          {parameter.name}
        </p>
      </div>

      {/* Parameter variable name */}
      <div className="">
        <p className="text-center wrap-break-word text-xs text-mid font-mono px-2">
          {parameter.variableName}
        </p>
      </div>

      {/* Parameter unit */}
      <div className="justify-center items-center">
        <KatexUnit
          unit={parameter.derivedUnit}
          unitRegistry={unitRegistry}
          className=""
          option={{
            renderParagraph: true,
            className: "text-center text-black text-xs",
          }}
        />
      </div>
    </div>
  );
}

function LocalParameterList() {
  const { configuration, configurationState } = useConfigurationStore();
  const { selectedComponentId } = useConfigurationEditorStore();

  const [openDialog, setOpenDialog] = useState(false);

  const component = configuration
    ?.getComponentRegistry()
    .get(selectedComponentId);
  const isTransform = component ? isTransformComponent(component) : false;

  return (
    <div className="w-full h-full flex items-center justify-center p-5">
      {component && configuration ? (
        <div className="w-full h-full flex items-center justify-center">
          {isTransform ? (
            <div className="h-full w-full">
              <div className="w-full flex justify-between items-center mb-4 pb-2 border-b border-pale">
                <span className="text-base font-bold text-black">
                  Local Parameter
                </span>
                <button
                  onClick={() => {
                    setOpenDialog(true);
                  }}
                  className="px-3 py-1 text-xs font-medium rounded-md bg-black text-white hover:bg-dark cursor-pointer transition-colors shadow-sm"
                >
                  + Add
                </button>
              </div>
              {isTransformComponent(component) ? (
                <div className="w-full h-80 overflow-y-auto overflow-x-hidden scrollbar-gutter-stable pr-10">
                  {component.getLocalParameters().map((parameter) => (
                    <LocalParameterDetail
                      key={parameter.id}
                      parameter={parameter}
                      unitRegistry={configuration.getUnitRegistry()}
                    />
                  ))}
                </div>
              ) : (
                <></>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-6 text-center rounded-xl border border-dashed border-light-grey bg-surface/50 w-full h-full">
              <p className="text-xs font-medium text-mid">
                Local parameters are only available on Transform components.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-6 text-center rounded-xl border border-dashed border-light-grey bg-surface/50 w-full h-full">
          <p className="text-sm font-medium text-mid">
            Select a component to view local parameters.
          </p>
        </div>
      )}
      <CreateLocalParameterDialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
        }}
      />
    </div>
  );
}

function PortDetail({ port }: { port: Port }) {
  const { selectedPortId, setSelectedPortId } = useConfigurationEditorStore();

  return (
    <div className="w-full grid grid-cols-[5%_30%_40%_30%] gap-1 items-center mt-3 mb-3  pb-2">
      {/* Delete button */}
      <div className="mx-auto my-auto flex items-center justify-center">
        <button className="opacity-0 hover:opacity-100 text-light-grey hover:text-red-500 cursor-pointer transition-opacity duration-200 p-1 rounded-md">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Port Type */}
      <div className="w-full">
        <p className="text-center wrap-break-word text-xs text-mid px-2 font-medium">
          {port.type}
        </p>
      </div>

      {/* Port Name */}
      <div
        className=""
        onClick={() => {
          setSelectedPortId(port.id);
        }}
      >
        <p
          className={`text-center wrap-break-word text-xs px-2 cursor-pointer transition-colors ${
            selectedPortId === port.id
              ? "font-bold text-black"
              : "text-dark hover:text-black"
          }`}
        >
          {port.name}
        </p>
      </div>

      {/* Port Variable Name */}
      <div className="">
        <p className="text-center wrap-break-word text-xs text-mid font-mono px-2">
          {isComputationalInputPort(port)
            ? `[${port.variableName}]`
            : isComputationalBidirectionalPort(port)
              ? `[${port.variableName}]`
              : ""}
        </p>
      </div>
    </div>
  );
}

function PortList() {
  const { configuration } = useConfigurationStore();
  const { selectedComponentId } = useConfigurationEditorStore();

  const component = configuration
    ?.getComponentRegistry()
    .get(selectedComponentId);

  const [openDialog, setOpenDialog] = useState(false);

  return (
    <div className="w-full h-full flex items-center justify-center p-5 select-none">
      {component && configuration ? (
        <div className="w-full h-full flex flex-col">
          {/* Header Bar */}
          <div className="w-full flex justify-between items-center mb-4 pb-2 border-b border-pale">
            <span className="text-base font-bold text-black">Port</span>
            <button
              onClick={() => {
                setOpenDialog(true);
              }}
              className="px-3 py-1 text-xs font-medium rounded-md bg-black text-white hover:bg-dark cursor-pointer transition-colors shadow-sm"
            >
              + Add
            </button>
          </div>

          {/* Port List Container */}
          <div className="h-84 overflow-y-auto overflow-x-hidden scrollbar-gutter-stable pr-6 space-y-2">
            {component.getPorts().map((port) => (
              <PortDetail key={port.id} port={port} />
            ))}
          </div>

          {/* Conditional Port Dialogs */}
          {isStarterComponent(component) && (
            <StarterCreatePortDialog
              open={openDialog}
              onClose={() => {
                setOpenDialog(false);
              }}
            />
          )}
          {isTransformComponent(component) && (
            <TransformCreatePortDialog
              open={openDialog}
              onClose={() => {
                setOpenDialog(false);
              }}
            />
          )}
          {isTerminatorComponent(component) && (
            <TerminatorCreatePortDialog
              open={openDialog}
              onClose={() => {
                setOpenDialog(false);
              }}
            />
          )}
        </div>
      ) : (
        /* Empty State Container */
        <div className="flex flex-col items-center justify-center p-6 text-center rounded-xl border border-dashed border-light-grey bg-surface/50 w-full h-full">
          <p className="text-sm font-medium text-mid">
            Select a component to view ports.
          </p>
        </div>
      )}
    </div>
  );
}

export default function ParameterPort() {
  return (
    <div className="w-full h-full flex flex-col gap-2 overflow-y">
      <div className="flex-none w-full h-104 rounded-xl bg-white shadow-xl">
        <LocalParameterList />
      </div>
      <div className="flex-none w-full h-104 rounded-xl bg-white shadow-xl">
        <PortList />
      </div>
    </div>
  );
}
