import type { Pool } from "@neondatabase/serverless";

/**
 * PostgreSQL cancels the statement itself, not just the JS wait. The driver's
 * later network timeout abandons a broken connection; it is never reused.
 * SET LOCAL settings disappear on commit/rollback. No persistent DDL.
 */
export async function runMetricsQuery(pool: Pick<Pool, "connect">, query: string, values: any[] = [], timeoutMs = 12_000) {
  const client = await pool.connect();
  let failed = false;
  // query_timeout is supported by the installed pg-compatible driver, but is
  // absent from its QueryConfig declaration. Structural typing retains it.
  const timed = (text: string, values: any[] = []) => ({ text, values, query_timeout: timeoutMs + 3000 });
  try {
    await client.query(timed("BEGIN READ ONLY"));
    await client.query(timed("SELECT set_config('statement_timeout', $1, true), set_config('idle_in_transaction_session_timeout', $2, true)",
      [String(timeoutMs), String(timeoutMs + 3000)]));
    const result = await client.query(timed(query, values));
    await client.query(timed("COMMIT"));
    return result;
  } catch (error) {
    failed = true;
    // Disconnect rolls back the read-only transaction and prevents subsequent
    // work on a timed-out connection. Server statement_timeout bounds execution.
    throw error;
  } finally {
    client.release(failed);
  }
}
