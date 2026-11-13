import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { isDevelopmentRoute, removedRoutes, platformAdminGuard, securedRegistration } from "../server/security/route-policy.ts";
import { UserMappingService } from "../server/userMapping.ts";
import { blockSecurityVulnerableRoutes } from "../server/security-route-override.ts";
import { inventory, compileHandler } from "./security-route-inventory.mjs";

const routes = inventory();
const authenticate = (req,res,next) => req.user?.id ? next() : res.status(401).json({error:"Unauthorized"});
const users = { admin:{id:"admin",isPlatformAdmin:true}, ordinary:{id:"ordinary"}, owner:{id:"owner",platformRole:"platform_owner"} };
const admin = platformAdminGuard(authenticate, async id => users[id]);
async function harness(environment, user, register) {
  const raw = express(); raw.use(express.json());
  // Identity fixture is closure-owned, never sourced from request headers.
  raw.use((req,res,next)=>{req.user=user;next();});
  const app = securedRegistration(raw, authenticate, admin, environment);
  register(app);
  raw.use((req,res)=>res.status(200).send("SPA fallback"));
  const server = raw.listen(0,"127.0.0.1"); await once(server,"listening");
  return {raw,url:`http://127.0.0.1:${server.address().port}`,close:()=>new Promise(r=>server.close(r))};
}
const probes = routes.filter(r=>r.file==="server/routes.ts" && r.method!=="USE" && isDevelopmentRoute(r.path));
test("registration facade preserves Express router internals used by startup patches",()=>{
  const raw=express();const app=securedRegistration(raw,authenticate,admin,"development");
  assert.equal(app._router,raw._router);
  assert.doesNotThrow(()=>blockSecurityVulnerableRoutes(app));
  assert.ok(raw._router.stack.some(l=>l.route?.path==="/api/auth/login"));
});
test("every diagnostic declaration is unregistered in production and returns 404 before SPA/parameter routes",async()=>{
  let effects=0;
  const h=await harness("production",users.admin,app=>{
    for(const r of probes) app[r.method.toLowerCase()](r.path,()=>{effects++;});
    app.get("/api/ai/favorites/:tabName",(_q,r)=>r.json({leaked:true}));
  });
  try {
    const registered=h.raw._router.stack.filter(l=>l.route).map(l=>l.route.path);
    for(const r of probes) {
      assert.ok(!registered.includes(r.path),r.path);
      const path=r.path.replace(/:[A-Za-z0-9_]+\??/g,"123");
      assert.equal((await fetch(h.url+path,{method:r.method})).status,404,path);
    }
    assert.equal(effects,0);
  } finally {await h.close();}
});
for(const [label,user,status] of [["anonymous",undefined,401],["non-admin",users.ordinary,403]]) {
  test(`every development diagnostic rejects ${label}, even with forged flags`,async()=>{
    let effects=0;
    const h=await harness("development",user,app=>{
      for(const r of probes) app[r.method.toLowerCase()](r.path,()=>{effects++;});
    });
    try {
      for(const r of probes) {
        const path=r.path.replace(/:[A-Za-z0-9_]+\??/g,"123");
        const result=await fetch(h.url+path+"?testMode=true&isAdmin=true",{
          method:r.method,headers:{"x-test-mode":"true","x-user-id":"admin","content-type":"application/json"},
          ...(!["GET","HEAD"].includes(r.method)?{body:JSON.stringify({isPlatformAdmin:true,subscriptionTier:"platform_owner",userId:"admin"})}:{}),
        });
        assert.equal(result.status,status,path);
      }
      assert.equal(effects,0);
    } finally {await h.close();}
  });
}
test("database diagnostics require stored admin authority in both environments",async()=>{
  for(const env of ["production","development"]) for(const user of [undefined,users.ordinary,{id:"ordinary",isPlatformAdmin:true},users.admin,users.owner]) {
    const h=await harness(env,user,app=>app.get("/api/admin/database/health",(_q,r)=>r.json({ok:true})));
    try {assert.equal((await fetch(h.url+"/api/admin/database/health")).status,
      !user?401:["admin","owner"].includes(user.id)?200:403);}
    finally{await h.close();}
  }
});
test("development administrators can reach diagnostic handlers; production fence covers nested routers",async()=>{
  let effects=0;
  const h=await harness("development",users.admin,app=>{
    for(const r of probes) app[r.method.toLowerCase()](r.path,(_q,res)=>{effects++;res.json({ok:true});});
  });
  try {
    for(const r of probes) assert.equal((await fetch(h.url+r.path.replace(/:[A-Za-z0-9_]+\??/g,"123"),{method:r.method})).status,200,r.path);
    assert.equal(effects,probes.length);
  }finally{await h.close();}
  for(const env of ["production","development"]) for(const user of [undefined,users.ordinary,users.admin]) {
    const h=await harness(env,user,app=>{
      const nested=express.Router();
      nested.post("/seed-data",(_q,res)=>res.json({ok:true}));
      app.use("/api/subscription",nested);
    });
    try{assert.equal((await fetch(h.url+"/api/subscription/seed-data",{method:"POST",headers:{"x-test-mode":"true"}})).status,
      env==="production"?404:!user?401:user.id==="admin"?200:403);}
    finally{await h.close();}
  }
});
test("removed referral and bypass handlers are absent and always 404",async()=>{
  for(const path of removedRoutes) assert.ok(!routes.some(r=>r.path===path),path);
  for(const env of ["production","development"]) {
    const h=await harness(env,users.admin,()=>{});
    try{for(const path of removedRoutes) assert.equal((await fetch(h.url+path,{method:"POST",headers:{"x-test-mode":"true"}})).status,404);}
    finally{await h.close();}
  }
});
test("actual favorites create handler ignores supplied identity and requires session authentication",async()=>{
  const rs=routes.filter(r=>r.path==="/api/ai/favorites"&&r.method==="POST");
  assert.equal(rs.length,1); assert.ok(rs[0].guards.includes("isAuthenticated"));
  let inserted;
  const handler=compileHandler(rs[0].handlers[0],{
    getAuthenticatedUser:req=>req.user,
    storage:{createAiFavorite:async data=>(inserted=data)},
  });
  for(const user of [undefined,users.ordinary]) {
    const h=await harness("production",user,app=>app.post("/api/ai/favorites",authenticate,handler));
    try {
      const response=await fetch(h.url+"/api/ai/favorites",{method:"POST",headers:{"content-type":"application/json"},
        body:JSON.stringify({userId:"victim",tabName:"style",favoriteName:"Mine",favoriteData:{a:1}})});
      assert.equal(response.status,user?200:401);
      if(user) assert.equal(inserted.userId,"ordinary");
    }finally{await h.close();}
  }
});
test("legacy authentication alias is behaviorally identical to normal authentication",async()=>{
  const source=readFileSync("server/replitAuth.ts","utf8");
  const sf=ts.createSourceFile("auth.ts",source,99,true);
  const declarations=sf.statements.filter(ts.isVariableStatement).filter(n=>
    n.declarationList.declarations.some(d=>["isAuthenticated","isAuthenticatedWithBypass"].includes(d.name.getText(sf))));
  const js=ts.transpile(declarations.map(d=>d.getText(sf).replace(/^export /,"")).join("\n"),{target:ts.ScriptTarget.ES2022});
  const auth=new Function("console",`${js};return {isAuthenticated,isAuthenticatedWithBypass};`)({log(){}});
  for(const scenario of [
    {},{user:{id:"ordinary"},signed:true},
    {session:{passport:{user:{id:"ordinary"}}}},
    {user:{id:"ordinary",expires_at:1},signed:true},
    {user:{id:"ordinary",expires_at:Math.floor(Date.now()/1000)+600},signed:true},
    {headers:{"x-test-mode":"true"},body:{isPlatformAdmin:true}},
  ]) {
    async function run(fn) {
      const req={path:"/api/test",headers:{},body:{},...structuredClone(scenario),isAuthenticated:()=>!!scenario.signed};
      let result;
      const res={status(n){result={status:n};return this;},json(data){result.data=data;},redirect(url){result={redirect:url};}};
      await fn(req,res,()=>{result={next:true,user:req.user};});
      return result;
    }
    assert.deepEqual(await run(auth.isAuthenticatedWithBypass),await run(auth.isAuthenticated));
  }
});
test("no identity overrides or provider key previews survive",()=>{
  const source=readFileSync("server/routes.ts","utf8");
  assert.ok(!source.includes("x-test-mode"));
  assert.ok(!source.includes('const userId = "9023199"'));
  assert.equal(UserMappingService.getUserContentId("test-user-1"),"test-user-1");
  for(const route of routes.filter(r=>["/api/test-openai-keys","/api/test-ai-providers"].includes(r.path))) {
    assert.ok(!route.source.includes("preview:"));
    assert.ok(!/error\.message/.test(route.source),"provider errors must not expose credential fragments");
  }
  assert.ok(source.includes("app = securedRegistration(app, isAuthenticated"));
  assert.ok(source.includes("app.use('/api/ai-systems', isAuthenticated, aiSystemsRoutes)"));
  const subscription=readFileSync("server/routes/subscription-routes.ts","utf8");
  assert.ok(subscription.includes("process.env.NODE_ENV !== 'production'"));
  for(const p of ["seed-data","cleanup-data","test-analytics"]) assert.ok(subscription.includes(`'/${p}', admin,`));
});
