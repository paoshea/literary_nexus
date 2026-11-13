import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import Stripe from "stripe";
import ts from "typescript";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { inventory, compileHandler } from "./security-route-inventory.mjs";
import { installBodyParsers } from "../server/body-parsers.ts";
import { createStripeWebhookHandler } from "../server/stripe/webhook-pipeline.ts";
import { stripeAuditRecord } from "../server/stripe/event-audit.ts";

const SECRET="whsec_local_unit_test_only";
const stripe=new Stripe("sk_test_not_used_for_network");
const event={id:"evt_local_test",object:"event",type:"invoice.payment_succeeded",created:1700000000,
  data:{object:{id:"in_test",customer:"cus_test",subscription:"sub_test",status:"paid"}}};
const payload=JSON.stringify(event,null,2);
const rows=inventory();

async function fixture(secret=SECRET,fail=false) {
  const app=express(); installBodyParsers(app);
  const persisted=new Map(); let attempts=0;
  const stripeEvents={stripeEventId:"stripe_event_id"};
  const db={insert(table){
    assert.equal(table,stripeEvents);
    return {values(row){return {async onConflictDoNothing(options){
      attempts++; assert.equal(options.target,stripeEvents.stripeEventId);
      if(fail)throw new Error("DB unavailable");
      if(!persisted.has(row.stripeEventId))persisted.set(row.stripeEventId,row);
    }}}};
  }};
  const route=rows.find(r=>r.path==="/api/stripe/webhook"&&r.method==="POST");
  assert.ok(route);
  const js=ts.transpile(route.source,{target:ts.ScriptTarget.ES2022});
  new Function("app","stripe","createStripeWebhookHandler","stripeAuditRecord","db","stripeEvents","process",js)(
    app,stripe,createStripeWebhookHandler,stripeAuditRecord,db,stripeEvents,{env:{STRIPE_WEBHOOK_SECRET:secret}});
  const server=app.listen(0,"127.0.0.1");await once(server,"listening");
  return {persisted,attempts:()=>attempts,
    async post(body=payload,signature) {
      return fetch(`http://127.0.0.1:${server.address().port}/api/stripe/webhook`,{
        method:"POST",headers:{"content-type":"application/json",...(signature?{"stripe-signature":signature}:{})},body});
    },close:()=>new Promise(r=>server.close(r))};
}
const sign=(body=payload,secret=SECRET)=>stripe.webhooks.generateTestHeaderString({payload:body,secret});

test("actual canonical route: unsigned/invalid/tampered signatures cause no persistence",async()=>{
  const f=await fixture();
  try {
    for(const [body,sig] of [[payload,undefined],[payload,"bad"],[payload,sign(payload,"whsec_other")],[payload+" ",sign()]]) {
      assert.equal((await f.post(body,sig)).status,400);
      assert.equal(f.attempts(),0);assert.equal(f.persisted.size,0);
    }
  }finally{await f.close();}
});
test("actual canonical route: valid raw-body signature processes audit record, duplicate is idempotent",async()=>{
  const f=await fixture();
  try{
    for(let i=0;i<2;i++){
      const r=await f.post(payload,sign());assert.equal(r.status,200);
      assert.deepEqual(await r.json(),{received:true,processed:true});
    }
    assert.equal(f.persisted.size,1);
    const row=f.persisted.get(event.id);
    assert.equal(row.customerId,"cus_test");assert.equal(row.subscriptionId,"sub_test");
    assert.deepEqual(row.payload,event.data.object);
    assert.ok(!("subscriptionTier" in row));
  }finally{await f.close();}
});
test("missing/malformed signing secrets fail closed without state change",async()=>{
  for(const secret of ["","sk_test_wrong",null]){
    const f=await fixture(secret);
    try{assert.equal((await f.post(payload,sign())).status,500);assert.equal(f.attempts(),0);}
    finally{await f.close();}
  }
});
test("persistence failures return 500 so Stripe can retry",async()=>{
  const f=await fixture(SECRET,true);
  try{assert.equal((await f.post(payload,sign())).status,500);assert.equal(f.persisted.size,0);}
  finally{await f.close();}
});
test("actual create-subscription handler never grants client-requested tier before payment",async()=>{
  const route=rows.find(r=>r.path==="/api/create-subscription"&&r.method==="POST");
  const updates=[];const user={id:"user_fixture",subscriptionTier:"free"};
  const handler=compileHandler(route.handlers[0],{
    storage:{getUserById:async()=>user,updateUser:async(id,patch)=>{updates.push(patch);}},
    stripe:{customers:{create:async()=>({id:"cus_fixture"})},subscriptions:{create:async opts=>{
      assert.equal(opts.payment_behavior,"default_incomplete");
      return {id:"sub_fixture",status:"incomplete",latest_invoice:null};
    }}},
  });
  let response;
  await handler({user:{id:user.id},body:{tier:"publisher",priceId:"price_fixture"}},
    {json:value=>{response=value;},status:()=>{throw new Error("unexpected failure");}});
  assert.equal(response.subscriptionId,"sub_fixture");
  assert.equal(updates.length,2);
  assert.ok(updates.every(p=>!('subscriptionTier'in p)));
  assert.equal(user.subscriptionTier,"free");
});
test("only canonical webhook can reach signature processing; both entrypoints preserve raw bytes",()=>{
  const candidates=rows.filter(r=>r.method==="POST"&&r.path.includes("webhook")&&r.source.includes("createStripeWebhookHandler"));
  assert.deepEqual(candidates.map(r=>r.path),["/api/stripe/webhook"]);
  for(const path of ["server/index.ts","server/production.ts"])assert.ok(readFileSync(path,"utf8").includes("installBodyParsers(app)"));
});
