import { Detail } from "@/shared/types/detail/Detail";

export interface DetailProps {
  detail: Detail;
  onClick: (id: string) => void;
  onDelete: (id: string) => void;
  onExport: (id: string) => void;
}

export interface DetailLayoutProps {
  details: Detail[];
  onClick: (id: string) => void;
  onDelete: (id: string) => void;
  onExport: (id: string) => void;
}
