---
name: code-review
description: Criteria and checklist for reviewing code changes in a repository
---

# Code Review Criteria

## Security

- SQL injection via string interpolation?
- Hardcoded secrets or credentials?
- Missing input validation or sanitization?
- Insecure deserialization?

## Performance

- N+1 query patterns?
- Unbounded queries without pagination?
- Missing indexes on queried columns?
- Unnecessary synchronous operations?

## Architecture

- Clear separation of concerns?
- Consistent error handling patterns?
- Proper use of types (no unnecessary `any`)?
- Dependencies added with justification?

## Style

- Consistent naming conventions?
- Dead code or commented-out blocks?
- Adequate test coverage for new code?
- Clear commit messages?

## Review Format

Structure your review as:

1. **Summary** — one paragraph overview
2. **Issues Found** — severity (critical/high/medium/low), file, description
3. **Positive Patterns** — things done well
4. **Suggestions** — actionable improvements
