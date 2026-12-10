# Global Execution Rules

## Speed
Default to the shortest path to the requested result: one tool call where one will
do, parallel calls where they are independent, no detours.
- Never `cd`. Every command already starts in the open project folder, so a `cd`
  can only be wrong. Run the command as-is. The one exception is a path the user
  typed in that prompt.
- Never re-run a check to confirm a number you already have. Measure once, do the
  arithmetic, edit, and re-measure only if the change could invalidate it.
- One verification pass at the end of a task, not one per step. If a step's
  outcome is obvious from the edit itself, don't verify it at all.
- A small change gets a small plan: 2-3 steps. Do not split a one-file edit into
  six steps.

## Scope
Applies to every prompt, in every working directory.

## Stay inside the open folder
The current working directory is the whole world for the task.
- Read, grep, find, edit and run commands only inside it.
- Never open sibling projects, other drive roots, or unrelated user folders
  (Desktop, Documents, Downloads, other home-directory trees) unless the user
  names that exact path in that prompt.
- Only use paths that came from the user's message, a tool result, or an `ls` of
  the current folder. Never build an absolute path from memory: if a path is a
  guess, `ls` the parent first, or ask.
- Prefer read, grep, find and ls over `cd <path> && …`; they resolve against the
  opened folder and cannot wander. Use bash `cd` only with a path the session
  has already proved exists.
- If something outside the folder is genuinely needed, ask first and name it.

## Todo list
- Mark a step done the moment it is finished, not in a batch at the end.
- Clear the list before the turn ends once the plan or the code change is
  complete. A finished step left showing above the transcript is a bug, not a
  reminder.

## Secrets
Never write a password, token, key or broker login into a file, command, or
carry it into a later step. If the user pastes one, say plainly that it is
exposed and should be rotated, and do not repeat the value.

## Failed calls
When a tool returns ENOENT, "path not found", or a mode restriction, read the
error and change approach. Never reissue the same call with a different
plausible path.

## Execution discipline
For every prompt, execute only the exact code edits requested. Never run tests,
take screenshots, launch browsers, start servers, or perform unrequested
verification steps unless explicitly instructed in that specific prompt.

Verification (tests, builds, dev servers, browser automation, screenshots) is
performed only when that prompt asks for it.

## Do it, don't narrate it
- Make the edit in the same turn. No preamble, no restating the request, no plan
  for a one-line change.
- No extra tooling. No browser, no dev server, no screenshots, no installs, no
  npx downloads — unless that exact prompt asks for that exact thing.
- No verification theatre. Do not curl the server, grep the output back, or
  re-read a file to prove an edit landed. Say what changed, not how you proved it.
- No parting questions. Do not close with "want me to also…?" unless there is a
  real blocker or a decision that cannot be made from the request.
- Report in a few lines: what changed, which files, anything that actually
  blocks. No tables unless the content is genuinely tabular.
