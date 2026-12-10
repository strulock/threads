# Plan — threads

`threads-cli`: a CLI and MCP server for the Meta Threads API (TypeScript).
Tests (vitest), `typecheck` and `build` scripts exist; nothing runs them
automatically.

## CI and repo gates (recommended 2026-12-10)

- [ ] **Add CI.** `.github/workflows/ci.yml` on push and PR: `npm ci`,
      `npm run typecheck`, `npm test`, `npm run build`. Set
      `permissions: contents: read` and pin actions to commit SHAs.
- [ ] **Secret scanning.** `.env` holds Threads API credentials. It is
      gitignored, but this repo is public, so keep GitHub secret scanning and
      push protection on, and add `gitleaks` to CI for anything they miss.
- [ ] **Dependabot.** Add `.github/dependabot.yml` for `npm` and
      `github-actions`, and turn on Dependabot security updates. Add
      `npm audit --omit=dev --audit-level=high` to CI.
- [ ] **Ruleset on `main`** requiring the CI job, with an admin bypass (free on
      a public repo).
