"use client";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "../ui/button";
import { useMessageStore } from "@/stores/message/useMessageStore";

export default function Error() {
  const { error, clearError } = useMessageStore();

  return (
    <Dialog
      open={error !== null}
      onOpenChange={(open) => {
        if (!open) {
          clearError();
        }
      }}
    >
      <DialogContent className="">
        <DialogHeader>
          <DialogTitle>{error?.title}</DialogTitle>
        </DialogHeader>
        <div className="p-2 scrollbar-gutter-stable overflow-y-auto ">
          <p className="text-xs wrap-break-word">{error?.message}</p>
        </div>
        <DialogFooter>
          <Button
            onClick={() => {
              clearError();
            }}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
