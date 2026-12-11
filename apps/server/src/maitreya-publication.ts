import { readFile } from "node:fs/promises";
import type { Store } from "./db.ts";
import type { EventBus } from "./engine/events/bus.ts";
import { sha256 } from "../../../packages/domain/src/actors/compiler.ts";
import type { ActorManifest } from "../../../packages/domain/src/actors/manifest.ts";
import { publishSignupActor } from "./signup-publication.ts";

// MAITREYA_PMV_PUBLICATION_V1 - reviewed actor sources from the original signup base.
// The compiler verifies their Git blob hashes even in a Fly image without Git.
const sourceCommit = "28a483d8206b0c8a29e5311f9bfea72546ec6d46";
const actors = [
  { folder: "laia", displayName: "LAIA", blobs: {
    identity: "84000d2088f539f04d653f1721b917da93b3c6c2",
    professional: "1fc6a1e00356e7b850cb6d418b1800642d023338",
    cognition: "c9f16a9550d2baa45ba3df867db2fda8f357e279",
  } },
  { folder: "marcos", displayName: "Marcos", blobs: {
    identity: "fd80f9011d3cbcf7d906b3111c9b553e01477700",
    professional: "fb3fa70f34a4b18a1b5b502cb11d61b33fb2fb2b",
    cognition: "2b91b8e07094d0844041068bb710fba38da4e053",
  } },
  { folder: "pedro", displayName: "Pedro", blobs: {
    identity: "73dfff09a46c25a6565be753d92cd54b874c6954",
    professional: "075c73c60148643ee98dbad53f9a574e175ae09d",
    cognition: "ab14234f551564d067c5fdc8fe80ec1447902759",
  } },
  { folder: "antonio", displayName: "Antonio", blobs: {
    identity: "e37f7e0685c3b3e3e4f92354beba984522cdd5a9",
    professional: "152d4ab93f978de5d0a156f016d19711d2131f7a",
    cognition: "2a3fee2da1d5421e98694ba1265b8ccbc2fd34d7",
  } },
  { folder: "juan", displayName: "Juan", blobs: {
    identity: "d05299ebd9cfa64519856a4b80a7a4459667f793",
    professional: "82b5cf488241514a5754461616fbefc66ed4e6bc",
    cognition: "ba96c12ae485796d951756d6a8c73aa866cf9da5",
  } },
] as const;

export async function publishMaitreyaProfessionals(db: Store, ownerId: string, bus?: EventBus) {
  const tenantId = "maitreya";
  const operationKey = "op_pmv_founder_maitreya";
  for (const actor of actors) {
    const personaId = `maitreya-${actor.folder}`;
    const base = `clientes/maitreya/personas/${actor.folder}/actor/`;
    const sources = await Promise.all(Object.entries(actor.blobs).map(async ([name, blob]) => {
      const path = `${base}${name}.json`;
      const bytes = await readFile(new URL(`../../../${path}`, import.meta.url));
      return { name, path, commit: sourceCommit, blob, bytes };
    }));
    const component = (name: keyof typeof actor.blobs) => ({
      path: `${name}.json`, sha256: sha256(sources.find(source => source.name === name)!.bytes),
    });
    const manifest: ActorManifest = {
      schemaVersion: "1.0", identityId: personaId, revision: 1, family: "agntia", status: "reviewed",
      displayName: actor.displayName, aliases: [],
      provenance: sources.map(({ path, commit, blob }) => ({ path, commit, blob })),
      components: { identity: component("identity"), professional: component("professional"), cognition: component("cognition") },
    };
    const read = async (path: string) => {
      const source = sources.find(item => `${item.name}.json` === path);
      if (!source) throw Error("MAITREYA_ACTOR_COMPONENT_MISSING");
      return source.bytes;
    };
    const readSource = async (ref: { path: string; commit: string }) => {
      const source = sources.find(item => item.path === ref.path && item.commit === ref.commit);
      if (!source) throw Error("MAITREYA_ACTOR_SOURCE_MISSING");
      return source;
    };
    await publishSignupActor(db, {
      tenantId, ownerId, operationKey, manifest, read, readSource,
      enabled: true, reason: "Activación de los cinco profesionales del alta Maitreya",
      via: "maitreya-recovery-confirmed-signup",
    }, bus);
  }
}
