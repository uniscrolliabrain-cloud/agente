import {test} from "node:test";
import assert from "node:assert/strict";
import {compileRepositorySetup} from "./code-repository-setup.ts";
const inventory=(paths:string[],complete=true)=>({tenantId:"t",repositoryId:"r",revision:"a".repeat(40),complete,files:paths.map(path=>({path,sha256:"b".repeat(64)}))});
test("pnpm candidate binds lock digest",()=>{const p=compileRepositorySetup(inventory(["package.json","pnpm-lock.yaml"]));assert.equal(p.state,"candidate");assert.equal(p.toolchain,"pnpm");assert.equal(p.lockDigest,"b".repeat(64));});
test("missing or ambiguous locks block",()=>{for(const paths of [["package.json"],["package.json","pnpm-lock.yaml","package-lock.json"]])assert.equal(compileRepositorySetup(inventory(paths)).state,"blocked");});
test("empty and documentation repositories are not executable",()=>{assert.equal(compileRepositorySetup(inventory([])).state,"empty");assert.equal(compileRepositorySetup(inventory(["README.md"])).state,"documentation");});
test("incomplete inventory blocks even with lock",()=>assert.equal(compileRepositorySetup(inventory(["package.json","pnpm-lock.yaml"],false)).state,"blocked"));
