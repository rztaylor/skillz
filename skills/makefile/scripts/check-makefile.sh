#!/bin/sh
# Reports where a project's Makefile departs from the standard in ../SKILL.md.
# Reads files only; runs nothing from the project. Included makefiles are not read.
#
#   check-makefile.sh [project folder]
#
# "error" breaks the standard; "note" needs a person's judgement.
# Exit code: 0 with no errors, 1 with errors, 2 when there is no Makefile.
dir=${1:-.}
for name in GNUmakefile makefile Makefile; do
  [ -f "$dir/$name" ] && file="$dir/$name" && break
done
[ -n "$file" ] || { echo "No Makefile in $dir" >&2; exit 2; }

awk '
function problem(kind, text) { printf "%s: %s\n", kind, text; if (kind == "error") errors++ }
BEGIN {
  split("help test check", required, " ")
  old["validate"] = old["verify"] = old["ci"] = old["preflight"] = "check, if it gates a merge"
  old["deps"] = old["bootstrap"] = old["init"] = "setup, if it fetches dependencies"
  old["dev"] = "run (starts the product) or watch (only rebuilds)"
  old["serve"] = "run, or start in the background"
  old["up"] = "start"; old["down"] = "stop"; old["ps"] = "status"
  old["format"] = "fmt"; old["dist"] = "package"
}
# Join lines continued with a backslash.
{ line = held $0; if (line ~ /\\$/) { sub(/\\$/, " ", line); held = line; next } held = "" }
line ~ /^\.PHONY[ \t]*:/ { sub(/^[^:]*:/, "", line); n = split(line, names, " "); for (i = 1; i <= n; i++) phony[names[i]] = 1; next }
line ~ /^\.DEFAULT_GOAL/ { goal = line; sub(/^[^=]*=[ \t]*/, "", goal); sub(/[ \t]+$/, "", goal); next }
line ~ /^[a-zA-Z0-9_-]+([ \t]+[a-zA-Z0-9_-]+)*[ \t]*:([^=]|$)/ {
  rest = line; sub(/^[^:]*:/, "", rest)
  if (rest ~ /^[ \t]*[A-Za-z_]+[ \t]*[:?+]?=/) next          # a variable set for one target
  target = line; sub(/[ \t]*:.*/, "", target)
  n = split(target, names, " ")
  for (i = 1; i <= n; i++) {
    if (!(names[i] in seen)) { seen[names[i]] = 1; order[++count] = names[i] }
    if (rest ~ /## *[^ ]/) described[names[i]] = 1
  }
  next
}
line ~ /^\t/ && target == "install" && line ~ /npm (ci|install)|pnpm install|yarn install|pip install -r|go mod download|bundle install/ && !deps {
  deps = 1; problem("error", "install fetches dependencies: that is setup")
}
END {
  if (held != "") problem("note", "the file ends in the middle of a continued line")
  for (i = 1; i in required; i++) if (!(required[i] in seen)) problem("error", "no " required[i] " target")
  if (goal == "" ) goal = order[1]
  if (goal != "help") problem("error", "make on its own runs " goal ", not help")
  for (i = 1; i <= count; i++) {
    t = order[i]
    if (t in old) problem("error", t " is not a standard name: use " old[t])
    if (!(t in phony)) { if (!(t in described)) continue; problem("error", t " is not in .PHONY") }
    if (!(t in described)) problem("note", t " has no ## description, so it is not listed: right only for a helper")
  }
  printf "%d targets, %d errors\n", count, errors
  exit errors > 0
}' "$file"
status=$?

if [ -f "$dir/package.json" ] && grep -q '"scripts"[[:space:]]*:' "$dir/package.json"; then
  echo "note: package.json has scripts: keep only those an outside tool calls by name"
fi
if [ -d "$dir/.github/workflows" ] && ! grep -rqE 'make (-[^ ]+ )*check' "$dir/.github/workflows"; then
  echo "note: no workflow runs make check"
fi
exit $status
