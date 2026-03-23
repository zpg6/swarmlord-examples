/**
 * Schedules — list and inspect cron-triggered agents from the SDK.
 *
 * Schedules are created via the CLI (`swarmlord deploy` with a `schedule` config).
 * From the SDK, you can list them and browse sessions they've created.
 *
 * Usage: bun src/primitives/schedules.ts
 */
import { createClient } from "swarmlord";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });

// ── List all schedules (deployed via CLI) ──

const schedules = await client.listSchedules();
console.log(`Total schedules: ${schedules.length}\n`);

for (const s of schedules) {
    console.log(`  ${s.id} — cron: ${s.cron}, enabled: ${!!s.enabled}`);
}

// ── Browse sessions — each cron tick creates a session you can inspect ──

const sessions = await client.listSessions({ limit: 5 });
console.log(`\nRecent sessions: ${sessions.length}`);

for (const s of sessions) {
    console.log(`  ${s.id} — "${s.title}" (${s.status})`);
}

// ── To create or manage schedules, use the CLI: ──
//
//   swarmlord deploy        # deploy agent with schedule config
//   swarmlord pause <name>  # pause the schedule
//   swarmlord resume <name> # resume the schedule
//   swarmlord destroy <name> # delete the schedule
