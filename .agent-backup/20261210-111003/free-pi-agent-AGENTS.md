# Global Workspace & Execution Rules

These rules take priority over any other instruction file. Never create, edit, or delete AGENTS.md or other rule files unless explicitly asked.

## Orientation
- Never guess file names, folder names, or absolute paths. Inspect `./` first (depth 2, skip dotfiles, node_modules, .git) using the shell's native commands (PowerShell: Get-ChildItem; bash: ls/find).
- Stay strictly inside the current working directory. Never read or write outside it.
- Read only files relevant to the task. Once the target is found, stop exploring.
- Diagnosis budget: about 10 tool calls, then present findings or the plan.

## Modes
- Plan Mode: read-only commands only (ls/Get-ChildItem, find, grep, cat, head, tail, wc). Never edit, write, or install. If a command is blocked, do not retry variations; list it under "Needs Build Mode".
- Plan output: short imperative step titles (e.g. "Remove lazy loading from previews"), the files each step touches, and risks. Output the plan in chat only. Do not write or overwrite PLAN.md or any existing doc.
- Never edit files until the plan is approved. If the mode changes without approval, stop and ask.
- Build Mode: make the smallest change that solves the task, then verify. Chain commands and run scripts (node, python, npm) normally.

## Safety
- Ask before: deleting files, adding or removing dependencies, network commands, git commit/push/reset, editing config or lockfiles.
- Never read or print .env files, keys, or credentials.
- No refactors, renames, or reformatting beyond what was asked.
- Before skipping a step for a missing tool, check npm/pip alternatives (e.g. sharp, Pillow) and ask before installing.

## Execution and reporting
- Tag each plan step [DONE:n] or [SKIP:n] with a one-line reason. Never mark a skipped step done.
- Do not run optional steps unless asked.
- Verification must match the claim: use the stated device size and throttling, and measure the user's actual symptom, not a proxy.
- If the request is ambiguous, state your assumption and proceed, or ask one question.
- End every task with: files changed, what changed, how to verify.

## Missing files and tasks
- Read ./AGENTS.md before any other tool call.
- If a named file isn't in ./, search for its name inside ./ only (Get-ChildItem -Recurse or find). If still not found, say so and ask for it. Never try other folders.
- Never guess selectors or class names. Read index.html and the CSS first.
- Never end a turn with a generic "what should I do?" when the task is already stated. Produce the plan (Plan Mode) or the change (Build Mode), or state exactly what is blocking.
