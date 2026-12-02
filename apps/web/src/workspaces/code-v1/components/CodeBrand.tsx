import { useId } from "react";
export function CodeBrand({size=48}:{size?:number}) {
 const id=useId();
 return <svg width={size} height={size} viewBox="0 0 120 108" aria-hidden="true">
 <defs><linearGradient id={id+"a"} x1="0" y1="1" x2=".8" y2="0"><stop stopColor="#8238d1"/><stop offset="1" stopColor="#49206e"/></linearGradient><linearGradient id={id+"b"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#50236e"/><stop offset="1" stopColor="#f4d0a4"/></linearGradient></defs>
 <path d="M32 75H60L44 96Q30 110 15 98Z" fill="#edc69f"/>
 <path d="M60 75H91L96 92Q87 108 75 94Z" fill="#542477"/>
 <path d="M60 30L101 96" stroke={"url(#"+id+"b)"} strokeWidth="27" strokeLinecap="round"/>
 <path d="M18 94L57 29Q60 23 64 29L76 48Q65 34 57 45L31 91Z" fill={"url(#"+id+"a)"}/>
 </svg>;
}
