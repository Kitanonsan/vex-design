"use client";
import React, { useState } from "react";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { isFloat, isInt, isVariableName } from "@/shared/utils/regex/regex";
import { Prefix, prefixItems } from "@/shared/types/prefix/prefix";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Trash2 } from "lucide-react";
import KatexSymbol from "@/components/katex/KatexSymbol";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import KatexUnit from "@/components/katex/KatexUnit";
import CodeMirrorCore from "@/components/code-mirror/CodeMirrorCore";
import ParameterExpression from "@/components/code-mirror/ParameterExpression";

function EdgeExpression() {
  const { configuration, configurationState, updateEdgeExpression } =
    useConfigurationStore();

  return (
    <div className="h-auto w-full">
      {configuration ? (
        <div>
          {configuration
            .getEdgeExpressionEntries()
            .map(({ parameterId, expression }) => (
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
                  updateEdgeExpression(parameterId, value);
                }}
                className="mt-3 mb-3"
                parameterVariables={
                  configuration.getParameterRegistry().get(parameterId)
                    ? [
                        configuration.getParameterRegistry().get(parameterId)!
                          .variableName,
                      ]
                    : undefined
                }
                edgeVariable={configuration.getEdgeVariableName()}
                fontSize="16px"
              />
            ))}
        </div>
      ) : (
        <></>
      )}
    </div>
  );
}

