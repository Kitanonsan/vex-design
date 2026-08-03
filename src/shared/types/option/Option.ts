export type ViewOption = "Card" | "List";
export type SortOption =
  | "Name-A-Z"
  | "Name-Z-A"
  | "Created-New-Old"
  | "Created-Old-New"
  | "Modified-New-Old"
  | "Modified-Old-New";

export const sortOptions: { label: string; value: SortOption }[] = [
  { label: "Name (A to Z)", value: "Name-A-Z" },
  { label: "Name (Z to A)", value: "Name-Z-A" },
  { label: "Date Created (Newest)", value: "Created-New-Old" },
  { label: "Date Created (Oldest)", value: "Created-Old-New" },
  { label: "Date Modified (Newest)", value: "Modified-New-Old" },
  { label: "Date Modified (Oldest)", value: "Modified-Old-New" },
];
