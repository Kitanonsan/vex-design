"use client";
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import KatexSymbol, { createKatexSymbol } from "@/components/katex/KatexSymbol";
import { Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { isFloat, isInt, isVariableName } from "@/shared/utils/regex/regex";
import { Prefix, prefixItems } from "@/shared/types/prefix/prefix";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function CreateParameterDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { configuration, addParameter, configurationState } =
    useConfigurationStore();

  const [parameterName, setParameterName] = useState("");

  const [parameterVariableName, setParameterVariableName] = useState("");

  // Symbol and Katex
  const [base, setBase] = useState("");
  const [subscript, setSubscript] = useState("");
  const [superscript, setSuperscript] = useState("");
  const parameterSymbol = createKatexSymbol(base, subscript, superscript);
  const [katexValid, setKatexValid] = useState(false);

  const [description, setDescription] = useState("");
  const [group, setGroup] = useState("");

  // Derived Unit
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

  // Select Unit Dialog
  const [openSelect, setOpenSelect] = useState(false);
  const [selectUnit, setSelectUnit] = useState("");

  // Form Condition
  const parameters = configuration
    ? configuration.getParameterRegistry().getParameters()
    : [];

  const isNameValid =
    parameterName !== "" &&
    !parameters.some((exist) => exist.name === parameterName);

  const isVariableNameValid =
    parameterVariableName !== "" &&
    !parameters.some((exist) => exist.variableName === parameterVariableName) &&
    isVariableName(parameterVariableName);

  const isSymbolValid =
    parameterSymbol !== "" &&
    !parameters.some((exist) => exist.symbol === parameterSymbol);

  const parsedDerivedUnit = [...derivedUnit].map((unit) => {
    return {
      unitId: unit.unitId,
      prefix: unit.prefix,
      power: parseInt(unit.power, 10),
    };
  });

  const isDerivedUnitValid =
    derivedUnit.length !== 0 &&
    derivedUnit.every((unit) => isInt(unit.power)) &&
    parsedDerivedUnit.every(
      ({ unitId, prefix, power }) => !Number.isNaN(power) && power !== 0,
    );

  const isFormValid =
    isNameValid &&
    isVariableNameValid &&
    isSymbolValid &&
    isDerivedUnitValid &&
    katexValid;

  // Handles
  const handleClose = () => {
    setParameterName("");
    setParameterVariableName("");
    setBase("");
    setSubscript("");
    setSuperscript("");
    setKatexValid(false);
    setDescription("");
    setGroup("");
    setDerivedUnit([]);
    onClose();
  };

  const handleSubmit = () => {
    addParameter({
      name: parameterName,
      symbol: parameterSymbol,
      variableName: parameterVariableName,
      description: description,
      group: group,
      derivedUnit: parsedDerivedUnit,
    });
    handleClose();
  };

  return (
    <>
      {/* Create Parameter Dialog */}
      <Dialog
        open={open}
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
              Create Parameter
            </DialogTitle>
          </DialogHeader>

          {/* Form Fields */}
          <FieldGroup className="">
            {/* Parameter Name */}
            <Field className="">
              <FieldLabel>
                <Label className="text-sm font-medium text-mid">Name</Label>
              </FieldLabel>
              <Input
                value={parameterName}
                onChange={(e) => {
                  setParameterName(e.target.value);
                }}
                className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm focus:border-black focus:outline-none transition-colors"
              />
            </Field>

            {/* Variable Name */}
            <Field className="">
              <FieldLabel>
                <Label className="text-sm font-medium text-mid">
                  Variable Name
                </Label>
              </FieldLabel>
              <Input
                value={parameterVariableName}
                onChange={(e) => {
                  setParameterVariableName(e.target.value);
                }}
                className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm font-mono focus:border-black focus:outline-none transition-colors"
              />
            </Field>

            {/* Symbol Preview Box */}
            <div className="p-3 bg-surface border border-pale rounded-lg  items-center justify-center min-h-12">
              <KatexSymbol
                symbol={parameterSymbol}
                isValid={(valid: boolean) => {
                  setKatexValid(valid);
                }}
                option={{
                  renderParagraph: true,
                  className: "text-center text-black font-medium",
                }}
              />
            </div>

            {/* Symbol Input Grid */}
            <div className="grid grid-cols-3 gap-2">
              <Field className="">
                <FieldLabel>
                  <Label className="text-xs font-medium text-mid">Symbol</Label>
                </FieldLabel>
                <Input
                  value={base}
                  onChange={(e) => {
                    setBase(e.target.value);
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-light-grey bg-white text-black text-sm text-center focus:border-black focus:outline-none transition-colors"
                />
              </Field>
              <Field className="">
                <FieldLabel>
                  <Label className="text-xs font-medium text-mid">
                    Subscript
                  </Label>
                </FieldLabel>
                <Input
                  value={subscript}
                  onChange={(e) => {
                    setSubscript(e.target.value);
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-light-grey bg-white text-black text-sm text-center focus:border-black focus:outline-none transition-colors"
                />
              </Field>
              <Field className="">
                <FieldLabel>
                  <Label className="text-xs font-medium text-mid">
                    Superscript
                  </Label>
                </FieldLabel>
                <Input
                  value={superscript}
                  onChange={(e) => {
                    setSuperscript(e.target.value);
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-light-grey bg-white text-black text-sm text-center focus:border-black focus:outline-none transition-colors"
                />
              </Field>
            </div>

            {/* Description Field */}
            <Field className="">
              <FieldLabel>
                <Label className="text-sm font-medium text-mid">
                  Description
                </Label>
              </FieldLabel>
              <Textarea
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                }}
                className="w-full p-2.5 rounded-lg border border-light-grey bg-white text-black text-sm max-h-24 resize-none focus:border-black focus:outline-none transition-colors"
              />
            </Field>

            {/* Group Field */}
            <Field className="">
              <FieldLabel>
                <Label className="text-sm font-medium text-mid">Group</Label>
              </FieldLabel>
              <Input
                value={group}
                onChange={(e) => {
                  setGroup(e.target.value);
                }}
                className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm focus:border-black focus:outline-none transition-colors"
              />
            </Field>

            {/* Derived Unit List Field */}
            <Field className="">
              <FieldLabel className="flex items-center justify-between">
                <Label className="text-sm font-medium text-mid">
                  Derived Unit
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

              <div className="h-auto max-h-38 overflow-x-hidden overflow-y-auto scrollbar-gutter-stable pr-5 space-y-2">
                {derivedUnit.map((unit, index) => (
                  <div
                    key={unit.unitId}
                    className="w-full grid grid-cols-[20%_30%_35%_15%] gap-2 items-center"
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
                    <div className="flex justify-center items-center ">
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

      {/* Select Unit Modal */}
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
