"use client";
import { DetailLayoutProps, DetailProps } from "./props";
import { formatDate } from "@/shared/utils/time/FormatDate";
import { Trash2 } from "lucide-react";
import DetailList from "./DetailList";

export default function ListLayout({
  details,
  onClick,
  onDelete,
  onExport,
}: DetailLayoutProps) {
  return (
    <div className="h-auto w-full">
      {/* Header */}
      <div className={"w-full grid grid-cols-[25%_45%_10%_10%_10%] p-5 mb-5"}>
        <div className="px-3">
          <p className="text-left font-bold">Name</p>
        </div>
        <div className="px-3">
          <p className="text-left font-bold">Description</p>
        </div>
        <div className="px-3">
          <p className="text-center font-bold">Edited</p>
        </div>
        <div className="px-3">
          <p className="text-center font-bold">Created</p>
        </div>
        <div className=""></div>
      </div>
      {/* List */}
      {details.map((detail) => (
        <DetailList
          key={detail.id}
          detail={detail}
          onClick={onClick}
          onDelete={onDelete}
          onExport={onExport}
        />
      ))}
    </div>
  );
}
