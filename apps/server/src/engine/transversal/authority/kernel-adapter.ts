import type { AuthorityDependencies } from "./index.ts";
import { transferProfileDigest } from "./index.ts";
import { authorizedConversationProfile } from "../../agents/personas/conversation-profile.ts";
import { readPublishedActorProfessionalContext } from "../../agents/personas/actor-knowledge.ts";
import type { PersonaRegistry } from "../../agents/personas/registry.ts";
import type { ContextServingFacade } from "../../cognition/v2/context.ts";
import type { Store } from "../../../db.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";

export interface KernelAdapterDependencies {
  db: Pick<Store, "select">;
  registry: Pick<PersonaRegistry, "get" | "canStartWork">;
  context: Pick<ContextServingFacade, "assertAuthorized">;
  /** Live company access of the human (tenantAccess + active account). The PDP has no
   * "thread" policy for humans, so asking it denied every transfer in the real product. */
  companyAccess(identity: CognitiveIdentity): Promise<boolean>;
  reconcile(tenantId: string): Promise<void>;
  activeHuman(tenantId: string, actorId: string): Promise<boolean>;
}

export function kernelAuthorityChecks(d: KernelAdapterDependencies): Pick<AuthorityDependencies, "current" | "policy" | "target"> {
  return {
    async current(identity) {
      try { await d.context.assertAuthorized(identity); return true; } catch { return false; }
    },
    async policy(identity, proposal) {
      return identity.actorId === identity.owner && proposal.actorId === identity.actorId && await d.companyAccess(identity);
    },
    async target(identity, proposal) {
      if (proposal.to.kind === "default") return { status: "authorized", profileDigest: null };
      if (proposal.to.kind === "human") {
        return await d.activeHuman(identity.tenantId, proposal.to.actorId)
          ? { status: "authorized", profileDigest: null } : { status: "unauthorized" };
      }
      const personaId = proposal.to.personaId;
      await d.context.assertAuthorized(identity);
      await d.reconcile(identity.tenantId);
      const entry = d.registry.get(identity.tenantId, personaId);
      if (!entry) return { status: "missing" };
      if (!entry.activation.enabled) return { status: "disabled" };
      const profile = authorizedConversationProfile(d.registry, identity, personaId);
      if (!profile) return { status: "unauthorized" };
      const professionalContext = await readPublishedActorProfessionalContext(d.db, d.registry, identity, personaId);
      await d.context.assertAuthorized(identity);
      const current = authorizedConversationProfile(d.registry, identity, personaId);
      if (!current || transferProfileDigest(current, professionalContext) !== transferProfileDigest(profile, professionalContext)) return { status: "unauthorized" };
      return { status: "authorized", profileDigest: transferProfileDigest(profile, professionalContext) };
    },
  };
}
