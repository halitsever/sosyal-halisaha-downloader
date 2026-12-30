# AGENTS.md

Sosyal Halisaha Downloader is an unofficial, self-hosted Express and EJS web app that people run to save their own football match recordings from sosyalhalisaha.com match pages. It is not affiliated with that site.

## Verify a change

CI (`.github/workflows/ci.yml`, Node LTS) runs:

- `npm ci`
- `npm run typecheck` (`tsc --noEmit`)
- `npm test` (`node --test` over `src/test/*.test.ts`)
- `PORT=3000 npm start &`, then a smoke test that `curl http://localhost:3000/` answers within 20 seconds.

## Gotchas

- There is no build step. `npm start` runs `node src/index.ts` through Node's built-in TypeScript type stripping, so it needs a Node that has it enabled (CI's LTS, Node 24, works; some Node 22 builds fail with `ERR_UNKNOWN_FILE_EXTENSION`). Write relative imports with the `.ts` extension, import types with `import type`, and avoid TS-only runtime syntax such as enums and namespaces.
- The scraper depends on the markup of the third-party match page: a `.video-player` script holding `const videoSrc = [...]`, plus `.title h3`, `.owner a` and `picture img`. When downloads break, check those selectors in `src/scraper/video.parser.ts` first.
- The scraper is domain-agnostic on purpose. The domain allowlist in `src/config/scraper.config.ts` and `src/scraper/video.scraper.ts` stays commented out; the only URL check is the `https://` prefix.
- Keep the "unofficial, not affiliated" framing in any new user-facing text.
- A `dev` branch exists, but `main` is the default branch and the CI target. Open PRs against `main`.
- Tests live in `src/test/` and run with Node's built-in runner, so they need the same TypeScript-capable Node as `npm start`. `npm run dev` is `node --watch src/index.ts`; there is no ts-node.

## Docs site

- VitePress site in `docs/`, in Turkish with one English page at `/en/`. Base path `/sosyal-halisaha-downloader/`, deployed to https://projects.halit.org/sosyal-halisaha-downloader/ by `.github/workflows/docs.yml` on pushes to `main` that touch `docs/**`.
- Build it with `cd docs && npm ci && npm run build`. It has its own `package.json` and lockfile; the root `tsconfig.json` only includes `src`, so `npm run typecheck` ignores it.
- SEO head tags, canonical URLs, hreflang and JSON-LD are set in `docs/.vitepress/config.mts`. Page titles describe the task; do not make the third-party brand name the title or H1 focus.
- Document only what the code does, and keep the "unofficial, not affiliated" notice on the home page and in the footer.

## Conventions

- Commit subjects in conventional-commit style, in English, subject line only: no body, no trailer.
- Work on a branch and open a PR against `main`. The owner merges.
- Write new text without emoji. Keep code comments short, one line where possible, and say why.
- The README follows the owner's template. Keep every image served from `halitsever-api.vercel.app` byte-for-byte; only the issue wrapper link may be corrected. `assets/readme-banner.webp` replaces the template's icon and `api/repo-title` image, so don't add them back.
- Leave version bumps and publishing to the owner.
