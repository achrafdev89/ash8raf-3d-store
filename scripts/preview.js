import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, join, sep } from "node:path";
import { handler } from "../lib/api.js";
const port=Number(process.env.PORT||3000);
const base=resolve("preview"),pub=resolve("public");
const content={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml",".ico":"image/x-icon",".woff2":"font/woff2",".json":"application/json"};
const server=createServer(async(req,res)=>{
 res.setHeader("X-Frame-Options","DENY");res.setHeader("Referrer-Policy","strict-origin-when-cross-origin");res.setHeader("Permissions-Policy","camera=(), microphone=(), geolocation=()");res.setHeader("Content-Security-Policy","frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'");
 try{
 const url=new URL(req.url,"http://127.0.0.1:"+port);
 if(url.pathname.startsWith("/api/")){
 const chunks=[];let bytes=0;
 for await(const chunk of req){bytes+=chunk.length;if(bytes>(url.pathname==="/api/quotes"?7100000:100000)){res.writeHead(413,{"Content-Type":"application/json"});res.end(JSON.stringify({error:"Request too large."}));return}chunks.push(chunk)}
 const headers=new Headers();for(const [name,value] of Object.entries(req.headers))if(value!==undefined)headers.set(name,Array.isArray(value)?value.join(", "):value);
 const result=await handler(new Request(url,{method:req.method,headers,...(req.method==="GET"||req.method==="HEAD"?{}:{body:Buffer.concat(chunks)})}),{params:{path:url.pathname.slice(5).split("/")}});
 res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return;
 }
 if(req.method!=="GET"&&req.method!=="HEAD"){res.writeHead(405);return res.end()}
 const root=url.pathname.startsWith("/images/")?pub:base;
 const name=url.pathname==="/"?"/index.html":decodeURIComponent(url.pathname);
 const path=resolve(root,"."+name);
 if(!path.startsWith(root+sep)){res.writeHead(403);return res.end()}
 let data;try{if(!(await stat(path)).isFile())throw Error();data=await readFile(path)}catch{res.writeHead(404,{"Content-Type":"text/plain"});return res.end("Not found")}
 res.writeHead(200,{"Content-Type":content[extname(path)]||"application/octet-stream","X-Content-Type-Options":"nosniff","Cache-Control":"no-store"});res.end(req.method==="HEAD"?undefined:data)
 }catch(e){console.error(e.message);if(!res.headersSent)res.writeHead(500,{"Content-Type":"application/json"});res.end(JSON.stringify({error:"Unexpected server error."}))}
});
server.listen(port,"127.0.0.1",()=>console.log("Ash8raf 3D local preview: http://127.0.0.1:"+port));
