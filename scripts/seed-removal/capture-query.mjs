// Generates one SELECT request; does not connect to a database.
import fs from "node:fs";
import {buildScope,ident,literal} from "./scope.mjs";
const dir="generated-artifacts/seed-removal";
const read=n=>JSON.parse(fs.readFileSync(`${dir}/${n}.json`));
const plan=read("plan"),catalog=read("catalog"),data=read("metadata");
const scope=buildScope(plan,catalog,data);
fs.writeFileSync(`${dir}/scope.json`,JSON.stringify(scope));
const hash=where=>`md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)) FILTER(WHERE ${where}),''))`;
const guards=scope.guards.map(g=>`SELECT ${literal(g.key)} AS key,count(*) FILTER(WHERE ${g.where}) AS n,${hash(g.where)} AS fingerprint,count(*) FILTER(WHERE ${g.afterWhere}) AS after_n,${hash(g.afterWhere)} AS after_fingerprint FROM public.${ident(g.table)} r`);
const tables=catalog.counts.map(({table_name:t})=>`SELECT ${literal(t)} AS table_name,count(*)::int AS n,coalesce(jsonb_agg(to_jsonb(r)) FILTER(WHERE ${scope.targetWhere(t)}),'[]'::jsonb) AS rows FROM public.${ident(t)} r`);
const raw=`SELECT encode(convert_to(jsonb_build_object('captured_at',now(),'tables',(SELECT jsonb_agg(t) FROM (${tables.join(" UNION ALL ")}) t),'guards',(SELECT jsonb_agg(g) FROM (${guards.join(" UNION ALL ")}) g))::text,'UTF8'),'hex') AS payload FROM (SELECT ${literal(JSON.stringify(plan.targets))}::jsonb AS cleanup_plan) config`;
const params=[];
const indices=new Map();
const sqlQuery=raw.replace(/'(?:''|[^'])*'/g,s=>{const value=s.slice(1,-1).replaceAll("''","'");if(!indices.has(value)){params.push(value);indices.set(value,params.length);}return "$"+indices.get(value)+"::text"});
fs.writeFileSync(`${dir}/capture-request.json`,JSON.stringify({sqlQuery,params}));
console.log(`Prepared SELECT for ${Object.keys(plan.targets).length} affected tables and ${scope.guards.length} row-scoped guards.`);
