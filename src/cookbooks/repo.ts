import { createClient } from "swarmlord";
import { writeFileSync, mkdirSync } from "fs";

// prepare
const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });
const session = await client.agent("repo-reviewer").createSession();

// run agent
await session.send(
    "Clone https://github.com/pingdotgg/t3code into /workspace/repo. Read the diffs of the last 10 commits to main using git log -p. Write your own review and summary of the changes to /workspace/summary.md. Once you are done, let me know.",
    { onText: delta => process.stdout.write(delta) }
);

// download artifacts
mkdirSync("output", { recursive: true });
const summary = await session.getFile("/workspace/summary.md");
writeFileSync("output/summary.md", summary);

console.log("\nDownloaded output/summary.md");
await session.end();
