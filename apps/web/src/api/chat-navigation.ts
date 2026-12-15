/** Untrusted navigation references, not authority or prompt text. Session and
 * thread identity are resolved by the server, never taken from these fields. */
export interface ChatNavigationContext {
  surfaceId: string;
  workspaceId?: string;
  sectionId?: string;
  exerciseId?: string;
  resource?: { id: string; revision: string };
  selection?: { resourceId: string; revision: string; blockId: string };
  pinnedSources?: readonly { id: string; revision: string }[];
}
export function snapshotChatNavigation(context: ChatNavigationContext): ChatNavigationContext {
  return {
    surfaceId: context.surfaceId,
    ...(context.workspaceId ? { workspaceId: context.workspaceId } : {}),
    ...(context.sectionId ? { sectionId: context.sectionId } : {}),
    ...(context.exerciseId ? { exerciseId: context.exerciseId } : {}),
    ...(context.resource ? { resource: { id: context.resource.id, revision: context.resource.revision } } : {}),
    ...(context.selection ? { selection: { resourceId: context.selection.resourceId, revision: context.selection.revision, blockId: context.selection.blockId } } : {}),
    ...(context.pinnedSources?.length ? { pinnedSources: context.pinnedSources.slice(0, 20).map(({id, revision}) => ({id, revision})) } : {}),
  };
}

