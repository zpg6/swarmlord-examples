import { createClient } from "swarmlord";
import { writeFileSync, mkdirSync } from "fs";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });

const repos = [
    "https://github.com/pingdotgg/t3code",
    "https://github.com/anthropics/anthropic-cookbook",
    "https://github.com/cloudflare/workers-sdk",
];

mkdirSync("output", { recursive: true });

// launch all three tasks in parallel
console.log(`Launching ${repos.length} agents in parallel...\n`);

const tasks = await Promise.all(
    repos.map(repo =>
        client
            .agent("swarm-review")
            .run(
                `Clone ${repo} (shallow: git clone --depth 20) into /workspace/repo. Read the diffs of the last 5 commits to the default branch using git log -p -5. Write a concise review and summary of the changes to /workspace/summary.md. Focus on architectural decisions and code quality.`,
                { title: `Review: ${repo.split("/").pop()}` }
            )
    )
);

for (const task of tasks) {
    console.log(`  Agent ${task.id} started`);
}

// wait for all agents to finish
console.log("\nWaiting for all agents to complete...\n");

const results = await Promise.all(tasks.map(task => task.result({ timeoutMs: 300_000 })));

// download each summary
for (let i = 0; i < repos.length; i++) {
    const repoName = repos[i].split("/").pop()!;
    const session = client.session(tasks[i].id);

    try {
        const summary = await session.getFile("/workspace/summary.md");
        writeFileSync(`output/${repoName}-review.md`, summary);
        console.log(`  ${repoName}: ${results[i].status} — $${(results[i].cost ?? 0).toFixed(4)}`);
    } catch {
        console.log(`  ${repoName}: ${results[i].status} — no summary produced`);
    }

    await session.end();
}

console.log("\nAll reviews downloaded.");
