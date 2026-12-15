import { previewJobSchema, type PreviewInput, type VideoIdentity } from "./contracts.ts";

export interface VideoSdkPort {
  parentReadiness(signal?: AbortSignal): Promise<unknown>;
  getProject(id: string): Promise<{id:string; revision:number; settings:{subtitles:string}}>;
  render(id: string, mode: "preview"): Promise<unknown>;
}
export type ResolveVideoProject = (identity: VideoIdentity, ref: string) => Promise<{
  tenantId: string; actorId: string; projectId: string; client: VideoSdkPort;
}>;
const reject = (message:string):never => { throw Object.assign(Error(message), {outcome:"rejected_before_dispatch"}); };

export class VideoSdkBridge {
  constructor(private readonly resolveProject: ResolveVideoProject) {}
  async preview(identity: VideoIdentity, input: PreviewInput, signal: AbortSignal) {
    signal.throwIfAborted();
    const bound = await this.resolveProject(identity, input.projectRef);
    if (!bound || bound.tenantId !== identity.tenantId || bound.actorId !== identity.actorId ||
        !/^[a-f0-9]{32}$/.test(bound.projectId)) reject("VIDEO_PROJECT_SCOPE_DENIED");
    await bound.client.parentReadiness(signal);
    const project = await bound.client.getProject(bound.projectId);
    if (project.id !== bound.projectId || project.revision !== input.revision ||
        project.settings.subtitles !== "off") reject("VIDEO_PROJECT_REVISION_OR_SETTINGS_INVALID");
    signal.throwIfAborted();
    // Dispatch is not retryable: a lost response may conceal an accepted job.
    const raw = await bound.client.render(bound.projectId, "preview");
    const job = previewJobSchema.parse(raw);
    if (job.project_id !== bound.projectId || job.revision !== input.revision)
      throw Error("VIDEO_JOB_BINDING_UNKNOWN");
    // Even a done response is not proof of a persisted, verified artifact.
    return {outcome:"accepted" as const, output:{jobId:job.id,projectRef:input.projectRef,revision:job.revision,status:job.status},externalRef:job.id};
  }
}
