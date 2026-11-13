import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import multer from "multer";
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { once } from "node:events";
import { inventory } from "./security-route-inventory.mjs";
import { validateFileUpload } from "../server/file-security.ts";

const source=fs.readFileSync("server/routes.ts","utf8");
const parserSource=source.slice(source.indexOf("const storage_config ="),source.indexOf("// Helper function to check and create founding"));
const routes=inventory();
async function fixture(routePath,authenticated=true){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"upload-regression-"));
  const parsers=new Function("multer","fs","path","process",
    ts.transpile(parserSource,{target:ts.ScriptTarget.ES2022})+";return {upload,mediaUpload};")(
      multer,fs,path,{cwd:()=>root});
  const app=express();
  const route=routes.find(r=>r.method==="POST"&&r.path===routePath);
  new Function("app","upload","mediaUpload","validateFileUpload","isAuthenticated","uploadRateLimit",
    ts.transpile(route.source,{target:ts.ScriptTarget.ES2022}))(app,parsers.upload,parsers.mediaUpload,
      validateFileUpload,(_q,r,n)=>authenticated?n():r.status(401).end(),(_q,_r,n)=>n());
  app.use((error,_q,r,_n)=>r.status(400).json({error:error.message}));
  const server=app.listen(0,"127.0.0.1");await once(server,"listening");
  return {root,post:form=>fetch(`http://127.0.0.1:${server.address().port}${routePath}`,{method:"POST",body:form}),
    files:()=>fs.existsSync(path.join(root,"uploads/chapters"))?fs.readdirSync(path.join(root,"uploads/chapters")):[],
    async close(){await new Promise(r=>server.close(r));fs.rmSync(root,{recursive:true,force:true});}};
}
function form(name,type,bytes){const f=new FormData();f.append("file",new Blob([bytes],{type}),name);return f;}
for(const [route,name,type,bytes] of [
  ["/api/upload/document","sample.txt","text/plain","A short document."],
  ["/api/upload/media","sample.png","image/png",Buffer.from("89504e470d0a1a0a0000000d49484452","hex")],
]){
  test(`${route}: actual disk multer runs before validator and valid content is retained`,async()=>{
    const f=await fixture(route);try{const r=await f.post(form(name,type,bytes));assert.equal(r.status,200);const body=await r.json();assert.ok(body.filename);assert.deepEqual(f.files(),[body.filename]);}finally{await f.close();}
  });
  test(`${route}: missing file is 400`,async()=>{
    const f=await fixture(route);try{assert.equal((await f.post(new FormData())).status,400);assert.equal(f.files().length,0);}finally{await f.close();}
  });
  test(`${route}: authentication precedes disk writes`,async()=>{
    const f=await fixture(route,false);try{assert.equal((await f.post(form(name,type,bytes))).status,401);assert.equal(f.files().length,0);}finally{await f.close();}
  });
}
test("media: forged PNG content is rejected and removed from disk",async()=>{
  const f=await fixture("/api/upload/media");try{assert.equal((await f.post(form("fake.png","image/png","not a png"))).status,400);assert.equal(f.files().length,0);}finally{await f.close();}
});
test("media: dangerous extension is rejected and removed from disk",async()=>{
  const f=await fixture("/api/upload/media");try{assert.equal((await f.post(form("script.js","text/plain","x"))).status,400);assert.equal(f.files().length,0);}finally{await f.close();}
});
