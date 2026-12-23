import { apiFetch } from "./client";

export interface GitHubStatus {
  /** false cuando el servidor no tiene la llave de Composio. */
  configured: boolean;
  connected: boolean;
  /** true cuando se abrió la autorización y aún no se ha terminado. */
  pending: boolean;
  account: string | null;
}

export const githubStatus = () => apiFetch<GitHubStatus>("/api/github/status");
export const connectGitHub = () => apiFetch<{ url: string }>("/api/github/connect", { method: "POST" });
export async function disconnectGitHub(): Promise<void> {
  await apiFetch("/api/github/disconnect", { method: "POST" });
}
