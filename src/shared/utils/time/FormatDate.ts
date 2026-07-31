export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    second: "numeric",
    hour: "numeric",
    minute: "numeric",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}
