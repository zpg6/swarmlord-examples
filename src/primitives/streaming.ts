/**
 * Streaming — real-time events from agent to your UI.
 *
 * Every token, every tool call, every step — streamed as typed events over SSE.
 * Use callbacks for simple integrations, or the async iterator for full control.
 *
 * Usage: bun src/primitives/streaming.ts
 */
import { createClient } from "swarmlord";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });

const agent = client.agent({ name: "build", permission: "allow" });
const session = await agent.createSession({ title: "Primitives: Streaming" });

// ── Callback API: the simple way ──

console.log("── Callbacks ──\n");

await session.send("Write a haiku about distributed systems.", {
    onText: delta => process.stdout.write(delta),
    onToolStart: part => console.log(`\n  [tool] ${part.tool} started`),
    onToolComplete: part => console.log(`  [tool] ${part.tool} done`),
    onStepFinish: (tokens, cost) => console.log(`  [step] ${tokens.input}in/${tokens.output}out — $${cost.toFixed(4)}`),
});

console.log("\n");

// ── Iterator API: full control over every event ──

console.log("── Iterator ──\n");

for await (const event of session.stream("Now list the files in /workspace using glob with pattern '*'.")) {
    switch (event.type) {
        case "text-delta":
            process.stdout.write(event.delta);
            break;
        case "tool-start":
            console.log(`\n  > ${event.part.tool}(${JSON.stringify(event.part.state.input)})`);
            break;
        case "tool-complete":
            if (event.part.state.status === "completed") {
                console.log(`  < ${event.part.state.title}`);
            }
            break;
        case "step-finish":
            console.log(`  [${event.tokens.input}in/${event.tokens.output}out]`);
            break;
    }
}

console.log("\n");

await session.end();
console.log("Session cleaned up.");
