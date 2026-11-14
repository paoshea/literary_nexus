// Pure offline scope builder. All identifiers come from the inspected catalog.
import assert from "node:assert/strict";
export const literal = x => "'"+String(x).replaceAll("'","''")+"'";
export const ident = x => { assert.match(x,/^[a-z_][a-z_0-9]*$/); return `"${x}"`; };
export function buildScope(plan,catalog,data) {
  const targets=plan.targets;
  const targetWhere=t=>targets[t]?.length?`id::text IN (SELECT jsonb_array_elements_text(cleanup_plan->${literal(t)}))`:"false";
  const guards=[];
  const add=(key,table,where,kind,afterWhere=where)=>guards.push({key,table,where,kind,afterWhere});
  for(const t of Object.keys(targets)) add(`target:${t}`,t,targetWhere(t),"target","false");
  const relevantFks=catalog.fks.filter(f=>targets[f.child]||targets[f.parent]);
  for(const f of relevantFks){
    const m=f.definition.match(/FOREIGN KEY \((\w+)\) REFERENCES \w+\((\w+)\)/);
    assert(m,`Unsupported FK ${f.conname}`);
    const [,childCol,parentCol]=m;
    if(targets[f.parent]){
      const values=(data[f.parent]||[]).filter(r=>targets[f.parent].includes(r.id)).map(r=>r[parentCol]).filter(v=>v!=null);
      if(values.length){
        const where=`${ident(childCol)}::text IN (${parentCol==="id"?`SELECT jsonb_array_elements_text(cleanup_plan->${literal(f.parent)})`:values.map(literal).join(",")})`;
        add(`inbound:${f.conname}`,f.child,where,"inbound",`(${where}) AND NOT (${targetWhere(f.child)})`);
      }
    }
    if(targets[f.child]){
      const values=(data[f.child]||[]).filter(r=>targets[f.child].includes(r.id)).map(r=>r[childCol]).filter(v=>v!=null);
      if(values.length){
        const where=`${ident(parentCol)}::text IN (${values.map(literal).join(",")}) AND NOT (${targetWhere(f.parent)})`;
        add(`parent:${f.conname}`,f.parent,where,"parent");
      }
    }
  }
  // Existing business references without declared FKs: only rows tied to targets.
  const userIds="SELECT jsonb_array_elements_text(cleanup_plan->'users')";
  for(const {table_name:t,column_name:c,data_type:type} of catalog.cols){
    if(t==="users"||!["character varying","text"].includes(type))continue;
    if(!/(user_id|author_id|owner_id|creator_id|follower_id|followee_id|created_by|assigned_to|triggered_by|shared_by|shared_with)$/.test(c))continue;
    const where=`${ident(c)}::text IN (${userIds})`;
    add(`identity:${t}.${c}`,t,where,"inbound",`(${where}) AND NOT (${targetWhere(t)})`);
  }
  const sessionWhere=`EXISTS (SELECT 1 FROM jsonb_path_query(sess,'$.** ? (@.type() == "string")'::jsonpath) AS leaf(value) WHERE (leaf.value #>> '{}'::text[]) IN (${userIds}))`;
  add("identity:sessions","sessions",sessionWhere,"inbound",sessionWhere);
  const resetWhere=`lower(email) IN (SELECT lower(email) FROM public.users WHERE ${targetWhere("users")})`;
  add("identity:password_reset_tokens","password_reset_tokens",resetWhere,"inbound",resetWhere);
  add("polymorphic:book-tags","content_tags","content_type='book' AND content_id IN (76,77,78)","inbound","content_type='book' AND content_id IN (76,77,78)");
  add("protected:owner","users","id='9023199'","protected");
  add("protected:books","books","id IN (13,22,25,26,27)","protected");
  const chapterIds=(data.chapters||[]).filter(r=>[13,22,25,26,27].includes(r.book_id)).map(r=>r.id);
  assert(chapterIds.length,"Protected chapters missing from inventory");
  add("protected:chapters","chapters",`id::text IN (${chapterIds.map(literal).join(",")})`,"protected");
  add("protected:quotes","photo_stories","id IN (12,14)","protected");
  add("protected:JamesBond","book_clubs","id=6","protected");
  for(const t of ["book_club_memberships","book_club_activities","book_club_discussions","book_club_events"])
    add(`protected:JamesBond:${t}`,t,"club_id=6","protected");
  add("protected:JamesBond:attendees","book_club_event_attendees","event_id IN (SELECT id FROM public.book_club_events WHERE club_id=6)","protected");
  add("protected:JamesBond:replies","book_club_replies","discussion_id IN (SELECT id FROM public.book_club_discussions WHERE club_id=6)","protected");
  return {guards,relevantFks,targetWhere,
    lockTables:[...new Set([...guards.map(g=>g.table),...relevantFks.flatMap(f=>[f.child,f.parent])])].sort()};
}
