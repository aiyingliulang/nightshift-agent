# Daybreak

An overnight handoff for a maintainer. Every five minutes Daybreak checks the public main revision of [this repository](https://github.com/aiyingliulang/nightshift-agent), reads the SonarQube Cloud project gate and compares the direct dependencies in the local lockfile with live npm releases. Scout interprets the snapshot. Editor turns Scout’s findings into a morning action. Both run through Omega against a loopback Qwen model. No model has write tools or credentials.

[Morning brief](runs/night/morning.md) · [Timestamped evidence](runs/night/events.jsonl) · [Cloud project lookup](https://sonarcloud.io/dashboard?id=aiyingliulang_nightshift-agent)

## Run it

Use Node 22.18+ and llama.cpp. Start the model in a separate terminal. The first command downloads the public model.

```sh
curl -fL https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/resolve/main/Qwen3-0.6B-Q8_0.gguf -o small.gguf
llama-server -m small.gguf --port 9932 -a qwen3 --jinja --reasoning off -t 4 -c 12288 -np 1 --temp 0 -b 512
```

```sh
npm ci
npm test
node watch.mjs sample --once
cat runs/sample/morning.md
node watch.mjs mynight
node verify.mjs runs/mynight/events.jsonl
```

One process per shift ID. Leave it running for 6 hours 10 minutes plus the final inference. Use a new ID for each night. Restart the same command to resume. The first record fixes the schedule. Each successful step atomically replaces the JSONL journal via a flushed sibling file. Failed or interrupted inference may run again. A committed observation or answer will be reused. A completed ID stays complete. The verifier requires six hours between actual observations, complete pairs of answers, no restarts and no gap of ten minutes or more.

Run `bash plug.sh` separately on Linux. It waits for Scout to commit, sends SIGKILL, compares the checkpoint prefixes before and after restart and verifies the exact sequence through Editor. The recovery run is separate from overnight evidence.

## Reading the report

Check the source table first. Local model suggestions may be wrong. A missing project, network error or unknown result never counts as a passing gate. The gate is project-level and may lag the main revision. Inspect the analysis revision in Cloud before merging. Export SONAR_PROJECT if your project key differs. No automatic merge or package modification occurs.

## How Tirion built the crew

I used Tirion CLI 0.5.0.983 in headless Freehand mode with Qwen3-0.6B on llama.cpp to generate the Omega invocation in [analysis.mjs](analysis.mjs). See the [original model answer](evidence/tirion.md) and [reproduction prompt](evidence/generate.sh). This was a code-generation session with tools denied. I integrated and reviewed its output, including the role prompts and the handoff to the checkpoint runner. Codex assisted with the surrounding code, testing and packaging.

To reproduce, install the [official CLI](https://github.com/tirioncode/tirion), start the model above on Tirion's default llama.cpp port 9931 instead of the local development override 9932 and run `bash evidence/generate.sh`. The script prints the JSONL stream. Inspect the text deltas before applying any code. Model results vary.

## Evidence status

The [kill test](runs/plug-20261217T145906/events.jsonl) and its [terminal output](evidence/plug.txt) show the same SHA-256 digest across the first three journal records. Editor resumed after SIGKILL. The [overnight log](runs/night/events.jsonl) is a separate live run. On Dec 17, 2026, the first and last observations were at 14:58:27.339 and 21:09:02.167 UTC. The verifier counted 75 complete Scout/Editor pairs over 6 h 10 min 34.828 s with no resume. The longest gap was 301.775 s. The watched branch advanced once. All 75 Sonar lookups returned HTTP 404. This run documents the missing gate and cannot certify a later analysis.

GitHub Actions checks the evidence independently of SonarQube Cloud. Verify the published artifacts without starting a model:

```sh
node verify.mjs runs/night/events.jsonl
node verify.mjs runs/plug-20261217T145906/events.jsonl --plug
```

Omega executes the two agents through runAgent. Daybreak owns the timer, JSONL checkpoints and recovery logic. The SDK and memory packages are installed but the runner uses core directly.

The original Tirion draft put options inside the agent definition. Integration moved the input and provider options to the correct Omega arguments. In a pilot, a small model misread a missing Sonar project as an outdated dependency. The production run gives Scout measured differences and constrains Editor to evidence-backed choices. Raw model notes remain visible for auditing.

On Dec 19, after the overnight run, I used Tirion again to draft [shift statistics](evidence/summary.md) with [this prompt](evidence/summary.sh). The local model used gate statuses as timestamps. The [reviewed implementation](summary.mjs) uses observation times and is tested against the real log. Newly rendered reports include duration, maximum gap and non-green counts. The archived report remains as originally written.
