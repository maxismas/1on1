// Pure functions — safe to import in both client and server components

const VALUES_ROTATION = [
  "Act with agency",
  "Ship great things",
  "Truth over comfort",
  "One team, one system",
  "Focus on the future",
];

export function getCurrentValueFocus(): string {
  const month = new Date().getMonth(); // 0–11
  return VALUES_ROTATION[month % VALUES_ROTATION.length];
}

export function getMonthName(): string {
  return new Date().toLocaleString("default", { month: "long", year: "numeric" });
}

export const ALL_VALUES = VALUES_ROTATION;

export function getReportNames(): string[] {
  const raw = process.env.REPORT_NAMES ?? "";
  return raw.split(",").map((n) => n.trim()).filter(Boolean);
}
