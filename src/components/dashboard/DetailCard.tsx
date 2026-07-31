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
    <div className="relative flex flex-col h-96 w-full rounded-xl bg-white overflow-hidden hover:shadow-xl transition duration-200">
      {/* Delete Button */}
      <button
        className="absolute top-5 right-5 z-10 opacity-0 rounded-sm cursor-pointer hover:opacity-100 transition duration-400 "
        onClick={(e) => {
          e.stopPropagation();
          setOpenDeleteDialog(true);
        }}
      >
        <Trash2 className="text-rose-500 " />
      </button>

      {/* TODO: Export function (next version)*/}
      {/* <button className="absolute top-5 left-5 z-10 opacity-0 hover:opacity-100 transition duration-400">
        <FileUp />
      </button> */}

      {/* Image */}
      <div className="flex h-54 w-full justify-center items-center "></div>

      {/* Detail Section */}
      <div
        className="flex flex-col grow px-5 pb-5 pt-4 cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          onClick(detail.id);
        }}
      >
        <div className="h-6 w-full">
          <p className="truncate font-medium ">{detail.name}</p>
        </div>
        <div className="h-auto w-full mt-1">
          <p className="text-xs line-clamp-4">{detail.description}</p>
        </div>
        <div className="grid grid-cols-2 mt-auto">
          <div>
            <p className="text-left text-xs">
              Edit {formatDate(detail.lastModifiedDate)}
            </p>
          </div>
          <div>
            <p className="text-right text-xs">
              Created {formatDate(detail.createdDate)}
            </p>
          </div>

          {/* TODO: Owner text */}
          {/* <div className="text-center text-xs truncate"> <p>By: {detail.owner}</p></div> */}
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
