#!/usr/bin/env node
// Provision a reviewed issue request. Run only with a trusted repository-creation token.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isAppCheckout, loadTrack, trackIds, validateTrack } from "./training.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENVIRONMENTS = ["codespaces", "docker", "fork"];
const FILE_SCENARIO_TYPES = new Set(["assets", "overlay"]);

// Facilitator notes stay in this repository: instructor/ folders and scenario/README.md.
function isLearnerFile(trackDir) {
  return (source) => {
    const rel = path.relative(trackDir, source).split(path.sep);
    return !rel.includes("instructor") && rel.join("/") !== "scenario/README.md";
  };
}

export function parseRequest(issue) {
  if (issue.pull_request || issue.state !== "open" || !issue.title?.startsWith("Training request:")) {
    throw new Error("The request must be an open training request issue.");
  }
  const fields = new Map();
  for (const match of (issue.body ?? "").matchAll(/^### ([^\n]+)\r?\n+([^\n]+)\s*$/gm)) {
    const name = match[1].trim();
    if (fields.has(name)) throw new Error(`Duplicate request field: ${name}`);
    fields.set(name, match[2].trim());
  }
  const track = fields.get("Track");
  const environment = fields.get("Environment");
  const count = fields.get("Number of attendees");
  if (!trackIds().includes(track)) throw new Error("Choose a valid track.");
  if (!ENVIRONMENTS.includes(environment)) throw new Error("Choose a valid environment.");
  if (!/^[1-9][0-9]*$/.test(count ?? "") || Number(count) > 30) {
    throw new Error("Number of attendees must be a whole number from 1 to 30.");
  }
  const errors = validateTrack(track);
  if (errors.length) throw new Error(errors.join("\n"));
  const { manifest } = loadTrack(track);
  if (!manifest.environments.includes(environment)) {
    throw new Error(`${track} does not support ${environment}.`);
  }
  return { track, environment, attendees: Number(count), issueNumber: issue.number };
}

function run(command, args, cwd) {
  return execFileSync(command, args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  }).trim();
}

