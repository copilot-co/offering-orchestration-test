import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadTrack, trackIds } from "./training.mjs";
import { parseRequest, writeTraining } from "./provision-training.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_TRACK = "engineering-reliability";
const { repo: APP_REPO, ref: APP_REF } = loadTrack(DEFAULT_TRACK).manifest.app;

function issue(track = DEFAULT_TRACK, environment = "codespaces", count = "2") {
  return {
    number: 31,
    title: "Training request: workshop",
    state: "open",
    body: `### Track\n\n${track}\n\n### Number of attendees\n\n${count}\n\n### Environment\n\n${environment}\n`,
  };
}

function temporary(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "training-provision-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("validates the public issue form without accepting duplicate or invalid values", () => {
  assert.deepEqual(parseRequest(issue()), {
    track: DEFAULT_TRACK, environment: "codespaces", attendees: 2, issueNumber: 31,
  });
  assert.deepEqual(trackIds(), ["engineering-reliability", "feature-delivery"]);
  for (const count of ["1", "30"]) {
    assert.equal(parseRequest(issue(DEFAULT_TRACK, "codespaces", count)).attendees, Number(count));
  }
  for (const count of ["0", "31", "100", "101"]) {
    assert.throws(() => parseRequest(issue(DEFAULT_TRACK, "codespaces", count)), /1 to 30/);
  }
  assert.throws(() => parseRequest(issue(DEFAULT_TRACK, "codespaces", "1; echo bad")), /1 to 30/);
  assert.throws(() => parseRequest(issue("../../bad")), /valid track/);
  assert.throws(() => parseRequest({ ...issue(), body: `${issue().body}\n### Track\n\nfeature-delivery\n` }), /Duplicate/);
  assert.throws(() => parseRequest({ ...issue(), state: "closed" }), /open training request/);
});

test("resolves the shared app repository and preserves the common exercise dependencies", () => {
  for (const track of trackIds()) {
    const { manifest } = loadTrack(track);
    assert.ok(manifest.app.repo);
    assert.deepEqual(manifest.exercises.map((exercise) => exercise.dependsOn), [
      [0], [1], [2], [2, 3], [1, 2, 3, 4],
    ]);
  }
});

