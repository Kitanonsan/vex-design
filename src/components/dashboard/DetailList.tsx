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
    <div
      className={
        "h-auto w-full bg-white grid grid-cols-[25%_45%_10%_10%_10%] p-5 mb-5 transition duration-200 hover:shadow-lg rounded-xl"
      }
    >
      <div
        className="h-full w-full px-3 cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          onClick(detail.id);
        }}
      >
        <p className="font-medium wrap-break-word">{detail.name}</p>
        <p className="text-xs">ID: {detail.id}</p>
        {detail.configurationId && (
          <p className="text-xs">Configuration ID: {detail.configurationId}</p>
        )}
      </div>
      <div className="px-3 wrap-break-word">
        <p>{detail.description}</p>
      </div>
      <div className="px-3 items-center content-center">
        <p className="text-center text-sm">
          {formatDate(detail.lastModifiedDate)}
        </p>
      </div>
      <div className="px-3 justify-center content-center">
        <p className="text-center text-sm">{formatDate(detail.createdDate)}</p>
      </div>

      {/* Delete Button */}
      <div className="mx-auto my-auto">
        <button
          className="opacity-0 hover:opacity-100 transition duration-400 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            setOpenDeleteDialog(true);
          }}
        >
          <Trash2 className="text-rose-400 " />
        </button>
      </div>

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
