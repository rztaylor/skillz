---
name: ticket-run
description: >
  Work through several Flashheart tickets in one run, with subagents that
  implement and review them in batches. Started by the user with a scope, such
  as a workstream, ticket ids, or "high priority bugs".
argument-hint: <workstream, ticket ids, or e.g. "high priority bugs">
disable-model-invocation: true
---

# Ticket Run

Close a fixed list of tickets with as little overhead as is safe. This session
plans, keeps the board and opens pull requests; subagents implement and review.

The user started this skill, so for this run it replaces `ticket-implementation`
and any `pre-pr-review` gate, including one that project facts ask for. Do not
use `find-tech-debt`, `structural-refactorer` or `document-code-boundaries`:
repository-wide audits on every ticket cost more than they find and turn small
fixes into long loops. All other project rules still apply.

Read `AGENTS.md`, the facts it requires for git, testing and planning, and the
`flashheart` skill.

## 1. Fix the list

Turn the scope the user gave into ticket ids. `list_tickets` returns 10 rows by
default, so pass a higher `limit` and check the total it reports.

- **No scope, or one that fits several things:** ask, offering what the board
  shows, such as its workstreams or the tickets in Up next.
- **More than about 10 tickets:** recommend which 5 to 8 to do first, and ask.
  Take approved work first, then work whose fixes need a check, work that needs
  a review, unfinished work and new work, each by priority. Include the tickets
  that your choice depends on or whose branches it is stacked on.
- **Held by another session**, as the board shows or `claim` reports: leave it
  out, and do not force the claim.
- **Blocked by a ticket that is not in the final list:** leave it out.

Ask as the project's rules say, on the board as well as in chat where they want
that, and wait: a run on the wrong list is the most expensive mistake here.

Say which tickets you left out and why. From here the list only gets shorter:
nothing found during the run joins it.

## 2. Make batches

Read the tickets and group those that share a cause or the same code. One batch
is one implementer, one branch and one pull request, named after its first
ticket and listing the rest. A ticket on its own can be a batch.

Work in sequence. Use parallel worktrees only for batches that share no code
files. Base a batch on the default branch, and stack it on an earlier one only
when it needs that code or edits the same code files.

Work already started keeps its branch, base and pull request, one per branch,
even where these rules would group or stack it differently: moving finished work
around only risks it. Find the step it needs from its handoff, review and notes,
and from the notes of tickets stacked on it. An approval counts only if it names
the commit that is still the branch's last.

- Not finished: an implementer continues on that branch.
- Finished but not reviewed: go straight to the reviewer.
- Reviewed and the findings fixed, but the fix not checked: check the fix
  yourself, as in step 4 below. It does not need a second review.
- Approved: run the checks and open the pull request.
- Uncommitted edits: if the handoff explains them, continue from them. If not,
  or if there is no handoff, do not touch them. Leave the ticket out and name it
  in your question or report, without holding up the rest.

Show the batches in order, then carry on without waiting.

## 3. Run each batch

1. `claim` its tickets one after the other. A session holds only the last one,
   but all of them move to In progress.
2. Start one implementer. Tell it to read `references/implementer.md` in this
   skill's folder, and give it the ticket ids, folder, branch and base.
3. Start one reviewer that has not seen the work. Tell it to read
   `references/reviewer.md`, and give it the same facts. Do not pass on the
   implementer's report or add your own list of things to probe: long briefs
   are how reviews grow.
4. If something blocks, send only that to the implementer, once and promptly.
   Check the fix yourself, from its diff and tests. Do not start another review.
5. If it still fails, stop the batch, checkpoint its tickets, tell the user, and
   go on with batches that do not depend on it.
6. Otherwise push and open the pull request, against the branch below it when it
   is stacked. Finish each ticket as the `flashheart` skill describes. Never
   merge, and never move a ticket to done.

Ask the user only about decisions that are theirs. Meanwhile, go on with batches
that do not depend on the answer.

## 4. File what was found

Only this session files tickets, following the project's filing rules. If the
project has none:

- **High:** can lose or damage the user's data, give a wrong result without
  saying so, or expose private data.
- **Medium:** breaks a normal workflow.
- **Lower:** not filed, only counted. There is no limit on high and medium.

Search the board first. File one ticket per cause and extend one that already
covers it. Say how to reproduce it, or that it was only read from the code. Put
it in Backlog and do not work on it in this run: the user rejects the ones they
do not want before the next. Tell the user about a high one straight away.

A problem that the batch itself caused is not a new ticket; it blocks the batch.

## 5. Finish

Report:

- pull requests in merge order, with their tickets
- tickets not finished, and why
- tickets filed, with priorities, beside the number closed or in review
- how many lesser problems were left out
- what was not checked
