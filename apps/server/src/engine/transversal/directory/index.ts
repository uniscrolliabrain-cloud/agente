import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { InterlocutorCandidate, InterlocutorResolution } from "../../../../../../packages/domain/src/transversal.ts";
import type { InterlocutorDirectory } from "../ports.ts";
import type { PersonaRegistry } from "../../agents/personas/registry.ts";
import { authorizedConversationProfile } from "../../agents/personas/conversation-profile.ts";

export interface LocalHumanMember {
  tenantId: string;
  actorId: string;
  displayName: string;
  role: string;
  active: boolean;
}
export interface DirectorySources {
  registry: Pick<PersonaRegistry, "list" | "get" | "canStartWork">;
  // Trusted, synchronous snapshot; caller must ensure current membership and policy.
  members(identity: CognitiveIdentity): readonly LocalHumanMember[];
  // Explicit publication evidence; never infer public visibility from a URL.
  publicAvatar?(identity: CognitiveIdentity, personaId: string): string | null;
  aliases?(identity: CognitiveIdentity, personaId: string): readonly string[];
}
export function normalizeMention(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[-_]+/g, " ").trim().replace(/\s+/g, " ")
    .replace(/^(?:(?:el|la|los|las)\s+)+/, "");
}
function display(displayName: string, role: string, avatarUrl: string | null) {
  return { displayName: displayName.slice(0,80), role: role.slice(0,200),
    initials: displayName.trim().split(/\s+/).slice(0,3).map(s=>Array.from(s)[0] ?? "").join("").toUpperCase().slice(0,3) || "?",
    avatarUrl };
}
function publicUrl(value: string | null | undefined): string | null {
  if (!value || value.length > 500) return null;
  try { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password ? value : null; } catch { return null; }
}
export function createInterlocutorDirectory(sources: DirectorySources): InterlocutorDirectory {
  function entries(identity: CognitiveIdentity) {
    if (!identity.tenantId || identity.tenantId === "system" || identity.tenantId.includes(":") || !identity.actorId || identity.owner !== identity.actorId || identity.purpose !== "chat") return [];
    const snapshot = sources.members(identity).filter(m=>m.tenantId===identity.tenantId);
    const counts = new Map<string, number>();
    for (const m of snapshot) counts.set(m.actorId, (counts.get(m.actorId) ?? 0) + 1);
    const members = snapshot.filter(m=>m.active === true && counts.get(m.actorId) === 1 && m.actorId.length <= 200);
    if (!members.some(m=>m.actorId===identity.actorId)) return [];
    const rows: { candidate: InterlocutorCandidate; id: string; aliases: readonly string[] }[] = [];
    for (const {persona} of sources.registry.list(identity.tenantId)) {
      const profile = authorizedConversationProfile(sources.registry, identity, persona.id);
      if (!profile || !profile.displayName.trim()) continue;
      const aliases = sources.aliases?.(identity, persona.id) ?? [];
      rows.push({id:persona.id, aliases, candidate:{ref:{kind:"persona",personaId:persona.id},
        display:display(profile.displayName,profile.role,publicUrl(sources.publicAvatar?.(identity,persona.id))),
        matchedBy:"id",score:1}});
    }
    for (const m of members) {
      if (m.actorId===identity.actorId || !m.actorId || !m.displayName.trim()) continue;
      rows.push({id:m.actorId,aliases:[],candidate:{ref:{kind:"human",actorId:m.actorId},
        display:display(m.displayName,m.role,null),matchedBy:"id",score:1}});
    }
    return rows;
  }
  return {
    async list(identity) { return entries(identity).map(r=>r.candidate); },
    async resolve(identity, mention): Promise<InterlocutorResolution> {
      const q=normalizeMention(mention);
      const missing: InterlocutorResolution={status:"not_found",mention:mention.trim().slice(0,120)||"?"};
      if (!q) return missing;
      const matches: InterlocutorCandidate[]=[];
      for (const {candidate,id,aliases} of entries(identity)) {
        const name=normalizeMention(candidate.display.displayName);
        const tests: [InterlocutorCandidate["matchedBy"],number,boolean][]=[
          ["id",1,normalizeMention(id)===q],
          ["name",1,name===q],
          ["alias",0.95,aliases.some(a=>normalizeMention(a)===q)],
          ["role",0.9,normalizeMention(candidate.display.role)===q],
          ["name",0.85,name.split(" ")[0]===q || normalizeMention(id).split(" ")[0]===q],
        ];
        const match=tests.find(t=>t[2]);
        if (match) matches.push({...candidate,matchedBy:match[0],score:match[1]});
      }
      matches.sort((a,b)=>b.score-a.score || JSON.stringify(a.ref).localeCompare(JSON.stringify(b.ref)));
      if (!matches.length) return missing;
      const best=matches[0]!;
      const close=matches.filter(m=>best.score-m.score<=0.160001).slice(0,5);
      return close.length>1 ? {status:"ambiguous",candidates:close} : {status:"resolved",candidate:best};
    }
  };
}
