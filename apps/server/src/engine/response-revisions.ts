// Presentation revisions are not cognitive authorship or runtime evidence.
export interface ResponseRevision {
  id: string;
  actorId: string;
  createdAt: string;
  content: string;
}
export interface ResponseRevisionSeries {
  messageId: string;
  originalContent: string;
  revisions: ResponseRevision[];
}
export function appendResponseRevision(
  series: ResponseRevisionSeries | undefined,
  original: { id: string; content: string },
  expectedContent: string,
  revision: ResponseRevision,
): ResponseRevisionSeries {
  if (series && (series.messageId !== original.id || series.originalContent !== original.content))
    throw new Error("Original response identity conflict");
  const current = series?.revisions.at(-1)?.content ?? original.content;
  const previous = series?.revisions.find(r => r.id === revision.id);
  if (previous) {
    if (previous.actorId !== revision.actorId || previous.content !== revision.content)
      throw new Error("Revision identity conflict");
    return series!;
  }
  if (current !== expectedContent) throw new Error("Response revision conflict");
  if (!revision.content.trim() || revision.content.length > 32000 || revision.content === current)
    throw new Error("Invalid response revision");
  if ((series?.revisions.length ?? 0) >= 100) throw new Error("Revision limit exceeded");
  return { messageId: original.id, originalContent: original.content, revisions: [...(series?.revisions ?? []), revision] };
}
