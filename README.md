# Swarmlord Examples

Runnable examples for the [Swarmlord](https://swarmlord.ai) SDK. Clone this repo and start building in under a minute.

## Setup

```bash
git clone https://github.com/zpg6/swarmlord-examples.git
cd swarmlord-examples
bun install
```

### 1. Get your API key

Sign up at [swarmlord.ai](https://swarmlord.ai) and grab your API key from the dashboard.

Copy `.env.example` to `.env` and paste your key:

```bash
cp .env.example .env
```

```
SWARMLORD_API_KEY=slsk_your_key_here
```

Bun loads `.env` automatically — no `export` needed.

### 2. Connect your services (optional)

If you want agents to interact with GitHub, Slack, or Linear:

**Dashboard → Integrations → Connect**

OAuth handles the rest — no webhook URLs, no tokens to manage.

### 3. Run the quickstart

```bash
bun src/quickstart.ts
```

Ten lines. Zero to working code.

---

## Primitives

One file per platform capability. Every example is self-contained — copy a single file and run it.

| Example                                      | What it shows                                                  |
| -------------------------------------------- | -------------------------------------------------------------- |
| [sessions](src/primitives/sessions.ts)       | Persistent state, resume from ID, fork to explore alternatives |
| [sandbox](src/primitives/sandbox.ts)         | Direct shell + file access in an isolated Linux container      |
| [streaming](src/primitives/streaming.ts)     | Real-time SSE events — callbacks API and async iterator        |
| [attachments](src/primitives/attachments.ts) | Upload files to agents, receive charts and reports back        |
| [artifacts](src/primitives/artifacts.ts)     | Download everything the agent builds to your local machine     |
| [tasks](src/primitives/tasks.ts)             | Fire-and-forget background work, polling, webhooks             |
| [schedules](src/primitives/schedules.ts)     | Cron-triggered agent runs, pause/resume, manual trigger        |

```bash
bun src/primitives/sessions.ts
```

## Cookbooks

Larger examples that combine multiple primitives into real workflows.

| Example                              | What it shows                                        |
| ------------------------------------ | ---------------------------------------------------- |
| [browser](src/cookbooks/browser.ts)  | Navigate pages, take screenshots, extract data       |
| [repo](src/cookbooks/repo.ts)        | Clone a repo, analyze commits, generate a review     |
| [swarm](src/cookbooks/swarm.ts)      | Run parallel agents that each tackle a different repo |

```bash
bun src/cookbooks/browser.ts
```