import { createClient } from "swarmlord";
import { writeFileSync, mkdirSync } from "fs";

// prepare
const client = createClient({ apiKey: process.env.SWARMLORD_API_KEY! });
const session = await client.agent("browser-screenshots").createSession();

// run agent
await session.send(
    `Browse a few pages and take screenshots along the way:
1. Go to news.ycombinator.com and screenshot the front page → /workspace/1-hn.png
2. Click into the top story and screenshot the comments page → /workspace/2-comments.png
3. Go to https://github.com/pingdotgg/t3code and screenshot the repo page → /workspace/3-github.png
Save each screenshot before navigating to the next page.`,
    { onText: delta => process.stdout.write(delta) }
);

// download artifacts
mkdirSync("output", { recursive: true });
const files = ["1-hn.png", "2-comments.png", "3-github.png"];
for (const file of files) {
    try {
        const buf = await session.getFileBuffer(`/workspace/${file}`);
        writeFileSync(`output/${file}`, new Uint8Array(buf));
        console.log(`\nDownloaded output/${file}`);
    } catch {
        console.log(`\nSkipped ${file} (not found)`);
    }
}

await session.end();
