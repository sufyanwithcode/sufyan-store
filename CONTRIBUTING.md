# Contributing to Sufyan Store

Thanks for your interest in improving Sufyan Store!

## Workflow
1. Fork and clone the repo.
2. Create a branch: `feature/<name>`, `bugfix/<name>` or `release/<version>`.
3. Make changes with clear, conventional commits (`feat:`, `fix:`, `docs:`, `chore:`…).
4. Run checks locally:
   - API: `cd apps/api && npm run lint` (tsc typecheck)
   - Web: `cd apps/web && npm run typecheck && npm run build`
5. Open a Pull Request against `develop` and fill in the PR template.

## Branch model
- `main` — production-ready
- `develop` — integration
- `feature/*`, `bugfix/*`, `release/*`

## Code style
- TypeScript everywhere, 2-space indentation (see `.editorconfig`).
- Keep modules small and focused; validate input with Zod on the API.

## Reporting bugs
Use the issue templates under `.github/ISSUE_TEMPLATE`.