export function writeTraining(app, request) {
  const { manifest, dir } = loadTrack(request.track);
  const training = path.join(app, "training");
  if (fs.existsSync(training)) throw new Error("The app already has a training directory.");
  if (request.environment !== "fork" && !fs.existsSync(path.join(app, ".devcontainer", "devcontainer.json"))) {
    throw new Error("The app needs .devcontainer/devcontainer.json for Codespaces and Docker.");
  }
  const fileScenarioSteps = manifest.scenario.filter((step) => FILE_SCENARIO_TYPES.has(step.type));
  for (const step of fileScenarioSteps) {
    fs.cpSync(path.join(dir, step.from), path.join(app, step.to ?? ""), { recursive: true });
  }

  fs.mkdirSync(path.join(training, "tracks"), { recursive: true });
  fs.cpSync(dir, path.join(training, "tracks", request.track), { recursive: true, filter: isLearnerFile(dir) });
  const bundledTrackFile = path.join(training, "tracks", request.track, "track.json");
  const bundledTrack = JSON.parse(fs.readFileSync(bundledTrackFile, "utf8"));
  bundledTrack.scenario = bundledTrack.scenario.filter((step) => !FILE_SCENARIO_TYPES.has(step.type));
  fs.writeFileSync(bundledTrackFile, `${JSON.stringify(bundledTrack, null, 2)}\n`);
  fs.copyFileSync(path.join(ROOT, "tracks", "track.schema.json"), path.join(training, "tracks", "track.schema.json"));
  const index = JSON.parse(fs.readFileSync(path.join(ROOT, "tracks", "index.json"), "utf8"));
  const selected = index.tracks.find((track) => track.id === request.track);
  fs.writeFileSync(path.join(training, "tracks", "index.json"),
    `${JSON.stringify({ appRepo: index.appRepo, appRef: index.appRef, tracks: [selected] }, null, 2)}\n`);
  fs.cpSync(path.join(ROOT, "shared"), path.join(training, "shared"), { recursive: true });
  fs.mkdirSync(path.join(training, "scripts"));
  for (const file of ["training.mjs"]) {
    fs.copyFileSync(path.join(ROOT, "scripts", file), path.join(training, "scripts", file));
  }

  const note = [
    "<!-- provisioned-note -->",
    "> This repository includes the exercises, scripts, and reference files in `training/`.",
    "> Run the commands in this guide from the repository root.",
    "<!-- provisioned-note -->",
  ].join("\n");
  for (const exercise of manifest.exercises) {
    const file = path.join(training, "tracks", request.track, exercise.guide);
    const text = fs.readFileSync(file, "utf8")
      .replace(/<!-- provisioned-note -->[\s\S]*?<!-- provisioned-note -->/, note)
      .replaceAll("$TRAINING_DIR", "$PWD/training");
    fs.writeFileSync(file, text);
  }

  const remainingScenarioSteps = manifest.scenario.filter((step) => !FILE_SCENARIO_TYPES.has(step.type));
  const codespaces = request.environment === "codespaces";
  const needsSetup = !codespaces && remainingScenarioSteps.length > 0;
  const scenarioStatus = needsSetup
    ? "The scenario files and agents are included."
    : "The complete scenario is already applied to this repository.";
  const scenarioInstructions = needsSetup
    ? `Enable Issues and GitHub Actions in your fork's settings. Then run this
command from the repository root to create the remaining issues or pull requests:

\`\`\`bash
node training/scripts/training.mjs setup ${request.track}
\`\`\``
    : "Do not run scenario setup again.";
  const instructorInstructions = codespaces
    ? "Assign one repository to each attendee and grant them write access."
    : "Share this repository's link with the class. Attendees can fork it without extra access.";
  const environmentInstructions = codespaces
    ? "Open this repository in your own Codespace. The dev container installs the app dependencies."
    : `This shared repository is the class starting point. Create your own fork on GitHub, then
clone **your fork** to your computer. Do the exercises in your own copy, not in the shared repository.${request.environment === "docker"
      ? "\nStart Docker and open your clone in a Dev Container."
      : ""}`;
  const firstGuide = manifest.exercises[0].guide;
  const nodeVersion = manifest.requiredTools.find((tool) => tool.id === "node")?.version ?? ">=20";
  const verify = manifest.app.verify.map((command) => `\`${command}\``).join(", then ");
  const start = `# Start the ${manifest.title} exercises

## Done for you

Provisioning created this public repository from the latest MonaSupply release and added the
training guides. ${scenarioStatus}

## For instructors

${instructorInstructions} The
[instructor guides](https://github.com/copilot-co/offering-orchestration-test/tree/main/instructor),
including the facilitator guide and track-specific notes, are kept in the source training repository.

## Attendee setup

${environmentInstructions}

Before class, check that Node.js \`${nodeVersion}\`, Git, GitHub CLI, and your chosen Copilot
surface are available. Copilot CLI is needed only if you choose it as your surface. Sign in with
\`gh auth login\` if needed, then select your learner repository with \`gh repo set-default origin\`.
See [coordination by surface](shared/docs/coordination-by-surface.md) for the available routes.

${scenarioInstructions}

On \`main\`, run the app verification commands from the manifest: ${verify}. Each command should
succeed before you start.

Complete the [Exercise 3 preflight](shared/docs/automation-preflight.md) before class. Provisioning
does not configure Copilot inference or enable restricted features. If you cannot configure an
approved credential or merge a workflow PR into this repository, use the reference-run fallback.

## Next: start Exercise 1

Open [Exercise 1](tracks/${request.track}/${firstGuide}) to begin. The guide tells you which
scenario issues to use and what to do with them. See the
[full exercise list](tracks/${request.track}/${manifest.readme ?? "README.md"}#exercises) for the
remaining guides. Run commands from the repository root.
`;
  fs.writeFileSync(path.join(training, "README.md"), start);
  fs.writeFileSync(path.join(training, "shared", "exercises", "00-setup.md"),
    `# Exercise 0: Setup\n\nFollow the [training start guide](../../README.md), then start Exercise 1.\n`);

  const trackReadme = path.join(training, "tracks", request.track, manifest.readme ?? "README.md");
  const trackText = fs.readFileSync(trackReadme, "utf8")
    .replace(/## Setup\n[\s\S]*?(?=## Exercises)/, "## Setup\n\nFollow the [training start guide](../../README.md).\n\n")
    .replaceAll("$TRAINING_DIR", "$PWD/training");
  fs.writeFileSync(trackReadme, trackText);
}

function writeReport(file, request, repositories, complete) {
  const title = complete ? "Training repositories are ready." : "Provisioning is in progress or stopped.";
  const lines = [
    title,
    "",
    `Track: \`${request.track}\` | Environment: \`${request.environment}\` | Attendees: ${request.attendees}`,
    "",
    ...repositories.map((repo) => repo.ready
      ? `- [${repo.name}](${repo.url}) ([start guide](${repo.url}/blob/main/training/README.md))`
      : `- [${repo.name}](${repo.url}) (setup incomplete)`),
    "",
    "These repositories are public. Anyone can view and fork them.",
    request.environment === "codespaces"
      ? "Assign one repository to each attendee and grant write access. Each attendee creates their own Codespace."
      : "Attendees should follow the start guide; run setup only if it includes a command for the track's remaining issues or pull requests.",
    "Repository names and links in this comment are visible to anyone who can read this issue.",
  ];
  fs.writeFileSync(file, `${lines.join("\n")}\n`);
}

export function provision(issue, options) {
  const request = parseRequest(issue);
  if (!Number.isSafeInteger(request.issueNumber) || request.issueNumber < 1 ||
      String(request.issueNumber) !== options.issueNumber) {
    throw new Error("The issue number does not match the request.");
  }
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(options.owner)) {
    throw new Error("Invalid destination organization.");
  }
  if (request.track !== options.approvedTrack ||
      request.environment !== options.approvedEnvironment ||
      String(request.attendees) !== options.approvedAttendees) {
    throw new Error("The request does not match the trainer's approved track, environment, and attendee count.");
  }
  const { manifest } = loadTrack(request.track);
  const remainingScenarioSteps = manifest.scenario.filter((step) => !FILE_SCENARIO_TYPES.has(step.type));
  const repositories = [];
  const total = request.environment === "codespaces" ? request.attendees : 1;
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "orchestration-training-"));
  writeReport(options.reportFile, request, repositories, false);
  try {
    const source = path.join(temporary, "source");
    run("gh", ["repo", "clone", manifest.app.repo, source, "--", "--branch", manifest.app.ref, "--single-branch"]);
    if (!isAppCheckout(manifest, source)) {
      throw new Error(`${manifest.app.repo}@${manifest.app.ref} has no ${manifest.app.checkoutMarker}.`);
    }
    for (let i = 1; i <= total; i++) {
      const name = `orchestration-training-${request.issueNumber}${total > 1 ? `-${String(i).padStart(3, "0")}` : ""}`;
      const fullName = `${options.owner}/${name}`;
      const app = path.join(temporary, `app-${i}`);
      run("git", ["clone", "--quiet", source, app]);
      run("git", ["switch", "--quiet", "-C", "main"], app);
      writeTraining(app, request);
      const readme = path.join(app, "README.md");
      const startHere = `## Start here

Open the [training start guide](training/README.md) to set up your learner copy.
Find the workshop guides in the [exercise list](training/tracks/${request.track}/${manifest.readme ?? "README.md"}#exercises).

`;
      fs.writeFileSync(readme, Buffer.concat([Buffer.from(startHere), fs.readFileSync(readme)]));
      run("git", ["add", "-A"], app);
      run("git", ["commit", "--quiet", "-m", "Add training guides", "-m",
        "Co-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>"], app);
      run("git", ["remote", "remove", "origin"], app);
      run("gh", ["repo", "create", fullName, "--public", "--disable-wiki"]);
      const repo = { name: fullName, url: `https://github.com/${fullName}`, ready: false };
      repositories.push(repo);
      writeReport(options.reportFile, request, repositories, false);
      console.log(`Created ${repo.url}`);
      run("git", ["remote", "add", "origin", `${repo.url}.git`], app);
      run("git", ["push", "--quiet", "--set-upstream", "origin", "main"], app);
      if (request.environment === "codespaces" && remainingScenarioSteps.length) {
        run("node", [path.join(app, "training", "scripts", "training.mjs"), "setup", request.track, "--app", app]);
      }
      repo.ready = true;
      writeReport(options.reportFile, request, repositories, false);
    }
    writeReport(options.reportFile, request, repositories, true);
  } finally {
    if (options.summaryFile) {
      fs.appendFileSync(options.summaryFile, fs.readFileSync(options.reportFile, "utf8"));
    }
    fs.rmSync(temporary, { recursive: true, force: true });
  }
}

const isMain = process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    const issue = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
    provision(issue, {
      issueNumber: process.env.ISSUE_NUMBER,
      approvedTrack: process.env.APPROVED_TRACK,
      approvedEnvironment: process.env.APPROVED_ENVIRONMENT,
      approvedAttendees: process.env.APPROVED_ATTENDEES,
      owner: process.env.REPOSITORY_OWNER,
      reportFile: process.env.REPORT_FILE,
      summaryFile: process.env.GITHUB_STEP_SUMMARY,
    });
  } catch (error) {
    console.error(`Provisioning failed: ${error.message}`);
    process.exitCode = 1;
  }
}
