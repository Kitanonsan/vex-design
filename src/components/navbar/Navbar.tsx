"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Menubar, MenubarMenu, MenubarTrigger } from "../ui/menubar";
import Image from "next/image";
import Link from "next/link";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";
import { useProjectStore } from "@/stores/project/useProjectStore";
import { useMessageStore } from "@/stores/message/useMessageStore";
import { useConfigurationEditorStore } from "@/stores/editor/useConfigurationEditor";

export function Navbar() {
  const pathname = usePathname();
  const isProjectEditor = pathname === "/project-editor";
  const isConfigurationEditor = pathname === "/configuration-editor";

  const {
    configuration,
    saveConfiguration,
    resetConfigurationStore,
    configurationState,
  } = useConfigurationStore();

  const { resetConfigurationEditorStore } = useConfigurationEditorStore();

  const { project, saveProject, resetProjectStore, projectState } =
    useProjectStore();

  const { showError, clearLogs, showLogs } = useMessageStore();

  const isProjectDirty = project?.getIsDirty();
  const isConfigurationDirty = configuration?.getIsDirty();

  const handleHome = () => {
    resetProjectStore();
    resetConfigurationStore();
    resetConfigurationEditorStore();
    clearLogs();
  };

  const handleSave = async () => {
    await saveProject();
    await saveConfiguration();
  };

  return (
    <nav className="flex items-center w-full h-16 px-8 bg-black">
      {/* Logo */}
      <Link
        href="/"
        className="shrink-0 mr-12"
        onClick={() => {
          handleHome();
        }}
      >
        <Image
          src="/logos/VExDesignWhite.svg"
          alt="VEx Design Logo"
          width={100}
          height={40}
          priority
          className="hover:opacity-80 transition-opacity"
        />
      </Link>

      {/* Project Editor Page */}
      {isProjectEditor && (
        <div className="flex flex-row gap-4 font-bold">
          <div>
            <button
              className={`text-white rounded-sm opacity-50 opacity-${isProjectDirty || isConfigurationDirty ? 100 : 50} 
              hover:opacity-90 cursor-pointer`}
              onClick={(e) => {
                e.stopPropagation();
                handleSave();
              }}
            >
              Save
            </button>
          </div>
          <div>
            <button className="text-white rounded-sm opacity-50 hover:opacity-90 cursor-pointer">
              Description
            </button>
          </div>
          <div>
            <button className="text-white rounded-sm opacity-50 hover:opacity-90 cursor-pointer">
              Execute
            </button>
          </div>
          <div>
            <button
              className="text-white rounded-sm opacity-50 hover:opacity-90 cursor-pointer"
              onClick={() => {
                showLogs();
              }}
            >
              Logs
            </button>
          </div>
        </div>
      )}

      {/* Configuration Editor Page */}
      {isConfigurationEditor && (
        <div className="flex flex-row gap-4 font-bold">
          <div>
            <button
              className={`text-white rounded-sm opacity-50 opacity-${isProjectDirty || isConfigurationDirty ? 100 : 50} 
              hover:opacity-90 cursor-pointer`}
              onClick={(e) => {
                e.stopPropagation();
                handleSave();
              }}
            >
              Save
            </button>
          </div>
          <div>
            <button className="text-white rounded-sm opacity-50 hover:opacity-90 cursor-pointer">
              Description
            </button>
          </div>
          <div>
            <button
              className="text-white rounded-sm opacity-50 hover:opacity-90 cursor-pointer"
              onClick={() => {
                showLogs();
              }}
            >
              Logs
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
