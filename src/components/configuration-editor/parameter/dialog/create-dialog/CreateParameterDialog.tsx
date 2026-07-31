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
      <Dialog
        open={open}
        onOpenChange={(open) => {
          if (!open) {
            handleClose();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Parameter</DialogTitle>
          </DialogHeader>

          <FieldGroup>
            <Field>
              <FieldLabel>
                <Label>Name</Label>
              </FieldLabel>
              <Input
                value={parameterName}
                onChange={(e) => {
                  setParameterName(e.target.value);
                }}
              />
            </Field>

            <Field>
              <FieldLabel>
                <Label>Variable Name</Label>
              </FieldLabel>
              <Input
                value={parameterVariableName}
                onChange={(e) => {
                  setParameterVariableName(e.target.value);
                }}
              />
            </Field>

            <div>
              <KatexSymbol
                symbol={parameterSymbol}
                isValid={(valid: boolean) => {
                  setKatexValid(valid);
                }}
                option={{ renderParagraph: true, className: "text-center" }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Field>
                <FieldLabel>
                  <Label>Symbol</Label>
                </FieldLabel>
                <Input
                  value={base}
                  onChange={(e) => {
                    setBase(e.target.value);
                  }}
                />
              </Field>
              <Field>
                <FieldLabel>
                  <Label>Subscript</Label>
                </FieldLabel>
                <Input
                  value={subscript}
                  onChange={(e) => {
                    setSubscript(e.target.value);
                  }}
                />
              </Field>
              <Field>
                <FieldLabel>
                  <Label>Superscript</Label>
                </FieldLabel>
                <Input
                  value={superscript}
                  onChange={(e) => {
                    setSuperscript(e.target.value);
                  }}
                />
              </Field>
            </div>

            <Field>
              <FieldLabel>
                <Label>Description</Label>
              </FieldLabel>
              <Textarea
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                }}
                className="max-h-25 overflow-y-auto"
              />
            </Field>

            <Field>
              <FieldLabel>
                <Label>Group</Label>
              </FieldLabel>
              <Input
                value={group}
                onChange={(e) => {
                  setGroup(e.target.value);
                }}
              />
            </Field>

            <Field>
              <FieldLabel className="justify-between">
                <Label>Derived Unit</Label>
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
