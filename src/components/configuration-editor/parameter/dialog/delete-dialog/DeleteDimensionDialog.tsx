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
import { useState } from "react";
import DeleteUnitDialog from "./DeleteUnitDialog";
import KatexSymbol from "@/components/katex/KatexSymbol";
import { Trash2 } from "lucide-react";

export default function DeleteDimensionDialog({
  dimensionId,
  dimensionName,
  open,
  onClose,
}: {
  dimensionId: string;
  dimensionName: string;
  open: boolean;
  onClose: () => void;
}) {
  const { configuration, deleteDimension } = useConfigurationStore();

  const unitsDependingOn = configuration
    ? configuration.getUnitRegistry().getUnitsByDimensionId(dimensionId)
    : [];

  //Delete Unit Dialog
  const [unitToDelete, setUnitToDelete] = useState<{
    unitId: string;
    unitName: string;
  }>({ unitId: "", unitName: "" });
  const [deleteUnitDialog, setDeleteUnitDialog] = useState(false);

  const openDeleteUnitDialog = (unitId: string, unitName: string) => {
    setUnitToDelete({ unitId, unitName });
    setDeleteUnitDialog(true);
  };

  const closeDeleteUnitDialog = () => {
    setDeleteUnitDialog(false);
    setUnitToDelete({ unitId: "", unitName: "" });
  };

  const isFormValid = unitsDependingOn.length === 0;

  const handleClose = () => {
    onClose();
    closeDeleteUnitDialog();
  };

  const handleDelete = () => {
    deleteDimension(dimensionId);
    handleClose();
  };

  return (
    <>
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
              Delete Dimension
            </DialogTitle>
          </DialogHeader>

          {/* Message Body */}
          {!isFormValid ? (
            <div className="h-auto max-h-80 w-full overflow-x-hidden overflow-y-auto scrollbar-gutter-stable pr-2">
              <h4>Units</h4>
              {unitsDependingOn.map((unit) => (
                <div
                  key={unit.id}
                  className="grid grid-cols-[35%_55%_10%] items-center py-2.5 px-1"
                >
                  <KatexSymbol symbol={unit.symbol} />

                  <div className="px-2">
                    <p className="text-xs text-mid wrap-break-word">
                      {unit.name}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        openDeleteUnitDialog(unit.id, unit.name);
                      }}
                      className="p-1.5 rounded-md text-light-grey hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete dimension"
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
                  <span className="font-bold text-black">{dimensionName}</span>{" "}
                  ?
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

      <DeleteUnitDialog
        open={deleteUnitDialog}
        onClose={() => {
          closeDeleteUnitDialog();
        }}
        unitId={unitToDelete.unitId}
        unitName={unitToDelete.unitName}
      />
    </>
  );
}
