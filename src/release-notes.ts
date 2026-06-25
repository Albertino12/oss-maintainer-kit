import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export interface CommitEntry {
  hash: string;
  subject: string;
}

export interface ReleaseNotesOptions {
  cwd: string;
  from?: string;
  to?: string;
}

const headings: Record<string, string> = {
  feat: "Features",
  fix: "Fixes",
  docs: "Documentation",
  perf: "Performance",
  refactor: "Refactoring",
  test: "Tests",
  build: "Build",
  ci: "CI",
  chore: "Maintenance"
};

export function parseCommitLog(log: string): CommitEntry[] {
  return log
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [hash, ...rest] = line.split(" ");
      return {
        hash,
        subject: rest.join(" ")
      };
    });
}

export function formatReleaseNotes(commits: CommitEntry[]): string {
  if (commits.length === 0) {
    return "## Changes\n\n- No commits found for this range.\n";
  }

  const groups = new Map<string, CommitEntry[]>();

  for (const commit of commits) {
    const match = /^(?<type>[a-z]+)(\([^)]+\))?!?:\s(?<message>.+)$/.exec(commit.subject);
    const type = match?.groups?.type ?? "other";
    const key = headings[type] ?? "Other";
    const cleanSubject = match?.groups?.message ?? commit.subject;
    const normalized = { ...commit, subject: cleanSubject };
    groups.set(key, [...(groups.get(key) ?? []), normalized]);
  }

  const orderedHeadings = [...Object.values(headings), "Other"];
  const lines = ["## Changes", ""];

  for (const heading of orderedHeadings) {
    const items = groups.get(heading);
    if (!items?.length) {
      continue;
    }

    lines.push(`### ${heading}`, "");
    for (const item of items) {
      lines.push(`- ${item.subject} (${item.hash.slice(0, 7)})`);
    }
    lines.push("");
  }

  return lines.join("\n").trimEnd() + "\n";
}

export async function generateReleaseNotes(options: ReleaseNotesOptions): Promise<string> {
  const range = options.from ? `${options.from}..${options.to ?? "HEAD"}` : options.to ?? "HEAD";
  let stdout = "";

  try {
    const result = await execFileAsync("git", ["log", "--pretty=format:%h %s", range], {
      cwd: options.cwd
    });
    stdout = result.stdout;
  } catch (error) {
    const details = error instanceof Error ? error.message : String(error);
    if (/ambiguous argument|unknown revision|bad revision|does not have any commits/i.test(details)) {
      return formatReleaseNotes([]);
    }

    throw error;
  }

  return formatReleaseNotes(parseCommitLog(stdout));
}
