"use client";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import React, { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function CreateComponentDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { configuration, addComponent } = useConfigurationStore();

  const [componentName, setComponentName] = useState("");
  const [componentType, setComponentType] = useState("");

  const isComponentNameValid = configuration
    ? !configuration
        .getComponentRegistry()
        .getComponents()
        .some((exist) => exist.name === componentName)
    : false;

  const isComponentTypeValid =
    componentType === "Starter" ||
    componentType === "Transform" ||
    componentType === "Terminator";

  const isFormValid = isComponentNameValid && isComponentTypeValid;

  const handleClose = () => {
    setComponentName("");
    setComponentType("");
    onClose();
  };

  const handleSubmit = () => {
    addComponent(
      componentName,
      componentType as "Starter" | "Transform" | "Terminator",
    );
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
      <DialogContent className="w-md bg-white border border-pale rounded-xl shadow-lg p-6 select-none">
        {/* Dialog Header */}
        <DialogHeader className="mb-4">
          <DialogTitle className="text-lg font-bold text-black">
            Create Component
          </DialogTitle>
        </DialogHeader>

        {/* Form Fields */}
        <FieldGroup className="space-y-4">
          {/* Component Name Field */}
          <Field className="space-y-1.5">
            <FieldLabel>
              <Label className="text-sm font-medium text-mid">Name</Label>
            </FieldLabel>
            <Input
              value={componentName}
              onChange={(e) => {
                setComponentName(e.target.value);
              }}
              className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm focus:border-black focus:outline-none transition-colors"
            />
          </Field>

          {/* Component Type Field */}
          <Field className="space-y-1.5">
            <FieldLabel className="text-sm font-medium text-mid">
              Type
            </FieldLabel>
            <Select
              value={componentType}
              onValueChange={(value) => {
                setComponentType(value);
              }}
            >
              <SelectTrigger className="w-full h-9 rounded-lg border border-light-grey bg-white text-black text-sm focus:border-black transition-colors">
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                position={"popper"}
                className="bg-white border border-pale rounded-lg shadow-md p-1"
              >
                <SelectGroup>
                  <SelectItem
                    key={"Starter"}
                    value={"Starter"}
                    className="rounded-md px-2 py-1.5 text-sm text-dark hover:bg-surface hover:text-black cursor-pointer outline-none"
                  >
                    Starter
                  </SelectItem>
                  <SelectItem
                    key={"Transform"}
                    value={"Transform"}
                    className="rounded-md px-2 py-1.5 text-sm text-dark hover:bg-surface hover:text-black cursor-pointer outline-none"
                  >
                    Transform
                  </SelectItem>
                  <SelectItem
                    key={"Terminator"}
                    value={"Terminator"}
                    className="rounded-md px-2 py-1.5 text-sm text-dark hover:bg-surface hover:text-black cursor-pointer outline-none"
                  >
                    Terminator
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>

        {/* Dialog Footer */}
        <DialogFooter className="mt-8 flex justify-end gap-2">
          {/* Cancel Button */}
          <Button
            onClick={() => {
              handleClose();
            }}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-light-grey bg-white text-dark hover:bg-surface transition-colors cursor-pointer"
          >
            Cancel
          </Button>

          {/* Confirm Button */}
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
  );
}
