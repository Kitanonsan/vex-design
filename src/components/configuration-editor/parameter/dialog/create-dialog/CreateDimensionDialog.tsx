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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import KatexSymbol, { createKatexSymbol } from "@/components/katex/KatexSymbol";
import { Button } from "@/components/ui/button";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";

export default function CreateDimensionDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { configuration, addDimension, configurationState } =
    useConfigurationStore();

  const [dimensionName, setDimensionName] = useState("");

  // Symbol and Katex
  const [base, setBase] = useState("");
  const [subscript, setSubscript] = useState("");
  const [superscript, setSuperscript] = useState("");
  const dimensionSymbol = createKatexSymbol(base, subscript, superscript);
  const [katexValid, setKatexValid] = useState(false);

  // Form conditions
  const dimensions = configuration
    ? configuration.getDimensionRegistry().getDimensions()
    : [];

  const isNameValid =
    dimensionName !== "" &&
    !dimensions.some((exist) => exist.name === dimensionName);

  const isSymbolValid =
    dimensionSymbol !== "" &&
    !dimensions.some((exist) => exist.symbol === dimensionSymbol);

  const isFormValid = isNameValid && isSymbolValid && katexValid;

  // Handles
  const handleClose = () => {
    setDimensionName("");
    setBase("");
    setSubscript("");
    setSuperscript("");
    setKatexValid(false);
    onClose();
  };

  const handleSubmit = () => {
    addDimension({ name: dimensionName, symbol: dimensionSymbol });
    handleClose();
  };

  return (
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
            Create Dimension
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
              type="text"
              value={dimensionName}
              onChange={(e) => {
                setDimensionName(e.target.value);
              }}
              className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm focus:border-black focus:outline-none transition-colors"
            />
          </Field>

          {/* Symbol Preview Box */}
          <div className="p-3 bg-surface border border-pale rounded-lg  items-center justify-center min-h-12">
            <KatexSymbol
              symbol={dimensionSymbol}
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
                type="text"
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
                type="text"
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
                type="text"
                value={superscript}
                onChange={(e) => {
                  setSuperscript(e.target.value);
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-light-grey bg-white text-black text-sm text-center focus:border-black focus:outline-none transition-colors"
              />
            </Field>
          </div>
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
            disabled={!isFormValid}
            onClick={() => {
              handleSubmit();
            }}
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
  );
}
