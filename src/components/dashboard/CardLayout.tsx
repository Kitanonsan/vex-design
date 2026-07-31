"use client";
import { Detail } from "@/shared/types/detail/Detail";
import DetailCard from "./DetailCard";
import { DetailLayoutProps, DetailProps } from "./props";

export default function CardLayout({
  details,
  onClick,
  onDelete,
  onExport,
}: DetailLayoutProps) {
  return (
    <div className="h-auto w-full px-2 grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 gap-y-4 gap-x-8">
      {details.map((detail) => (
        <DetailCard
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
