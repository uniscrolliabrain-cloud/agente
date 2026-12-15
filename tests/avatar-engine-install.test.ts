import { test } from "node:test";
import assert from "node:assert/strict";
import { planAvatar } from "../packages/avatar-engine/src/plan-avatar.ts";
import { avatarPackage, avatarPin } from "../apps/server/src/avatar-installation.ts";
import { buildCapabilityInstallations } from "../apps/server/src/capability-installations.ts";
import { stageCapabilityPackages } from "../apps/server/src/engine/capabilities/package-loader.ts";
test("avatar plan is deterministic and never claims generation",()=>{const x={actorKind:"human",tier:"cinematic",photos:2,videos:0};assert.deepEqual(planAvatar(x),planAvatar(x));assert.equal(planAvatar(x).generationAvailable,false);assert.equal(planAvatar(x).status,"capture_required");assert.throws(()=>planAvatar({...x,photos:-1}));});
test("native installer is recognized and manifest pinned",()=>{assert.equal(buildCapabilityInstallations(JSON.stringify([avatarPin]))[0]?.packageName,avatarPin.packageName);assert.equal(stageCapabilityPackages([avatarPin],[avatarPackage]).executors.has("avatar.plan"),true);assert.throws(()=>stageCapabilityPackages([{...avatarPin,manifestDigest:"0".repeat(64)}],[avatarPackage]));});
