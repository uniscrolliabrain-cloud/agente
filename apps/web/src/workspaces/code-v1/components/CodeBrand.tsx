import { useId } from "react";
/** Vector reconstruction of the approved ribbon reference, not the original raster. */
export function CodeBrand({size=48}:{size?:number}){
 const id=useId();
 return <svg width={size} height={size} viewBox="0 0 180 164" aria-hidden="true">
 <defs>
 <linearGradient id={id+"left"} x1="0%" y1="100%" x2="75%" y2="0%"><stop stopColor="#9136ef"/><stop offset=".48" stopColor="#7131ca"/><stop offset="1" stopColor="#46166c"/></linearGradient>
 <linearGradient id={id+"right"} x1="20%" y1="0%" x2="85%" y2="100%"><stop stopColor="#53246e"/><stop offset=".5" stopColor="#b18b9e"/><stop offset="1" stopColor="#ffd79d"/></linearGradient>
 <linearGradient id={id+"fold"}><stop stopColor="#6b3296"/><stop offset="1" stopColor="#46145f"/></linearGradient>
 <linearGradient id={id+"gold"}><stop stopColor="#d7a47f"/><stop offset="1" stopColor="#ffe0a6"/></linearGradient>
 </defs>
 <path d="M43 113H90L66 145C56 159 37 163 22 153Z" fill={"url(#"+id+"gold)"}/>
 <path d="M90 113H132L143 137C145 151 130 159 117 151Z" fill={"url(#"+id+"fold)"}/>
 <path d="M90 46L160 139" stroke={"url(#"+id+"right)"} strokeWidth="38" strokeLinecap="round" transform="translate(-8 -1)"/>
 <path d="M22 153C3 145 0 126 11 107L61 23C75 -1 105 -1 119 23L135 49C118 31 102 35 90 53Z" fill={"url(#"+id+"left)"}/>
 </svg>;
}
