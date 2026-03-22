/**
 * Sessions — stateful, persistent, resumable conversations.
 *
 * Sessions are durable. Create one, have a conversation, close your script,
 * come back tomorrow, and pick up exactly where you left off. Fork a session
 * to explore a different approach without losing the original.
 *
 * Usage: bun src/primitives/sessions.ts
 */
import { createClient } from "swarmlord";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });

const agent = client.agent("build");

// ── Create a session and have a conversation ──

const session = await agent.createSession({ title: "Primitives: Sessions" });
console.log(`Created session: ${session.id}`);

await session.send("Write a fibonacci function in TypeScript to /workspace/fib.ts", {
    onText: delta => process.stdout.write(delta),
});

console.log("\n");

// ── Resume it from just an ID (imagine this is a different process, a different day) ──

const resumed = client.session(session.id);
const info = await resumed.getInfo();
console.log(`Resumed "${info.title}" — status: ${info.status}`);

await resumed.send("Add memoization to the fibonacci function", {
    onText: delta => process.stdout.write(delta),
});

console.log("\n");

// ── Fork to try an alternative without losing the original ──

const fork = await agent.forkSession(session.id);
console.log(`Forked into: ${fork.id}`);

await fork.send("Actually, rewrite it as an iterative solution instead", {
    onText: delta => process.stdout.write(delta),
});

console.log("\n");

// ── Browse history ──

const messages = await session.getMessages();
console.log(`Original session: ${messages.length} messages`);

const forkMessages = await fork.getMessages();
console.log(`Forked session:   ${forkMessages.length} messages`);

// ── Cleanup ──

await fork.end();
await session.end();
console.log("Sessions cleaned up.");
