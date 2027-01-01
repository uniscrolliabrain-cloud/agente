import type {Ref} from "../base/contracts";
import {sameRevision} from "../base/contracts";
import { txt } from "../../i18n";
export type PublishedLesson={ref:Ref;durationSeconds:number;media:"video"|"audio"|"text"};
export type PlaybackRecord={ref:Ref;positionSeconds:number;durationSeconds:number;finished:boolean};
export function recordPlayback(lesson:PublishedLesson,positionSeconds:number,ended:boolean):PlaybackRecord|null{
 if(lesson.media==="text"||!lesson.ref.revision?.trim()||!Number.isFinite(lesson.durationSeconds)||lesson.durationSeconds<=0||!Number.isFinite(positionSeconds)||positionSeconds<0||positionSeconds>lesson.durationSeconds)return null;
 return {ref:lesson.ref,positionSeconds,durationSeconds:lesson.durationSeconds,finished:ended&&positionSeconds>=lesson.durationSeconds-0.25};
}
export function resumePosition(lesson:PublishedLesson,record:PlaybackRecord):number|null{
 if(!sameRevision(lesson.ref,record.ref)||lesson.durationSeconds!==record.durationSeconds||!Number.isFinite(record.positionSeconds)||record.positionSeconds<0||record.positionSeconds>lesson.durationSeconds)return null;
 return record.positionSeconds;
}
export function playbackLabel(record:PlaybackRecord|null):string{
 return !record?txt("Sin reproducción registrada"):record.finished?txt("Reproducción finalizada"):txt("Reproducción iniciada");
}
