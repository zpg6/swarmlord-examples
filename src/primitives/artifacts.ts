/**
 * Artifacts — download everything the agent builds.
 *
 * Every session has a full filesystem. After the agent finishes,
 * pull individual files with getFile(), or walk the entire tree
 * and download the workspace to your machine.
 *
 * Usage: bun src/primitives/artifacts.ts
 */
import { createClient } from "swarmlord";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });
import { writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";

const agent = client.agent({
    name: "build",
    config: {
        permission: "allow",
        instructions: ["Always use tools to complete tasks. Never respond with only text."],
    },
});
const session = await agent.createSession({ title: "Primitives: Artifacts" });

// ── Seed the sandbox with a spec file, then let the agent build ──

const spec = `# json2csv CLI

Convert JSON arrays to CSV, flattening nested objects with dot notation.

## Files to create
- src/converter.ts — flattenObject() + convertToCSV()
- src/index.ts — read stdin, write CSV to stdout
- tests/converter.test.ts — Node built-in test runner

## Dependencies
- tsx (already installed)`;

const specBase64 = Buffer.from(spec).toString("base64");

await session.shell("mkdir -p /workspace/cli && cd /workspace/cli && npm init -y && npm install tsx");

console.log("── Building project ──\n");

await session.send(
    {
        parts: [
            {
                type: "text",
                text: "Read the attached spec and implement everything in /workspace/cli/. Run the tests when done.",
            },
            {
                type: "file",
                url: `data:text/markdown;base64,${specBase64}`,
                mime: "text/markdown",
                filename: "SPEC.md",
            },
        ],
    },
    { onText: delta => process.stdout.write(delta) }
);

console.log("\n");

// ── Walk the workspace tree ──

const tree = await session.shell(
    "find /workspace/cli -type f -not -path '*/node_modules/*' -not -name 'package-lock.json' | sort"
);
const files = tree.stdout.trim().split("\n").filter(Boolean);

console.log("── Generated files ──\n");
for (const f of files) console.log(`  ${f.replace("/workspace/cli/", "")}`);

// ── Download every file locally ──

const outDir = "output/cli";
console.log(`\n── Downloading to ${outDir}/ ──\n`);

for (const remotePath of files) {
    const relative = remotePath.replace("/workspace/cli/", "");
    const localPath = join(outDir, relative);
    mkdirSync(dirname(localPath), { recursive: true });

    try {
        const content = await session.getFile(remotePath);
        writeFileSync(localPath, content);
        console.log(`  ${relative} (${content.length} chars)`);
    } catch {
        try {
            const buf = await session.getFileBuffer(remotePath);
            writeFileSync(localPath, new Uint8Array(buf));
            console.log(`  ${relative} (${buf.byteLength} bytes, binary)`);
        } catch {
            console.log(`  ${relative} (skipped)`);
        }
    }
}

// ── Read back a specific file to show it ──

console.log("\n── src/converter.ts ──\n");

try {
    const converter = await session.getFile("/workspace/cli/src/converter.ts");
    console.log(converter);
} catch {
    console.log("(file not found)");
}

// ── Verify: re-run tests from the sandbox ──

console.log("── Test results ──\n");

const test = await session.shell("cd /workspace/cli && npx tsx --test tests/*.test.ts 2>&1");
console.log(test.stdout || test.stderr);

const metrics = await session.getMetrics();
console.log(`${metrics.steps} steps · ${metrics.toolCalls} tools · $${metrics.cost.toFixed(4)}`);

await session.end();
