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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfigurationDetail } from "@/shared/types/detail/ConfigurationDetail";

import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useMessageStore } from "@/stores/message/useMessageStore";
import { useEffect, useState } from "react";

export default function CreateConfigurationDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    createConfiguration,
    createConfigurationFrom,
    listConfiguration,
    configurationState,
  } = useConfigurationStore();

  const { showError } = useMessageStore();

  const [configurationName, setConfigurationName] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [configurationList, setConfigurationList] = useState<
    ConfigurationDetail[]
  >([]);

  useEffect(() => {
    async function list() {
      const result = await listConfiguration();
      if (!result.success) {
        setConfigurationList([]);
      } else {
        setConfigurationList(result.value);
      }
    }

    list();
  }, [configurationState]);

  const handleCreate = async () => {
    if (templateId === "Blank") {
      const result = await createConfiguration(configurationName);
      if (!result.success) {
        showError("Create Configuration Failed", result.error.message);
      }
    } else if (templateId === "Default") {
      handleClose();
    } else {
      const result = await createConfigurationFrom(
        templateId,
        configurationName,
      );
      if (!result.success) {
        showError("Create Configuration Failed", result.error.message);
      }
    }
    handleClose();
  };

  const handleClose = () => {
    setConfigurationName("");
    setTemplateId("");
    setConfigurationList([]);
    onClose();
  };

  const isFormValid =
    configurationName !== "" &&
    !configurationList.some((config) => config.name === configurationName) &&
    templateId !== "";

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
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-black tracking-tight">
            Create Configuration
          </DialogTitle>
        </DialogHeader>

        {/* Form Fields */}
        <FieldGroup className="space-y-4">
          {/* Configuration Name Field */}
          <Field className="flex flex-col space-y-1.5">
            <FieldLabel>
              <Label className="text-xs font-semibold text-black uppercase tracking-wider">
                Name
              </Label>
            </FieldLabel>
            <Input
              type="text"
              value={configurationName}
              onChange={(e) => {
                setConfigurationName(e.target.value);
              }}
              className="w-full px-3 py-2 text-sm rounded-lg border border-light-grey bg-white text-black placeholder:text-light-grey focus:border-black focus:outline-none transition-colors"
            />
          </Field>

          {/* Template Select Field */}
          <Field className="flex flex-col space-y-1.5">
            <FieldLabel className="text-xs font-semibold text-black uppercase tracking-wider">
              Template
            </FieldLabel>
            <Select
              value={templateId}
              onValueChange={(v) => {
                setTemplateId(v);
              }}
            >
              <SelectTrigger className="w-full h-10 px-3 rounded-lg border border-light-grey bg-white text-black text-sm focus:border-black focus:outline-none transition-colors">
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                position="popper"
                className="bg-white border border-pale rounded-xl shadow-lg my-1"
              >
                <SelectGroup>
                  <SelectItem
                    key={"Blank"}
                    value={"Blank"}
                    className="text-sm text-black cursor-pointer hover:bg-surface rounded-lg px-2 py-1.5"
                  >
                    Blank
                  </SelectItem>
                  <SelectItem
                    key={"Default"}
                    value="Default"
                    className="text-sm text-black cursor-pointer hover:bg-surface rounded-lg px-2 py-1.5"
                  >
                    Default
                  </SelectItem>
                  {configurationList.map((detail) => (
                    <SelectItem
                      key={detail.id}
                      value={detail.id}
                      className="text-sm text-black cursor-pointer hover:bg-surface rounded-lg px-2 py-1.5"
                    >
                      {detail.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>

        {/* Dialog Footer Actions */}
        <DialogFooter className="mt-6 flex justify-end gap-2 pt-2 border-t border-pale">
          <Button
            onClick={() => {
              handleClose();
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-pale bg-white text-dark hover:bg-surface transition-colors cursor-pointer"
          >
            Close
          </Button>
          <Button
            disabled={!isFormValid}
            onClick={() => {
              handleCreate();
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-black text-white hover:bg-dark disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-sm"
          >
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
