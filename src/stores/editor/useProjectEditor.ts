import { create } from "zustand";

interface ProjectEditorStore {
  selectedNodeId: string;
  selectedEdgeId: string;

  setSelectedNodeId: (nodeId: string) => void;
  setSelectedEdgeId: (edgeId: string) => void;

  resetProjectEditorStore: () => void;
}

export const useProjectEditorStore = create<ProjectEditorStore>((set, get) => ({
  selectedNodeId: "",
  selectedEdgeId: "",

  setSelectedNodeId: (nodeId) =>
    set({ selectedNodeId: nodeId, selectedEdgeId: "" }),
  setSelectedEdgeId: (edgeId) =>
    set({ selectedEdgeId: edgeId, selectedNodeId: "" }),

  resetProjectEditorStore: () => {
    set({
      selectedNodeId: "",
      selectedEdgeId: "",
    });
  },
}));