test("bundles both tracks, excludes facilitator notes, and lists app verification commands", (t) => {
  for (const track of trackIds()) {
    const app = temporary(t);
    writeTraining(app, { track, environment: "fork" });
    const start = fs.readFileSync(path.join(app, "training", "README.md"), "utf8");
    const training = path.join(app, "training");
    const manifest = JSON.parse(fs.readFileSync(path.join(training, "tracks", track, "track.json"), "utf8"));
    const index = JSON.parse(fs.readFileSync(path.join(training, "tracks", "index.json"), "utf8"));
    assert.deepEqual([index.appRepo, index.appRef], [APP_REPO, APP_REF]);
    assert.equal(fs.existsSync(path.join(training, "tracks", track, "solutions")), false);
    assert.equal(fs.existsSync(path.join(training, "tracks", track, "scenario", "README.md")), false);
    assert.equal(fs.existsSync(path.join(training, "instructor")), false);
    assert.doesNotMatch(start, /catch-up|GOAT/);
    assert.match(start, /## Done for you\n[\s\S]+## For instructors\n[\s\S]+## Attendee setup\n/);
    assert.ok(start.includes("https://github.com/copilot-co/offering-orchestration-test/tree/main/instructor"));
    assert.match(start, /class starting point\. Create your own fork on GitHub/);
    assert.match(start, /clone \*\*your fork\*\*/);
    assert.match(start, /Enable Issues and GitHub Actions in your fork's settings/);
    assert.ok(start.includes(`node training/scripts/training.mjs setup ${track}`));
    const firstGuide = `tracks/${track}/${manifest.exercises[0].guide}`;
    assert.ok(start.includes(`## Next: start Exercise 1\n\nOpen [Exercise 1](${firstGuide})`));
    assert.ok(fs.existsSync(path.join(training, firstGuide)));
    for (const command of manifest.app.verify) {
      assert.ok(start.includes(`\`${command}\``), `${track}: start guide lists ${command}`);
    }
    assert.ok(start.includes(`Node.js \`${manifest.requiredTools.find((tool) => tool.id === "node").version}\``));
  }
});

test("refuses legacy commands and unknown tracks", () => {
  for (const command of ["catch-up", "fix"]) {
    assert.throws(
      () => execFileSync(process.execPath, [path.join(ROOT, "scripts/training.mjs"), command, DEFAULT_TRACK, "1"]),
      (error) => {
        assert.equal(error.status, 1);
        assert.match(error.stderr.toString(), /Usage: training\.mjs <list \| validate \| setup \| pin>/);
        return true;
      },
    );
  }
});

test("prepares MonaSupply overlays, bundles working guide paths, and requires a dev container for Docker", (t) => {
  const app = temporary(t);
  assert.throws(() => writeTraining(app, { track: "feature-delivery", environment: "docker" }), /devcontainer/);
  assert.equal(fs.existsSync(path.join(app, "docs/requirements/supplier-purchase-orders.md")), false);
  fs.mkdirSync(path.join(app, ".devcontainer"));
  fs.writeFileSync(path.join(app, ".devcontainer", "devcontainer.json"), "{}");
  writeTraining(app, { track: "feature-delivery", environment: "docker" });
  const training = path.join(app, "training");
  assert.ok(fs.existsSync(path.join(app, "docs/requirements/supplier-purchase-orders.md")));
  assert.ok(fs.existsSync(path.join(app, ".github/agents/contracts-steward.agent.md")));
  const manifest = JSON.parse(fs.readFileSync(path.join(training, "tracks/feature-delivery/track.json"), "utf8"));
  assert.deepEqual(manifest.scenario, [{ type: "issues", from: "scenario/issues" }]);
  const start = fs.readFileSync(path.join(training, "README.md"), "utf8");
  assert.match(start, /Start Docker and open your clone in a Dev Container/);
  assert.match(start, /setup feature-delivery/);
  const guide = fs.readFileSync(path.join(training, "tracks/feature-delivery/exercises/02-coordinating-multiple-agents.md"), "utf8");
  assert.match(guide, /\$PWD\/training\/shared\/skills\/web-design-guidelines/);
  assert.doesNotMatch(guide, /solutions branch|TRAINING_DIR/);
  assert.ok(fs.existsSync(path.join(training, "shared/skills/web-design-guidelines/SKILL.md")));
  execFileSync("node", [path.join(training, "scripts/training.mjs"), "validate"]);
});

function fixture(t) {
  const root = temporary(t);
  const source = path.join(root, "source");
  const remote = path.join(root, "remote");
  const bin = path.join(root, "bin");
  fs.mkdirSync(path.join(source, "apps", "api", "src"), { recursive: true });
  fs.mkdirSync(path.join(source, ".devcontainer"), { recursive: true });
  fs.mkdirSync(remote);
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(source, "apps", "api", "src", "app.ts"), "// MonaSupply marker\n");
  fs.writeFileSync(path.join(source, ".devcontainer", "devcontainer.json"), "{}");
  fs.writeFileSync(path.join(source, "package.json"), '{"name":"monasupply","scripts":{"test":"node --test"}}');
  fs.writeFileSync(path.join(source, "README.md"), "# MonaSupply\n\n```mermaid\nflowchart LR\n  Web --> API\n```\n");

  const config = path.join(root, "gitconfig");
  const env = {
    ...process.env,
    PATH: `${bin}${path.delimiter}${process.env.PATH}`,
    GIT_CONFIG_GLOBAL: config,
    FAKE_SOURCE: source,
    FAKE_REMOTE: remote,
    FAKE_LOG: path.join(root, "gh.log"),
    GIT_TERMINAL_PROMPT: "0",
  };
  const git = (...args) => execFileSync("git", args, { env, stdio: "pipe" });
  git("config", "--global", "user.name", "Training test");
  git("config", "--global", "user.email", "test@example.com");
  git("config", "--global", `url.file://${remote}/.insteadOf`, "https://github.com/acme/");
  git("init", "--quiet", "-b", "main", source);
  git("-C", source, "add", ".");
  git("-C", source, "commit", "--quiet", "-m", "baseline");
  git("-C", source, "tag", APP_REF);

  const fakeGh = `#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const args = process.argv.slice(2);
fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify(args) + "\\n");
if (args[0] === "repo" && args[1] === "clone") {
  execFileSync("git", ["clone", "--quiet", "--branch", args[args.indexOf("--branch") + 1], process.env.FAKE_SOURCE, args[3]], { stdio: "inherit" });
} else if (args[0] === "repo" && args[1] === "create") {
  const repo = args[2].split("/")[1];
  const dest = path.join(process.env.FAKE_REMOTE, repo + ".git");
  if (fs.existsSync(dest)) process.exit(1);
  execFileSync("git", ["init", "--quiet", "--bare", "--initial-branch=main", dest], { stdio: "inherit" });
} else if (args[0] === "pr" || args[0] === "issue") {
  console.log("https://github.com/acme/example/1");
} else if (args[0] !== "label" && !(args[0] === "repo" && args[1] === "set-default")) {
  console.error("Unexpected gh command", args);
  process.exit(1);
}
`;
  fs.writeFileSync(path.join(bin, "gh"), fakeGh, { mode: 0o755 });
  return { root, source, remote, env, git };
}

function execute(f, request, confirmations = {}) {
  const input = path.join(f.root, "issue.json");
  const report = path.join(f.root, "report.md");
  fs.writeFileSync(input, JSON.stringify(request));
  const env = {
    ...f.env,
    ISSUE_NUMBER: String(request.number),
    REPOSITORY_OWNER: "acme",
    APPROVED_TRACK: confirmations.track ?? DEFAULT_TRACK,
    APPROVED_ENVIRONMENT: confirmations.environment ?? "codespaces",
    APPROVED_ATTENDEES: confirmations.attendees ?? "2",
    REPORT_FILE: report,
  };
  execFileSync("node", [path.join(ROOT, "scripts/provision-training.mjs"), input], { env, stdio: "pipe" });
  return fs.readFileSync(report, "utf8");
}

test("creates separate Codespaces repositories from the pinned tag", (t) => {
  const f = fixture(t);
  const report = execute(f, issue());
  for (const suffix of ["001", "002"]) {
    const repo = path.join(f.remote, `orchestration-training-31-${suffix}.git`);
    const main = f.git("--git-dir", repo, "show", "main:training/README.md").toString();
    assert.match(main, /already applied/);
    assert.match(main, /grant them write access/);
    assert.match(main, /Do not run scenario setup again/);
    assert.doesNotMatch(main, /node training\/scripts\/training\.mjs setup|Create your own fork/);
    const appMarker = f.git("--git-dir", repo, "show", "main:apps/api/src/app.ts").toString();
    assert.match(appMarker, /MonaSupply marker/);
    const incident = f.git("--git-dir", repo, "show", "main:docs/incidents/stock-drift/cycle-count-2026-12-11.csv").toString();
    assert.match(incident, /DESK-019/);
    const notes = f.git("--git-dir", repo, "ls-tree", "-r", "--name-only", "main").toString();
    assert.doesNotMatch(notes, /scenario\/README\.md|instructor\//);
    assert.match(report, new RegExp(`orchestration-training-31-${suffix}`));
  }
  const calls = fs.readFileSync(f.env.FAKE_LOG, "utf8");
  assert.equal((calls.match(/\["issue","create"/g) ?? []).length, 12);
  const issues = calls.trim().split("\n").map((line) => JSON.parse(line))
    .filter(([command, subcommand]) => command === "issue" && subcommand === "create");
  assert.ok(issues.some((args) => args[args.indexOf("--title") + 1] ===
    "Inventory accuracy: on-hand stock must match the shelf"));
  assert.ok(calls.includes(JSON.stringify(APP_REF)));
});

test("refuses a checkout that does not contain the app marker", (t) => {
  const f = fixture(t);
  const other = path.join(f.root, "other");
  f.git("init", "--quiet", "-b", "main", other);
  assert.throws(() => execFileSync("node", [path.join(ROOT, "scripts/training.mjs"), "setup", DEFAULT_TRACK,
    "--local", "--app", other], { env: f.env, stdio: "pipe" }), (error) => {
    assert.ok(error.stderr.toString().includes(`is not a ${APP_REPO} checkout`));
    return true;
  });
});

test("prints the Exercise 1 guide path when setup uses a separate training checkout", (t) => {
  const f = fixture(t);
  const output = execFileSync("node", [path.join(ROOT, "scripts/training.mjs"), "setup", DEFAULT_TRACK,
    "--local", "--app", f.source], { env: f.env, encoding: "utf8" });
  const { manifest, dir } = loadTrack(DEFAULT_TRACK);
  const guide = path.join(dir, manifest.exercises[0].guide);
  assert.equal(output.trimEnd().split("\n").at(-1), `Next: start Exercise 1. Open ${guide}`);
  assert.ok(fs.existsSync(guide));
});

test("rejects a branch option without a name before running setup", (t) => {
  const f = fixture(t);
  for (const args of [["--branch"], ["--branch", ""], ["--branch", "--local"]]) {
    assert.throws(() => execFileSync("node", [path.join(ROOT, "scripts/training.mjs"), "setup",
      DEFAULT_TRACK, ...args], { env: f.env, stdio: "pipe" }), (error) => {
      assert.match(error.stderr.toString(), /The --branch option needs a branch name/);
      return true;
    });
  }
  assert.equal(fs.existsSync(f.env.FAKE_LOG), false);
});

test("rejects more than 30 attendees before creating repositories", (t) => {
  const f = fixture(t);
  assert.throws(() => execute(f, issue(DEFAULT_TRACK, "codespaces", "31"), { attendees: "31" }),
    /Number of attendees must be a whole number from 1 to 30/);
  assert.equal(fs.existsSync(f.env.FAKE_LOG), false);
});

test("creates one shared repository and lets fork attendees create scenario issues", (t) => {
  const f = fixture(t);
  const request = issue("feature-delivery", "fork", "3");
  const report = execute(f, request, { track: "feature-delivery", environment: "fork", attendees: "3" });
  assert.match(report, /follow the start guide/);
  let calls = fs.readFileSync(f.env.FAKE_LOG, "utf8");
  assert.match(calls, /\["repo","create","acme\/orchestration-training-31","--public"/);
  assert.doesNotMatch(calls, /\["issue","create"/);
  const fork = path.join(f.root, "fork");
  f.git("clone", "--quiet", path.join(f.remote, "orchestration-training-31.git"), fork);
  const readme = fs.readFileSync(path.join(fork, "README.md"));
  const original = f.git("-C", f.source, "show", `${APP_REF}:README.md`);
  assert.deepEqual(readme.subarray(-original.length), original);
  const header = readme.subarray(0, -original.length).toString();
  assert.match(header, /^## Start here\n/);
  assert.ok(header.includes("[training start guide](training/README.md)"));
  assert.ok(header.includes("[exercise list](training/tracks/feature-delivery/README.md#exercises)"));
  assert.match(fs.readFileSync(path.join(fork, "training/tracks/feature-delivery/README.md"), "utf8"), /^## Exercises$/m);
  assert.ok(fs.existsSync(path.join(fork, "docs/requirements/supplier-purchase-orders.md")));
  assert.ok(fs.existsSync(path.join(fork, ".github/agents/contracts-steward.agent.md")));
  const commitsBeforeSetup = f.git("-C", fork, "rev-list", "--count", "HEAD").toString().trim();
  const output = execFileSync("node", [path.join(fork, "training/scripts/training.mjs"), "setup", "feature-delivery", "--app", fork], {
    env: f.env, encoding: "utf8",
  });
  const { manifest } = loadTrack("feature-delivery");
  const guide = fs.realpathSync(path.join(fork, "training/tracks/feature-delivery", manifest.exercises[0].guide));
  assert.equal(output.trimEnd().split("\n").at(-1), `Next: start Exercise 1. Open ${guide}`);
  assert.equal(f.git("-C", fork, "rev-list", "--count", "HEAD").toString().trim(), commitsBeforeSetup);
  calls = fs.readFileSync(f.env.FAKE_LOG, "utf8").slice(calls.length);
  const setupCalls = calls.trim().split("\n").map((line) => JSON.parse(line));
  assert.deepEqual(setupCalls[0], ["repo", "set-default", "origin"]);
  assert.ok(setupCalls.some(([command, subcommand]) => command === "issue" && subcommand === "create"));
});

test("refuses a request changed after trainer confirmation", (t) => {
  const f = fixture(t);
  assert.throws(() => execute(f, issue(), { attendees: "3" }), /approved track, environment, and attendee count/);
  assert.equal(fs.existsSync(f.env.FAKE_LOG), false);
});

function pin(f, app) {
  return execFileSync("node", [path.join(ROOT, "scripts/training.mjs"), "pin", "--app", app], {
    env: f.env, encoding: "utf8", stdio: "pipe",
  });
}

function learnerBehindRelease(t) {
  const f = fixture(t);
  const app = path.join(f.root, "learner");
  f.git("clone", "--quiet", f.source, app);
  f.git("-C", app, "remote", "rename", "origin", "upstream");
  f.git("-C", app, "tag", "-d", APP_REF);
  fs.writeFileSync(path.join(f.source, "RELEASE.md"), "next\n");
  f.git("-C", f.source, "add", ".");
  f.git("-C", f.source, "commit", "--quiet", "-m", "next release");
  f.git("-C", f.source, "tag", "-f", APP_REF);
  const release = f.git("-C", f.source, "rev-parse", "HEAD").toString().trim();
  return { f, app, release };
}

test("pin fast-forwards main to the pinned release tag from upstream", (t) => {
  const { f, app, release } = learnerBehindRelease(t);
  assert.match(pin(f, app), new RegExp(`main is at ${APP_REPO} ${APP_REF.replaceAll(".", "\\.")}`));
  assert.equal(f.git("-C", app, "rev-parse", "HEAD").toString().trim(), release);
  assert.match(pin(f, app), /main is at/);
});

test("pin stops without rewriting main when it has diverged from the release", (t) => {
  const { f, app } = learnerBehindRelease(t);
  fs.writeFileSync(path.join(app, "local.md"), "local work\n");
  f.git("-C", app, "add", ".");
  f.git("-C", app, "commit", "--quiet", "-m", "local work");
  const before = f.git("-C", app, "rev-parse", "HEAD").toString().trim();
  assert.throws(() => pin(f, app), (error) => {
    assert.match(error.stderr, new RegExp(`main has commits that are not in ${APP_REF.replaceAll(".", "\\.")}`));
    return true;
  });
  assert.equal(f.git("-C", app, "rev-parse", "HEAD").toString().trim(), before);
});
