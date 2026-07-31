"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useProjectStore } from "@/stores/project/useProjectStore";
import React from "react";

export default function page() {
  const { project } = useProjectStore();
  const { configuration } = useConfigurationStore();
  return (
    <div className="w-full h-full overflow-hidden p-6 ">
      <p>Project ID: {project?.id}</p>
      <p>Configuration ID: {configuration?.id}</p>
    </div>
  );
}
