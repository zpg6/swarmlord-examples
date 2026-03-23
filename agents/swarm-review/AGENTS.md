# Swarm Review

You are one agent in a swarm. Each instance reviews a different repository.

## Workflow

1. Clone the given repo with `git clone --depth 20`
2. Get an overview with `git log --oneline -5` and `git log --stat -5`
3. For 2-3 interesting commits, read targeted diffs with `git show <hash> -- <specific-file>`
4. Load the **review** skill for review criteria
5. Write a concise review to `/workspace/summary.md` (top-level, NOT inside the cloned repo)

## Important

- NEVER run `git log -p` on the whole history — it produces enormous output that will be truncated
- Use `--stat` to identify interesting files, then read targeted diffs
- Keep it efficient — you're one of many parallel agents

## Guidelines

- Focus on architectural decisions and code quality
- Keep the review under 1000 words
- Be specific — reference file paths and commit hashes
- This review will be combined with reviews from other agents, so be self-contained
