# CLAUDE.md

lagoonucsb.com: the marketing site, SEO guides, web pages students join groups from, and the admin dashboard for
**Lagoon**, the UCSB campus app. One Next.js 15 + Supabase project; all code is in `web/`.

The iOS app is a separate repo, `~/Documents/GitHub/Lagoon`. It owns the plan (`MASTER_PLAN.md`), the product lines
not to cross, and the core database schema.

## Read when it applies

| Working on | Read |
|---|---|
| Setup, architecture, migrations, admin | `ONBOARDING.md` (sections 5 and 5b are the rules that break things) |
| Anything visual | `docs/brand-guidelines.md`; token values live in `web/app/globals.css` (`@theme`) |
| `/courses` | `docs/course-explorer.md` |
| SEO, AI crawlers | `SEO_AI_PLAN.md` |
| What changed lately | top of `CHANGELOG.md` (add an entry when you ship something) |

`web/README.md` describes an older, gamified version. Trust `ONBOARDING.md` where they differ.

## Commands (from `web/`)

```bash
npm run dev            # localhost:3000
npm run check          # typecheck, brand guard, lint: run before finishing
npm run test:e2e       # contrast, navigation, SEO invariants
npm run test:courses   # also test:groups, test:dining: run the one you touched
node scripts/seo-snapshot.mjs check http://localhost:3000   # after any marketing-page change
```

`test:e2e`, `test:contrast` and `test:visual` build into the same `.next` as the dev server and break it. Run
them last. If pages start returning 500 afterwards, stop the server, delete `web/.next` and restart; it isn't a code bug.

## Rules that are easy to break

- **Keep the two analytics streams apart.** Marketing pages and the app pages report to different GA4 ids. Links that
  cross between route groups use `GroupLink` (`components/group-link.tsx`), not `next/link`. New `app/(app)/` segments
  go in `lib/routes.ts`.
- **Vercel CPU is scarce.** Prefer static pages and calls from the browser to Supabase. Add public static pages to the exclusions in `middleware.ts`'s `matcher`, as
  `/courses` and `/dining` are, so a visit doesn't run middleware.
- **Gold is a fill, not a text color.** Use `gold-ink` on cream, `gold-on-dark` on navy, `on-accent` on gold. Follow
  the app's navy, cream and gold look; the old orange identity is retired.
- **Never invent numbers or social proof.** Public stats are real, even when they're small.
- **Admin data goes through `createAdminClient()`** (`lib/supabase/admin.ts`), server-side only. Public forms are
  insert-only and must never lose what someone typed.
- **Web migrations only add things.** They live in `web/supabase/migrations/` and are applied by hand. Renaming a
  `user_profiles` column on the iOS side silently zeroes admin cards here.
- **`/privacy` must match what the app and site collect.** Check it when a feature stores something new.

## Shipping

Pushing to `main` deploys to production, so it needs the owner's yes. Work on a branch, stage files by name, and check
`git worktree list` first: other sessions often have unsaved work here. Cursor works in the cloud, so its changes
aren't on this Mac until they're pushed.
