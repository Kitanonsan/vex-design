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
import { useEffect, useState } from "react";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useProjectStore } from "@/stores/project/useProjectStore";
import { Button } from "@/components/ui/button";
import { useMessageStore } from "@/stores/message/useMessageStore";
import { ProjectDetail } from "@/shared/types/detail/ProjectDetail";
import { ConfigurationDetail } from "@/shared/types/detail/ConfigurationDetail";

export default function CreateProjectDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { listConfiguration, configurationState } = useConfigurationStore();

  const { listProject, createProject, projectState } = useProjectStore();

  const { showError } = useMessageStore();

  const [projectName, setProjectName] = useState("");
  const [configurationId, setConfigurationId] = useState("");
  const [projectList, setProjectList] = useState<ProjectDetail[]>([]);
  const [configurationList, setConfigurationList] = useState<
    ConfigurationDetail[]
  >([]);

  useEffect(() => {
    async function list() {
      const configResult = await listConfiguration();
      if (!configResult.success) {
        setConfigurationList([]);
      } else {
        setConfigurationList(configResult.value);
      }
      const projectResult = await listProject();
      if (!projectResult.success) {
        setProjectList([]);
      } else {
        setProjectList(projectResult.value);
      }
    }
    list();
  }, [configurationState, projectState]);

  const handleCreate = async () => {
    const result = await createProject(projectName, configurationId);
    if (!result.success) {
      showError("Create Project Failed", result.error.message);
    }
    handleClose();
  };

  const handleClose = () => {
    setProjectName("");
    setConfigurationId("");
    setProjectList([]);
    setConfigurationList([]);
    onClose();
  };

  const isFormValid =
    projectName !== "" &&
    !projectList.some((project) => project.name === projectName) &&
    configurationId !== "";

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
            Create Project
          </DialogTitle>
        </DialogHeader>

        {/* Form Fields */}
        <FieldGroup className="space-y-4">
          {/* Project Name Field */}
          <Field className="flex flex-col space-y-1.5">
            <FieldLabel>
              <Label className="text-xs font-semibold text-black uppercase tracking-wider">
                Name
              </Label>
            </FieldLabel>
            <Input
              type="text"
              value={projectName}
              onChange={(e) => {
                setProjectName(e.target.value);
              }}
              className="w-full px-3 py-2 text-sm rounded-lg border border-light-grey bg-white text-black placeholder:text-light-grey focus:border-black focus:outline-none transition-colors"
            />
          </Field>

          {/* Configuration Select Field */}
          <Field className="flex flex-col space-y-1.5">
            <FieldLabel>
              <Label className="text-xs font-semibold text-black uppercase tracking-wider">
                Configuration
              </Label>
            </FieldLabel>
            <Select
              value={configurationId}
              onValueChange={(v) => {
                setConfigurationId(v);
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
