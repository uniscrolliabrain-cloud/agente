// Portable deterministic capability; no GPU, storage or external effects.
export type AvatarPlanInput = { actorKind: "human" | "agent"; tier: "universal" | "personal" | "cinematic"; photos: number; videos: number };
export function planAvatar(raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error("AVATAR_INPUT_INVALID");
  const x = raw as Record<string, unknown>;
  if (Object.keys(x).some(k => !["actorKind","tier","photos","videos"].includes(k))) throw Error("AVATAR_INPUT_INVALID");
  if (x.actorKind !== "human" && x.actorKind !== "agent") throw Error("AVATAR_ACTOR_INVALID");
  if (x.tier !== "universal" && x.tier !== "personal" && x.tier !== "cinematic") throw Error("AVATAR_TIER_INVALID");
  const photos = x.photos, videos = x.videos;
  if (typeof photos !== "number" || !Number.isInteger(photos) || photos < 0 || photos > 500 || typeof videos !== "number" || !Number.isInteger(videos) || videos < 0 || videos > 50) throw Error("AVATAR_CAPTURE_INVALID");
  const missing = x.tier === "universal" ? [] : [...(photos < 15 ? ["face_photos"] : []), ...(x.tier === "cinematic" && videos < 2 ? ["motion_videos"] : [])];
  return { actorKind: x.actorKind, tier: x.tier, photos, videos, missing, status: missing.length ? "capture_required" : "plan_ready", stages: ["capture","face","body","style","voice","motion","export"], generationAvailable: false };
}
