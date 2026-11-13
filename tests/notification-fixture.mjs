import assert from "node:assert/strict";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { drizzle } from "drizzle-orm/neon-serverless";
import { getTableConfig, PgDialect } from "drizzle-orm/pg-core";
import { notifications } from "../shared/schema.ts";

const quote = name => `"${name.replaceAll('"', '""')}"`;
const catalog = `
SELECT json_build_object(
 'columns',(SELECT json_agg(x ORDER BY tab,attnum) FROM (
   SELECT c.relname tab,a.attnum,a.attname,format_type(a.atttypid,a.atttypmod) type,
     a.attnotnull,pg_get_expr(d.adbin,d.adrelid) def
   FROM pg_attribute a JOIN pg_class c ON c.oid=a.attrelid JOIN pg_namespace n ON n.oid=c.relnamespace
   LEFT JOIN pg_attrdef d ON d.adrelid=a.attrelid AND d.adnum=a.attnum
   WHERE n.nspname='public' AND c.relkind='r' AND a.attnum>0 AND NOT a.attisdropped) x),
 'constraints',(SELECT json_agg(x ORDER BY tab,conname) FROM (
   SELECT c.relname tab,k.conname,pg_get_constraintdef(k.oid) def FROM pg_constraint k
   JOIN pg_class c ON c.oid=k.conrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public') x),
 'indexes',(SELECT json_agg(x ORDER BY tablename,indexname) FROM
   (SELECT tablename,indexname,indexdef FROM pg_indexes WHERE schemaname='public') x)
) AS snapshot`;

/** Reconstruct the real DDL, relocating only references into pg_temp.
 * No LIKE INCLUDING DEFAULTS: that could advance a PUBLIC sequence.
 */
export async function notificationFixture() {
  assert.notEqual(process.env.NODE_ENV, "production");
  assert.ok(process.env.DATABASE_URL, "Development DATABASE_URL required");
  neonConfig.webSocketConstructor = ws;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  const before = (await client.query(catalog)).rows[0].snapshot;
  const columns = before.columns.filter(c => c.tab === "notifications");
  const constraints = before.constraints.filter(c => c.tab === "notifications");
  const indexes = before.indexes.filter(c => c.tablename === "notifications");
  const seq = (await client.query(`SELECT data_type,start_value,min_value,max_value,increment_by,cycle,cache_size
    FROM pg_sequences WHERE schemaname='public' AND sequencename='notifications_id_seq'`)).rows[0];
  assert.ok(seq, "Expected real notification serial sequence");
  let closed = false;
  const close = async () => {
    if (closed) return;
    closed = true;
    try {
      await client.query("ROLLBACK");
      assert.deepEqual((await client.query(catalog)).rows[0].snapshot, before, "Persistent schema changed during test");
    } finally { client.release(); await pool.end(); }
  };
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL search_path TO pg_temp");
    // Fail closed if any live DDL starts referencing unexpected relations.
    assert.deepEqual(new Set(constraints.filter(c => /REFERENCES/.test(c.def)).map(c =>
      c.def.match(/REFERENCES (?:public\.)?(\w+)/)?.[1])), new Set(["users", "organizations"]));
    await client.query("CREATE TEMP TABLE users (id varchar PRIMARY KEY, email varchar) ON COMMIT DROP");
    await client.query("CREATE TEMP TABLE organizations (id integer PRIMARY KEY) ON COMMIT DROP");
    assert.equal(seq.data_type, "integer");
    for (const field of ["start_value", "min_value", "max_value", "increment_by", "cache_size"])
      assert.match(String(seq[field]), /^-?\d+$/);
    await client.query(`CREATE TEMP SEQUENCE notifications_id_seq AS integer
      START ${seq.start_value} INCREMENT ${seq.increment_by} MINVALUE ${seq.min_value}
      MAXVALUE ${seq.max_value} CACHE ${seq.cache_size} ${seq.cycle ? "" : "NO "}CYCLE`);
    const defs = columns.map(c => {
      const def = c.attname === "id"
        ? "nextval('pg_temp.notifications_id_seq'::regclass)" : c.def;
      return `${quote(c.attname)} ${c.type}${c.attnotnull ? " NOT NULL" : ""}${def ? ` DEFAULT ${def}` : ""}`;
    });
    defs.push(...constraints.map(c => `CONSTRAINT ${quote(c.conname)} ${c.def.replace(/REFERENCES (?:public\.)?(users|organizations)\b/g, "REFERENCES pg_temp.$1")}`));
    await client.query(`CREATE TEMP TABLE notifications (${defs.join(",")}) ON COMMIT DROP`);
    for (const index of indexes.filter(i => i.indexname !== "notifications_pkey"))
      await client.query(index.indexdef.replace(" ON public.notifications ", " ON pg_temp.notifications "));
    await client.query("INSERT INTO pg_temp.users (id) VALUES ('fixture'), ('other')");
    await client.query("INSERT INTO pg_temp.organizations VALUES (1)");
    return { client, db: drizzle({ client }), columns, constraints, indexes, close };
  } catch (error) { await close(); throw error; }
}

