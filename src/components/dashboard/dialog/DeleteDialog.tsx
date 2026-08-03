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

export default function DeleteDialog({
  type,
  itemName,
  open,
  onClose,
  onDelete,
}: {
  type: string;
  itemName: string;
  open: boolean;
  onClose: () => void;
  onDelete: () => void;
}) {
  const handleDelete = () => {
    onDelete();
  };

  const handleClose = () => {
    onClose();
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
      <DialogContent className="sm:max-w-md bg-white border border-pale rounded-2xl p-6 shadow-xl select-none">
        {/* Dialog Header */}
        <DialogHeader className="mb-2">
          <DialogTitle className="text-xl font-bold text-black tracking-tight">
            Delete {type}
          </DialogTitle>
        </DialogHeader>

        {/* Message Body */}
        <div className="my-2 p-3 rounded-xl  overflow-y-auto">
          <p className="text-sm text-dark leading-relaxed wrap-break-word">
            Are you sure you want to delete
            <span className="font-bold text-black">"{itemName}"</span> ?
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
