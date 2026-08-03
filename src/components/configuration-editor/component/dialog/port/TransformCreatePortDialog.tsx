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
import {
  isComputationalBidirectionalPort,
  isComputationalInputPort,
} from "@/core/entities/configuration/component/port/ComputationalPort/ComputationalGuards";
import { isVariableName } from "@/shared/utils/regex/regex";

const portTypeItems = [
  { label: "Input", value: "Input" },
  { label: "Output", value: "Output" },
  { label: "Bidirectional", value: "Bidirectional" },
];

export default function TransformCreatePortDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { configuration, transformAddPort } = useConfigurationStore();
  const { selectedComponentId } = useConfigurationEditorStore();

  const [portName, setPortName] = useState("");
  const [portType, setPortType] = useState("");
  const [portVariableName, setPortVariableName] = useState("");
  const [portPosition, setPortPosition] = useState("");

  const component = configuration
    ?.getComponentRegistry()
    .get(selectedComponentId);

  const isNameValid =
    portName !== "" && component
      ? !component.getPorts().some((exist) => exist.name === portName)
      : false;

  const isTypeValid = portType !== "";

  const isVariableNameValid =
    portVariableName !== "" &&
    (component
      ? !component.getPorts().some((exist) => {
          if (
            isComputationalInputPort(exist) ||
            isComputationalBidirectionalPort(exist)
          ) {
            return exist.variableName === portVariableName;
          } else {
            false;
          }
        })
      : false) &&
    isVariableName(portVariableName);

  const isPositionValid = portPosition !== "";

  const isFormValid =
    isNameValid &&
    isTypeValid &&
    ((portType === "Input" && isVariableNameValid) ||
      (portType === "Bidirectional" && isVariableNameValid) ||
      portType === "Output") &&
    isPositionValid;

  // Handles
  const handleClose = () => {
    setPortName("");
    setPortType("");
    setPortVariableName("");
    setPortPosition("");
    onClose();
  };

  const handleSubmit = () => {
    if (portType === "Input") {
      transformAddPort(selectedComponentId, {
        type: "Input",
        name: portName,
        position: portPosition as Position,
        variableName: portVariableName,
      });
    }
    if (portType === "Output") {
      transformAddPort(selectedComponentId, {
        type: "Output",
        name: portName,
        position: portPosition as Position,
      });
    }
    if (portType === "Bidirectional") {
      transformAddPort(selectedComponentId, {
        type: "Bidirectional",
        name: portName,
        position: portPosition as Position,
        variableName: portVariableName,
      });
    }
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
        <DialogContent className="w-lg max-w-lg bg-white border border-pale rounded-xl shadow-lg p-6 select-none">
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

            {/* Type Select Field */}
            <Field className="space-y-1.5">
              <FieldLabel>
                <Label className="text-sm font-medium text-mid">Type</Label>
              </FieldLabel>
              <Select
                value={portType}
                onValueChange={(value) => {
                  setPortType(value);
                  setPortVariableName("");
                  setPortPosition("");
                }}
              >
                <SelectTrigger className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm focus:border-black focus:outline-none transition-colors">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border border-pale rounded-lg shadow-md">
                  {portTypeItems.map((type) => (
                    <SelectItem
                      key={type.value}
                      value={type.value}
                      className="text-sm text-black cursor-pointer hover:bg-surface"
                    >
                      {type.value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            {/* Conditional Fields */}
            {portType !== "" && (
              <>
                {/* Variable Name (Input / Bidirectional) */}
                {(portType === "Input" || portType === "Bidirectional") && (
                  <Field className="space-y-1.5">
                    <FieldLabel>
                      <Label className="text-sm font-medium text-mid">
                        Variable Name
                      </Label>
                    </FieldLabel>
                    <Input
                      value={portVariableName}
                      onChange={(e) => {
                        setPortVariableName(e.target.value);
                      }}
                      className="w-full h-9 px-3 rounded-lg border border-light-grey bg-white text-black text-sm font-mono focus:border-black focus:outline-none transition-colors"
                    />
                  </Field>
                )}

                {/* Position Select Field */}
                <Field className="space-y-1.5">
                  <FieldLabel>
                    <Label className="text-sm font-medium text-mid">
                      Position
                    </Label>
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
              </>
            )}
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
