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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {type}</DialogTitle>
        </DialogHeader>
        <div className="overflow-y-auto">
          <p className="wrap-break-word">Delete {itemName} ?</p>
        </div>
        <DialogFooter>
          <Button
            onClick={() => {
              handleClose();
            }}
          >
            Close
          </Button>
          <Button
            onClick={() => {
              handleDelete();
            }}
          >
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
