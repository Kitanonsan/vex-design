import { ConfigurationDetail } from "@/shared/types/detail/ConfigurationDetail";
import { ProjectDetail } from "@/shared/types/detail/ProjectDetail";
import { SortOption, ViewOption } from "@/shared/types/option/Option";
import { create } from "zustand";

interface DashboardStore {
  projectView: ViewOption;
  projectSort: SortOption;
  projectList: ProjectDetail[];

  configurationView: ViewOption;
  configurationSort: SortOption;
  configurationList: ConfigurationDetail[];

  setProjectView: (view: ViewOption) => void;
  setProjectSort: (sort: SortOption) => void;
  setProjectList: (list: ProjectDetail[]) => void;

  setConfigurationView: (view: ViewOption) => void;
  setConfigurationSort: (sort: SortOption) => void;
  setConfigurationList: (list: ConfigurationDetail[]) => void;
}

export const useDashboardStore = create<DashboardStore>((set, get) => ({
  projectView: "Card",
  projectSort: "Modified-New-Old",
  projectList: [],
  configurationView: "Card",
  configurationSort: "Modified-New-Old",
  configurationList: [],

  setProjectView: (view) => set({ projectView: view }),
  setProjectSort: (sort) => set({ projectSort: sort }),
  setProjectList: (list) => set({ projectList: list }),

  setConfigurationView: (view) => set({ configurationView: view }),
  setConfigurationSort: (sort) => set({ configurationSort: sort }),
  setConfigurationList: (list) => set({ configurationList: list }),
}));
