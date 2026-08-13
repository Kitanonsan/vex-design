"use client";
import KatexSymbol from "@/components/katex/KatexSymbol";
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
import { useConfigurationEditorStore } from "@/stores/editor/useConfigurationEditor";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import DeleteParameterDialog from "./DeleteParameterDialog";
import DeleteLocalParameterDialog from "@/components/configuration-editor/component/dialog/local-parameter/DeleteLocalParameterDialog";

export default function DeleteUnitDialog({
  unitId,
  unitName,
  open,
  onClose,
}: {
  unitId: string;
  unitName: string;
  open: boolean;
  onClose: () => void;
}) {
  const { configuration, deleteUnit, resetEdgeUnit } = useConfigurationStore();

  const parametersDependingOn = configuration
    ? configuration.getParameterRegistry().getParametersByUnitId(unitId)
    : [];

  const localParameterDependingOn = configuration
    ? configuration
        .getComponentRegistry()
        .getTransformComponentsByUnitId(unitId)
    : [];

  const IsEdgeUsing = configuration ? configuration.edgeHasUnit(unitId) : false;

  //Reset Edge Unit Dialog
  const [edgeUnitDialog, setEdgeUnitDialog] = useState(false);

  //Delete Parameter Dialog
  const [parameterToDelete, setParameterToDelete] = useState<{
    parameterId: string;
    parameterName: string;
  }>({ parameterId: "", parameterName: "" });

  const [deleteParameterDialog, setDeleteParameterDialog] = useState(false);

  const openDeleteParameterDialog = (
    parameterId: string,
    parameterName: string,
  ) => {
    setParameterToDelete({
      parameterId,
      parameterName,
    });
    setDeleteParameterDialog(true);
  };

  const closeDeleteParameterDialog = () => {
    setDeleteParameterDialog(false);
    setParameterToDelete({ parameterId: "", parameterName: "" });
  };

  //Delete Local Parameter Dialog
  const [localParameterToDelete, setLocalParameterToDelete] = useState<{
    componentId: string;
    componentName: string;
    localParameterId: string;
    localParameterName: string;
  }>({
    componentId: "",
    componentName: "",
    localParameterId: "",
    localParameterName: "",
  });

  const [deleteLocalParameterDialog, setDeleteLocalParameterDialog] =
    useState(false);

  const openDeleteLocalParameterDialog = (
    componentId: string,
    componentName: string,
    localParameterId: string,
    localParameterName: string,
  ) => {
    setLocalParameterToDelete({
      componentId,
      componentName,
      localParameterId,
      localParameterName,
    });
    setDeleteLocalParameterDialog(true);
  };

  const closeDeleteLocalParameterDialog = () => {
    setDeleteLocalParameterDialog(false);
    setLocalParameterToDelete({
      componentId: "",
      componentName: "",
      localParameterId: "",
      localParameterName: "",
    });
  };

  //Delete Unit Form

  const isFormValid =
    !IsEdgeUsing &&
    parametersDependingOn.length === 0 &&
    localParameterDependingOn.length === 0;

  const handleClose = () => {
    onClose();
    setEdgeUnitDialog(false);
    closeDeleteParameterDialog();
    closeDeleteLocalParameterDialog();
  };

  const handleDelete = () => {
    deleteUnit(unitId);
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
              Delete Unit
            </DialogTitle>
          </DialogHeader>

          {/* Message Body */}
          {!isFormValid ? (
            <div className="h-auto max-h-80 w-full overflow-x-hidden overflow-y-auto scrollbar-gutter-stable pr-2">
              {IsEdgeUsing && (
                <div className="w-full p-4 rounded-xl  flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold ">
                      Edge using this unit
                    </p>
                    <p className="text-xs ">
                      Reset the edge unit configuration if you need to delete
                      this unit.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEdgeUnitDialog(true);
                    }}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-red-400 hover:bg-red-500 text-white transition-colors cursor-pointer shadow-sm shrink-0 self-start sm:self-center"
                  >
                    Reset Unit
                  </button>
                </div>
              )}

              {/* 2. Global Parameters Section */}
              {parametersDependingOn.length !== 0 && (
                <div className="w-full bg-white p-4 space-y-3">
                  <h4 className="text-xs font-bold text-black uppercase tracking-wider">
                    Parameters
                  </h4>
                  {parametersDependingOn.map((parameter) => (
                    <div
                      key={parameter.id}
                      className="grid grid-cols-[35%_55%_10%] items-center py-2.5 px-1 hover:bg-surface rounded-lg transition-colors group"
                    >
                      <KatexSymbol symbol={parameter.symbol} />

                      <div className="pr-2">
                        <p className="text-xs text-mid wrap-break-word">
                          {parameter.name}
                        </p>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            openDeleteParameterDialog(
                              parameter.id,
                              parameter.name,
                            );
                          }}
                          className="p-1.5 rounded-md text-light-grey hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 3. Local Parameters Section */}
              {localParameterDependingOn.length !== 0 && (
                <div className="w-full bg-white p-4 space-y-4">
                  <h4 className="text-xs font-bold text-black uppercase tracking-wider">
                    Local Parameters
                  </h4>
                  <div className="space-y-4">
                    {localParameterDependingOn.map(
                      ([component, parameters]) => (
                        <div key={component.id} className="p-3 space-y-2">
                          {/* Component Name Header */}
                          <div className="flex items-center gap-2 pb-1 ">
                            <p className="text-xs font-semibold text-black bg-white px-2 py-0.5 wrap-break-word">
                              {component.name}
                            </p>
                          </div>

                          {/* Component's Parameters List */}
                          {parameters.map((parameter) => (
                            <div
                              key={parameter.id}
                              className="grid grid-cols-[35%_55%_10%] items-center py-2 px-1 hover:bg-white rounded-lg transition-colors group"
                            >
                              <KatexSymbol symbol={parameter.symbol} />

                              <div className="pr-2">
                                <p className="text-xs text-mid wrap-break-word">
                                  {parameter.name}
                                </p>
                              </div>
                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    openDeleteLocalParameterDialog(
                                      component.id,
                                      component.name,
                                      parameter.id,
                                      parameter.name,
                                    );
                                  }}
                                  className="p-1.5 rounded-md text-light-grey hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="my-2 p-3 rounded-xl  overflow-y-auto">
              <p className="text-sm text-dark leading-relaxed wrap-break-word">
                Are you sure you want to delete{" "}
                <span className="font-bold text-black">{unitName}</span> ?
              </p>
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

      <DeleteParameterDialog
        open={deleteParameterDialog}
        onClose={() => {
          closeDeleteParameterDialog();
        }}
        parameterId={parameterToDelete.parameterId}
        parameterName={parameterToDelete.parameterName}
      />

      <DeleteLocalParameterDialog
        open={deleteLocalParameterDialog}
        onClose={() => {
          closeDeleteLocalParameterDialog();
        }}
        compoentId={localParameterToDelete.componentId}
        componentName={localParameterToDelete.componentName}
        localParameterId={localParameterToDelete.localParameterId}
        localParameterName={localParameterToDelete.localParameterName}
      />

      {/* Edge Reset Unit Dialog */}
      <Dialog
        open={edgeUnitDialog}
        onOpenChange={(open) => {
          setEdgeUnitDialog(false);
        }}
      >
        <DialogContent className="max-w-md bg-white border border-pale rounded-2xl p-6 shadow-xl select-none">
          {/* Dialog Header */}
          <DialogHeader className="mb-2">
            <DialogTitle className="text-xl font-bold text-black tracking-tight">
              Reset Edge Unit
            </DialogTitle>
          </DialogHeader>

          {/* Message Body */}
          <div className="my-2 p-3 rounded-xl  overflow-y-auto">
            <p className="text-sm text-dark leading-relaxed wrap-break-word">
              Are you sure you want to reset edge units ?
            </p>
          </div>

          {/* Dialog Footer Actions */}
          <DialogFooter className="mt-4 flex justify-end gap-2 pt-2 ">
            <Button
              onClick={() => {
                setEdgeUnitDialog(false);
              }}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-pale bg-white text-dark hover:bg-surface transition-colors cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                resetEdgeUnit();
                setEdgeUnitDialog(false);
              }}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors cursor-pointer shadow-sm"
            >
              Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
