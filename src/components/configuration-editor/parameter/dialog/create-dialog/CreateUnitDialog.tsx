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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import KatexSymbol, { createKatexSymbol } from "@/components/katex/KatexSymbol";
import { Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { isFloat, isInt } from "@/shared/utils/regex/regex";

export default function CreateUnitDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { configuration, addUnit, configurationState } =
    useConfigurationStore();

  const [unitName, setUnitName] = useState("");

  // Symbol and Katex
  const [base, setBase] = useState("");
  const [subscript, setSubscript] = useState("");
  const [superscript, setSuperscript] = useState("");
  const unitSymbol = createKatexSymbol(base, subscript, superscript);
  const [katexValid, setKatexValid] = useState(false);

  const [conversionFactor, setConversionFactor] = useState("");

  const [isPrefixable, setIsPrefixable] = useState(false);

  // Derived dimension
  const [dimensions, setDimensions] = useState<
    { dimensionId: string; exponent: string }[]
  >([]);
  const addDimensionEntry = (dimensionId: string) => {
    setDimensions([...dimensions, { dimensionId: dimensionId, exponent: "" }]);
  };

  const deleteDimensionEntry = (index: number) => {
    setDimensions(dimensions.filter((_, i) => i !== index));
  };

  const updateExponent = (index: number, exponent: string) => {
    const updated = [...dimensions];
    updated[index] = { ...updated[index], exponent: exponent };
    setDimensions(updated);
  };

  // Select Dimension Dialog
  const [openSelect, setOpenSelect] = useState(false);
  const [selectDimension, setSelectDimension] = useState("");

  // Form conditions
  const units = configuration ? configuration.getUnitRegistry().getUnits() : [];

  const isNameValid =
    unitName !== "" && !units.some((exist) => exist.name === unitName);

  const isSymbolValid =
    unitSymbol !== "" && !units.some((exist) => exist.symbol === unitSymbol);

  const parsedConversionFactor = parseFloat(conversionFactor);
  const isConversionFactorValid =
    isFloat(conversionFactor) &&
    !Number.isNaN(parsedConversionFactor) &&
    parsedConversionFactor !== 0;

  const parsedDimensions = [...dimensions].map((dimension) => {
    return {
      dimensionId: dimension.dimensionId,
      exponent: parseInt(dimension.exponent, 10),
    };
  });

  const isDimensionsValid =
    dimensions.length !== 0 &&
    dimensions.every((dimension) => isInt(dimension.exponent)) &&
    parsedDimensions.every(
      ({ dimensionId, exponent }) => !isNaN(exponent) && exponent !== 0,
    );

  const isFormValid =
    isNameValid &&
    isSymbolValid &&
    isConversionFactorValid &&
    isDimensionsValid &&
    katexValid;

  // Handles
  const handleClose = () => {
    setUnitName("");
    setBase("");
    setSubscript("");
    setSuperscript("");
    setConversionFactor("");
    setIsPrefixable(false);
    setDimensions([]);
    setKatexValid(false);
    setOpenSelect(false);
    setSelectDimension("");
    onClose();
  };

  const handleSubmit = () => {
    addUnit({
      name: unitName,
      symbol: unitSymbol,
      derivedDimension: parsedDimensions,
      isPrefixable: isPrefixable,
      conversionFactor: parsedConversionFactor,
    });

    handleClose();
  };

  return (
    <>
      {/* Create Unit Dialog */}
      <Dialog
        open={open}
        onOpenChange={(open) => {
          if (!open) {
            handleClose();
          }
        }}
      >
        <DialogContent className="w-lg bg-white border border-pale rounded-xl shadow-lg p-6 select-none">
          {/* Header */}
          <DialogHeader className="mb-4">
            <DialogTitle className="text-lg font-bold text-black">
              Create Unit
            </DialogTitle>
          </DialogHeader>

          {/* Form Fields */}
          <FieldGroup className="space-y-4">
            {/* Name Field */}
            <Field className="space-y-1.5">
              <FieldLabel>
                <Label className="text-sm font-medium text-mid">Name</Label>
              </FieldLabel>
              <Input
                value={unitName}
                onChange={(e) => {
                  setUnitName(e.target.value);
                }}
                className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm focus:border-black focus:outline-none transition-colors"
              />
            </Field>

            {/* Symbol Preview Box */}
            <div className="p-3 bg-surface border border-pale rounded-lg items-center justify-center min-h-12">
              <KatexSymbol
                symbol={unitSymbol}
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
              <Field className="space-y-1.5">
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
              <Field className="space-y-1.5">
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
              <Field className="space-y-1.5">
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

            {/* Conversion Factor Field */}
            <Field className="space-y-1.5">
              <FieldLabel>
                <Label className="text-sm font-medium text-mid">
                  Conversion Factor
                </Label>
              </FieldLabel>
              <Input
                type="text"
                inputMode="decimal"
                value={conversionFactor}
                onChange={(e) => {
                  setConversionFactor(e.target.value);
                }}
                className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm font-mono focus:border-black focus:outline-none transition-colors"
              />
            </Field>

            {/* Allow Prefix Checkbox */}
            <Field
              orientation="horizontal"
              className="flex items-center gap-2 pt-1"
            >
              <Checkbox
                checked={isPrefixable}
                onCheckedChange={(checked) => setIsPrefixable(checked === true)}
                className="rounded border-light-grey text-black focus:ring-black cursor-pointer"
              />
              <FieldLabel>
                <Label
                  className={`text-sm transition-opacity ${
                    isPrefixable
                      ? "opacity-100 font-medium text-black"
                      : "opacity-60 text-mid"
                  }`}
                >
                  Allow prefix
                </Label>
              </FieldLabel>
            </Field>

            {/* Derived Dimension List Field */}
            <Field className="space-y-2 pt-2">
              <FieldLabel className="flex items-center justify-between">
                <Label className="text-sm font-medium text-mid">
                  Derived Dimension
                </Label>
                <Button
                  onClick={() => {
                    setOpenSelect(true);
                  }}
                  className="px-2.5 py-1 text-xs font-medium rounded-md bg-pale text-black hover:bg-light-grey transition-colors cursor-pointer"
                >
                  + Dimension
                </Button>
              </FieldLabel>

              <div className="h-auto max-h-48 overflow-x-hidden overflow-y-auto scrollbar-gutter-stable pr-5 space-y-2 ">
                {dimensions.map((dimension, index) => (
                  <div
                    key={dimension.dimensionId}
                    className="w-full grid grid-cols-[40%_40%_20%] gap-2 items-center "
                  >
                    <div className="justify-center items-center">
                      <KatexSymbol
                        symbol={
                          configuration
                            ?.getDimensionRegistry()
                            ?.get(dimension.dimensionId)?.symbol ?? ""
                        }
                        option={{
                          renderParagraph: true,
                          className: "text-center text-black font-medium",
                        }}
                      />
                    </div>

                    <Input
                      value={dimensions[index].exponent}
                      onChange={(e) => {
                        updateExponent(index, e.target.value);
                      }}
                      className="w-full h-8 px-2 rounded-md border border-light-grey bg-white text-black text-sm text-center font-mono focus:border-black focus:outline-none transition-colors"
                    />

                    <div className="flex justify-center items-center">
                      <button
                        className="opacity-0 hover:opacity-100 text-light-grey hover:text-red-400 cursor-pointer transition-all duration-200 p-1 rounded-md"
                        onClick={() => {
                          deleteDimensionEntry(index);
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

      {/* Select Dimension Modal */}
      <Dialog
        open={openSelect}
        onOpenChange={(open) => {
          if (!open) {
            setSelectDimension("");
            setOpenSelect(false);
          }
        }}
      >
        <DialogContent className="h-120 w-full max-w-md bg-white border border-pale rounded-xl shadow-lg p-6 select-none flex flex-col justify-between">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-lg font-bold text-black">
              Add Dimension
            </DialogTitle>
          </DialogHeader>

          {/* List Container */}
          <div className="h-80 overflow-y-auto scrollbar-gutter-stable pr-2 space-y-2">
            {configuration
              ?.getDimensionRegistry()
              ?.getDimensions()
              ?.filter(
                (dimension) =>
                  !dimensions.some(
                    (exist) => exist.dimensionId === dimension.id,
                  ),
              )
              .map((availableDimension) => {
                const isSelected = selectDimension === availableDimension.id;
                return (
                  <div
                    key={availableDimension.id}
                    className={`grid grid-cols-2 gap-3 p-2.5 rounded-lg border cursor-pointer transition-all items-center ${
                      isSelected
                        ? "border-black bg-surface text-black font-medium shadow-sm"
                        : "border-pale text-mid hover:bg-surface hover:text-black"
                    }`}
                    onClick={() => {
                      setSelectDimension(availableDimension.id);
                    }}
                  >
                    <KatexSymbol
                      symbol={availableDimension.symbol}
                      className="text-center"
                    />
                    <p className="text-center text-sm wrap-break-word">
                      [{availableDimension.name}]
                    </p>
                  </div>
                );
              })}
          </div>

          {/* Modal Footer */}
          <DialogFooter className="pt-4 flex justify-end gap-2 border-t border-pale">
            <Button
              onClick={() => {
                setSelectDimension("");
                setOpenSelect(false);
              }}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-light-grey bg-white text-dark hover:bg-surface transition-colors cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              disabled={selectDimension === ""}
              onClick={() => {
                addDimensionEntry(selectDimension);
                setSelectDimension("");
                setOpenSelect(false);
              }}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                selectDimension !== ""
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
