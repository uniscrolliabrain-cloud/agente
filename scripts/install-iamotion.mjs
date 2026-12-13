import { createHash } from 'node:crypto';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join, basename } from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
if (args.length < 2 || args.length > 3 || (args[2] && args[2] !== '--apply')) throw Error('USAGE: node scripts/install-iamotion.mjs RELEASE_DIR EXPECTED_SHA256 [--apply]');
const [releaseDir, expected, mode] = args;
if (!/^[a-f0-9]{64}$/.test(expected)) throw Error('TRUSTED_DIGEST_REQUIRED');
const release = JSON.parse(readFileSync(join(releaseDir,'iamotion-release.json'),'utf8'));
if (release.schemaVersion !== 1 || release.phase !== 1 || release.packageName !== '@agntia/motion' ||
    !/^[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?$/.test(release.version) ||
    !/^[a-f0-9]{40}$/.test(release.sourceRevision) ||
    release.artifact !== basename(release.artifact) || release.artifact !== 'agntia-motion-'+release.version+'.tgz') throw Error('RELEASE_INVALID');
const archive = readFileSync(join(releaseDir,release.artifact));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
if (digest(archive) !== expected || release.sha256 !== expected) throw Error('ARTIFACT_DIGEST_MISMATCH');
const root = JSON.parse(readFileSync('package.json','utf8'));
if (root.name !== 'agente') throw Error('PARENT_ROOT_REQUIRED');
const target = resolve('vendor',release.artifact);
if (existsSync(target) && digest(readFileSync(target)) !== expected) throw Error('VENDOR_COLLISION');
const dependency = 'file:vendor/'+release.artifact;
const existing = root.dependencies?.[release.packageName];
if (existing && existing !== dependency) throw Error('EXISTING_VERSION_CONFLICT');
if (mode !== '--apply') {
  console.log(JSON.stringify({status:'preflight',dependency,sha256:expected,enabled:false}));
} else {
  const clean = execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim();
  if (clean) throw Error('PARENT_NOT_CLEAN');
  mkdirSync('vendor',{recursive:true});
  if (!existsSync(target)) writeFileSync(target,archive,{flag:'wx'});
  execFileSync('pnpm',['add','-w','--save-exact',dependency],{stdio:'inherit'});
  execFileSync(process.execPath,['--input-type=module','-e',"import { BehaviorSpecSchema, composeBehaviors, sampleBehaviorTimeline } from '@agntia/motion'; if (!BehaviorSpecSchema || typeof composeBehaviors !== 'function' || typeof sampleBehaviorTimeline !== 'function') throw Error('EXPORT_MISSING')"],{stdio:'inherit'});
  console.log(JSON.stringify({status:'dependency-installed',dependency,sha256:expected,enabled:false}));
}
