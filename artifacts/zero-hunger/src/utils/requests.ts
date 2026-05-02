export function getUrgencyColor(urgency: string) {
  switch (urgency) {
    case "high": return "bg-red-500 text-white border-red-500";
    case "medium": return "bg-orange-500 text-white border-orange-500";
    case "low": return "bg-green-500 text-white border-green-500";
    default: return "bg-gray-500 text-white";
  }
}
