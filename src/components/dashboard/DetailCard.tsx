"use client";
import { Detail } from "@/shared/types/detail/Detail";
import { Card, CardContent } from "@/components/ui/card";
import { DetailProps } from "./props";
import { formatDate } from "@/shared/utils/time/FormatDate";
import { Trash2, FileUp } from "lucide-react";
import { useState } from "react";
import DeleteDialog from "./dialog/DeleteDialog";

export default function DetailCard({
  detail,
  onClick,
  onDelete,
  onExport,
}: DetailProps) {
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  return (
    <div className="group relative flex flex-col h-96 w-full rounded-xl bg-white border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 select-none">
      {/* Delete Button */}
      <button
        type="button"
        className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 p-2  text-light-grey hover:text-red-500 transition-all duration-200 cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          setOpenDeleteDialog(true);
        }}
        title="Delete"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {/* TODO: Export function (next version) */}
      {/* <button className="absolute top-4 left-4 z-10 opacity-0 group-hover:opacity-100 p-2 rounded-full bg-white/90 shadow-md border border-pale hover:bg-surface text-dark transition-all duration-200 cursor-pointer">
    <FileUp className="w-4 h-4" />
  </button> */}

      {/* Image Placeholder / Container */}
      <div className="flex h-54 w-full justify-center items-center  bg-white overflow-hidden"></div>

      {/* Detail Section */}
      <div
        className="flex flex-col grow px-5 pb-5 pt-4 cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          onClick(detail.id);
        }}
      >
        {/* Name */}
        <div className="h-6 w-full mb-1">
          <p className="truncate font-bold text-base text-black group-hover:text-black transition-colors">
            {detail.name}
          </p>
        </div>

        {/* Description */}
        <div className="h-auto w-full mb-3">
          <p className="text-xs text-mid line-clamp-3 leading-relaxed">
            {detail.description}
          </p>
        </div>

        {/* Footer Meta Information */}
        <div className="grid grid-cols-2 mt-auto pt-2 border-t border-pale/50 items-center">
          <div>
            <p className="text-left text-[11px] font-medium text-mid">
              Edit {formatDate(detail.lastModifiedDate)}
            </p>
          </div>
          <div>
            <p className="text-right text-[11px] font-medium text-mid">
              Created {formatDate(detail.createdDate)}
            </p>
          </div>

          {/* TODO: Owner text */}
          {/* <div className="col-span-2 text-center text-[11px] text-mid truncate mt-1">
        <p>By: {detail.owner}</p>
      </div> */}
        </div>
      </div>

      {/* Delete dialog */}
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
