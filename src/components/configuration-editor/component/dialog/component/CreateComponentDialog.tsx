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
      <DialogContent className="w-sm">
        <DialogHeader>
          <DialogTitle>Create Parameter</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <FieldLabel>
              <Label>Name</Label>
            </FieldLabel>
            <Input
              value={componentName}
              onChange={(e) => {
                setComponentName(e.target.value);
              }}
            />
          </Field>
          <Field>
            <FieldLabel>Type</FieldLabel>
            <Select
              value={componentType}
              onValueChange={(value) => {
                setComponentType(value);
              }}
            >
              <SelectTrigger className="w-full max-w-30">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position={"popper"}>
                <SelectGroup>
                  <SelectItem key={"Starter"} value={"Starter"}>
                    Starter
                  </SelectItem>
                  <SelectItem key={"Transform"} value={"Transform"}>
                    Transform
                  </SelectItem>
                  <SelectItem key={"Terminator"} value={"Terminator"}>
                    Terminator
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>

        <DialogFooter className="mt-10">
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
  );
}
