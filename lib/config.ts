"use client";

export interface ReportConfig {
  name: string;
  boardDbId?: string;    // optional — some reports have no board
  isTeamBoard: boolean;  // true = filter by assignee, false = show all
}

export interface AppConfig {
  leaderName: string;
  feedbackDbId: string;
  reports: ReportConfig[];
}

const KEY = "1on1-copilot-config";

export function loadConfig(): AppConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AppConfig) : null;
  } catch {
    return null;
  }
}

export function saveConfig(config: AppConfig): void {
  localStorage.setItem(KEY, JSON.stringify(config));
}

export function clearConfig(): void {
  localStorage.removeItem(KEY);
}
