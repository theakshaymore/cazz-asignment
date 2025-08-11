export const CATEGORIES = ["To Do", "In Progress", "Review", "Completed"];

export function getCategoryColor(category) {
  return (
    {
      "To Do": "#eceffd",
      "In Progress": "#fee7dc",
      Review: "#fef7d6",
      Completed: "#d9f7be",
    }[category] || "#ddd"
  );
}
