import {createServer} from "node:http";
import {createReadStream,statSync,realpathSync} from "node:fs";
import {resolve,extname,sep} from "node:path";
import {fileURLToPath} from "node:url";
const root=realpathSync(process.argv[2]||fileURLToPath(new URL("../dist",import.meta.url)));
const port=Number(process.argv[3]||5178);
if(!Number.isInteger(port)||port<1024||port>65535) throw Error("Invalid port");
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".woff2":"font/woff2",".mp4":"video/mp4",".wasm":"application/wasm"};
createServer((req,res)=>{
 try{
 if(!["GET","HEAD"].includes(req.method)){res.writeHead(405).end();return;}
 const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
 const path=realpathSync(resolve(root,"."+ (pathname.endsWith("/")?pathname+"index.html":pathname)));
 if(!path.startsWith(root+sep)||!statSync(path).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{"Content-Type":types[extname(path)]||"application/octet-stream","X-Content-Type-Options":"nosniff","Cache-Control":"no-cache","Referrer-Policy":"no-referrer"});
 if(req.method==="HEAD")res.end();else createReadStream(path).on("error",()=>res.destroy()).pipe(res);
 }catch{res.writeHead(404).end();}
}).listen(port,"127.0.0.1",()=>console.log("WeLabs http://127.0.0.1:"+port));
