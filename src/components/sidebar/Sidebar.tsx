"use client";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { FolderCode, FolderCog, Settings, PencilRuler } from "lucide-react";
import { useProjectStore } from "@/stores/project/useProjectStore";
import { useConfigurationStore } from "@/stores/configuration/useConfigurationStore";

export function Sidebar() {
  const pathname = usePathname();

  const isDashboard = pathname === "/" || pathname === "/configurations";
  const isProjectEditor = pathname === "/project-editor";
  const isConfigurationEditor = pathname === "/configuration-editor";

  const { project } = useProjectStore();
  const { configuration, updateConfigurationTime } = useConfigurationStore();

  return (
    <aside className="w-16 h-full bg-white border-r border-pale flex flex-col items-center py-8 gap-6 flex-none">
      {/* Dashboard — Projects & Configurations */}
      {isDashboard && (
        <div className="flex flex-col gap-5">
          <Link href="/">
            <div
              className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-200
              ${
                pathname === "/"
                  ? "bg-white border border-gray-200 shadow-sm text-black"
                  : "text-gray-300 hover:text-black hover:bg-slate-50"
              }`}
            >
              <FolderCode
                className={`w-5 h-5 ${pathname === "/" ? "stroke-[2.5px]" : ""}`}
              />
            </div>
          </Link>

          <Link href="/configurations">
            <div
              className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-200
              ${
                pathname === "/configurations"
                  ? "bg-white border border-gray-200 shadow-sm text-black"
                  : "text-gray-300 hover:text-black hover:bg-slate-50"
              }`}
            >
              <FolderCog
                className={`w-5 h-5 ${pathname === "/configurations" ? "stroke-[2.5px]" : ""}`}
              />
            </div>
          </Link>
        </div>
      )}

      {(isProjectEditor || isConfigurationEditor) && (
        <div className="flex flex-col gap-5">
          {project && (
            <Link href={`/project-editor?id=${project ? project.id : ""}`}>
              <div
                className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-200
              ${
                pathname === "/project-editor"
                  ? "bg-white border border-gray-200 shadow-sm text-black"
                  : "text-gray-300 hover:text-black hover:bg-slate-50"
              }`}
              >
                <PencilRuler
                  className={`w-5 h-5 ${pathname === "/project-editor" ? "stroke-[2.5px]" : ""}`}
                />
              </div>
            </Link>
          )}
          {configuration && (
            <Link
              href={`/configuration-editor?id=${configuration ? configuration.id : ""}`}
            >
              <div
                className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-200
              ${
                pathname === "/configuration-editor"
                  ? "bg-white border border-gray-200 shadow-sm text-black"
                  : "text-gray-300 hover:text-black hover:bg-slate-50"
              }`}
              >
                <Settings
                  className={`w-5 h-5 ${pathname === "/configuration-editor" ? "stroke-[2.5px]" : ""}`}
                />
              </div>
            </Link>
          )}
        </div>
      )}
    </aside>
  );
}
