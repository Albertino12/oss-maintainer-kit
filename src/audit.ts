import path from "node:path";
import { pathExists, readTextIfExists } from "./fs-utils.js";

export type CheckStatus = "pass" | "warn" | "fail";

export interface RepoCheck {
  id: string;
  title: string;
  status: CheckStatus;
  detail: string;
  weight: number;
}

export interface RepoAudit {
  root: string;
  score: number;
  checks: RepoCheck[];
  summary: {
    pass: number;
    warn: number;
    fail: number;
  };
}

const existsAny = async (root: string, candidates: string[]): Promise<string | null> => {
  for (const candidate of candidates) {
    if (await pathExists(path.join(root, candidate))) {
      return candidate;
    }
  }

  return null;
};

const packageJsonScript = async (root: string, scriptName: string): Promise<boolean> => {
  const content = await readTextIfExists(path.join(root, "package.json"));
  if (!content) {
    return false;
  }

  try {
    const parsed = JSON.parse(content) as { scripts?: Record<string, string> };
    return Boolean(parsed.scripts?.[scriptName]);
  } catch {
    return false;
  }
};

export async function auditRepository(root: string): Promise<RepoAudit> {
  const resolvedRoot = path.resolve(root);
  const checks: RepoCheck[] = [];

  const add = (check: RepoCheck): void => {
    checks.push(check);
  };

  const readme = await existsAny(resolvedRoot, ["README.md", "readme.md"]);
  add({
    id: "readme",
    title: "README",
    status: readme ? "pass" : "fail",
    detail: readme ? `Found ${readme}.` : "Add a README with purpose, install, usage, and contribution notes.",
    weight: 12
  });

  const license = await existsAny(resolvedRoot, ["LICENSE", "LICENSE.md", "COPYING"]);
  add({
    id: "license",
    title: "License",
    status: license ? "pass" : "fail",
    detail: license ? `Found ${license}.` : "Add an OSI-approved license so users know how they can use the project.",
    weight: 10
  });

  const contributing = await existsAny(resolvedRoot, ["CONTRIBUTING.md", ".github/CONTRIBUTING.md"]);
  add({
    id: "contributing",
    title: "Contribution guide",
    status: contributing ? "pass" : "warn",
    detail: contributing ? `Found ${contributing}.` : "Add CONTRIBUTING.md with setup, tests, and PR expectations.",
    weight: 8
  });

  const security = await existsAny(resolvedRoot, ["SECURITY.md", ".github/SECURITY.md"]);
  add({
    id: "security",
    title: "Security policy",
    status: security ? "pass" : "warn",
    detail: security ? `Found ${security}.` : "Add SECURITY.md with supported versions and reporting instructions.",
    weight: 8
  });

  const ci = await existsAny(resolvedRoot, [".github/workflows/ci.yml", ".github/workflows/ci.yaml"]);
  add({
    id: "ci",
    title: "Continuous integration",
    status: ci ? "pass" : "fail",
    detail: ci ? `Found ${ci}.` : "Add a CI workflow that runs tests and type checks on pull requests.",
    weight: 12
  });

  const testScript = await packageJsonScript(resolvedRoot, "test");
  const testDir = await existsAny(resolvedRoot, ["test", "tests", "__tests__"]);
  add({
    id: "tests",
    title: "Tests",
    status: testScript || testDir ? "pass" : "warn",
    detail: testScript ? "Found npm test script." : testDir ? `Found ${testDir} directory.` : "Add automated tests or document manual verification.",
    weight: 10
  });

  const issueTemplate = await existsAny(resolvedRoot, [
    ".github/ISSUE_TEMPLATE/bug_report.yml",
    ".github/ISSUE_TEMPLATE/bug_report.md",
    ".github/ISSUE_TEMPLATE/config.yml"
  ]);
  add({
    id: "issue-templates",
    title: "Issue templates",
    status: issueTemplate ? "pass" : "warn",
    detail: issueTemplate ? `Found ${issueTemplate}.` : "Add issue templates to make triage consistent.",
    weight: 6
  });

  const prTemplate = await existsAny(resolvedRoot, [".github/PULL_REQUEST_TEMPLATE.md", "PULL_REQUEST_TEMPLATE.md"]);
  add({
    id: "pr-template",
    title: "Pull request template",
    status: prTemplate ? "pass" : "warn",
    detail: prTemplate ? `Found ${prTemplate}.` : "Add a PR template with tests, screenshots, and release impact.",
    weight: 6
  });

  const changelog = await existsAny(resolvedRoot, ["CHANGELOG.md", "changesets", ".changeset"]);
  add({
    id: "changelog",
    title: "Changelog",
    status: changelog ? "pass" : "warn",
    detail: changelog ? `Found ${changelog}.` : "Add CHANGELOG.md or a changeset workflow for release history.",
    weight: 8
  });

  const codexGuidance = await existsAny(resolvedRoot, ["AGENTS.md", ".codex/config.toml", ".codex"]);
  add({
    id: "codex-guidance",
    title: "Agent guidance",
    status: codexGuidance ? "pass" : "warn",
    detail: codexGuidance ? `Found ${codexGuidance}.` : "Add AGENTS.md with project-specific commands and review expectations.",
    weight: 6
  });

  const releaseScript = await packageJsonScript(resolvedRoot, "release");
  const releaseWorkflow = await existsAny(resolvedRoot, [".github/workflows/release.yml", ".github/workflows/release.yaml"]);
  add({
    id: "release-process",
    title: "Release process",
    status: releaseScript || releaseWorkflow ? "pass" : "warn",
    detail: releaseWorkflow ? `Found ${releaseWorkflow}.` : releaseScript ? "Found npm release script." : "Document or automate the release process.",
    weight: 8
  });

  const maxScore = checks.reduce((total, check) => total + check.weight, 0);
  const rawScore = checks.reduce((total, check) => {
    if (check.status === "pass") {
      return total + check.weight;
    }

    if (check.status === "warn") {
      return total + check.weight * 0.5;
    }

    return total;
  }, 0);

  return {
    root: resolvedRoot,
    score: Math.round((rawScore / maxScore) * 100),
    checks,
    summary: {
      pass: checks.filter((check) => check.status === "pass").length,
      warn: checks.filter((check) => check.status === "warn").length,
      fail: checks.filter((check) => check.status === "fail").length
    }
  };
}
