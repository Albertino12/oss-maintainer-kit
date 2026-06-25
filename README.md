# oss-maintainer-kit

`oss-maintainer-kit` is a small CLI for maintainers who want healthier open-source repositories without turning maintenance into ceremony.

It audits a repository for practical maintainer signals, bootstraps common OSS files, and generates release notes from git history.

## Why this exists

Healthy projects tend to have visible maintenance habits: clear setup, contribution rules, security reporting, CI, issue triage, release history, and a way for agents or collaborators to understand the repository quickly.

This project turns those habits into a repeatable checklist and CLI.

## Install

```bash
npm install
npm run build
```

Run locally:

```bash
node dist/index.js doctor .
```

After publishing to npm, the CLI will be available as:

```bash
npx oss-maintainer-kit doctor .
```

## Commands

### Audit a repository

```bash
omk doctor .
```

Outputs a maintainer-readiness score and the checks behind it.

```bash
omk doctor . --json
```

Outputs machine-readable JSON for dashboards or CI comments.

### Bootstrap maintainer files

```bash
omk init .
```

Creates common files such as:

- `CONTRIBUTING.md`
- `SECURITY.md`
- `CHANGELOG.md`
- `AGENTS.md`
- GitHub issue templates
- GitHub pull request template

Preview first:

```bash
omk init . --dry-run
```

Overwrite existing generated files:

```bash
omk init . --force
```

### Generate release notes

```bash
omk release-notes --from v0.1.0 --to HEAD
```

The command groups Conventional Commit subjects into sections such as Features, Fixes, Documentation, Tests, CI, and Maintenance.

## Maintainer readiness checks

The current audit checks for:

- README
- License
- Contribution guide
- Security policy
- Continuous integration
- Tests
- Issue templates
- Pull request template
- Changelog
- Agent guidance
- Release process

The score is intentionally opinionated, but the output explains every check so maintainers can decide what matters for their project.

## Development

```bash
npm install
npm run ci
```

Useful scripts:

- `npm run typecheck`
- `npm test`
- `npm run build`

## Roadmap

- GitHub Actions reporter for pull request comments
- Configurable scoring weights
- `omk labels` command for maintainer-friendly issue labels
- `omk backlog` command for issue triage summaries
- Better release-note sections for breaking changes

## License

MIT
