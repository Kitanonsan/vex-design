export type ViewOption = "Card" | "List";
export type SortOption =
  | "Name-A-Z"
  | "Name-Z-A"
  | "Created-New-Old"
  | "Created-Old-New"
  | "Modified-New-Old"
  | "Modified-Old-New";

export const sortOptions: { label: string; value: SortOption }[] = [
  { label: "Name-A-Z", value: "Name-A-Z" },
  { label: "Name-Z-A", value: "Name-Z-A" },
  { label: "Created-New-Old", value: "Created-New-Old" },
  { label: "Created-Old-New", value: "Created-Old-New" },
  { label: "Modified-New-Old", value: "Modified-New-Old" },
  { label: "Modified-Old-New", value: "Modified-Old-New" },
];
