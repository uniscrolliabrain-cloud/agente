import test from "node:test";
import assert from "node:assert/strict";
import {formationCourses} from "../src/workspaces/formation/catalog.ts";
import {searchCourses,savedCourses,toggleSaved,nextCourses} from "../src/product/learning/catalog.ts";
import {recordPlayback,resumePosition,playbackLabel,type PublishedLesson} from "../src/product/learning/progress.ts";
test("catalog search includes non-featured lessons and normalizes accents",()=>{
 assert.ok(searchCourses(formationCourses,"pensamiento critico").length>0);
 assert.ok(searchCourses(formationCourses,"buenas preguntas").some(c=>c.id==="IA04"));
 assert.ok(searchCourses(formationCourses,"","introduccion-laia").every(c=>c.track==="introduccion-laia"));
});
test("saved library keeps valid unique lessons outside the featured selection",()=>{
 assert.deepEqual(savedCourses(formationCourses,["IA04","IA04","missing"]).map(c=>c.id),["IA04"]);
 assert.deepEqual(toggleSaved(formationCourses,["IA04"],"IA04"),[]);
 assert.deepEqual(toggleSaved(formationCourses,[],"missing"),[]);
});
test("related lessons are resolved from actual catalog",()=>{
 const course=formationCourses.find(c=>c.id==="IA01")!;
 assert.deepEqual(nextCourses(course,formationCourses).map(c=>c.id),["IA02","IA03"]);
});
const lesson:PublishedLesson={ref:{source:"published-media",kind:"lesson",id:"a",revision:"r1"},media:"video",durationSeconds:40};
test("playback requires revision and actual duration",()=>{
 assert.equal(recordPlayback({...lesson,ref:{...lesson.ref,revision:undefined}},10,false),null);
 assert.equal(recordPlayback(lesson,41,false),null);
 assert.equal(recordPlayback(lesson,10,true)?.finished,false);
 const record=recordPlayback(lesson,40,true)!;
 assert.equal(record.finished,true);
 assert.equal(playbackLabel(record),"Reproducción finalizada");
 assert.equal(resumePosition({...lesson,ref:{...lesson.ref,revision:"r2"}},record),null);
 assert.equal(resumePosition(lesson,record),40);
});