export function assertNotificationSchemaMatches(fixture) {
  const config = getTableConfig(notifications);
  const dialect = new PgDialect();
  assert.equal(config.columns.length, fixture.columns.length);
  for (const c of config.columns) {
    const actual = fixture.columns.find(a => a.attname === c.name);
    assert.ok(actual, `Missing real column ${c.name}`);
    const type = c.getSQLType() === "serial" ? "integer" :
      c.getSQLType() === "timestamp" ? "timestamp without time zone" :
      c.getSQLType().replace("varchar", "character varying");
    assert.equal(type, actual.type, `type: ${c.name}`);
    assert.equal(c.notNull, actual.attnotnull, `nullable: ${c.name}`);
    let expected = null;
    if (c.getSQLType() === "serial") expected = "nextval('notifications_id_seq'::regclass)";
    else if (c.default === "") expected = "''::text";
    else if (c.default === false) expected = "false";
    else if (c.default !== undefined) expected = dialect.sqlToQuery(c.default).sql;
    assert.equal(expected, actual.def, `default: ${c.name}`);
  }
  assert.deepEqual(config.columns.filter(c => c.primary).map(c => c.name), ["id"]);
  assert.deepEqual(config.foreignKeys.map(f => {
    const r = f.reference();
    return [r.columns[0].name, getTableConfig(r.foreignTable).name, r.foreignColumns[0].name];
  }).sort(), [["organization_id", "organizations", "id"], ["user_id", "users", "id"]]);
  const declaredConstraints = [
    ["notifications_pkey", "PRIMARY KEY (id)"],
    ...config.foreignKeys.map(f => {
      const r = f.reference();
      let def = `FOREIGN KEY (${r.columns.map(c => c.name).join(", ")}) REFERENCES ${getTableConfig(r.foreignTable).name}(${r.foreignColumns.map(c => c.name).join(", ")})`;
      if (f.onUpdate && f.onUpdate !== "no action") def += ` ON UPDATE ${f.onUpdate.toUpperCase()}`;
      if (f.onDelete && f.onDelete !== "no action") def += ` ON DELETE ${f.onDelete.toUpperCase()}`;
      return [f.getName(), def];
    }),
  ].sort();
  assert.deepEqual(declaredConstraints, fixture.constraints.map(c => [c.conname, c.def]).sort());
  const declaredIndexes = config.indexes.map(i => {
    const c = i.config;
    return `CREATE ${c.unique ? "UNIQUE " : ""}INDEX ${c.name} ON public.notifications USING ${c.method} (${c.columns.map(x =>
      x.name + (x.indexConfig?.order === "desc" ? " DESC" : "")).join(", ")})`;
  }).sort();
  assert.deepEqual(declaredIndexes, fixture.indexes.filter(i => i.indexname !== "notifications_pkey").map(i => i.indexdef).sort());
}
