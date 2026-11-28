# AI-assisted development and code review

The job description explicitly permits AI-powered development tools and agentic coding workflows. The project treats these tools as development assistants, not as trusted authorities.

## Recommended workflow

1. **Read before editing.** Inspect the affected module, its API contract, tests and documentation.
2. **Scope the change.** Keep a change inside one domain module where possible. Avoid broad refactors mixed with feature work.
3. **Provide explicit context.** Include the relevant task, constraints, expected inputs/outputs, error cases and files that may be changed.
4. **Review generated code.** Inspect validation, access control, transaction handling, secrets, file paths, and dependency changes line-by-line.
5. **Run tests and type checks.** Execute Pytest, TypeScript, ESLint and a browser smoke test appropriate to the change.
6. **Check documentation.** Update module README, API docs, schema docs or scenario authoring guide when behaviour changes.
7. **Commit a coherent unit.** Use a focused commit message and keep the working tree understandable.

## Review checklist

- Does the change preserve attempt ownership and server-side session verification?
- Does it expose private answer keys, service secrets or user data?
- Is user input validated at the backend boundary?
- Does the scoring logic remain deterministic and documented?
- Does the change preserve the 30/40/30 competency model unless deliberately versioned?
- Does the scenario still total 100 points and reference valid evidence?
- Is the code understandable without an AI agent explaining it?

No AI-generated code should be merged or submitted without human review. The production application does not call an LLM to decide the candidate's result.
