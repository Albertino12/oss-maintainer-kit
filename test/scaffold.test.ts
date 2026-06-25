import { mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { pathExists } from "../src/fs-utils.js";
import { listScaffoldTemplates, scaffoldMaintainerFiles } from "../src/scaffold.js";

async function tempRepo(): Promise<string> {
  return mkdir(path.join(os.tmpdir(), `omk-scaffold-${crypto.randomUUID()}`), { recursive: true });
}

describe("scaffoldMaintainerFiles", () => {
  it("creates maintainer files", async () => {
    const root = await tempRepo();
    const result = await scaffoldMaintainerFiles(root);

    expect(result.created).toContain("CONTRIBUTING.md");
    expect(result.created).toContain(".github/PULL_REQUEST_TEMPLATE.md");
    expect(await pathExists(path.join(root, "SECURITY.md"))).toBe(true);
  });

  it("supports dry-run without writing files", async () => {
    const root = await tempRepo();
    const result = await scaffoldMaintainerFiles(root, { dryRun: true });

    expect([...result.planned].sort()).toEqual(listScaffoldTemplates());
    expect(await pathExists(path.join(root, "CONTRIBUTING.md"))).toBe(false);
  });
});
