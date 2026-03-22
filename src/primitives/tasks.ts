/**
 * Tasks — fire-and-forget background work.
 *
 * Launch an agent, walk away. Get notified when it's done via polling or webhook.
 * The agent runs in the cloud — your process doesn't need to stay alive.
 *
 * Usage: bun src/primitives/tasks.ts
 */
import { createClient } from "swarmlord";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });

const agent = client.agent("build");

// ── Launch a task and walk away ──

console.log("Launching task...");
const task = await agent.run(
    "Create a Node.js project in /workspace with a CLI tool that converts CSV to JSON. " +
        "Include tests. Run them to make sure they pass.",
    { title: "Primitives: Tasks" }
);
console.log(`Task running: ${task.id}`);

// ── Poll for completion (or use a webhook — see below) ──

const result = await task.result({ timeoutMs: 300_000 });
console.log(`\nStatus: ${result.status}`);
console.log(`Text:\n${result.text.slice(0, 500)}\n`);

if (result.tokens) {
    console.log(`Tokens: ${result.tokens.input}in / ${result.tokens.output}out`);
    console.log(`Cost:   $${(result.cost ?? 0).toFixed(4)}`);
}

// ── Resume a task handle from another process ──

const taskId = task.id;
const resumed = client.task(taskId);
const status = await resumed.poll();
console.log(`\nResumed task status: ${status}`);

// ── With webhooks: your server gets notified, no polling needed ──
//
//   const task = await agent.run("...", {
//       webhook: "https://your-app.com/hooks/agent-done",
//   });

// ── Cleanup ──

await client.session(task.id).end();
console.log("Task cleaned up.");
