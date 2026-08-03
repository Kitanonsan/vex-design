"use client";
import ParameterContent from "@/components/configuration-editor/parameter/ParameterContent";
import EdgeContent from "@/components/configuration-editor/edge/EdgeContent";
import ComponentContent from "@/components/configuration-editor/component/ComponentContent";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useProjectStore } from "@/stores/project/useProjectStore";
import { useConfigurationEditorStore } from "@/stores/editor/useConfigurationEditor";

export default function page() {
  const { project } = useProjectStore();
  const { configuration } = useConfigurationStore();

  const { currentPage, setCurrentPage } = useConfigurationEditorStore();

  return (
    <Tabs
      defaultValue={currentPage}
      onValueChange={(value) => {
        setCurrentPage(value as "Parameter" | "Edge" | "Component");
      }}
      className="w-full h-full p-5"
    >
      <TabsList>
        <TabsTrigger value="Parameter" className="font-bold cursor-pointer">
          Parameter
        </TabsTrigger>
        <TabsTrigger value="Edge" className="font-bold cursor-pointer">
          Edge
        </TabsTrigger>
        <TabsTrigger value="Component" className="font-bold cursor-pointer">
          Component
        </TabsTrigger>
      </TabsList>
      <TabsContent value="Parameter">
        <ParameterContent />
      </TabsContent>
      <TabsContent value="Edge">
        <EdgeContent />
      </TabsContent>
      <TabsContent value="Component">
        <ComponentContent />
      </TabsContent>
    </Tabs>
  );
}
