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
import { Katex } from "@/components/temp/backup/katex/Katex";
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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Dimension</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <FieldLabel>
              <Label>Name</Label>
            </FieldLabel>
            <Input
              type="text"
              value={dimensionName}
              onChange={(e) => {
                setDimensionName(e.target.value);
              }}
            />
          </Field>
          <div>
            <KatexSymbol
              symbol={dimensionSymbol}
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
                type="text"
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
                type="text"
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
                type="text"
                value={superscript}
                onChange={(e) => {
                  setSuperscript(e.target.value);
                }}
              />
            </Field>
          </div>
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
            disabled={!isFormValid}
            onClick={() => {
              handleSubmit();
            }}
          >
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
