import { create } from "zustand";

interface ConfigurationEditorStore {
  currentPage: "Parameter" | "Edge" | "Component";
  selectedComponentId: string;
  selectedPortId: string;

  setCurrentPage: (page: "Parameter" | "Edge" | "Component") => void;
  setSelectedComponentId: (componentId: string) => void;
  setSelectedPortId: (portId: string) => void;

  resetConfigurationEditorStore: () => void;
}

export const useConfigurationEditorStore = create<ConfigurationEditorStore>(
  (set, get) => ({
    currentPage: "Parameter",
    selectedComponentId: "",
    selectedPortId: "",

    setCurrentPage: (page) => set({ currentPage: page }),
    setSelectedComponentId: (componentId) =>
      set({ selectedComponentId: componentId, selectedPortId: "" }),
    setSelectedPortId: (portId) => set({ selectedPortId: portId }),

    resetConfigurationEditorStore: () => {
      set({
        currentPage: "Parameter",
        selectedComponentId: "",
        selectedPortId: "",
      });
    },
  }),
);
