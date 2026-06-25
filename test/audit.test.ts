import { mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { auditRepository } from "../src/audit.js";

async function tempRepo(): Promise<string> {
  return mkdir(path.join(os.tmpdir(), `omk-audit-${crypto.randomUUID()}`), { recursive: true });
}

describe("auditRepository", () => {
  it("scores a well-prepared repository higher than an empty one", async () => {
    const empty = await tempRepo();
    const healthy = await tempRepo();

    await mkdir(path.join(healthy, ".github", "workflows"), { recursive: true });
    await mkdir(path.join(healthy, ".github", "ISSUE_TEMPLATE"), { recursive: true });
    await writeFile(path.join(healthy, "README.md"), "# Demo\n", "utf8");
    await writeFile(path.join(healthy, "LICENSE"), "MIT\n", "utf8");
    await writeFile(path.join(healthy, "CONTRIBUTING.md"), "# Contributing\n", "utf8");
    await writeFile(path.join(healthy, "SECURITY.md"), "# Security\n", "utf8");
    await writeFile(path.join(healthy, "CHANGELOG.md"), "# Changelog\n", "utf8");
    await writeFile(path.join(healthy, "AGENTS.md"), "# Agent Guidance\n", "utf8");
    await writeFile(path.join(healthy, ".github", "workflows", "ci.yml"), "name: CI\n", "utf8");
    await writeFile(path.join(healthy, ".github", "PULL_REQUEST_TEMPLATE.md"), "## Summary\n", "utf8");
    await writeFile(path.join(healthy, ".github", "ISSUE_TEMPLATE", "bug_report.yml"), "name: Bug report\n", "utf8");
    await writeFile(
      path.join(healthy, "package.json"),
      JSON.stringify({ scripts: { test: "vitest", release: "npm version patch" } }),
      "utf8"
    );

    const emptyAudit = await auditRepository(empty);
    const healthyAudit = await auditRepository(healthy);

    expect(healthyAudit.score).toBeGreaterThan(emptyAudit.score);
    expect(healthyAudit.summary.fail).toBe(0);
  });
});
