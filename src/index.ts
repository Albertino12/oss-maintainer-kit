#!/usr/bin/env node
import path from "node:path";
import { auditRepository } from "./audit.js";
import { generateReleaseNotes } from "./release-notes.js";
import { scaffoldMaintainerFiles } from "./scaffold.js";

interface ParsedArgs {
  command: string;
  positionals: string[];
  flags: Map<string, string | boolean>;
}

const usage = `oss-maintainer-kit

Usage:
  omk doctor [path] [--json]
  omk init [path] [--dry-run] [--force]
  omk release-notes [--from <rev>] [--to <rev>] [--repo <path>]

Commands:
  doctor         Audit an open-source repository for maintainer readiness.
  init           Add common maintainer files and GitHub templates.
  release-notes  Generate Markdown release notes from git commits.
`;

function parseArgs(argv: string[]): ParsedArgs {
  const [command = "help", ...rest] = argv;
  const flags = new Map<string, string | boolean>();
  const positionals: string[] = [];

  for (let index = 0; index < rest.length; index += 1) {
    const token = rest[index];
    if (!token.startsWith("--")) {
      positionals.push(token);
      continue;
    }

    const name = token.slice(2);
    const next = rest[index + 1];
    if (next && !next.startsWith("--")) {
      flags.set(name, next);
      index += 1;
    } else {
      flags.set(name, true);
    }
  }

  return { command, positionals, flags };
}

function formatAuditText(audit: Awaited<ReturnType<typeof auditRepository>>): string {
  const lines = [
    `Repository: ${audit.root}`,
    `Maintainer readiness: ${audit.score}/100`,
    `Checks: ${audit.summary.pass} pass, ${audit.summary.warn} warn, ${audit.summary.fail} fail`,
    ""
  ];

  for (const check of audit.checks) {
    const marker = check.status === "pass" ? "PASS" : check.status === "warn" ? "WARN" : "FAIL";
    lines.push(`[${marker}] ${check.title}: ${check.detail}`);
  }

  return lines.join("\n");
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.command === "help" || args.command === "--help" || args.command === "-h") {
    console.log(usage);
    return;
  }

  if (args.command === "doctor") {
    const target = path.resolve(args.positionals[0] ?? ".");
    const audit = await auditRepository(target);
    if (args.flags.has("json")) {
      console.log(JSON.stringify(audit, null, 2));
    } else {
      console.log(formatAuditText(audit));
    }
    return;
  }

  if (args.command === "init") {
    const target = path.resolve(args.positionals[0] ?? ".");
    const result = await scaffoldMaintainerFiles(target, {
      dryRun: args.flags.has("dry-run"),
      force: args.flags.has("force")
    });
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (args.command === "release-notes") {
    const repo = String(args.flags.get("repo") ?? ".");
    const notes = await generateReleaseNotes({
      cwd: path.resolve(repo),
      from: typeof args.flags.get("from") === "string" ? String(args.flags.get("from")) : undefined,
      to: typeof args.flags.get("to") === "string" ? String(args.flags.get("to")) : undefined
    });
    console.log(notes);
    return;
  }

  console.error(`Unknown command: ${args.command}\n`);
  console.error(usage);
  process.exitCode = 1;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
