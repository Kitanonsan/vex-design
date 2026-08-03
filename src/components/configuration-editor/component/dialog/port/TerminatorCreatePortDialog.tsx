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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useConfigurationEditorStore } from "@/stores/editor/useConfigurationEditor";
import { Position, positionItems } from "@/shared/types/position";

export default function TerminatorCreatePortDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { configuration, terminatorAddPort } = useConfigurationStore();
  const { selectedComponentId } = useConfigurationEditorStore();

  const [portName, setPortName] = useState("");
  const [portPosition, setPortPosition] = useState("");

  const component = configuration
    ?.getComponentRegistry()
    .get(selectedComponentId);

  const isNameValid =
    portName !== "" && component
      ? !component.getPorts().some((exist) => exist.name === portName)
      : false;

  const isPositionValid = portPosition !== "";

  const isFormValid = isNameValid && isPositionValid;

  // Handles
  const handleClose = () => {
    setPortName("");
    setPortPosition("");
    onClose();
  };

  const handleSubmit = () => {
    terminatorAddPort(selectedComponentId, {
      portName,
      portPosition: portPosition as Position,
    });
    handleClose();
  };

  return (
    <>
      {/* Create Port Dialog */}
      <Dialog
        open={open}
        onOpenChange={(open) => {
          if (!open) {
            handleClose();
          }
        }}
      >
        <DialogContent className="w-md max-w-md bg-white border border-pale rounded-xl shadow-lg p-6 select-none">
          {/* Header */}
          <DialogHeader className="mb-4">
            <DialogTitle className="text-lg font-bold text-black">
              Create Port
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
                value={portName}
                onChange={(e) => {
                  setPortName(e.target.value);
                }}
                className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm focus:border-black focus:outline-none transition-colors"
              />
            </Field>

            {/* Position Select Field */}
            <Field className="space-y-1.5">
              <FieldLabel>
                <Label className="text-sm font-medium text-mid">Position</Label>
              </FieldLabel>
              <Select
                value={portPosition}
                onValueChange={(value) => {
                  setPortPosition(value);
                }}
              >
                <SelectTrigger className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm focus:border-black focus:outline-none transition-colors">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border border-pale rounded-lg shadow-md">
                  {positionItems.map((position) => (
                    <SelectItem
                      key={position.value}
                      value={position.value}
                      className="text-sm text-black cursor-pointer hover:bg-surface"
                    >
                      {position.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
    </>
  );
}
