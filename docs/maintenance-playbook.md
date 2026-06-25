# Maintenance Playbook

This playbook describes a lightweight maintenance loop for open-source projects using `oss-maintainer-kit`.

## Weekly

1. Run `omk doctor .` and review new warnings.
2. Triage new issues into `bug`, `enhancement`, `question`, or `needs reproduction`.
3. Review open pull requests and ask for missing tests or docs.
4. Close issues that cannot be reproduced after a clear follow-up window.

## Before a release

1. Run `npm run ci`.
2. Run `omk release-notes --from <last-tag> --to HEAD`.
3. Update `CHANGELOG.md`.
4. Create a signed tag if your project requires it.
5. Publish release notes with known risks and upgrade guidance.

## Good maintainer signals

- Recent commits or releases
- Responded-to issues
- Reviewed pull requests
- Security reporting path
- CI on pull requests
- Clear contribution instructions
- Clear release history
