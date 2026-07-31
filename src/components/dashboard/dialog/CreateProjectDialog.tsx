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
              value={projectName}
              onChange={(e) => {
                setProjectName(e.target.value);
              }}
            />
          </Field>
          <Field>
            <FieldLabel>
              <Label>Configuration</Label>
            </FieldLabel>
            <Select
              value={configurationId}
              onValueChange={(v) => {
                setConfigurationId(v);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectGroup>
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
