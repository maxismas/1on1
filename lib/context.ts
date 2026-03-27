import fs from "fs";
import path from "path";

// Server-only — uses Node fs. Do not import in client components.
export function getLunarRailsContext(): string {
  const filePath = path.join(process.cwd(), "public", "lunar-rails-context.md");
  return fs.readFileSync(filePath, "utf-8");
}
