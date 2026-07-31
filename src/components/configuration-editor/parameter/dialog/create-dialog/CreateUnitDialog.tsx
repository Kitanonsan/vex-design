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
            <DialogTitle>Create Unit</DialogTitle>
          </DialogHeader>

          <FieldGroup>
            <Field>
              <FieldLabel>
                <Label>Name</Label>
              </FieldLabel>
              <Input
                value={unitName}
                onChange={(e) => {
                  setUnitName(e.target.value);
                }}
              />
            </Field>

            <div>
              <KatexSymbol
                symbol={unitSymbol}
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
                <Label>Conversion Factor</Label>
              </FieldLabel>
              <Input
                type="text"
                inputMode="decimal"
                value={conversionFactor}
                onChange={(e) => {
                  setConversionFactor(e.target.value);
                }}
              />
            </Field>

            <Field orientation="horizontal">
              <Checkbox
                checked={isPrefixable}
                onCheckedChange={(checked) => setIsPrefixable(checked === true)}
              />
              <FieldLabel>
                <Label
                  className={`${isPrefixable ? "opacity-100" : "opacity-60"}`}
                >
                  Allow prefix
                </Label>
              </FieldLabel>
            </Field>

            <Field>
              <FieldLabel className="justify-between">
                <Label>Derived Dimension</Label>
                <Button
                  onClick={() => {
                    setOpenSelect(true);
                  }}
                >
                  + Dimension
                </Button>
              </FieldLabel>

              <div className="h-auto max-h-50 overflow-x-auto scrollbar-gutter-stable">
                {dimensions.map((dimension, index) => (
                  <div
                    key={dimension.dimensionId}
                    className="grid grid-cols-[40%_40%_20%] gap-4 overflow-x-hidden items-center mb-3"
                  >
                    <KatexSymbol
                      symbol={
                        configuration
                          ?.getDimensionRegistry()
                          ?.get(dimension.dimensionId)?.symbol ?? ""
                      }
                      option={{
                        renderParagraph: true,
                        className: "text-center",
                      }}
                    />

                    <Input
                      value={dimensions[index].exponent}
                      onChange={(e) => {
                        updateExponent(index, e.target.value);
                      }}
                    />

                    <button
                      className="opacity-0 hover:opacity-100 cursor-pointer"
                      onClick={() => {
                        deleteDimensionEntry(index);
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
            setSelectDimension("");
            setOpenSelect(false);
          }
        }}
      >
        <DialogContent className="h-120 w-full">
          <DialogHeader>
            <DialogTitle>Add Dimension</DialogTitle>
          </DialogHeader>

          <div className="h-90 overflow-y-auto scrollbar-gutter-stable">
            {configuration
              ?.getDimensionRegistry()
              ?.getDimensions()
              ?.filter(
                (dimension) =>
                  !dimensions.some(
                    (exist) => exist.dimensionId === dimension.id,
                  ),
              )
              .map((availableDimension) => (
                <div
                  key={availableDimension.id}
                  className={`
                    ${
                      selectDimension === availableDimension.id
                        ? "text-black"
                        : "text-light-grey opacity-90"
                    } overflow-x-auto grid grid-cols-2 gap-3 cursor-pointer mb-4`}
                  onClick={() => {
                    setSelectDimension(availableDimension.id);
                  }}
                >
                  <KatexSymbol
                    symbol={availableDimension.symbol}
                    className="text-center"
                  />
                  <p className="text-center wrap-break-word">
                    [{availableDimension.name}]
                  </p>
                </div>
              ))}
          </div>

          <DialogFooter>
            <Button
              onClick={() => {
                setSelectDimension("");
                setOpenSelect(false);
              }}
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
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
