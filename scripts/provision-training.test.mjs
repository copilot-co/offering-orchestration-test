import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { trackIds } from "./training.mjs";
import { parseRequest, writeTraining } from "./provision-training.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function issue(track = "broken-build", environment = "codespaces", count = "2") {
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
    track: "broken-build", environment: "codespaces", attendees: 2, issueNumber: 31,
  });
  for (const count of ["1", "30"]) {
    assert.equal(parseRequest(issue("broken-build", "codespaces", count)).attendees, Number(count));
  }
  for (const count of ["0", "31", "100", "101"]) {
    assert.throws(() => parseRequest(issue("broken-build", "codespaces", count)), /1 to 30/);
  }
  assert.throws(() => parseRequest(issue("broken-build", "codespaces", "1; echo bad")), /1 to 30/);
  assert.throws(() => parseRequest(issue("../../bad")), /valid track/);
  assert.throws(() => parseRequest({ ...issue(), body: `${issue().body}\n### Track\n\nlaunch-day\n` }), /Duplicate/);
  assert.throws(() => parseRequest({ ...issue(), state: "closed" }), /open training request/);
});

test("bundles guides without answers and includes failed pull request guidance only for broken-build", (t) => {
  for (const track of trackIds()) {
    const app = temporary(t);
    writeTraining(app, { track, environment: "fork" });
    const start = fs.readFileSync(path.join(app, "training", "README.md"), "utf8");
    const training = path.join(app, "training");
    assert.equal(fs.existsSync(path.join(training, "tracks", track, "solutions")), false);
    assert.equal(fs.existsSync(path.join(training, "tracks", track, "scenario", "fix")), false);
    assert.equal(fs.existsSync(path.join(training, "scripts", "catch-up.sh")), false);
    assert.equal(fs.existsSync(path.join(training, "tracks", track, "scenario", "README.md")), false);
    assert.equal(fs.existsSync(path.join(training, "instructor")), false);
    assert.doesNotMatch(start, /catch-up/);
    const { app: appConfig, requiredTools } = JSON.parse(fs.readFileSync(path.join(ROOT, "tracks", track, "track.json"), "utf8"));
    for (const command of appConfig.verify) assert.ok(start.includes(`\`${command}\``), `${track}: start guide lists ${command}`);
    assert.ok(start.includes(`Node.js \`${requiredTools.find((tool) => tool.id === "node").version}\``));
    if (track === "broken-build") {
      assert.match(start, /For the broken-build track, the scenario pull request is expected\s+to fail its build; use its actual number instead of 42\./);
    } else {
      assert.doesNotMatch(start, /For the broken-build track/);
    }
  }
});

test("rejects removed catch-up and reference-fix commands", () => {
  for (const command of ["catch-up", "fix"]) {
    assert.throws(
      () => execFileSync(process.execPath, [path.join(ROOT, "scripts/training.mjs"), command, "broken-build", "1"]),
      (error) => {
        assert.equal(error.status, 1);
        assert.match(error.stderr.toString(), /Usage: training\.mjs <list \| validate \| setup>/);
        return true;
      },
    );
  }
});

test("prepares file scenarios, bundles working guide paths, and requires a dev container for Docker", (t) => {
  const app = temporary(t);
  assert.throws(() => writeTraining(app, { track: "ui-updating", environment: "docker" }), /devcontainer/);
  assert.equal(fs.existsSync(path.join(app, "design")), false);
  fs.mkdirSync(path.join(app, ".devcontainer"));
  fs.writeFileSync(path.join(app, ".devcontainer", "devcontainer.json"), "{}");
  writeTraining(app, { track: "ui-updating", environment: "docker" });
  const training = path.join(app, "training");
  assert.ok(fs.existsSync(path.join(app, "design/goat-redesign-board.svg")));
  const manifest = JSON.parse(fs.readFileSync(path.join(training, "tracks/ui-updating/track.json"), "utf8"));
  assert.deepEqual(manifest.scenario, []);
  const start = fs.readFileSync(path.join(training, "README.md"), "utf8");
  assert.match(start, /complete scenario is already included/);
  assert.doesNotMatch(start, /setup ui-updating/);
  const guide = fs.readFileSync(path.join(training, "tracks/ui-updating/exercises/01-approaches-to-agent-coordination.md"), "utf8");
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
  fs.mkdirSync(path.join(source, "src", "orders"), { recursive: true });
  fs.mkdirSync(path.join(source, ".devcontainer"), { recursive: true });
  fs.mkdirSync(remote);
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(source, "src", "orders", "orders.ts"), "// baseline\n");
  fs.writeFileSync(path.join(source, ".devcontainer", "devcontainer.json"), "{}");
  fs.writeFileSync(path.join(source, "package.json"), '{"dependencies":{"react":"1"}}');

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
} else if (args[0] !== "label") {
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
    APPROVED_TRACK: confirmations.track ?? "broken-build",
    APPROVED_ENVIRONMENT: confirmations.environment ?? "codespaces",
    APPROVED_ATTENDEES: confirmations.attendees ?? "2",
    REPORT_FILE: report,
  };
  execFileSync("node", [path.join(ROOT, "scripts/provision-training.mjs"), input], { env, stdio: "pipe" });
  return fs.readFileSync(report, "utf8");
}

