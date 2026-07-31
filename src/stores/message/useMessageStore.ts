import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";

interface ErrorState {
  title: string;
  message: string;
}

export interface Log {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  type: "error" | "warning" | "info";
}

interface MessageStore {
  error: ErrorState | null;
  logs: Log[];
  openLogs: boolean;
  showError: (title: string, message: string, putToLogs?: boolean) => void;
  clearError: () => void;
  showLogs: () => void;
  closeLogs: () => void;
  newMessageLog: (
    type: "error" | "warning" | "info",
    title: string,
    message: string,
  ) => void;
  clearLogs: () => void;
}

export const useMessageStore = create<MessageStore>((set, get) => ({
  error: null,
  logs: [],
  openLogs: false,

  showError: (title, message, putToLogs) => {
    set({ error: { title, message } });

    if (putToLogs === true) {
      const newLog: Log = {
        id: uuidv4(),
        timestamp: Date.now().toString(),
        title: title,
        message: message,
        type: "error",
      };
      set((state) => ({
        logs: [...state.logs, newLog],
      }));
    }
  },

  clearError: () => {
    set({ error: null });
  },

  showLogs: () => {
    set({ openLogs: true });
  },

  closeLogs: () => {
    set({ openLogs: false });
  },

  newMessageLog: (type, title, message) => {
    const newMessageLog: Log = {
      id: uuidv4(),
      timestamp: Date.now().toString(),
      title: title,
      message: message,
      type: type,
    };

    set((state) => ({ logs: [...state.logs, newMessageLog] }));
  },

  clearLogs: () => {
    set({ logs: [] });
  },
}));
