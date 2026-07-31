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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Project</DialogTitle>
        </DialogHeader>

        <FieldGroup>
          <Field>
            <FieldLabel>
              <Label>Name</Label>
            </FieldLabel>
            <Input
              type="text"
              value={configurationName}
              onChange={(e) => {
                setConfigurationName(e.target.value);
              }}
            />
          </Field>
          <Field>
            <FieldLabel>Template</FieldLabel>
            <Select
              value={templateId}
              onValueChange={(v) => {
                setTemplateId(v);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectGroup>
                  <SelectItem key={"Blank"} value={"Blank"}>
                    Blank
                  </SelectItem>
                  <SelectItem key={"Default"} value="Default">
                    Default
                  </SelectItem>
                  {configurationList.map((detail) => (
                    <SelectItem key={detail.id} value={detail.id}>
                      {detail.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>

        <DialogFooter>
          <Button
            onClick={() => {
              handleClose();
            }}
          >
            Close
          </Button>
          <Button
            disabled={!isFormValid}
            onClick={() => {
              handleCreate();
            }}
          >
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
