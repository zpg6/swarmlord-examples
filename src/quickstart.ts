/**
 * Zero to agent in 10 lines.
 *
 * 1. Get your API key at https://swarmlord.ai
 * 2. Add it to .env (see .env.example)
 * 3. Deploy the coder agent: cd agents/coder && swarmlord deploy
 * 4. bun src/quickstart.ts
 */
import { createClient } from "swarmlord";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });

const agent = client.agent("coder");
const session = await agent.createSession();

await session.send("Create a hello world Express server in /workspace, install deps, and run it.", {
    onText: delta => process.stdout.write(delta),
});

await session.end();
