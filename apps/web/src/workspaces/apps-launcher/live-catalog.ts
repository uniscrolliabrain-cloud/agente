import type { WorkspaceListEntry } from "../../api/workspaces.ts";

// Exact slug binding only. A registered module is not a tenant installation.
export function matchRegisteredApp(slug: string, rows: readonly WorkspaceListEntry[]): WorkspaceListEntry | undefined {
  const matches = rows.filter(row => row.slug === slug);
  if (matches.length > 1) throw Error("Referencia de aplicación ambigua");
  return matches[0];
}
