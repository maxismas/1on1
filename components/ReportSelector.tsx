"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export default function ReportSelector({ reports }: { reports: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("report") ?? reports[0] ?? "";

  function onChange(name: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("report", name);
    router.push(`${pathname}?${params.toString()}`);
  }

  if (reports.length === 0) return null;

  return (
    <select
      value={current}
      onChange={(e) => onChange(e.target.value)}
      className="bg-gray-800 border border-gray-700 text-gray-100 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-yellow-500"
    >
      {reports.map((r) => (
        <option key={r} value={r}>{r}</option>
      ))}
    </select>
  );
}
