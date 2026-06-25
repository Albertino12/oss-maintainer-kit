import path from "node:path";
import { pathExists, writeTextFile } from "./fs-utils.js";

export interface ScaffoldResult {
  created: string[];
  skipped: string[];
  planned: string[];
}

export interface ScaffoldOptions {
  dryRun?: boolean;
  force?: boolean;
}

const templates: Record<string, string> = {
  "CONTRIBUTING.md": `# Contributing

Thanks for helping improve this project.

## Local setup

1. Install dependencies with \`npm install\`.
2. Run \`npm run ci\` before opening a pull request.
3. Keep changes focused and include tests for behavior changes.

## Pull requests

- Explain the problem and the user-facing impact.
- Link related issues when possible.
- Include screenshots or terminal output for UI or CLI changes.
- Call out release-note-worthy changes.
`,
  "SECURITY.md": `# Security Policy

## Supported versions

Security fixes are provided for the latest released version.

## Reporting a vulnerability

Please do not open a public issue for sensitive reports. Email the maintainer or use GitHub private vulnerability reporting if it is enabled for this repository.

Include the affected version, reproduction steps, impact, and any suggested mitigation.
`,
  "CHANGELOG.md": `# Changelog

All notable changes to this project will be documented in this file.

## 0.1.0

- Initial public release.
`,
  "AGENTS.md": `# Agent Guidance

## Commands

- Install: \`npm install\`
- Typecheck: \`npm run typecheck\`
- Test: \`npm test\`
- Build: \`npm run build\`
- Full CI: \`npm run ci\`

## Expectations

- Keep changes scoped and covered by tests.
- Update README or docs when behavior changes.
- Do not overwrite user changes in the working tree.
`,
  ".github/PULL_REQUEST_TEMPLATE.md": `## Summary

## Verification

- [ ] Tests pass locally
- [ ] Docs updated when needed
- [ ] Release impact considered
`,
  ".github/ISSUE_TEMPLATE/config.yml": `blank_issues_enabled: true
contact_links:
  - name: Questions and discussions
    url: https://github.com/Albertino12/oss-maintainer-kit/discussions
    about: Ask questions or share maintainer workflow ideas.
`,
  ".github/ISSUE_TEMPLATE/bug_report.yml": `name: Bug report
description: Report a reproducible problem.
title: "[Bug]: "
labels: ["bug", "triage"]
body:
  - type: textarea
    id: summary
    attributes:
      label: Summary
      description: What happened?
    validations:
      required: true
  - type: textarea
    id: reproduction
    attributes:
      label: Reproduction
      description: Steps, command output, or a minimal example.
    validations:
      required: true
  - type: input
    id: version
    attributes:
      label: Version
      description: Package version, commit, or branch.
`,
  ".github/ISSUE_TEMPLATE/feature_request.yml": `name: Feature request
description: Suggest an improvement for maintainer workflows.
title: "[Feature]: "
labels: ["enhancement", "triage"]
body:
  - type: textarea
    id: problem
    attributes:
      label: Problem
      description: What maintainer pain does this solve?
    validations:
      required: true
  - type: textarea
    id: proposal
    attributes:
      label: Proposal
      description: What would you like to happen?
    validations:
      required: true
`
};

export function listScaffoldTemplates(): string[] {
  return Object.keys(templates).sort();
}

export async function scaffoldMaintainerFiles(root: string, options: ScaffoldOptions = {}): Promise<ScaffoldResult> {
  const resolvedRoot = path.resolve(root);
  const result: ScaffoldResult = {
    created: [],
    skipped: [],
    planned: []
  };

  for (const [relativePath, content] of Object.entries(templates)) {
    const target = path.join(resolvedRoot, relativePath);
    const exists = await pathExists(target);

    if (exists && !options.force) {
      result.skipped.push(relativePath);
      continue;
    }

    if (options.dryRun) {
      result.planned.push(relativePath);
      continue;
    }

    await writeTextFile(target, content);
    result.created.push(relativePath);
  }

  return result;
}
