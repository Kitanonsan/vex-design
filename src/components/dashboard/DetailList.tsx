"use client";
import { Trash2 } from "lucide-react";
import { formatDate } from "@/shared/utils/time/FormatDate";
import { DetailProps } from "./props";
import DeleteDialog from "./dialog/DeleteDialog";
import { useState } from "react";

export default function DetailList({
  detail,
  onClick,
  onDelete,
  onExport,
}: DetailProps) {
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  return (
    <div className="group h-auto w-full bg-white grid grid-cols-[25%_45%_10%_10%_10%] p-5 mb-5 border border-gray-200 hover:border-black/20 hover:shadow-lg rounded-xl transition-all duration-200 items-center select-none">
      {/* Name & IDs Column */}
      <div
        className="h-full w-full px-3 cursor-pointer flex flex-col justify-center space-y-1"
        onClick={(e) => {
          e.stopPropagation();
          onClick(detail.id);
        }}
      >
        <p className="font-bold text-black text-sm wrap-break-word group-hover:text-black transition-colors">
          {detail.name}
        </p>
        <p className="text-[11px] text-mid font-mono truncate">
          ID: {detail.id}
        </p>
        {detail.configurationId && (
          <p className="text-[11px] text-mid font-mono truncate">
            Configuration ID: {detail.configurationId}
          </p>
        )}
      </div>

      {/* Description Column */}
      <div
        className="px-3 wrap-break-word cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          onClick(detail.id);
        }}
      >
        <p className="text-xs text-mid leading-relaxed line-clamp-2">
          {detail.description}
        </p>
      </div>

      {/* Last Modified Date */}
      <div className="px-3 flex items-center justify-center">
        <p className="text-center text-xs font-medium text-mid">
          {formatDate(detail.lastModifiedDate)}
        </p>
      </div>

      {/* Created Date */}
      <div className="px-3 flex items-center justify-center">
        <p className="text-center text-xs font-medium text-mid">
          {formatDate(detail.createdDate)}
        </p>
      </div>

      {/* Delete Button */}
      <div className="flex items-center justify-center">
        <button
          className="opacity-0 group-hover:opacity-100 p-2  text-light-grey hover:text-red-500 transition-all duration-200 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            setOpenDeleteDialog(true);
          }}
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Delete Dialog */}
      <DeleteDialog
        type={detail.configurationId ? "Project" : "Configuration"}
        itemName={detail.name}
        open={openDeleteDialog}
        onClose={() => {
          setOpenDeleteDialog(false);
        }}
        onDelete={() => {
          onDelete(detail.id);
        }}
      />
    </div>
  );
}
