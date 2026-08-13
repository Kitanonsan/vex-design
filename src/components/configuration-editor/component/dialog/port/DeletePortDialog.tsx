"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { isTransformComponent } from "@/core/entities/configuration/component/ComponentGuards";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useConfigurationEditorStore } from "@/stores/editor/useConfigurationEditor";
import { Trash2 } from "lucide-react";

export default function DeletePortDialog({
  open,
  onClose,
  portId,
  portName,
}: {
  open: boolean;
  onClose: () => void;
  portId: string;
  portName: string;
}) {
  const { configuration, transformDeletePort, transformDeleteRequiredPort } =
    useConfigurationStore();
  const { selectedComponentId } = useConfigurationEditorStore();

  const component = configuration
    ?.getComponentRegistry()
    .get(selectedComponentId);

  const portsDependingOn = component
    ? isTransformComponent(component)
      ? component.getPortsDependingOn(portId)
      : []
    : [];

  const isFormValid = portsDependingOn.length === 0;

  const handleClose = () => {
    onClose();
  };

  const handleDelete = () => {
    transformDeletePort(selectedComponentId, portId);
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
      <DialogContent className="max-w-md bg-white border border-pale rounded-2xl p-6 shadow-xl select-none">
        {/* Dialog Header */}
        <DialogHeader className="mb-2">
          <DialogTitle className="text-xl font-bold text-black tracking-tight">
            Delete Port
          </DialogTitle>
        </DialogHeader>

        {/* Message Body */}
        {!isFormValid ? (
          <div className="h-auto max-h-80 w-full overflow-x-hidden overflow-y-auto scrollbar-gutter-stable pr-2">
            <h4>Ports</h4>
            {portsDependingOn.map((port) => (
              <div
                key={port.id}
                className="grid grid-cols-[80%_20%] items-center py-2.5 px-1"
              >
                <div className="px-2">
                  <p className="text-xs text-mid wrap-break-word">
                    {port.name}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      transformDeleteRequiredPort(
                        selectedComponentId,
                        port.id,
                        portId,
                      );
                    }}
                    className="p-1.5 rounded-md text-light-grey hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Delete port"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <div className="my-2 p-3 rounded-xl  overflow-y-auto">
              <p className="text-sm text-dark leading-relaxed wrap-break-word">
                Are you sure you want to delete{" "}
                <span className="font-bold text-black">{portName}</span> ?
              </p>
            </div>
          </div>
        )}

        {/* Dialog Footer Actions */}
        <DialogFooter className="mt-4 flex justify-end gap-2 pt-2 ">
          <Button
            onClick={() => {
              handleClose();
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-pale bg-white text-dark hover:bg-surface transition-colors cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            disabled={!isFormValid}
            onClick={() => {
              handleDelete();
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors cursor-pointer shadow-sm"
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
