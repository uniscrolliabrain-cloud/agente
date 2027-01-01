import { addDemoFile } from "../demo/fixtures";
import { captureSession, handleUnauthorized, isSyntheticWorkspace } from "./client";
import { txt, txtDato } from "../i18n";

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  url: string;
  createdAt: string;
}

export async function uploadFile(file: File): Promise<UploadedFile> {
  const { session, assertCurrent } = captureSession();
  if (isSyntheticWorkspace()) {
    await new Promise((resolve) => setTimeout(resolve, 240));
    assertCurrent();
    const entry = addDemoFile({ name: file.name, size: file.size });
    return {
      id: entry.id,
      name: entry.name,
      size: entry.size ?? file.size,
      pageCount: entry.pageCount ?? 1,
      url: entry.url ?? "",
      createdAt: entry.createdAt ?? new Date().toISOString(),
    };
  }

  if (!session) throw new Error(txt("No hay sesión activa"));
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/files", {
    method: "POST",
    headers: { Authorization: `Bearer ${session.token}`, ...(session.tenantId ? { "X-Tenant-Id": session.tenantId } : {}) },
    body: form,
  }).catch((error) => { assertCurrent(); throw error; });
  assertCurrent();
  if (res.status === 401) {
    handleUnauthorized();
    throw new Error(txt("Sesión expirada"));
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    assertCurrent();
    throw new Error(typeof body?.error === "string" ? txtDato(body.error) : `Error ${res.status}`);
  }
  return (await res.json().finally(assertCurrent)) as UploadedFile;
}

// E2_UPLOAD_PROGRESS_V1 - subida con progreso via XHR.
export function uploadFileWithProgress(
  file: File,
  onProgress: (pct: number) => void,
): Promise<UploadedFile> {
  if (isSyntheticWorkspace()) {
    return new Promise((resolve) => {
      onProgress(100);
      const entry = addDemoFile({ name: file.name, size: file.size });
      resolve({
        id: entry.id,
        name: entry.name,
        size: entry.size ?? file.size,
        pageCount: entry.pageCount ?? 1,
        url: entry.url ?? "",
        createdAt: entry.createdAt ?? new Date().toISOString(),
      });
    });
  }

  const { session, isCurrent, assertCurrent } = captureSession();
  if (!session) return Promise.reject(new Error(txt("No hay sesión activa")));
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/files");
    xhr.setRequestHeader("Authorization", `Bearer ${session.token}`);
    xhr.upload.onprogress = (e) => {
      if (isCurrent() && e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try { assertCurrent(); } catch (error) { reject(error); return; }
      if (xhr.status === 401) {
        handleUnauthorized();
        reject(new Error(txt("Sesión expirada")));
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        try { resolve(JSON.parse(xhr.responseText) as UploadedFile); }
        catch { reject(new Error(txt("Respuesta inválida"))); }
        return;
      }
      let detail = `Error ${xhr.status}`;
      try {
        const body = JSON.parse(xhr.responseText);
        if (typeof body?.error === "string") detail = txtDato(body.error);
      } catch { /* ignorar */ }
      reject(new Error(detail));
    };
    xhr.onerror = () => {
      try { assertCurrent(); } catch (error) { reject(error); return; }
      reject(new Error(txt("Error de red")));
    };
    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}