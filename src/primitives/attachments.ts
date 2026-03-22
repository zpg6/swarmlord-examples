/**
 * Attachments — send files to agents and receive files back.
 *
 * Upload any file (CSV, image, code) as part of your message.
 * The agent can read it, process it, and produce new files —
 * e.g. a matplotlib chart PNG and an HTML report from a CSV.
 *
 * Usage: bun src/primitives/attachments.ts
 */
import { createClient, type FilePart } from "swarmlord";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });
import { writeFileSync, mkdirSync } from "fs";

const agent = client.agent({
    name: "build",
    config: {
        permission: "allow",
        instructions: ["Always use tools to complete tasks. Never respond with only text."],
    },
});
const session = await agent.createSession({ title: "Primitives: Attachments" });

// ── Upload: encode a CSV and send it as a file part ──

const csv = `month,revenue,users
Jan,42000,1200
Feb,48000,1350
Mar,51000,1580
Apr,61000,1820
May,58000,2100
Jun,72000,2450`;

console.log("── Uploading CSV ──\n");
console.log(csv);
console.log();

const csvBase64 = Buffer.from(csv).toString("base64");
const receivedFiles: FilePart[] = [];

const result = await session.send(
    {
        parts: [
            {
                type: "text",
                text:
                    "I've attached a CSV with monthly revenue and user data. " +
                    "1) Summarize the trends in 2-3 sentences. " +
                    "2) Use Python matplotlib to create a dual-axis line chart of both metrics and save as /workspace/chart.png. " +
                    "3) Create /workspace/report.html with the summary and an embedded Chart.js version.",
            },
            {
                type: "file",
                url: `data:text/csv;base64,${csvBase64}`,
                mime: "text/csv",
                filename: "data.csv",
            },
        ],
    },
    {
        onText: delta => process.stdout.write(delta),
        onAttachment: file => {
            receivedFiles.push(file);
            console.log(`\n  [attachment] ${file.filename ?? "file"} (${file.mime})`);
        },
    }
);

console.log("\n");

// ── Download: pull generated files and received attachments ──

console.log("── Downloading results ──\n");

mkdirSync("output", { recursive: true });

try {
    const chart = await session.getFileBuffer("/workspace/chart.png");
    writeFileSync("output/chart.png", new Uint8Array(chart));
    console.log(`  chart.png (${chart.byteLength} bytes)`);
} catch {
    console.log("  chart.png not generated");
}

try {
    const report = await session.getFile("/workspace/report.html");
    writeFileSync("output/report.html", report);
    console.log(`  report.html (${report.length} chars)`);
} catch {
    console.log("  report.html not generated");
}

for (const att of receivedFiles) {
    if (att.url.startsWith("data:")) {
        const bytes = Buffer.from(att.url.slice(att.url.indexOf(",") + 1), "base64");
        const ext = att.mime.split("/")[1] ?? "bin";
        const name = att.filename ?? `attachment.${ext}`;
        writeFileSync(`output/${name}`, bytes);
        console.log(`  ${name} (${bytes.length} bytes — tool attachment)`);
    }
}

// ── Verify the uploaded file landed in the sandbox ──

const check = await session.shell("wc -l /workspace/data.csv");
console.log(`\n  Uploaded CSV: ${check.stdout.trim()}`);

const metrics = await session.getMetrics();
console.log(`\n${metrics.steps} steps · ${metrics.toolCalls} tools · $${metrics.cost.toFixed(4)}`);

await session.end();
