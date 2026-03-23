/**
 * Quickstart — upload a CSV, get charts and a report back.
 *
 * Prerequisites:
 *   1. Add your API key to .env (see .env.example)
 *   2. Deploy the data-analyst agent:
 *      cd agents/data-analyst && swarmlord deploy
 *
 * Usage: bun src/quickstart.ts
 */
import { createClient } from "swarmlord";
import { writeFileSync, mkdirSync } from "fs";

const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });

const agent = client.agent("data-analyst");
const session = await agent.createSession();

const csv = await Bun.file("agents/data-analyst/files/data/sales.csv").text();
const csvBase64 = Buffer.from(csv).toString("base64");

const result = await session.send(
    {
        parts: [
            {
                type: "text",
                text: "Analyze the attached sales data. Create a revenue trend chart and a users vs churn chart. Write a report summarizing the key insights.",
            },
            {
                type: "file",
                url: `data:text/csv;base64,${csvBase64}`,
                mime: "text/csv",
                filename: "sales.csv",
            },
        ],
    },
    {
        onText: delta => process.stdout.write(delta),
        onToolStart: part => console.log(`\n[${part.tool}]`),
    }
);

mkdirSync("output", { recursive: true });

for (const name of ["revenue-trend.png", "users-churn.png", "report.md"]) {
    try {
        const buf = await session.getFileBuffer(`/workspace/${name}`);
        writeFileSync(`output/${name}`, Buffer.from(buf));
        console.log(`\n✓ Downloaded ${name}`);
    } catch {
        // agent may use slightly different filenames
    }
}

await session.end();