test("creates separate Codespaces repositories and sets up the scenario", (t) => {
  const f = fixture(t);
  const report = execute(f, issue());
  for (const suffix of ["001", "002"]) {
    const repo = path.join(f.remote, `orchestration-training-31-${suffix}.git`);
    const refs = f.git("--git-dir", repo, "branch", "--list").toString();
    assert.match(refs, /scenario\/pr-42-checkout-refactor/);
    const readme = f.git("--git-dir", repo, "show", "main:training/README.md").toString();
    assert.match(readme, /already applied/);
    assert.match(report, new RegExp(`orchestration-training-31-${suffix}`));
  }
  const calls = fs.readFileSync(f.env.FAKE_LOG, "utf8");
  assert.equal((calls.match(/\["pr","create"/g) ?? []).length, 2);
});

test("allows setup to run again with a different branch name", (t) => {
  const f = fixture(t);
  const app = path.join(f.root, "app");
  const branch = "scenario/pr-43-checkout-refactor";
  f.git("clone", "--quiet", f.source, app);
  execFileSync("node", [path.join(ROOT, "scripts/training.mjs"), "setup", "broken-build", "--local",
    "--app", app], { env: f.env, stdio: "pipe" });
  f.git("-C", app, "switch", "--quiet", "main");
  execFileSync("node", [path.join(ROOT, "scripts/training.mjs"), "setup", "broken-build", "--local",
    "--app", app, "--branch", branch], { env: f.env, stdio: "pipe" });
  assert.equal(f.git("-C", app, "branch", "--show-current").toString().trim(), branch);
  f.git("-C", app, "show-ref", "--verify", "refs/heads/scenario/pr-42-checkout-refactor");
});

test("rejects a branch option without a name before running setup", (t) => {
  const f = fixture(t);
  for (const args of [["--branch"], ["--branch", ""], ["--branch", "--local"]]) {
    assert.throws(() => execFileSync("node", [path.join(ROOT, "scripts/training.mjs"), "setup",
      "broken-build", ...args], { env: f.env, stdio: "pipe" }), (error) => {
      assert.match(error.stderr.toString(), /The --branch option needs a branch name/);
      return true;
    });
  }
  assert.equal(fs.existsSync(f.env.FAKE_LOG), false);
});

test("refuses to set up a repository that is not a checkout of the track's app", (t) => {
  const f = fixture(t);
  const other = path.join(f.root, "other");
  f.git("init", "--quiet", "-b", "main", other);
  assert.throws(() => execFileSync("node", [path.join(ROOT, "scripts/training.mjs"), "setup", "broken-build",
    "--local", "--app", other], { env: f.env, stdio: "pipe" }), (error) => {
    assert.match(error.stderr.toString(), /is not a copilot-co\/goat-app checkout/);
    return true;
  });
});

test("rejects more than 30 attendees before creating repositories", (t) => {
  const f = fixture(t);
  assert.throws(() => execute(f, issue("broken-build", "codespaces", "31"), { attendees: "31" }),
    /Number of attendees must be a whole number from 1 to 30/);
  assert.equal(fs.existsSync(f.env.FAKE_LOG), false);
});

test("creates one shared repository and sets up issues only in each fork", (t) => {
  const f = fixture(t);
  const request = issue("customer-fire-drill", "fork", "3");
  const report = execute(f, request, { track: "customer-fire-drill", environment: "fork", attendees: "3" });
  assert.match(report, /follow the start guide/);
  let calls = fs.readFileSync(f.env.FAKE_LOG, "utf8");
  assert.match(calls, /\["repo","create","acme\/orchestration-training-31","--public"/);
  assert.doesNotMatch(calls, /\["issue","create"/);
  const fork = path.join(f.root, "fork");
  f.git("clone", "--quiet", path.join(f.remote, "orchestration-training-31.git"), fork);
  assert.ok(fs.existsSync(path.join(fork, "src/billing/invoice.ts")));
  const commitsBeforeSetup = f.git("-C", fork, "rev-list", "--count", "HEAD").toString().trim();
  execFileSync("node", [path.join(fork, "training/scripts/training.mjs"), "setup", "customer-fire-drill", "--app", fork], {
    env: f.env, stdio: "pipe",
  });
  assert.equal(f.git("-C", fork, "rev-list", "--count", "HEAD").toString().trim(), commitsBeforeSetup);
  calls = fs.readFileSync(f.env.FAKE_LOG, "utf8");
  assert.match(calls, /\["issue","create"/);
});

test("refuses a request changed after trainer confirmation", (t) => {
  const f = fixture(t);
  assert.throws(() => execute(f, issue(), { attendees: "3" }), /approved track, environment, and attendee count/);
  assert.equal(fs.existsSync(f.env.FAKE_LOG), false);
});
