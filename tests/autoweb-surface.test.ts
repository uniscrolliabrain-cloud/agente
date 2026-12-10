import {test} from "node:test";
import assert from "node:assert/strict";
import {isAutoWebSurface} from "../apps/web/src/workspaces/autoweb-v1/surface.ts";
import {emptyPreferences,toggleTemplate,toggleProfile,toggleLayout,safePublicUrl} from "../apps/web/src/workspaces/autoweb-v1/preferences.ts";
test("AutoWeb exact hostname only, legal and canonical app untouched",()=>{
 assert.equal(isAutoWebSurface("autoweb.agntiapro.com","/","",false),true);
 for(const host of ["agntiapro.com","www.agntiapro.com","autoweb.agntiapro.com.evil.example","evil-autoweb.agntiapro.com","localhost"])assert.equal(isAutoWebSurface(host,"/","?autoweb=1",false),false);
 assert.equal(isAutoWebSurface("autoweb.agntiapro.com","/legal","",false),false);
 assert.equal(isAutoWebSurface("localhost","/","?autoweb=1",true),true);
 assert.equal(isAutoWebSurface("evil.example","/","?autoweb=1",true),false);
 assert.equal(isAutoWebSurface("stage.vercel.app","/","",false,"stage.vercel.app"),true);
 assert.equal(isAutoWebSurface("www.agntiapro.com","/","",false,"www.agntiapro.com"),false);
});
test("preferences reversible, layout invalidated when template changes; no media without authorization",()=>{
 const a=toggleTemplate(emptyPreferences,"T01");
 const b=toggleProfile(a,"cinematic");
 assert.equal(toggleLayout(b,"media-split",["media-split"],false),b);
 const c=toggleLayout(b,"editorial",["editorial"],false);
 assert.equal(c.layout,"editorial");assert.equal(toggleTemplate(c,"T02").layout,null);
 assert.equal(toggleTemplate(c,"T01").templateId,null);
 assert.equal(toggleProfile(c,"cinematic").profileId,null);
 assert.deepEqual(emptyPreferences,{templateId:null,profileId:null,layout:null});
});
test("URL syntax only: no credentials, arbitrary schemes, controls or fragments",()=>{
 assert.equal(safePublicUrl("https://example.com/"),"https://example.com/");
 for(const v of ["javascript:alert(1)","file:///tmp/x","https://user:pass@example.com/","https://example.com/#fragment"," https://example.com/","https://example.com/\n"])assert.equal(safePublicUrl(v),null);
});
