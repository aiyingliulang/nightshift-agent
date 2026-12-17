#!/usr/bin/env bash
set -eu
id="plug-$(date -u +%Y%m%dT%H%M%S)"
log="runs/$id/events.jsonl"
node watch.mjs "$id" --once &
pid=$!
until grep -q '"step":"Scout"' "$log" 2>/dev/null; do
  kill -0 "$pid"
  sleep 0.05
done
echo "$(date -u -Is) SIGKILL pid=$pid after Scout"
kill -KILL "$pid"
wait "$pid" || test "$?" = 137
before=$(head -3 "$log" | sha256sum)
head -3 "$log" | sha256sum
node watch.mjs "$id" --once
head -3 "$log" | sha256sum
test "$before" = "$(head -3 "$log" | sha256sum)"
node verify.mjs "$log" --plug
