#!/usr/bin/env node
/**
 * Guardrail test for the partner re-publish digest worker's timezone handling.
 *
 * The worker schedules each author's daily digest in their own IANA time zone
 * (`partnerPublishDigestTimezone`). This test pins down the zone-aware
 * behavior so a refactor can't quietly regress to UTC.
 *
 * Run:  node --import tsx tests/partner-publish-digest-timezone.test.mjs
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

const { partsInZone, isValidTimezone } = await import('../server/partnerPublishDigestTimezone.ts');

test('partsInZone reports 18:00 in America/New_York for the matching UTC instant (EDT)', () => {
  // 2026-04-22 22:00Z is 18:00 EDT (UTC-4).
  const d = new Date(Date.UTC(2026, 3, 22, 22, 0));
  const { hhmm, day } = partsInZone(d, 'America/New_York');
  assert.equal(hhmm, '18:00');
  assert.equal(day, '2026-04-22');
});

test('partsInZone reports 18:00 in America/New_York for the matching UTC instant (EST, no DST)', () => {
  // 2026-01-15 23:00Z is 18:00 EST (UTC-5).
  const d = new Date(Date.UTC(2026, 0, 15, 23, 0));
  const { hhmm, day } = partsInZone(d, 'America/New_York');
  assert.equal(hhmm, '18:00');
  assert.equal(day, '2026-01-15');
});

test('partsInZone does NOT report 18:00 in America/New_York for 18:00 UTC', () => {
  const d = new Date(Date.UTC(2026, 3, 22, 18, 0));
  const { hhmm } = partsInZone(d, 'America/New_York');
  assert.notEqual(hhmm, '18:00');
});

test('partsInZone day key reflects the local day across midnight', () => {
  // 2026-04-23 03:30Z is 2026-04-22 23:30 EDT — still the previous local day.
  const lateLocal = new Date(Date.UTC(2026, 3, 23, 3, 30));
  assert.equal(partsInZone(lateLocal, 'America/New_York').day, '2026-04-22');

  // 2026-04-23 04:30Z is 2026-04-23 00:30 EDT — the next local day.
  const earlyLocal = new Date(Date.UTC(2026, 3, 23, 4, 30));
  assert.equal(partsInZone(earlyLocal, 'America/New_York').day, '2026-04-23');
});

test('partsInZone matches Tokyo (UTC+9) without DST', () => {
  // 2026-04-22 09:00Z is 18:00 in Tokyo.
  const d = new Date(Date.UTC(2026, 3, 22, 9, 0));
  const { hhmm, day } = partsInZone(d, 'Asia/Tokyo');
  assert.equal(hhmm, '18:00');
  assert.equal(day, '2026-04-22');
});

test('partsInZone matches UTC for UTC zone', () => {
  const d = new Date(Date.UTC(2026, 3, 22, 18, 0));
  assert.deepEqual(partsInZone(d, 'UTC'), { hhmm: '18:00', day: '2026-04-22' });
});
