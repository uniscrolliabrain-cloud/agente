import { createHash } from "node:crypto";
import { projectVideoRender } from "../capabilities/video-render-result.ts";
import { previewJobSchema, type PreviewInput, type VideoIdentity } from "./contracts.ts";

export interface VideoSdkPort {
  parentReadiness(signal?: AbortSignal): Promise<unknown>;
  getProject(id: string): Promise<{id:string; revision:number; settings:{subtitles:string}}>;
  render(id: string, mode: "preview", options: { revision: number; operationId: string; signal: AbortSignal }): Promise<unknown>;
  getJob(id: string, jobId: string, signal?: AbortSignal): Promise<unknown>;
}
export type ResolveVideoProject = (identity: VideoIdentity, ref: string) => Promise<{
  tenantId: string; actorId: string; projectId: string; client: VideoSdkPort;
}>;
const reject = (message:string):never => { throw Object.assign(Error(message), {outcome:"rejected_before_dispatch"}); };
function videoOperationId(identity: VideoIdentity, projectId: string, revision: number, claimKey: string): string {
  if (!claimKey.trim()) reject("VIDEO_CLAIM_REQUIRED");
  return createHash("sha256").update(JSON.stringify([identity.tenantId, identity.actorId, projectId, revision, claimKey]))
    .digest("hex").slice(0, 32);
}

export class VideoSdkBridge {
  constructor(private readonly resolveProject: ResolveVideoProject) {}
  private async authorizedProject(identity: VideoIdentity, ref: string, signal: AbortSignal) {
    signal.throwIfAborted();
    const bound = await this.resolveProject(identity, ref);
    if (!bound || bound.tenantId !== identity.tenantId || bound.actorId !== identity.actorId ||
        !/^[a-f0-9]{32}$/.test(bound.projectId)) reject("VIDEO_PROJECT_SCOPE_DENIED");
    signal.throwIfAborted();
    return bound;
  }
  async preview(identity: VideoIdentity, input: PreviewInput, signal: AbortSignal, claimKey: string) {
    const bound = await this.authorizedProject(identity, input.projectRef, signal);
    const operationId = videoOperationId(identity, bound.projectId, input.revision, claimKey);
    await bound.client.parentReadiness(signal);
    const project = await bound.client.getProject(bound.projectId);
    if (project.id !== bound.projectId || project.revision !== input.revision ||
        project.settings.subtitles !== "off") reject("VIDEO_PROJECT_REVISION_OR_SETTINGS_INVALID");
    signal.throwIfAborted();
    // Dispatch is not retryable: a lost response may conceal an accepted job.
    const raw = await bound.client.render(bound.projectId, "preview", { revision: input.revision, operationId, signal });
    const job = previewJobSchema.parse(raw);
    if (job.project_id !== bound.projectId || job.revision !== input.revision || job.id !== operationId)
      throw Error("VIDEO_JOB_BINDING_UNKNOWN");
    // Even a done response is not proof of a persisted, verified artifact.
    return { outcome: job.status === "cancelled" || job.status === "error" || job.status === "unknown" ? "unknown" as const : "accepted" as const,
      output: { jobId: job.id, projectRef: input.projectRef, revision: job.revision, operationId, status: job.status },
      externalRef: job.id };
  }

  /** A lookup of the original operation, including when dispatch lost its response. */
  async reconcile(identity: VideoIdentity, input: PreviewInput, claimKey: string, signal: AbortSignal) {
    const bound = await this.authorizedProject(identity, input.projectRef, signal);
    const jobId = videoOperationId(identity, bound.projectId, input.revision, claimKey);
    const job = await bound.client.getJob(bound.projectId, jobId, signal);
    const current = await this.authorizedProject(identity, input.projectRef, signal);
    if (current.projectId !== bound.projectId) throw Error("VIDEO_PROJECT_CHANGED");
    return projectVideoRender(job, { jobId, projectId: bound.projectId, revision: input.revision, mode: "preview" });
  }
}
