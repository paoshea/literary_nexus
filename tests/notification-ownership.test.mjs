import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import ts from "typescript";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { inventory } from "./security-route-inventory.mjs";
import { notificationFixture } from "./notification-fixture.mjs";
import { realNotificationStorage } from "./notification-writer-paths.mjs";

test("normal-user notification API uses session ownership on real exact-DDL temporary tables", async t => {
  const fixture=await notificationFixture();
  const storage=realNotificationStorage(fixture.db);
  const app=express();app.use(express.json());
  let currentUser="fixture";
  const auth=(req,res,next)=>{if(!currentUser)return res.status(401).end();req.user={id:currentUser};next();};
  const paths=new Set(["/api/notifications","/api/notifications/:notificationId/read",
    "/api/notifications/mark-all-read","/api/notifications/unread-count",
    "/api/notifications/:notificationId(\\d+)","/api/notifications/:notificationId",
    "/api/realtime/notifications/:notificationId/read"]);
  for(const route of inventory().filter(r=>r.file==="server/routes.ts"&&paths.has(r.path)&&
    (r.method!=="POST"||r.path.startsWith("/api/realtime/")))){
    new Function("app","storage","isAuthenticated","isAuthenticatedWithBypass","getAuthenticatedUser",
      ts.transpile(route.source,{target:ts.ScriptTarget.ES2022}))(app,storage,auth,auth,req=>req.user);
  }
  // Deliberately JSON 404: an unsupported method must never look successful.
  app.use((_req,res)=>res.status(404).json({message:"Not found"}));
  const server=app.listen(0,"127.0.0.1");await once(server,"listening");
  const base=`http://127.0.0.1:${server.address().port}`;
  const request=(url,method="GET",body)=>fetch(base+url,{method,headers:{"content-type":"application/json"},
    ...(body?{body:JSON.stringify(body)}:{})});
  const make=userId=>storage.createNotification({userId,type:"test",title:"Ownership",content:"Private"});
  try{
    const mine=await make("fixture"),other=await make("other");
    await t.test("list and count ignore supplied user ID",async()=>{
      const r=await request("/api/notifications?userId=other");
      assert.equal(r.status,200);assert.deepEqual((await r.json()).map(x=>x.id),[mine.id]);
      assert.deepEqual(await (await request("/api/notifications/unread-count?userId=other")).json(),{count:1});
    });
    await t.test("read only own notification; other and missing return 404",async()=>{
      assert.equal((await request(`/api/notifications/${mine.id}`)).status,200);
      assert.equal((await request(`/api/notifications/${other.id}`)).status,404);
      assert.equal((await request("/api/notifications/2147483647")).status,404);
    });
    await t.test("mark read is owner-scoped and ignores body identity",async()=>{
      assert.equal((await request(`/api/notifications/${other.id}/read`,"PATCH",{userId:"other"})).status,404);
      assert.equal((await request(`/api/notifications/${mine.id}/read`,"PATCH",{userId:"other"})).status,200);
      assert.equal((await storage.getUserNotification(other.id,"other")).isRead,false);
      assert.equal((await storage.getUserNotification(mine.id,"fixture")).isRead,true);
    });
    await t.test("realtime mark read cannot update another user's row",async()=>{
      assert.equal((await request(`/api/realtime/notifications/${other.id}/read`,"POST")).status,404);
      assert.equal((await request(`/api/realtime/notifications/${mine.id}/read`,"POST")).status,200);
    });
    await t.test("mark all affects only session user",async()=>{
      await make("fixture");
      assert.equal((await request("/api/notifications/mark-all-read","PATCH",{userId:"other"})).status,200);
      assert.equal(await storage.getUnreadNotificationCount("fixture"),0);
      assert.equal(await storage.getUnreadNotificationCount("other"),1);
    });
    await t.test("delete only own row; repeats and other users return 404",async()=>{
      assert.equal((await request(`/api/notifications/${other.id}`,"DELETE",{userId:"other"})).status,404);
      assert.equal((await request(`/api/notifications/${mine.id}`,"DELETE",{userId:"other"})).status,200);
      assert.equal((await request(`/api/notifications/${mine.id}`,"DELETE")).status,404);
      assert.ok(await storage.getUserNotification(other.id,"other"));
    });
    await t.test("all actions reject anonymous requests",async()=>{
      currentUser=null;
      for(const [url,method] of [
        ["/api/notifications","GET"],["/api/notifications/unread-count","GET"],
        [`/api/notifications/${other.id}`,"GET"],[`/api/notifications/${other.id}`,"DELETE"],
        [`/api/notifications/${other.id}/read`,"PATCH"],["/api/notifications/mark-all-read","PATCH"],
      ])assert.equal((await request(url,method)).status,401);
      currentUser="fixture";
    });
    await t.test("client mutations use PATCH and parse server acknowledgement before success",()=>{
      for(const file of ["client/src/pages/notifications.tsx","client/src/components/notification-center.tsx"]){
        const source=readFileSync(file,"utf8");
        assert.doesNotMatch(source,/apiRequest\(["']POST["'],\s*[`"']\/api\/notifications/);
        assert.match(source,/await response\.json\(\)\)\.success/);
      }
    });
  }finally{await new Promise(resolve=>server.close(resolve));await fixture.close();}
});
