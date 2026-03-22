/**
 * Schedules — recurring agent runs on a cron.
 *
 * Set it and forget it. Your agent runs on a cron,
 * creates a fresh session each time, and you can inspect results at any point.
 *
 * Usage: bun src/primitives/schedules.ts
 */
import { createClient } from "swarmlord";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });

const agent = client.agent({
    name: "build",
    permission: "allow",
});

// ── Create a schedule: agent runs every weekday at 9am ──

const schedule = await agent.schedule({
    cron: "0 9 * * 1-5",
    prompt:
        "Check /workspace for any TODO comments in source files. " +
        "Write a summary of findings to /workspace/todo-report.md.",
});
console.log(`Schedule created: ${schedule.id}`);

// ── Trigger it manually right now (returns a Task handle) ──

console.log("Triggering manually...");
const task = await schedule.trigger();
const result = await task.result({ timeoutMs: 120_000 });
console.log(`Result: ${result.status}`);
console.log(`Output:\n${result.text.slice(0, 300)}\n`);

// ── Manage the schedule ──

await schedule.pause();
console.log("Schedule paused.");

await schedule.resume();
console.log("Schedule resumed.");

// ── List all schedules ──

const all = await client.listSchedules();
console.log(`\nTotal schedules: ${all.length}`);
for (const s of all) {
    console.log(`  ${s.id} — cron: ${s.cron}, enabled: ${!!s.enabled}`);
}

// ── Cleanup ──

await schedule.delete();
await client.session(task.id).end();
console.log("\nSchedule cleaned up.");
