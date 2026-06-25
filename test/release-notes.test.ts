import { describe, expect, it } from "vitest";
import { formatReleaseNotes, parseCommitLog } from "../src/release-notes.js";

describe("release notes", () => {
  it("parses git log output", () => {
    expect(parseCommitLog("abc1234 feat: add doctor command\nfff9999 fix: handle empty repo")).toEqual([
      { hash: "abc1234", subject: "feat: add doctor command" },
      { hash: "fff9999", subject: "fix: handle empty repo" }
    ]);
  });

  it("groups conventional commits into readable sections", () => {
    const notes = formatReleaseNotes([
      { hash: "abc1234", subject: "feat: add doctor command" },
      { hash: "fff9999", subject: "fix(cli): handle empty repo" },
      { hash: "0000000", subject: "initial commit" }
    ]);

    expect(notes).toContain("### Features");
    expect(notes).toContain("- add doctor command (abc1234)");
    expect(notes).toContain("### Fixes");
    expect(notes).toContain("- handle empty repo (fff9999)");
    expect(notes).toContain("### Other");
  });
});
