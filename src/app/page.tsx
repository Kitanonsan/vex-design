"use client";
import Dashboard from "@/components/dashboard/Dashboard";
import CreateProjectDialog from "@/components/dashboard/dialog/CreateProjectDialog";
import { ConfigurationDetail } from "@/shared/types/detail/ConfigurationDetail";
import { ProjectDetail } from "@/shared/types/detail/ProjectDetail";

import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useDashboardStore } from "@/stores/dashborad/useDashboard";
import { useMessageStore } from "@/stores/message/useMessageStore";

import { useProjectStore } from "@/stores/project/useProjectStore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ProjectsPage() {
  const router = useRouter();

  const {
    deleteProject,
    listProject,
    loadProject,
    resetProjectStore,
    projectState,
  } = useProjectStore();

  const { loadConfiguration, resetConfigurationStore } =
    useConfigurationStore();

  const { showError } = useMessageStore();

  const {
    projectView,
    projectSort,
    setProjectView,
    setProjectSort,
    projectList,
    setProjectList,
  } = useDashboardStore();

  useEffect(() => {
    async function list() {
      const projectResult = await listProject();

      if (!projectResult.success) {
        setProjectList([]);
      } else {
        setProjectList(projectResult.value);
      }
    }
    list();
  }, [projectState]);

  const handleOpenFail = () => {
    resetProjectStore();
    resetConfigurationStore();
  };

  const handleDelete = async (id: string) => {
    const result = await deleteProject(id);
    if (!result.success) {
      showError("Delete Project Error", result.error.message);
    }
  };

  const handleOpen = async (id: string) => {
    // Load a project
    const projectStatus = await loadProject(id);

    if (!projectStatus.success) {
      alert("Load Project Not Success");
      showError("Project Load Failed", projectStatus.error.message);
      handleOpenFail();
      return;
    }
    // Use a configurationId in project for referencing
    const project = useProjectStore.getState().project!;
    //Load a configuration
    const configurationStatus = await loadConfiguration(
      project.configurationId,
    );
    if (!configurationStatus.success) {
      showError("Configuration Load Failed", configurationStatus.error.message);
      handleOpenFail();
      return;
    }

    router.push(`/project-editor?id=${id}`);
  };

  return (
    <Dashboard
      name="Project"
      details={projectList}
      view={projectView}
      setView={setProjectView}
      sort={projectSort}
      setSort={setProjectSort}
      onClick={handleOpen}
      onDelete={handleDelete}
      onImport={() => {}}
      onExport={() => {}}
      dialog={(open: boolean, onClose: () => void) => (
        <CreateProjectDialog open={open} onClose={onClose} />
      )}
    />
  );
}
