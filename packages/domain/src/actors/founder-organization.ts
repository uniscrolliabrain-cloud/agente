import { compileMixedOrganization } from "./mixed-organization.ts";

export const founderDigitalPositions = [
  ["coordination", "Coordinación empresarial", "agntia-laia"],
  ["commercial", "Comercial y marketing", "agntia-marcos"],
  ["technology", "Tecnología y producción digital", "agntia-pedro"],
  ["finance", "Finanzas", "agntia-antonio"],
  ["administration", "Administración y gestoría", "agntia-juan-gestoria"],
  ["advertising", "Publicidad y dirección creativa", "agntia-ana-publicista"],
  ["community", "Redes sociales y comunidad", "agntia-carla"],
  ["games", "Creación de videojuegos", "agntia-lucas"],
] as const;

/** Descriptive onboarding proposal, never a membership or activation operation. */
export function compileFounderOrganization(
  tenantId: string, founderUserId: string, revision: number,
  catalog: unknown, catalogDigest: string, reviewedFounderProfile: unknown,
) {
  return compileMixedOrganization({
    tenantId, revision,
    positions: [
      { id: "direction", title: "Founder", parent: null,
        occupants: [{ kind: "human", userId: founderUserId }] },
      ...founderDigitalPositions.map(([id,title,identityId]) => ({
        id, title, parent: "direction", occupants: [{ kind: "agent", identityId }],
      })),
    ],
  }, catalog, catalogDigest, [reviewedFounderProfile]);
}
