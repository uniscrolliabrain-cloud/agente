// A method is descriptive guidance for this exercise, never execution authority.
export function notebookMethodKey(exerciseId:string){
  if(!/^(informacion|identidad|objetivos|relaciones|equipo|procesos|recursos|resultados)-0[1-8]$/.test(exerciseId))
    throw Error("METHOD_EXERCISE_INVALID");
  return {methodId:exerciseId,purpose:"company-notebook:"+exerciseId};
}
export function isNotebookMethodPurpose(purpose:string){
  return /^company-notebook:(informacion|identidad|objetivos|relaciones|equipo|procesos|recursos|resultados)-0[1-8]$/.test(purpose);
}
