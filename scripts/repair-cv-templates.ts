// Data repair only. Never run automatically at startup or during deployment.
import { literaryTemplates } from "../server/seed-cv-templates";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";

type Row = { id: number; template_key: string; latex_template: string };
// Exact SHA-256 fingerprints of the six original seed strings audited in both
// environments. A customized template cannot match and is never overwritten.
const legacyHashes: Record<string, string> = {
  author_professional: "a6e0b56155537af57903e24eafdb716b9d83c653fcb4b1606be0b0f494039834",
  academic_literary: "cb4bd290e9f21156cc7a40810ab8073bc7eb8bcf3bba5a6104a337e9b00f4144",
  publisher_executive: "5ae31b7bf13558c54f7922f6c5dc8d5da1b17d3570d0b932b0dac32ed98fbe6d",
  creative_writer: "0f6ae0de355559e1999deee32dead44db1225cb8b96dd4099dc30a84bcfe21e1",
  literary_editor: "8fdb83885351f44a45a94610a15bd8e82f46f850c98e7cd3d1349b41032a84d5",
  self_publisher_pro: "d592daab383cf936eb793a890895cffcee629d5bbb2ff13cb25da88ad98e4d55",
};
export function planTemplateRepairs(rows: Row[]) {
  return rows.map(row => {
    const known = literaryTemplates.find(t => t.templateKey === row.template_key);
    const after = known?.latexTemplate;
    const fingerprint = createHash("sha256").update(row.latex_template).digest("hex");
    const status = !known ? "unknown" : row.latex_template === after ? "already-correct"
      : fingerprint === legacyHashes[row.template_key] ? "repair" : "customized-skip";
    return { id: row.id, key: row.template_key, status,
      before: row.latex_template, after: status === "repair" ? after! : row.latex_template };
  });
}

async function main() {
  const args = process.argv.slice(2);
  const snapshotIndex = args.indexOf("--snapshot");
  const apply = args.includes("--apply-development");
  if (snapshotIndex >= 0) {
    if (apply) throw Error("Snapshots are read-only; cannot apply");
    console.log(JSON.stringify(planTemplateRepairs(JSON.parse(readFileSync(args[snapshotIndex + 1], "utf8"))), null, 2));
    return;
  }
  if (process.env.NODE_ENV === "production") throw Error("Production execution is prohibited");
  if (apply && !args.includes("--backup")) throw Error("--backup PATH is required before a development repair");
  const { Pool, neonConfig } = await import("@neondatabase/serverless");
  const { default: ws } = await import("ws");
  neonConfig.webSocketConstructor = ws;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(`SELECT * FROM cv_templates ORDER BY id${apply ? " FOR UPDATE" : ""}`);
    const plan = planTemplateRepairs(rows);
    console.log(JSON.stringify(plan, null, 2));
    if (apply) {
      const backup = JSON.stringify(rows, null, 2);
      const backupPath = args[args.indexOf("--backup") + 1];
      writeFileSync(backupPath, backup, { flag: "wx", mode: 0o600 });
      console.log("Backup SHA256:", createHash("sha256").update(backup).digest("hex"));
      for (const entry of plan.filter(p => p.status === "repair")) {
        const result = await client.query(
          "UPDATE cv_templates SET latex_template=$1 WHERE id=$2 AND template_key=$3 AND latex_template=$4",
          [entry.after, entry.id, entry.key, entry.before]);
        if (result.rowCount !== 1) throw Error(`Template ${entry.id} changed; aborting transaction`);
      }
      await client.query("COMMIT");
    } else await client.query("ROLLBACK");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error); process.exitCode = 1; });
}
