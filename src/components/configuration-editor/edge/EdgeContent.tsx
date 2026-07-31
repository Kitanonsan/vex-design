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
                parameterVariables={configuration
                  .getParameterRegistry()
                  .getParameters()
                  .map((p) => p.variableName)}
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
        <div className="h-80 w-1/2 rounded-xl bg-white overflow-hidden shadow-md p-8 justify-items-center items-center">
          <div className="w-full">
            <p>Edge Properties</p>
          </div>
          <div className="h-full w-3/5">
            <FieldSet>
              <FieldGroup>
                <Field
                  data-invalid={!isLocalVariableNameValid(localVariableName)}
                >
                  <div className="flex flex-row items-center gap-3">
                    <FieldContent>
                      <FieldLabel>Edge Variable Name</FieldLabel>
                    </FieldContent>
                    <Input
                      className="w-50 max-w-50"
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
              <FieldGroup>
                <Field data-invalid={!isLocalValueValid(localValue)}>
                  <div className="flex flex-row items-center gap-3">
                    <FieldContent>
                      <FieldLabel>Edge Default Value</FieldLabel>
                    </FieldContent>
                    <Input
                      className="w-50 max-w-50"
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
              <FieldGroup>
                <Field
                  data-invalid={
                    configuration
                      ? configuration.getEdgeUnit().isDimensionless()
                      : false
                  }
                >
                  <div className="flex flex-row items-center gap-3">
                    <FieldContent>
                      <FieldLabel>Edge Unit</FieldLabel>
                    </FieldContent>
                    <div
                      className={`flex h-8 w-50 bg-white hover:opacity-90 cursor-pointer border ${configuration?.getEdgeUnit().isDimensionless() ? "border-red-500" : "border-gray-300"} rounded-md items-center justify-center`}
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
              <FieldGroup>
                <Field>
                  <div className="flex flex-row items-center gap-3">
                    <FieldContent>
                      <FieldLabel>Edge Expression Mode</FieldLabel>
                    </FieldContent>
                    <Select
                      value={configuration?.getEdgeExpressionMode()}
                      onValueChange={(value) => {
                        changeEdgeExpressionMode(
                          value as "Transform" | "Passthrough",
                        );
                      }}
                    >
                      <SelectTrigger className="w-full max-w-50">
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
        <div className="h-130 w-1/2 rounded-xl bg-white  shadow-md p-8 justify-items-center">
          <div className="w-full">
            <p>Edge Expressions</p>
          </div>
          <div className="h-full w-full justify-items-center overflow-y-auto scrollbar-gutter-stable pr-3">
            <EdgeExpression />
          </div>
        </div>
      </div>
      {/* Change Edge Unit Dialog*/}
      <Dialog
        open={openChangeUnit}
        onOpenChange={(open) => {
          if (!open) {
            handleClose();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Edge Unit</DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel className="justify-between">
                <Label>Edge Unit</Label>
                <Button
                  onClick={() => {
                    setOpenSelect(true);
                  }}
                >
                  + Unit
                </Button>
              </FieldLabel>
              <div className="h-auto max-h-50 overflow-x-auto scrollbar-gutter-stable">
                {derivedUnit.map((unit, index) => (
                  <div
                    key={unit.unitId}
                    className="grid grid-cols-[20%_30%_30%_20%] gap-4 overflow-x-hidden items-center mb-3"
                  >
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
                        <SelectTrigger className="">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {prefixItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <div></div>
                    )}

                    <KatexSymbol
                      symbol={
                        configuration?.getUnitRegistry()?.get(unit.unitId)
                          ?.symbol ?? ""
                      }
                      option={{
                        renderParagraph: true,
                        className: "text-center",
                      }}
                    />

                    <Input
                      value={derivedUnit[index].power}
                      onChange={(e) => {
                        updatePower(index, e.target.value);
                      }}
                    />

                    <button
                      className="opacity-0 hover:opacity-100 cursor-pointer"
                      onClick={() => {
                        deleteDerivedUnitEntry(index);
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))}
              </div>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button
              onClick={() => {
                handleClose();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                handleSubmit();
              }}
              disabled={!isFormValid}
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Unit</DialogTitle>
          </DialogHeader>

          <div className="h-90 overflow-y-auto scrollbar-gutter-stable">
            {configuration
              ?.getUnitRegistry()
              ?.getUnits()
              ?.filter(
                (unit) =>
                  !derivedUnit.some((exist) => exist.unitId === unit.id),
              )
              .map((availableUnit) => (
                <div
                  key={availableUnit.id}
                  className={`
                                    ${
                                      selectUnit === availableUnit.id
                                        ? "text-black"
                                        : "text-light-grey opacity-90"
                                    } overflow-x-auto grid grid-cols-2 gap-3 cursor-pointer mb-4`}
                  onClick={() => {
                    setSelectUnit(availableUnit.id);
                  }}
                >
                  <KatexSymbol
                    symbol={availableUnit.symbol}
                    className="text-center"
                  />
                  <p className="text-center wrap-break-word">
                    [{availableUnit.name}]
                  </p>
                </div>
              ))}
          </div>

          <DialogFooter>
            <Button
              onClick={() => {
                setSelectUnit("");
                setOpenSelect(false);
              }}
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
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
