import type {FormationCourse} from "../../workspaces/formation/catalog";
const normalize=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();
export function searchCourses(courses:readonly FormationCourse[],query:string,track?:FormationCourse["track"]){
 const words=normalize(query).split(/\s+/).filter(Boolean);
 return courses.filter(c=>(!track||c.track===track)&&words.every(w=>normalize([c.title,c.description,c.category.replaceAll("-"," "),c.track.replaceAll("-"," ")].join(" ")).includes(w)));
}
export function savedCourses(courses:readonly FormationCourse[],ids:readonly string[]){
 const index=new Map(courses.map(c=>[c.id,c]));
 return [...new Set(ids)].flatMap(id=>{const c=index.get(id);return c?[c]:[];});
}
export function toggleSaved(courses:readonly FormationCourse[],ids:readonly string[],id:string):string[]{
 const current=savedCourses(courses,ids).map(c=>c.id);
 if(!courses.some(c=>c.id===id))return current;
 return current.includes(id)?current.filter(x=>x!==id):[...current,id];
}
export function nextCourses(course:FormationCourse,courses:readonly FormationCourse[]){
 return savedCourses(courses,course.suggestedNextIds).filter(c=>c.id!==course.id);
}
