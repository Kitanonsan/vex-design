import ConditionStatement from "@/components/code-mirror/ConditionStatement";
import ParameterExpression from "@/components/code-mirror/ParameterExpression";
import { isTransformComponent } from "@/core/entities/configuration/component/ComponentGuards";
import {
  hasVariableName,
  isComputationalBidirectionalPort,
  isComputationalInputPort,
  isComputationalOutputPort,
  isExpressionPort,
} from "@/core/entities/configuration/component/port/ComputationalPort/ComputationalGuards";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useConfigurationEditorStore } from "@/stores/editor/useConfigurationEditor";
import { Plus, Trash, Trash2 } from "lucide-react";
import React, { useState } from "react";
import AddRequiredPortDialog from "../dialog/expression/AddRequiredPortDialog";

function DefaultExpression() {}

function ConditionalExpression() {}

function ExpressionSection() {
  const {
    configuration,
    transformUpdateDefaultExpression,
    transformAddConditionalExpression,
    transformDeleteConditionalExpression,
    transformUpdateConditionalGuard,
    transformUpdateConditionalExpression,
    transformDeleteRequiredPort,
    configurationState,
  } = useConfigurationStore();
  const { selectedComponentId, selectedPortId } = useConfigurationEditorStore();

  const [openRequirePort, setOpenRequiredPort] = useState(false);

  const component = configuration
    ?.getComponentRegistry()
    .get(selectedComponentId);

  const isTransform = component ? isTransformComponent(component) : false;

  const port = component ? component.getPort(selectedPortId) : null;

  const hasExpression = port ? isExpressionPort(port) : false;

  const requirePortVariableNames = port
    ? isExpressionPort(port)
      ? port
          .getRequiredPortIds()
          .map((required) =>
            component
              ? component.getPort(required)
                ? hasVariableName(port)
                  ? port.variableName
                  : ""
                : ""
              : "",
          )
          .filter((variableName) => variableName !== "")
      : []
    : [];

  const renderExpressionContent = () => {
    if (!configuration || !component) {
      return (
        <div className="flex flex-col items-center justify-center p-6 text-center rounded-xl border border-dashed border-light-grey bg-surface/50 w-full h-full">
          <p className="text-sm font-medium text-mid">
            Select a component to view expression.
          </p>
        </div>
      );
    }

    if (!isTransform) {
      return (
        <div className="flex flex-col items-center justify-center p-6 text-center rounded-xl border border-dashed border-light-grey bg-surface/50 w-full h-full">
          <p className="text-sm font-medium text-mid">
            Expressions are only available on Transform components.
          </p>
        </div>
      );
    }

    if (!port) {
      return (
        <div className="flex flex-col items-center justify-center p-6 text-center rounded-xl border border-dashed border-light-grey bg-surface/50 w-full h-full">
          <p className="text-sm font-medium text-mid">
            Select a port to view expression.
          </p>
        </div>
      );
    }

    if (!hasExpression) {
      return (
        <div className="flex flex-col items-center justify-center p-6 text-center rounded-xl border border-dashed border-light-grey bg-surface/50 w-full h-full">
          <p className="text-sm font-medium text-mid">
            Expressions are only available on Output and Bidirectional ports.
          </p>
        </div>
      );
    }

    return (
      <div className="w-full h-full flex flex-col select-none">
        {/* Header Section */}
        <div className="h-auto w-full pb-3 mb-4 border-b border-pale flex items-center gap-2">
          <span className="text-sm font-semibold text-mid">Port:</span>
          <span className="text-sm font-bold text-black bg-surface border border-pale px-2.5 py-0.5 rounded-md">
            {port.name}
          </span>
        </div>

        {isExpressionPort(port) && (
          <div className="h-120 w-full overflow-y-auto overflow-x-hidden scrollbar-gutter-stable pr-2 space-y-6">
            {/* Required Ports Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-black uppercase tracking-wider">
                  Required Ports
                </span>
                <button
                  onClick={() => {
                    setOpenRequiredPort(true);
                  }}
                  className="p-1 rounded-md border border-light-grey bg-white text-dark hover:bg-surface transition-colors cursor-pointer shadow-xs"
                  title="Add Required Port"
                >
                  <Plus className="w-3.5 h-3.5 text-black" />
                </button>
              </div>

              {/* Required Ports List */}
              <div className="w-full space-y-1.5">
                {port.getRequiredPortIds().map((required) => (
                  <div
                    key={required}
                    className="grid grid-cols-[8%_46%_46%] items-center justify-center p-2 rounded-lg bg-surface/50 border border-pale hover:border-light-grey transition-colors"
                  >
                    <button
                      onClick={() => {
                        transformDeleteRequiredPort(
                          selectedComponentId,
                          selectedPortId,
                          required,
                        );
                      }}
                      className="flex items-center justify-center text-light-grey hover:text-red-500 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <p className="wrap-break-word text-xs font-mono text-dark font-bold text-center">
                      {component.getPort(required)?.name}
                    </p>

                    <p className="wrap-break-word text-xs font-mono text-dark text-center">
                      [
                      {port
                        ? isComputationalInputPort(port) ||
                          isComputationalBidirectionalPort(port)
                          ? port.variableName
                          : ""
                        : ""}
                      ]
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Default Expression Section */}
            <div className="w-full flex flex-col space-y-2">
              <div className="pb-1">
                <p className="text-xs font-bold text-black uppercase tracking-wider">
                  Default Expression
                </p>
              </div>
              <div className="space-y-2">
                {port
                  .getDefaultExpression()
                  .map(([parameterId, expression]) => (
                    <ParameterExpression
                      key={parameterId}
                      parameterSymbol={
                        configuration.getParameterRegistry().get(parameterId)
                          ?.symbol ?? ""
                      }
                      parameterVariableName={
                        configuration.getParameterRegistry().get(parameterId)
                          ?.variableName ?? ""
                      }
                      expression={expression}
                      setExpression={(value) => {
                        transformUpdateDefaultExpression(
                          component.id,
                          port.id,
                          parameterId,
                          value,
                        );
                      }}
                      parameterVariables={configuration
                        .getParameterRegistry()
                        .getParameters()
                        .map((p) => p.variableName)}
                      portVariables={requirePortVariableNames}
                      fontSize="14px"
                    />
                  ))}
              </div>
            </div>

            {/* Conditional Expressions Section */}
            <div className="w-full flex flex-col space-y-3">
              {port
                .getConditionalExpression()
                .map(([condition, expressions], index) => (
                  <div
                    key={index}
                    className="p-4 rounded-xl border border-pale bg-surface/30 space-y-3"
                  >
                    {/* Conditional Header Line */}
                    <div className="grid grid-cols-[8%_12%_80%] items-center gap-1 border-b border-pale pb-2">
                      <button
                        onClick={() => {
                          transformDeleteConditionalExpression(
                            component.id,
                            port.id,
                            index,
                          );
                        }}
                        className="flex items-center justify-center text-light-grey hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-semibold text-mid text-center">
                        [{index}] if
                      </span>
                      <ConditionStatement
                        expression={condition}
                        setExpression={(value) => {
                          transformUpdateConditionalGuard(
                            component.id,
                            port.id,
                            index,
                            value,
                          );
                        }}
                        parameterVariables={configuration
                          .getParameterRegistry()
                          .getParameters()
                          .map((p) => p.variableName)}
                        portVariables={requirePortVariableNames}
                        fontSize="14px"
                      />
                    </div>

                    {/* Expressions List */}
                    <div className="space-y-2 pl-2">
                      {expressions.map(([parameterId, expression]) => (
                        <ParameterExpression
                          key={parameterId}
                          parameterSymbol={
                            configuration
                              .getParameterRegistry()
                              .get(parameterId)?.symbol ?? ""
                          }
                          parameterVariableName={
                            configuration
                              .getParameterRegistry()
                              .get(parameterId)?.variableName ?? ""
                          }
                          expression={expression}
                          setExpression={(value) => {
                            transformUpdateConditionalExpression(
                              component.id,
                              port.id,
                              index,
                              parameterId,
                              value,
                            );
                          }}
                          parameterVariables={configuration
                            .getParameterRegistry()
                            .getParameters()
                            .map((p) => p.variableName)}
                          portVariables={requirePortVariableNames}
                          fontSize="14px"
                        />
                      ))}
                    </div>
                  </div>
                ))}
            </div>

            {/* Add Conditional Button */}
            <div className="flex justify-center pt-2 pb-4">
              <button
                onClick={() => {
                  transformAddConditionalExpression(component.id, port.id);
                }}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-light-grey text-dark hover:bg-surface hover:border-black transition-colors cursor-pointer"
              >
                + Add Conditional
              </button>
            </div>
          </div>
        )}
        <AddRequiredPortDialog
          open={openRequirePort}
          onClose={() => {
            setOpenRequiredPort(false);
          }}
        />
      </div>
    );
  };

  return (
    <div className="w-full h-full flex items-center justify-center">
      {renderExpressionContent()}
    </div>
  );
}

export default function ImageExpression() {
  return (
    <div className="w-full h-full flex flex-col gap-2 ">
      <div className="flex-none w-full h-70 rounded-xl bg-white shadow-xl p-5"></div>
      <div className="flex-none w-full h-138 rounded-xl bg-white shadow-xl p-5">
        <ExpressionSection />
      </div>
    </div>
  );
}
