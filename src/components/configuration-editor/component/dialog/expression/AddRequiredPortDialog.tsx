import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  isComputationalBidirectionalPort,
  isComputationalInputPort,
  isExpressionPort,
} from "@/core/entities/configuration/component/port/ComputationalPort/ComputationalGuards";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useConfigurationEditorStore } from "@/stores/editor/useConfigurationEditor";
import React, { useState } from "react";

export default function AddRequiredPortDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { configuration, transformAddRequiredPort } = useConfigurationStore();
  const { selectedComponentId, selectedPortId } = useConfigurationEditorStore();

  const [requiredPort, setRequiredPort] = useState("");

  const component = configuration
    ?.getComponentRegistry()
    .get(selectedComponentId);

  const port = component ? component.getPort(selectedPortId) : null;

  const existPorts = component
    ? component
        .getPorts()
        .filter(
          (port) =>
            isComputationalInputPort(port) ||
            isComputationalBidirectionalPort(port),
        )
    : [];

  const requiredPortIds = port
    ? isExpressionPort(port)
      ? new Set(port.getRequiredPortIds())
      : new Set<string>([])
    : new Set<string>([]);

  const availablePort = existPorts.filter(
    (port) => !requiredPortIds.has(port.id) && port.id !== selectedPortId,
  );

  const isFormValid = requiredPort !== "";

  const handleClose = () => {
    setRequiredPort("");
    onClose();
  };

  const handleSubmit = () => {
    transformAddRequiredPort(selectedComponentId, selectedPortId, requiredPort);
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
      <DialogContent className="h-120 w-full max-w-md bg-white border border-pale rounded-xl shadow-lg p-6 select-none flex flex-col justify-between">
        <DialogHeader className="mb-2">
          <DialogTitle className="text-lg font-bold text-black">
            Add Required Port
          </DialogTitle>
        </DialogHeader>

        {/* List Container */}
        <div className="h-80 overflow-y-auto scrollbar-gutter-stable pr-2 space-y-2">
          {availablePort.map((port) => {
            const isSelected = port.id === requiredPort;
            return (
              <div
                key={port.id}
                className={`grid grid-cols-2 gap-3 p-2.5 rounded-lg border cursor-pointer transition-all items-center ${
                  isSelected
                    ? "border-black bg-surface text-black font-medium shadow-sm"
                    : "border-pale text-mid hover:bg-surface hover:text-black"
                }`}
                onClick={() => {
                  setRequiredPort(port.id);
                }}
              >
                <p className="text-center text-sm wrap-break-word">
                  {port.name}
                </p>

                <p className="text-center text-sm wrap-break-word text-light-grey">
                  [{port.variableName}]
                </p>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <DialogFooter className="pt-4 flex justify-end gap-2 border-t border-pale">
          <Button
            onClick={() => {
              handleClose;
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