export default function EdgeContent() {
  const {
    configuration,
    configurationState,
    updateEdgeUnit,
    changeEdgeExpressionMode,
    updateEdgeVariableName,
    updateEdgeDefaultValue,
  } = useConfigurationStore();

  // Edge Variable Name
  const [localVariableName, setLocalVariableName] = useState(
    configuration ? configuration.getEdgeVariableName() : "",
  );
  const isLocalVariableNameValid = (localVariableName: string) => {
    return (
      localVariableName !== "" &&
      isVariableName(localVariableName) &&
      (configuration
        ? !configuration
            .getParameterRegistry()
            .getParameters()
            .some((parameter) => parameter.variableName === localVariableName)
        : false)
    );
  };

  // Edge Default Value
  const [localValue, setLocalValue] = useState(
    configuration ? configuration.getEdgeDefaultValue().toString() : "",
  );

  const isLocalValueValid = (localValue: string) => {
    return (
      localValue.length !== 0 &&
      isFloat(localValue) &&
      !Number.isNaN(localValue)
    );
  };

  // Change Edge Derived Unit
  const [derivedUnit, setDerivedUnit] = useState<
    { unitId: string; prefix: Prefix; power: string }[]
  >([]);
  const addDerivedUnitEntry = (unitId: string) => {
    setDerivedUnit([...derivedUnit, { unitId: unitId, prefix: "", power: "" }]);
  };
  const deleteDerivedUnitEntry = (index: number) => {
    setDerivedUnit(derivedUnit.filter((_, i) => i !== index));
  };
  const updatePrefix = (index: number, prefix: Prefix) => {
    const updated = [...derivedUnit];
    updated[index] = { ...updated[index], prefix: prefix };
    setDerivedUnit(updated);
  };
  const updatePower = (index: number, power: string) => {
    const updated = [...derivedUnit];
    updated[index] = { ...updated[index], power: power };
    setDerivedUnit(updated);
  };
  const [openChangeUnit, setOpenChangeUnit] = useState(false);
  const [openSelect, setOpenSelect] = useState(false);
  const [selectUnit, setSelectUnit] = useState("");

  const parsedDerivedUnit = [...derivedUnit].map((unit) => {
    return {
      unitId: unit.unitId,
      prefix: unit.prefix,
      power: parseInt(unit.power, 10),
    };
  });

  const isDerivedUnitValid =
    derivedUnit.every((unit) => isInt(unit.power)) &&
    parsedDerivedUnit.every(
      ({ unitId, prefix, power }) => !Number.isNaN(power) && power !== 0,
    );

  const isFormValid = isDerivedUnitValid;

  const handleClose = () => {
    setDerivedUnit([]);
    setOpenChangeUnit(false);
  };

  const handleSubmit = () => {
    updateEdgeUnit(parsedDerivedUnit);
    handleClose();
  };

  const [code, setCode] = useState("");

  return (
    <>
      <div className="h-full w-full flex flex-col gap-5 items-center">
        {/* Edge settings */}
        <div className="h-90 w-1/2 rounded-xl bg-white border border-pale shadow-sm p-6 flex flex-col items-center">
          {/* Card Header */}
          <div className="w-full pb-3 mb-4 border-b border-pale">
            <p className="font-bold text-black text-base">Edge Properties</p>
          </div>

          {/* Form Fields Container */}
          <div className="h-full w-full max-w-md flex flex-col justify-center">
            <FieldSet className="space-y-3">
              {/* Edge Variable Name */}
              <FieldGroup>
                <Field
                  data-invalid={!isLocalVariableNameValid(localVariableName)}
                >
                  <div className="flex flex-row items-center justify-between gap-4">
                    <FieldContent className="w-1/2">
                      <FieldLabel className="text-sm text-mid font-medium">
                        Edge Variable Name
                      </FieldLabel>
                    </FieldContent>
                    <Input
                      className={`w-50 max-w-50 h-9 px-3 rounded-lg border text-sm transition-colors bg-white text-black ${
                        !isLocalVariableNameValid(localVariableName)
                          ? "border-red-500 focus:ring-red-500"
                          : "border-light-grey focus:border-black"
                      }`}
                      aria-invalid={
                        !isLocalVariableNameValid(localVariableName)
                      }
                      value={localVariableName}
                      onChange={(e) => {
                        setLocalVariableName(e.target.value);
                        if (isLocalVariableNameValid(e.target.value)) {
                          updateEdgeVariableName(e.target.value);
                        }
                      }}
                    />
                  </div>
                </Field>
              </FieldGroup>

              {/* Edge Default Value */}
              <FieldGroup>
                <Field data-invalid={!isLocalValueValid(localValue)}>
                  <div className="flex flex-row items-center justify-between gap-4">
                    <FieldContent className="w-1/2">
                      <FieldLabel className="text-sm text-mid font-medium">
                        Edge Default Value
                      </FieldLabel>
                    </FieldContent>
                    <Input
                      className={`w-50 max-w-50 h-9 px-3 rounded-lg border text-sm transition-colors bg-white text-black ${
                        !isLocalValueValid(localValue)
                          ? "border-red-500 focus:ring-red-500"
                          : "border-light-grey focus:border-black"
                      }`}
                      aria-invalid={!isLocalValueValid(localValue)}
                      value={localValue}
                      onChange={(e) => {
                        setLocalValue(e.target.value);
                        if (isLocalValueValid(e.target.value)) {
                          const parsedLocalValue = parseFloat(e.target.value);
                          updateEdgeDefaultValue(parsedLocalValue);
                        }
                      }}
                    />
                  </div>
                </Field>
              </FieldGroup>

              {/* Edge Unit */}
              <FieldGroup>
                <Field
                  data-invalid={
                    configuration
                      ? configuration.getEdgeUnit().isDimensionlessUnit()
                      : false
                  }
                >
                  <div className="flex flex-row items-center justify-between gap-4">
                    <FieldContent className="w-1/2">
                      <FieldLabel className="text-sm text-mid font-medium">
                        Edge Unit
                      </FieldLabel>
                    </FieldContent>
                    <div
                      className={`flex h-9 w-50 max-w-50 bg-surface hover:bg-pale cursor-pointer border ${
                        configuration?.getEdgeUnit().isDimensionlessUnit()
                          ? "border-red-500"
                          : "border-light-grey"
                      } rounded-lg items-center justify-center transition-colors text-sm text-black`}
                      onClick={() => {
                        setOpenChangeUnit(true);
                      }}
                    >
                      {configuration ? (
                        <KatexUnit
                          unit={configuration.getEdgeUnit()}
                          unitRegistry={configuration.getUnitRegistry()}
                          option={{ renderParagraph: true, className: "" }}
                        />
                      ) : (
                        <div></div>
                      )}
                    </div>
                  </div>
                </Field>
              </FieldGroup>

              {/* Edge Expression Mode */}
              <FieldGroup>
                <Field>
                  <div className="flex flex-row items-center justify-between gap-4">
                    <FieldContent className="w-1/2">
                      <FieldLabel className="text-sm text-mid font-medium">
                        Edge Expression Mode
                      </FieldLabel>
                    </FieldContent>
                    <Select
                      value={configuration?.getEdgeExpressionMode()}
                      onValueChange={(value) => {
                        changeEdgeExpressionMode(
                          value as "Transform" | "Passthrough",
                        );
                      }}
                    >
                      <SelectTrigger className="w-50 max-w-50 h-9 rounded-lg border border-light-grey bg-white text-black text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent position={"popper"}>
                        <SelectGroup>
                          <SelectItem key={"Transform"} value={"Transform"}>
                            Transform
                          </SelectItem>
                          <SelectItem key={"Passthrough"} value={"Passthrough"}>
                            Passthrough
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </Field>
              </FieldGroup>
            </FieldSet>
          </div>
        </div>

        {/* Edge expressions */}
        <div className="h-120 w-1/2 rounded-xl bg-white border border-pale shadow-sm p-6 flex flex-col items-center">
          {/* Card Header */}
          <div className="w-full pb-3 mb-4 border-b border-pale">
            <p className="font-bold text-black text-base">Edge Expressions</p>
          </div>

          {/* Content Container */}
          <div className="h-full w-full justify-items-center overflow-y-auto scrollbar-gutter-stable pr-3">
            <EdgeExpression />
          </div>
        </div>
      </div>
      {/* Change Edge Unit Dialog */}
      <Dialog
        open={openChangeUnit}
        onOpenChange={(open) => {
          if (!open) {
            handleClose();
          }
        }}
      >
        <DialogContent className="w-lg max-w-lg bg-white border border-pale rounded-xl shadow-lg p-6 select-none">
          {/* Header */}
          <DialogHeader className="mb-4">
            <DialogTitle className="text-lg font-bold text-black">
              Change Edge Unit
            </DialogTitle>
          </DialogHeader>

          {/* Form Fields */}
          <FieldGroup className="space-y-4">
            <Field className="space-y-2">
              <FieldLabel className="flex items-center justify-between">
                <Label className="text-sm font-medium text-mid">
                  Edge Unit
                </Label>
                <Button
                  onClick={() => {
                    setOpenSelect(true);
                  }}
                  className="px-2.5 py-1 text-xs font-medium rounded-md bg-pale text-black hover:bg-light-grey transition-colors cursor-pointer"
                >
                  + Unit
                </Button>
              </FieldLabel>

              {/* Derived Unit List */}
              <div className="h-auto max-h-52 overflow-x-hidden overflow-y-auto scrollbar-gutter-stable pr-6 space-y-2">
                {derivedUnit.map((unit, index) => (
                  <div
                    key={unit.unitId}
                    className="grid grid-cols-[25%_25%_35%_15%] gap-2 items-center p-1.5 "
                  >
                    {/* Prefix Select */}
                    <div className="flex items-center justify-center">
                      {configuration?.getUnitRegistry().get(unit.unitId)
                        ?.isPrefixable ? (
                        <Select
                          value={
                            derivedUnit[index].prefix === ""
                              ? "none"
                              : derivedUnit[index].prefix
                          }
                          onValueChange={(value) => {
                            if (value === "none") updatePrefix(index, "");
                            else {
                              updatePrefix(index, value as Prefix);
                            }
                          }}
                        >
                          <SelectTrigger className="h-8 px-2 rounded-md border border-light-grey bg-white text-black text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-white border border-pale rounded-lg shadow-md">
                            {prefixItems.map((item) => (
                              <SelectItem
                                key={item.value}
                                value={item.value}
                                className="text-xs text-black"
                              >
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <div className="h-8"></div>
                      )}
                    </div>

                    {/* Symbol KaTeX */}
                    <div className="justify-center items-center">
                      <KatexSymbol
                        symbol={
                          configuration?.getUnitRegistry()?.get(unit.unitId)
                            ?.symbol ?? ""
                        }
                        option={{
                          renderParagraph: true,
                          className:
                            "text-center text-black font-medium text-xs",
                        }}
                      />
                    </div>

                    {/* Power Input */}
                    <Input
                      value={derivedUnit[index].power}
                      onChange={(e) => {
                        updatePower(index, e.target.value);
                      }}
                      className="w-full h-8 px-2 rounded-md border border-light-grey bg-white text-black text-xs text-center font-mono focus:border-black focus:outline-none transition-colors"
                    />

                    {/* Trash Button */}
                    <div className="flex justify-center items-center">
                      <button
                        className="opacity-0 hover:opacity-100 text-light-grey hover:text-red-400 cursor-pointer transition-all duration-200 p-1 rounded-md"
                        onClick={() => {
                          deleteDerivedUnitEntry(index);
                        }}
                      >
                        <Trash2 className="w-4 h-4 font-bold" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Field>
          </FieldGroup>

          {/* Footer */}
          <DialogFooter className="mt-8 flex justify-end gap-2">
            <Button
              onClick={() => {
                handleClose();
              }}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-light-grey bg-white text-dark hover:bg-surface transition-colors cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                handleSubmit();
              }}
              disabled={!isFormValid}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                isFormValid
                  ? "bg-black text-white hover:bg-dark cursor-pointer"
                  : "bg-pale text-grey cursor-not-allowed"
              }`}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Select Unit Dialog */}
      <Dialog
        open={openSelect}
        onOpenChange={(open) => {
          if (!open) {
            setSelectUnit("");
            setOpenSelect(false);
          }
        }}
      >
        <DialogContent className="h-120 w-full max-w-md bg-white border border-pale rounded-xl shadow-lg p-6 select-none flex flex-col justify-between">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-lg font-bold text-black">
              Select Unit
            </DialogTitle>
          </DialogHeader>

          {/* List Container */}
          <div className="h-80 overflow-y-auto scrollbar-gutter-stable pr-2 space-y-2">
            {configuration
              ?.getUnitRegistry()
              ?.getUnits()
              ?.filter(
                (unit) =>
                  !derivedUnit.some((exist) => exist.unitId === unit.id),
              )
              .map((availableUnit) => {
                const isSelected = selectUnit === availableUnit.id;
                return (
                  <div
                    key={availableUnit.id}
                    className={`grid grid-cols-2 gap-3 p-2.5 rounded-lg border cursor-pointer transition-all items-center ${
                      isSelected
                        ? "border-black bg-surface text-black font-semibold shadow-sm"
                        : "border-pale text-mid hover:bg-surface hover:text-black"
                    }`}
                    onClick={() => {
                      setSelectUnit(availableUnit.id);
                    }}
                  >
                    <KatexSymbol
                      symbol={availableUnit.symbol}
                      className="text-center"
                    />
                    <p className="text-center text-sm wrap-break-word">
                      [{availableUnit.name}]
                    </p>
                  </div>
                );
              })}
          </div>

          {/* Modal Footer */}
          <DialogFooter className="pt-4 flex justify-end gap-2 border-t border-pale">
            <Button
              onClick={() => {
                setSelectUnit("");
                setOpenSelect(false);
              }}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-light-grey bg-white text-dark hover:bg-surface transition-colors cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              disabled={selectUnit === ""}
              onClick={() => {
                addDerivedUnitEntry(selectUnit);
                setSelectUnit("");
                setOpenSelect(false);
              }}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                selectUnit !== ""
                  ? "bg-black text-white hover:bg-dark cursor-pointer"
                  : "bg-pale text-grey cursor-not-allowed"
              }`}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
