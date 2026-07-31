import { Detail } from "@/shared/types/detail/Detail";
import { SortOption } from "@/shared/types/option/Option";

export function sortDetail(details: Detail[], sort: SortOption) {
  return [...details].sort((a, b) => {
    switch (sort) {
      case "Name-A-Z":
        return a.name.localeCompare(b.name);
      case "Name-Z-A":
        return b.name.localeCompare(a.name);
      case "Modified-New-Old":
        return b.lastModifiedDate.getTime() - a.lastModifiedDate.getTime();
      case "Modified-Old-New":
        return a.lastModifiedDate.getTime() - b.lastModifiedDate.getTime();
      case "Created-New-Old":
        return b.createdDate.getTime() - a.createdDate.getTime();
      case "Created-Old-New":
        return a.createdDate.getTime() - b.createdDate.getTime();
    }
  });
}
