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
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";

export default function DeleteParameterDialog({
  parameterId,
  parameterName,
  open,
  onClose,
}: {
  parameterId: string;
  parameterName: string;
  open: boolean;
  onClose: () => void;
}) {
  const { deleteParameter } = useConfigurationStore();

  const handleClose = () => {
    onClose();
  };

  const handleDelete = () => {
    deleteParameter(parameterId);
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
            Delete Parameter
          </DialogTitle>
        </DialogHeader>

        {/* Message Body */}
        <div className="my-2 p-3 rounded-xl  overflow-y-auto">
          <p className="text-sm text-dark leading-relaxed wrap-break-word">
            Are you sure you want to delete{" "}
            <span className="font-bold text-black">{parameterName}</span> ?
          </p>
        </div>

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
