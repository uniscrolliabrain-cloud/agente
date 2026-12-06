// MIME metadata is descriptive; inspect bytes before selecting a vision adapter.
export function rasterImageType(bytes: Uint8Array): "image/png" | "image/jpeg" | "image/gif" | "image/webp" | undefined {
  const match = (offset: number, signature: number[]) => bytes.length >= offset + signature.length && signature.every((v,i)=>bytes[offset+i]===v);
  if(match(0,[137,80,78,71,13,10,26,10])) return "image/png";
  if(match(0,[255,216,255])) return "image/jpeg";
  if(match(0,[71,73,70,56,55,97]) || match(0,[71,73,70,56,57,97])) return "image/gif";
  if(match(0,[82,73,70,70]) && match(8,[87,69,66,80])) return "image/webp";
  return undefined;
}

// A signature alone does not establish that the image decodes safely.
// Native vision must remain disabled until engine/model compatibility is certified.
