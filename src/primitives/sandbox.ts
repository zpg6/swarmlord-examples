/**
 * Sandbox — every session gets a full Linux container.
 *
 * Direct shell access, file I/O, install packages, run tests — without the LLM.
 * Use it to set up environments before prompting, or inspect results after.
 *
 * Usage: bun src/primitives/sandbox.ts
 */
import { createClient } from "swarmlord";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });

const agent = client.agent("coder");
const session = await agent.createSession({ title: "Primitives: Sandbox" });

// ── Direct shell: run anything, no LLM needed ──

const os = await session.shell("uname -a");
console.log(`OS: ${os.stdout.trim()}`);

const node = await session.shell("node --version");
console.log(`Node: ${node.stdout.trim()}`);

const python = await session.shell("python3 --version");
console.log(`Python: ${python.stdout.trim()}\n`);

// ── Set up a project before the agent touches it ──

await session.shell("mkdir -p /workspace/my-project");
await session.shell("cd /workspace/my-project && npm init -y");
await session.shell("cd /workspace/my-project && npm install zod");

const tree = await session.shell("ls /workspace/my-project/");
console.log(`Project files: ${tree.stdout.trim()}\n`);

// ── Now let the agent work in the pre-configured environment ──

await session.send(
    "There's a project in /workspace/my-project with zod installed. " +
        "Add a src/schema.ts file that defines a User schema with name, email, and age fields. " +
        "Then add a src/validate.ts that validates sample data against it.",
    { onText: delta => process.stdout.write(delta) }
);

console.log("\n");

// ── Inspect the results directly ──

const schema = await session.getFile("/workspace/my-project/src/schema.ts");
console.log("── schema.ts ──");
console.log(schema);

const validate = await session.getFile("/workspace/my-project/src/validate.ts");
console.log("── validate.ts ──");
console.log(validate);

// ── Run the generated code to verify it works ──

const run = await session.shell("cd /workspace/my-project && npx tsx src/validate.ts");
console.log(`── Output (exit ${run.exitCode}) ──`);
console.log(run.stdout);
if (run.stderr) console.log(run.stderr);

await session.end();
console.log("Session cleaned up.");
