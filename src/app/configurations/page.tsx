"use client";
import { useRouter } from "next/navigation";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useEffect, useState } from "react";
import { Result } from "@/shared/types/result";
import Dashboard from "@/components/dashboard/Dashboard";
import { useDashboardStore } from "@/stores/dashborad/useDashboard";
import CreateConfigurationDialog from "@/components/dashboard/dialog/CreateConfigurationDialog";
import { useProjectStore } from "@/stores/project/useProjectStore";
import { useMessageStore } from "@/stores/message/useMessageStore";
import { error } from "console";
import { ConfigurationDetail } from "@/shared/types/detail/ConfigurationDetail";

export default function ConfigurationsPage() {
  const router = useRouter();
  const { resetProjectStore } = useProjectStore();
  const {
    deleteConfiguration,
    loadConfiguration,
    resetConfigurationStore,
    listConfiguration,
    configurationState,
  } = useConfigurationStore();

  const { showError } = useMessageStore();
  const {
    configurationView,
    setConfigurationView,
    configurationSort,
    setConfigurationSort,
    configurationList,
    setConfigurationList,
  } = useDashboardStore();

  useEffect(() => {
    async function load() {
      const result = await listConfiguration();
      if (!result.success) {
        setConfigurationList([]);
      } else {
        setConfigurationList(result.value);
      }
    }
    load();
  }, [configurationState]);

  const handleOpenFail = () => {
    resetProjectStore();
    resetConfigurationStore();
  };

  const handleDelete = async (id: string) => {
    const result = await deleteConfiguration(id);
    if (!result.success) {
      showError(
        "Cannot Delete Configuration",
        "Failed to delete the configuration. Please try again.",
      );
    }
  };

  const handleOpen = async (id: string) => {
    const result = await loadConfiguration(id);
    if (!result.success) {
      showError(
        "Cannot Open Configuration",
        "This configuration could not be loaded.",
      );
      handleOpenFail();
      return;
    }
    router.push(`/configuration-editor?id=${id}`);
  };

  return (
    <Dashboard
      name="Configuration"
      details={configurationList}
      view={configurationView}
      setView={setConfigurationView}
      sort={configurationSort}
      setSort={setConfigurationSort}
      onClick={handleOpen}
      onDelete={handleDelete}
      onImport={() => {}}
      onExport={() => {}}
      dialog={(open: boolean, onClose: () => void) => (
        <CreateConfigurationDialog open={open} onClose={onClose} />
      )}
    />
  );
}
