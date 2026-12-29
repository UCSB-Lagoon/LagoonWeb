# Lagoon Web — Changelog

## [2026-12-28] — The campus homepage and /support

- The homepage uses four original screenprint scenes, an approximate solar clock
  at UCSB, optional scene selection and three illustrated landmarks. The pins
  are shortcuts on artwork, not a navigational map. The campus map is linked.
- The HTML stays static. `app/campus-now.json/route.ts` revalidates every 30
  minutes, combining the existing dining cache, UCSB Library main hours and
  NWS observations at Santa Barbara Airport. Unknown hours stay unknown.
  Weather older than three hours falls back to a forecast link.
- Refresh the L&S dates in `lib/coast.ts` alongside the iOS registrar table
  before Summer 2027. Seasonal promotions are editorial windows. They never
  assign an individual pass time, move-in date or final.
- /2027 and the course explorer remain standalone destinations. The homepage
  adds weekly meetings, estimated GPA and a finals list with overlap checks.
  Optional browser storage uses lagoon-campus-plan-v1. No account sync.
- /support now serves Apple's listed support URL. On hosting recovery check
  /support, /privacy, /campus-now.json, all hall pages, /2027 and the app
  association manifest before resuming distribution of website links.
- Run `PW_CHANNEL=chrome npm run test:e2e` with the CI Supabase placeholders
  or a configured local environment. The visual suite freezes the campus clock
  and feed on the homepage.

## [2026-12-28] — /2027, for students starting in Fall 2027

- **`/2027`**: every date from now to September 23 for first-years and
  transfers, links to the four live dining menus, and the dorm, GOLD and
  move-in guides. The date that's due next is marked, on the campus clock.
- **Dates live in `lib/incoming.ts`**, copied from UCSB Admissions and the
  campus calendar on December 28, 2026. Check them again before March 10.
  Move-in days aren't posted yet, and the page says so.
- **Nothing to keep warm:** one static page, outside middleware. It works
  without JavaScript, showing both lists.
- Linked from the guides page and five new-student guides, and added to the
  sitemap and `llms.txt`.
- `npm run test:e2e` honors `PW_CHANNEL=chrome` like the other suites. Without
  it, on a Mac with no Playwright Chromium, every browser test fails to start.

## [2026-12-22] — Dining menu pages

- **`/dining/{carrillo,de-la-guerra,ortega,portola}`**: today's and tomorrow's
  menu with meal hours, from UCSB Campus Dining's public daily menu page, so
  no API key. `/dining` goes to the dining menu guide, which links all four.
- **Cheap to serve:** four static pages rebuilt at most every 30 minutes,
  sharing one UCSB request per day of menus per hour, and outside middleware.
  Dates and `searchParams` stay out of the route on purpose.
- **"Today" and "open now" are decided in the browser** on the campus clock,
  so a page cached last night is still right this morning.
- **Closed and unreadable are different answers.** If UCSB's page is down,
  changes its markup or shows another date, the page says it couldn't read
  the menu and links to UCSB. It says "closed" only when UCSB does.
- `npm run test:dining` runs it against saved UCSB pages, in CI too.

## [2026-12-21] — Join a "When are we free?" group without the app

- **`/f/{id}`** takes a first name and the times you're busy, on any phone,
  with no app or account (iOS migration 110). Drag over a class or tap for an
  hour; the group's answer updates in place. The same browser can change or
  remove your times later.
- **Nothing shows until 110 is live**: the page offers it only when
  `free_group_view` returns `guest_slots_left`, so this can deploy first.
- **The browser calls Supabase itself** (`lib/free-guest.ts`), so a save costs
  no Vercel CPU, and never reloads the page, which would log a second click.
- **The edit token** stays in that browser's storage. It goes to the app only
  when someone taps "Open it there", never into a page URL or a link's `href`,
  where the analytics scripts could read it.
- `lib/share.ts` split: types and wording are in `lib/share-format.ts`, so
  browser components don't ship the Supabase client.
- `npm run test:groups` runs the whole flow at phone size, in CI too.
- **/privacy** says what a group stores about people who join from the web.

## [2026-12-05] — /me reads explicit profile columns

- **`getMe()`** selected `*` from `user_profiles`. It now asks for
  `display_name, full_name, major_code`, all `/me` shows. This was the last
  thing blocking iOS migration 107, which stops signed-in users reading each
  other's phone numbers, housing and payout fields; with `*`, `/me` would
  have failed once 107 is applied. **Deploy this before 107.**

## [2026-11-26] — Search and AI-answer visibility (`SEO_AI_PLAN.md`)

- **`SEO_AI_PLAN.md`** audits robots, sitemaps, canonicals, metadata,
  JSON-LD, linking and rendering, and lists what's next in priority order,
  including the steps that need the owner's accounts.
- **Answer-first summaries** on 11 high-intent guides (`summary`
  frontmatter → an "In short" box at the top of the article + Article
  `abstract`). Dates come from the UCSB quarter API and the iOS repo's
  `RegistrarDeadlines`; update them when those change.
- **Course pages** open with a quotable sentence and a meta description
  carrying the real GPA / A-range / D/F figures (full history, never the
  filters), and describe their data as a `Dataset`; so does `/courses`.
- **`/llms.txt`** is generated at build time (`lib/llms.ts`): corrected
  facts, guide list and course count can't drift. **`/llms-full.txt`** is
  new: every guide's text in one file. `public/llms.txt` is gone.
- **Homepage JSON-LD**: FAQPage had 6 of the 7 visible questions; `@id`s
  link WebSite / app / Organization; `featureList` lists shipped features
  only; App Store URLs use the canonical slug. Two visible FAQ entries
  added (dining hours, homework and deadlines).
- **robots.txt** lets GPTBot, Google-Extended and CCBot in, named with the
  other AI crawlers, the private-path disallows repeated. A deliberate
  reversal of the May block, in its own commit.
- SEO goldens updated for the 12 pages whose JSON-LD changed on purpose.
- **Homepage grade-data FAQ** says "more than 10,000 UCSB courses since
  Fall 2009" (app table 10,498, web snapshot 10,653, same Daily Nexus
  source), not "over 500".
- **Every App Store link** uses the canonical
  `/us/app/lagoon-ucsb-campus/id6760681142` (the old `/ucsb-lagoon/` slug
  redirected).
- **IndexNow**: key file in `public/`, and `npm run indexnow` after a
  production deploy tells Bing which URLs changed (see the script header).
- **Winter 2027 Pass 2 / Pass 3** are published with the Registrar's split:
  graduate students open a day earlier (Nov 16 / Nov 30) than undergrads
  (Nov 17 / Dec 1).

## [2026-11-18] — /privacy covers Secret Santa and the daily settings snapshot

- **/privacy** says what a Secret Santa stores and who sees it (members'
  first names and last initials by link; only you see who you drew; only
  the person who drew you reads your wishlist; the organizer sees neither),
  and that deleting your account removes it. Usage reports now mention the
  once-a-day settings snapshot. Both are in step with `PrivacyPolicyView` for
  iOS 1.26.0 (41), the first build that ships them (iOS migration 104).

## [2026-10-30] — /privacy covers contacts; "Open it there" keeps attribution

- **/privacy** covers the optional phone number and finding friends from
  contacts, in step with `PrivacyPolicyView` for iOS 1.25.0 (40), the first
  build that ships them (iOS migration 098).
- **ShareCTA's "Already have Lagoon? Open it there"** adds `?s=<kind>` to its
  `lagoon://` link, so 1.25.0 counts those opens as share launches.

## [2026-10-10] — No UCSB-email verification

- The app dropped its "Verify you're a Gaucho" step before release (iOS
  migration 095, 1.22.0 build 35). Hall names are mutual opt-in, and the Chapter
  Cup counts every member. `/cup` (the page, its unit line, its metadata, its
  share note and its preview's empty state) and `/privacy` (the chapter count,
  the hall, and the removed verification bullet) say so.

## [2026-10-10] — /privacy covers the app

- **/privacy has an "In the app" section** mirroring the in-app policy
  (`PrivacyPolicyView`, iOS 1.22.0 build 34): what's stored and exactly who
  sees it for schedules, friends, chapters, your hall, "I'm going", UCSB-email
  verification and officer reports; that Canvas, office hours and homework stay
  on the phone; usage and crash reports; account deletion. Meta's install SDK is left to
  #11, which merges with the build that turns it on.
  Before this, the page covered only the website, though it's the public
  policy URL App Store review reads. Keep the two in step.

## [2026-10-10] — The Chapter Cup on the web

### Added
- **/cup: the Chapter Cup** (iOS repo, migration 093, `public_chapter_cup`).
  UCSB chapters ranked on three boards, each from something counted rather
  than said: verified members on Lagoon (shown from five), RSVPs to their
  reviewed events this season, and money raised that Lagoon verified. Ties
  share a rank. No votes, reviews or comments. A member's "where we stand"
  share from the app lands here, and the CTA opens `lagoon://cup`.
- Its link preview: the top five on the members board, number one on gold.
- **/admin/orgs: "Money raised to verify."** Officers report an amount, note and
  optional proof in the app; it counts on the Raised board only after
  Verify here (`admin_org_raised_queue`, `admin_org_raised_review`). Each new
  report also posts to Discord through `org-notify`.

### Not changed, on purpose
- The AASA does **not** claim `/cup`. Builds before 33 have no route for it, so
  a universal link would open the app to nothing; the page opens the app
  through the scheme instead. Claim it once 1.22 is most of the installs.

### Added (Codex's, restored)
- **/stats link preview** (`/stats/opengraph-image`): the live Gaucho count and
  the cumulative sign-up climb, replacing the generic `og-card.png`. It reads
  the same public aggregate as the page, shows "Check back soon" rather than
  a made-up number when the query fails, and refreshes every 30 seconds.

### Fixed
- The `/stats` empty state ("Numbers are taking a breather") had no `<h1>`, so
  `e2e/navigation.spec.ts` failed on CI, where the placeholder database always
  serves the empty state. It's the page's heading now.
- `/cup`'s preview has no params, so Next prerendered it at build time, where
  CI has no database; it renders per request like the page, and a failed read
  shows the empty board instead of throwing.

## [2026-10-09] — Public course explorer

- Added `/courses`: no-login UCSB course-code search, department filters, and paginated course summaries. Added navigation, footer, homepage, and grade-guide entry points.
- Added shareable course pages with instructor/quarter filters, weighted grade metrics, accessible distributions, quarterly history, related courses, and a contextual app download link.
- Added a verified, compressed Daily Nexus snapshot, explicit unavailable/404/non-letter states, canonical and social metadata, breadcrumbs, a course sitemap, and course engagement events. Source verification found duplicate imports and stale coverage in the existing app database; the website uses the original source without modifying that database.
- Added populated offline integration tests, rendered contrast coverage, and CI enforcement. Full design, data, SEO, analytics, and maintenance documentation: `docs/course-explorer.md`.

## [2026-10-09] — Clearer download pitch and consistent SEO

- Aligned public canonical, sitemap, social and structured-data URLs with the existing `www.lagoonucsb.com` production redirect. Auth callbacks and app-opening arguments retain their existing destinations.
- Search crawlers now inherit public-path exclusions, including `/admin`, instead of an allow-all override.
- Guide frontmatter supplies one Article schema and matching visible/sitemap update dates. Homepage app schema reflects iOS 17+ and omits the stale version and illustrative screenshot claim.
- Homepage explains screenshot import immediately, adds a sourced App Store review and a desktop QR handoff, and tightens mobile spacing. Existing illustrations remain until the app redesign ships.
- Dining now leads with direct official daily menus, dining commons filters, hours and nutrition links. Schedule help leads with import steps and explains re-importing after registration changes.
- QR `src` parameters carry through to App Store campaign tokens. Review links do not count as download conversions; external referrer host matching no longer mistakes lookalike domains for Lagoon.
- Fixed populated Campus hub cards overflowing narrow screens and low-contrast article/related-guide links in light mode. Added regression coverage for SEO consistency, campaign sources, review-click measurement and dining-page contrast.

## [2026-10-08] — Chapter and event links show the chapter

### Added
- **/org/{slug}: a chapter's page** for people without the app. It shows the
  letters and name, the officers' recruitment note, upcoming approved events,
  about, philanthropy and links, then "RSVP in Lagoon". Unclaimed chapters
  tell officers how to claim. Nothing is ranked or rated. Data:
  `public_org_card()` (iOS repo, migration 092).
- **/event/{id}: one approved event.** It shows the host, title, when (on the
  highlighter), where, how many are going, and the details. A private-house
  event shows only its block, plus "the address is shown to people who RSVP in
  the app"; the RSVP that reveals it happens in the app, where hosts see who's
  coming. Ended events point to what the chapter has next. Data:
  `public_org_event_card()`.
- Link previews for both: the letters on gold with the next event, or the
  event with its date plate.
- **Pause posting** on `/admin/events` (`admin_org_event_set_posting`), with
  the note officers see in the composer. Use it in any week nobody can review
  the same day. Live events stay up, and cancelling still works.
- AASA claims `/org/*` and `/event/*`. The app has routed both since
  Lagoon#35, and its invite and event shares now link here instead of `/r/`.
- Clicks are logged like `/f/` and `/w/` (`page_path` `/org/…`, `/event/…`).
- Dev fixtures: `/org/demo-chapter`, `/event/demo`, `/event/demo-2`.

### Why
An officer's "Invite your chapter" link, posted in a group chat or an
Instagram bio during recruitment, went straight to the App Store, so the
person tapping it never saw the chapter or its rush events.

## [2026-10-08] — Share links land on what was shared

### Added
- **/f/{id} — "When are we free?" groups.** No account needed: who's in, the
  times everyone with a schedule is free (45+ minutes, longest first), and a
  Mon–Fri heatmap of the week. "Add my schedule" goes to the App Store (tagged
  `share-free_group`), with a `lagoon://` link for people who already have
  the app. Data: `free_group_view()` (iOS repo, migration 091).
- **/w/{id} — a shared week or next quarter's plan** as a week grid in the
  app's course colours, then "See when you're both free" / "Taking any of
  these?". Data: `get_shared_week()`.
- **Link previews that show the content.** Each route has an
  `opengraph-image`: the group's answer and heatmap, or the week itself, in
  the app's pinned share-card brand with Inter loaded for the heavy weights
  (`lib/og-font.ts`; Satori ships only Noto Sans Regular).
- Clicks go into `referral_clicks` like `/r/` (`page_path` `/f/…`, `/w/…`),
  with the sharer's code from `?r=`.
- AASA claims `/f/*` and `/w/*`; the iOS app routes both.
- `--color-course-{teal,gold,coral,violet,ink}`: the app's four block hues,
  exactly. The older `--color-teal-400` etc. had drifted from them.

### Why
A link shared from the app 302'd straight to the App Store, so a friend sent
"here's my week, when are we free?" never saw the week.

## [2026-10-02] — Magic-link sign-in lands you signed in

### Fixed
- **Signing in dropped you on the homepage, signed out.** Supabase didn't
  recognise `/auth/callback` as a redirect, so it fell back to the bare Site
  URL: the link's one-time code arrived at `/?code=…`, which nothing read. The
  token was spent, so clicking the link again showed `otp_expired`. The
  middleware now forwards any stray `?code=` to `/auth/callback`, and turns a
  Supabase `?error_code=` into the login page with a plain explanation (or
  straight through, if you're already signed in).
- **`?next=` was ignored.** /admin pages sent you to `/login?next=/admin/…`
  and the login page dropped it. It now rides in the link and in a one-hour
  `lagoon_next` cookie, so it survives the fallback too. Only same-site paths
  are accepted (`//evil.com` → `/me`).
- **A failed code exchange** redirected to /me as if it had worked. It now
  says so on the login page.

### Changed
- The login page says to open the link in the same browser (PKCE needs it),
  offers "send another", and skips the form if you're already signed in.

## [2026-10-01] — Leaderboard ranks real usage, not XP

### Changed
- **/leaderboard and the /hub top five** rank by the days someone opened
  Lagoon (this week, Monday-reset Pacific; or all time since May 2026), then
  by how often. Rows show days, plus a seven-dot week on the weekly board.
  Data: `public_leaderboard()` (iOS repo, migration 086); only `days` is
  published, the open count is just the tie-break. The level badge and XP
  column are gone.

### Fixed
- The weekly XP board was a six-way tie for first on 40 XP — XP mostly counts
  adding classes.
- It showed a student who had turned off Profile Discoverability, and the
  all-time board included an internal test account. Both are excluded now;
  the page says how to opt out.

## [2026-10-01] — /stats rebuilt: "Campus by the numbers"

### Changed
- **/stats** is a new page with its own look: a navy poster with the live
  Gaucho count, then eight hand-drawn charts (components/stats/), each led by
  the sentence it proves:
  1. **The climb** — every sign-up since March, with milestone markers and a
     new-per-day strip ("the first 100 took 6 months, the next 100 took 3 weeks").
  2. **Daily pulse** — people opening Lagoon each day, 30 days, with average,
     best day and week-over-week change.
  3. **When campus checks in** — a 24-hour radial heatmap, one ring per weekday.
  4. **The class clock** — a Mon–Fri ridgeline of how many students are in
     class at every 15 minutes; the busiest day in gold.
  5. **Schedules, decoded** — Friday-free, 8 AM club, evening class (waffles),
     most common start time, busiest day, hours a week in class.
  6. **Most-shared classes** — one dot per student.
  7. **Where class happens** — a building bubble map with a ranked legend.
  8. **Who's here** — majors by full name, and class year.
  Every chart has a hover/tap readout, a text alternative, a dark-mode
  palette and entrance motion that respects reduced-motion.
- Data comes from one anon-callable RPC, `public_campus_stats()` (iOS repo,
  Supabase migration 085), instead of seven XP-era views. It floors anything
  that could single someone out (3+ students per class/building/major, 20+
  schedules before any schedule fact) and excludes internal accounts.

### Fixed
- **The XP chart is gone.** It plotted XP earned against active people on two
  y-axes. XP is still awarded for a handful of actions (mostly adding a class)
  even though the gamification UI is hidden, so it tracked how often people
  edited schedules, not usage.
- **"Actions this week"** was the count of XP events. Removed.
- **"Friendships"** counted pending requests (24); it now counts accepted
  ones (10).
- **Buildings** were split across spellings — "GIRV" and "Girvetz Hall"
  counted separately. The RPC normalizes through a `campus_buildings` alias
  table generated from the app's building list.
- **Majors** showed raw codes ("ECONACC · BA"); they now use the requirement
  catalog's names.

### Correction
- The previous entry says XP "has been off since July". It hasn't: XP is
  still awarded; only the UI that shows it is hidden. The fix it describes
  (counting app opens) stands.

### Removed
- `components/charts/{activity-area,bar-row,donut,signup-trend}.tsx` and the
  stats helpers only the old page used.

## [2026-10-01] — Product analytics dashboard and attributed share links

### Added
- **/admin/analytics** (admin-gated like the rest of /admin): who uses Lagoon,
  when and for what — active today/7d/30d, signups, opens per person, typical
  visit, stickiness; active-people and signup charts; a weekday × hour usage
  heatmap; the activation funnel and week-N retention by signup cohort;
  feature, tab and launch-source breakdowns; builds in use; schedule-import
  success by build and method with failure reasons; sharing and probable
  referrals; MetricKit crashes and hangs; and a searchable table of everyone
  active in the window. 7/30/90-day ranges. Everything comes from one RPC,
  `admin_analytics_dashboard` (iOS repo, Supabase migration 084), which only
  the service role can call — the Monday Discord report reads the same SQL.

### Changed
- **/r/[code]** now records the share type (`?s=`) with each click and tags
  the App Store redirect with campaign `share-{type}` (or `referral` for a
  captain code), so App Store Connect → Campaigns counts installs per share
  type. A student's share gets "A friend invited you" landing copy instead of
  the captain wording; captain links are unchanged.

### Fixed (via the database, no code change here)
- **/stats "active Gauchos"** counted people who earned XP, and XP has been
  off since July — it showed 2–4 a day while ~38 people opened the app.
  `stats_overview` and `stats_xp_daily` now count app opens.

### Verified
Rendered against production data with a temporary dev-only auth bypass
(removed before commit): all sections populate; production build, typecheck,
ESLint and the brand check pass.

## [2026-09-22] — Instagram ad measurement, App Store campaign links, and a privacy page

Groundwork for Instagram ads. Everything that talks to Meta or Apple is inert
until its env var is set in Vercel. Full write-up, including the analytics
review and what to do next: `docs/growth-analytics-2026-09.md`.

### Added
- **Meta Pixel** (`components/meta-pixel.tsx`, `NEXT_PUBLIC_META_PIXEL_ID`):
  PageView per route; Lead + AppStoreClick on App Store taps. Skips
  /admin, /auth, /login, /me. Uses Meta's own stub shape — a stub without
  `callMethod` keeps queueing forever after fbevents.js loads.
- **App Store campaign links** (`components/app-store-campaign.tsx`,
  `NEXT_PUBLIC_APPSTORE_PROVIDER_TOKEN`): adds `pt`/`ct`/`mt` to App Store
  links at tap time, `ct` from the landing visit's UTM tags, so App Store
  Connect can count installs per ad.
- **/privacy**, linked in the footer and sitemap. The site had no privacy
  page (404). Covers the website only and says so: the app's "no ad
  tracking" promise still holds. Opt-out button sets `lagoon_ads_optout`;
  Global Privacy Control is honoured without it (CCPA/CPRA "sharing").

### Verified
Production build with placeholder IDs: PageView/Lead/AppStoreClick reach
Meta; an ad URL (`utm_source=instagram&utm_campaign=Fall Launch`) turns the
App Store link into `…&ct=instagram-fall_launch`; opting out stops the script
loading. Typecheck and ESLint clean.

## [2026-09-21] — One document, one analytics stream

The campus redesign shipped clean: typecheck, ESLint and the brand guard all
green, every route 200, the mobile menu's focus trap and breakpoint correct to
the pixel (JS closes at 760, CSS hides at 759). The analytics rewrite that
came with it was the part that needed work, and only a running browser could
show why.

### Both streams were live at once

Marketing reports to `G-2F8CTN4DNP` and the app to `G-5HY7LBXP8G`, and that
split is deliberate. Loading `/` and clicking "Campus" put **both** ids in one
`dataLayer`, with both gtag.js libraries loaded. Every event we emit carries
an explicit `send_to`, so page_views were landing correctly — the redesign got
that right, and the old code had not. What neither version could address is
GA4's enhanced measurement: outbound clicks, scroll, downloads and form
interactions come from gtag.js itself, once per configured stream, with no
`send_to` to aim them. Two streams configured, and marketing starts absorbing
app sessions.

Worth recording that the previous code avoided this by accident rather than
design. Both layouts rendered `<Script id="ga4-init">`, next/script dedupes by
`id`, so the second group's config silently never ran and app pages reported
to the *marketing* stream. Different bug, same root cause: a soft navigation
does not discard the group it left.

GA4 has no un-configure. So the fix is to deny the navigation — `GroupLink`
renders a plain `<a>` across the group boundary and a `next/link` within it.
Three top-nav links now cost a full page load. The campus sub-nav and the 29
guides do not, because they never leave their group. `lib/routes.ts` holds the
segment list this turns on, in one place, next to the campus tool list that
the sub-nav and the nav highlight were each keeping their own copy of.

### And it re-configured on every route change

`pathname` was an effect dependency, so `/` → `/hub` → `/stats` pushed three
`gtag('js')` and three `gtag('config')` calls. Re-configuring a live stream
re-initialises it and can restart the session. Config is a mount-only effect
now, guarded by a module-scoped Set whose lifetime is exactly right: it
survives a layout remount, and resets on a real page load.

Measured after: one gtag.js tag, one `config`, one `js`, and a page_view per
route on the correct id — across a same-group soft navigation and a
cross-group full load.

### The test could not have caught either

`e2e/navigation.spec.ts` aborts `googletagmanager.com`, so only the local stub
writes to `dataLayer`. That still proves `send_to` targeting, which is worth
keeping. It cannot see a second `config` or a second script tag, which is what
was actually wrong. It now counts both, before and after each kind of
navigation, and marks the document to prove which links reload. Written by
defeating the fix and watching the assertion fail, then restoring it.

### Smaller things the redesign left

- The docblock stating the two-stream invariant had been deleted. It is back,
  and now says what keeping it true actually requires. Also in ONBOARDING §5
  and a new ARCHITECTURE section on what else is scoped to a route group.
- The mobile menu traps focus and locks background scroll but claimed no
  dialog semantics, so assistive tech was offered a page the keyboard could
  not reach. It is `role="dialog"` `aria-modal="true"` now — the panel pushes
  the page down rather than covering it, but the *interaction* is modal and
  the ARIA should say so.
- `campusActive` compared the pathname by exact match, so `/me/settings` and
  any other sub-route dropped the "Campus" highlight. Prefix match now.
- The footer wordmark rendered a literal `↗` inside the link text, read aloud
  as "Lagoon north east arrow". The nav had this right; the footer did not.
- `/stats` had dropped out of the footer — still reachable from the campus
  sub-nav, but two clicks from the homepage. Back as "Campus stats".
- `marketing-header.tsx` and `marketing-footer.tsx` had become one-line
  re-exports of `Navbar`/`Footer` and are gone; the marketing layout imports
  them directly. Its docblock still claimed a "MARKETING-specific
  header/footer (the app's Navbar/Footer are not used here)", which stopped
  being true when the redesign unified them.

Visual baselines regenerated for the one real change: the footer nav went from
four links to five, which reflows it and makes every page ~30px taller.
Nothing above the footer moved.

### Known, not fixed

`lib/ga4.ts` — 160 lines of GA4 Data API reader, service-account JWT and all —
is imported by nothing. It reads like it was built for the `/admin` dashboard
and never wired up. Left alone rather than deleted; that call is not a
side-effect of an analytics fix.

## [2026-09-19] — Every guard in the repo now actually runs

Three CI guards existed on 16 September. One was red for an unrelated
reason, one had never run, and one was about to pass against the wrong
page. All three run and pass now, and two of them found real faults on
the way.

### The lint failure was a typing failure wearing a hat

`next lint` is gone in Next 15.5, so with no `eslint.config.*` it dropped
into an interactive prompt and exited 1 — CI was red on `main` for that
alone. The ESLint CLI drives it now, over 102 files, wider than `next
lint` defaulted to.

It reported 47 problems. 32 were ordinary and are fixed. The other 15
were one bug: **`@supabase/ssr` 0.5.2 pins supabase-js `^2.43` against an
installed 2.105**, and across that gap it passed a third `Schema` generic
computed from a deep-import `GenericSchema`. When supabase-js changed that
type the constraint stopped matching and **every row type collapsed to
`never`** — so `types/database.ts` bought the app nothing at any call
site, and the schema-drift job was guarding a file nothing consumed.
supabase-js's own `createClient` typed rows correctly the whole time.

0.7.0 is the fix and the minimum one; 0.6.1 is still broken. Not the
latest, which peers on supabase-js `^2.114` and would move the auth
library eleven minors a week out from launch. Cookie API is byte-identical
between the two, so nothing in `server.ts`/`client.ts`/`middleware.ts`
changed.

With inference restored, one error surfaced: the feedback route writes to
a table absent from `types/database.ts`. The table is real — this repo's
migration created it, it exists live — so nothing was failing at runtime.
Then 14 client casts, 5 redundant row types and 4 workaround casts came
out. Nine casts stay, documented: Postgres cannot prove NOT NULL through a
view, so `activity_feed`, `leaderboard_weekly` and `stats_*` are typed
nullable where the column is not. `createAdminClient()` was never typed at
all; it is now, at zero cost.

### One absent env var took down every request

The contrast job failed the first time it ran, and it was the same cause
that had kept `seo.yml` red since 9 August. Both start a production server
with no Supabase env; middleware calls `createServerClient`, supabase-js
**throws** rather than returning a client, and the matcher covers every
non-static path — so marketing pages that never touch the database 500'd
too. `wait-on` then waited out its timeout on a server that was up and
failing everything. `updateSession` returns early without credentials now,
gated on the env itself and never on `NODE_ENV`.

That fix alone was not enough, and the rest is the serious half. With the
server up but no env, `/hub`, `/stats`, `/leaderboard` and `/captains`
return 500 — and **all eight of those tests passed**, because an error
page is dark text on white and clears AA comfortably. The suite built to
stop us grading a dev server was about to grade an error page instead.
Same failure, one layer up: the measurement was right, the thing measured
was not the app.

Navigation asserts a 200 now. Verified it fires: strip the env and the
suite fails 11 and names every route, where before it passed 17. Both jobs
get placeholder credentials — queries fail at the network layer, the
`?? []` fallbacks render empty states, which is real UI and what a student
with no data sees.

### The SEO guard, running for the first time since August

Past the startup fix, the snapshot diff executed and reported 32 pages
drifted. No title, canonical or description among them — three keys only,
and all three were stale goldens rather than regressions:

- `next-size-adjust` on all 32: Next's own injected tag, which cannot
  appear in a golden captured from the pre-migration static site. Ignored
  via the mechanism already there for `viewport`, not blessed into the
  goldens — nothing we write controls it.
- `theme-color` on `/`: the golden still held `#F08A3C`, the **retired
  orange**. The code was right; the golden predated the repaint.
- `jsonld` on `/guides`: the page adds an `ItemList` of all 29 guides, which
  is why `next.config.ts` traces every guide's frontmatter. A deliberate
  improvement the golden predated.

Goldens regenerated and every file inspected: exactly two changed, the
other 30 byte-identical, which is what confirms nothing else had drifted.

The Lighthouse gates then ran for the first time ever, and pass: **SEO 100
on all four URLs**, accessibility 96–100, best-practices 96, performance
93–100.

### Status has tokens, and /stats is reachable again

`success` / `warning` / `danger` / `info`, same fill-vs-ink split as gold,
ladder inverting at night like `cream-*`. Plates share one chroma per step
set by the narrowest hue's headroom — per-hue chroma was tried and made
`success-200` electric mint beside three pastels. Worst of 48 measured
pairings is 4.80:1. Not a chart palette, and it says so: these fail the
categorical validator `--chart-*` passes, which is fine when a badge
carries its own word and disqualifying for a bar.

`/stats` was unlinked in August, never removed — sitemap was the only way
in. All four entries are back. Its numbers were already honest, with no
presentation floor anywhere; the one figure that was not live was the
denominator, a Fall '25 census shown undated in Fall '26. It is still the
most recent published one, so it is dated rather than changed.

The homepage "Real numbers" band is back too, with every figure
re-checked against the source: grade data is **10,498 distinct courses
across 95 subjects and 65 quarters**, not the "500+" it claimed — a 20x
understatement — and the guides count is 29, not "25+". Buildings (30) and
dining commons (4) were already right.

### Known broken — start here

- **`--text-dark-*` / `--text-light-*` are still misnamed.** They mean "ink
  for a dark band" and "ink for a light band", but read as theme names, and
  `--text-dark-3` is defined in both `:root` and the homepage `.dark` block
  with opposite senses. The values are correct; the names invite the next
  bug. ~40 call sites.
- **Visual baselines still not generated.** `e2e/visual.spec.ts` has **zero**
  committed snapshots despite its docstring saying they are committed, so it
  passes by writing new ones. Generate them in CI's Linux container — macOS
  baselines will not match.
- **`grade_distributions` looks duplicated.** 206,422 rows over 10,498
  distinct courses, and sampling returns identical (course, quarter,
  total_students, avg_gpa) pairs twice. Nothing user-facing is wrong — the
  app reads distributions per course — but any row count taken from that
  table is roughly double what it should be. The iOS repo owns the schema.
- `SUPABASE_ACCESS_TOKEN` / `SUPABASE_PROJECT_ID` repo secrets are still
  unset, so CI's schema-drift job **skips** rather than fails.

## [2026-09-16] — Finish the repaint, and make the guard that was supposed to catch it actually run

The previous entry closed with a "Known broken" list and a contrast suite
reporting **8 passed / 6 failed**. That figure was wrong, and the reason it
was wrong is the most important thing in this entry.

### The suite was measuring a dev server

`playwright.config.ts` pointed at `:3000` with `reuseExistingServer`, so run
by hand it silently adopted whatever `next dev` was already running. Turbopack
serves the Tailwind layer as a ~2KB stub in dev: `@theme` is absent, so every
token falls back, `--font-inter` is undefined, and the entire marketing site
renders in **Times** with no brand colours at all. That is the page the suite
was grading. Nothing ran it in CI either.

Pointed at a production build, the same commit had **56** failing pairings,
not 6 — including five where text was painted the exact colour of its own
background. The config now uses a dedicated port it always builds and starts
itself, and `ci.yml` runs it.

Two further blind spots, both of which had been hiding real faults:

- **Scroll-reveal.** The marketing pages enter at `opacity: 0` until an
  observer adds `.on`. `visible()` correctly refuses to measure a transparent
  element, so everything below the fold on the homepage was never measured —
  on the page with the most content. Revealed, it had 27 more faults.
- **The reveal has a transition**, so a fast run sampled mid-fade and skipped
  elements a slow run caught. Two consecutive runs disagreed about a 4.34:1
  label. Animations are frozen before measuring now, so the set is the same
  every run.

Also excluded, deliberately: `aria-hidden` subtrees (not exposed to assistive
tech) and emoji-only leaves (an emoji paints from its own colour font, so
comparing `color` to the background reported a 🗓️ at 1.01:1).

### One systematic error behind most of the 56

Muted ink was picked against the **page ground** and then used on **cards**.
`ink-400` was 4.85:1 on the cream page and 4.42:1 on `cream-100`; at night
`ink-500` was 5.47:1 on the navy page and 3.82:1 on an elevated navy card.
Same story for `--text-dark-3` (0.40 alpha → 2.46:1) and `--text-light-3`
(0.44 → 3.6:1). Every ink step is now chosen against the worst surface it
lands on, and `globals.css` says so.

### The fill-vs-ink split had a missing third case

`--gold-ink` is gold deepened until it reads on **cream**. Put on a painted
navy band it runs 2.2–3.0:1, and it was on six of them. Added
`--color-gold-on-dark` (the fill, under a name that says where it belongs),
theme-invariant for the same reason `--on-accent` is: a navy band is navy in
both themes. `--gold-ink` itself was 4.49:1, not the 4.5 it claimed; now
`#7f6200`, 5.1:1.

The mirror of that bug: ink that flips on a plate that does not. 18 `bg-white`
literals left theme-aware ink stranded on a white plate at 1.1–2.6:1 at night
— all now `--panel-elevated`, which is the same `#ffffff` in light. The
`rare`/`epic` rarity badges put `gold-700` (which flips to `#FFD200`) on
`gold-100` (which does not): 1.3:1.

### The guard could not see the homepage

`scripts/check-brand.mjs` walked `.tsx/.css/.mdx`. The homepage body is
`content/home-body.html`, which it never opened — and which still held **34
literal colours**, among them `#F08A3C` and `#1E1410`, the retired
orange-500 and warm-black. They shipped on the homepage every day while the
guard reported the brand clean. It walks `.html` now, and the pocket is gone:
classmate avatars and map pins use the brand hues, the grade histogram is one
series in one colour instead of four retired ones, and the five guide tags are
one gold pill instead of five terracottas at 1.38:1.

### Repaint leftovers, now finished

- The retirement of the serif italic had been applied to `h1 em` and missed
  `.feat-hed em`, `.live-h em`, `.close-h em` and the guides watermark — the
  homepage was speaking in two voices. One voice now.
- `.brand-mark` was `linear-gradient(gold, gold)` — a flat colour written as a
  gradient — with cream ink on it. The wordmark's "L" was **1.1:1** in the
  header of every marketing page.
- `.section-dark` painted its navy with three stacked gradients and no
  `background-color`, breaking the "nothing is a gradient" rule and making the
  band invisible to anything resolving a ground by walking ancestors. That is
  where five 1:1 readings came from.

### Result

**0 failing pairings**, 14/14 green, three consecutive runs against a fresh
production build. `docs/brand-guidelines.md` — which described Space Grotesk,
Fraunces italic and an orange accent, none of which had been true since the
repaint — is rewritten against what the code does.

### Known broken — start here

*Struck entries were fixed on 19 September; see the entry above. The rest
still stand.*

- ~~**`npm run lint` exits 1**~~
- ~~**The `seo` workflow has failed on every run since 9 August.**~~ — it had
  not, in fact, been noticed until this list was written; it then turned out
  to share a cause with the contrast job.
- **`--text-dark-*` / `--text-light-*` are still misnamed.** They mean "ink
  for a dark band" and "ink for a light band", but read as theme names, and
  `--text-dark-3` is now defined in both `:root` and the homepage `.dark`
  block with opposite senses. The values are correct; the names invite the
  next bug. ~40 call sites.
- ~~**Status colours are not in the system.**~~ `/admin` used stock Tailwind
  `emerald`/`rose`/`sky`/`stone` across 56 call sites. Replaced with measured
  semantic tokens.
- **Visual baselines still not generated.** `e2e/visual.spec.ts` has **zero**
  committed snapshots despite its docstring saying they are committed, so it
  passes by writing new ones. Generate them in CI's Linux container — macOS
  baselines will not match.
- `SUPABASE_ACCESS_TOKEN` / `SUPABASE_PROJECT_ID` repo secrets are still
  unset, so CI's schema-drift job **skips** rather than fails.

## [2026-09-15] — Align the site to the app's navy / cream / gold, and build the guards that keep it there

Repainted LagoonWeb onto the iOS app's 2026-09 system (navy `#001E30`,
cream `#F4F1EA`, gold `#FFD200`) and, because three separate colour
sweeps shipped visibly-wrong output during this work, added two
mechanisms that catch the two different ways it went wrong.

**Status: the repaint is NOT finished.** Tokens are correct; the
homepage composition is not. See "Known broken" below before continuing.

### The single root cause, stated once

Almost every fault this session was the same shape: *a brand colour placed
too close to, or blended into, the surface it sits on.* Gold is a **fill**,
not a text colour — `#FFD200` on cream is 1.3:1. That produced the
fill-vs-ink token split: `--color-on-accent` (navy ink for text on a
painted gold plate) and `--color-gold-ink` (`#8A6A00`, gold you can
actually read on cream).

### Colour is now sourced once

- `app/globals.css` `@theme static` is the only place a colour is
  defined: gold / navy / cream / ink scales, `--color-panel`,
  `--color-on-accent`, `--chart-1..5` + `--chart-other`/`--chart-grid`,
  `--level-1..6`.
- `public/site.css` had **four** token blocks; merged to two (`:root`
  and `.dark`), all 53 tokens repointed at `@theme`.
- `lib/campus-buildings.ts`: 6 hand-picked pin colours → one `PIN`.
- `lib/gamification/levels.ts`: a rainbow → a **sequential** gold ramp.
  Rank is ordinal, so it is one hue getting brighter, not six unrelated
  hues.
- Chart series are not the brand fills. `#FFD200` is 1.29:1 on cream and
  `#003A60` reads as grey, so the five hues were re-stepped and validated
  (lightness band, chroma floor, CVD ΔE, normal-vision floor, contrast).
  Dark is a **selected** set, not a flip — the light steps leave violet at
  2.77:1 on navy.

### Two guards, because a linter cannot see this class of bug

`scripts/check-brand.mjs` fails the build on raw colour outside `@theme`,
and now also enforces three structural invariants learned the hard way:

1. **Literal fallbacks must not drift.** Every `var(--color-x, #hex)` in
   site.css is checked against `@theme`.
2. **Token chains must resolve.** A token defined as `var(--itself)` is
   invalid CSS, so every consumer silently drops to its fallback. The
   guard now follows `var()` chains and fails on a loop or a dangling ref.
3. **Theme-invariant tokens may not reference flipping names.** A
   `:root` token that `.dark` does not override is the same colour day
   and night, so it must not be built from a name `globals.css` flips.

`e2e/contrast.spec.ts` (Playwright) measures *rendered* contrast on
`/`, `/guides`, `/company`, `/hub` in both themes. A linter cannot catch
a pairing of two perfectly legal tokens; this can.

### Bugs this actually caught — the reason the guards exist

- **`/guides` shipped rendering fully black.** Tailwind **tree-shakes
  `@theme` variables no utility references**. Marketing routes use
  site.css class names, so their chunk stripped the variables and every
  `var(--color-x)` resolved to nothing. `@theme static` did *not* fix it.
  Fixed with literal fallbacks + drift enforcement (guard 1).
- **The app shell was never repainted, while CI stayed green.** Renaming
  `@theme`'s `orange-*` → `gold-*` silently *detached* 168 utility classes
  onto Tailwind's **built-in** `--color-orange-*` palette. `/hub` stayed
  fully orange and nothing failed.
- **Three self-referential tokens** (`--color-navy-700`, `--color-navy-600`,
  `--color-panel-elevated`, each `var(--itself)`) made `--color-panel`
  invalid inside `.dark`. Every card at night fell through to the *light*
  fallback — cream cards under cream ink, 1.07:1. One defect, all four
  `glass-panel`/`resource-row` failures. Now guard 2.
- **`--ink-light` inverted at night.** Cream ink for dark bands, defined as
  `var(--color-cream-50)` — a name `.dark` flips to the navy ramp. Cream
  labels on navy became navy-on-navy on any route that kept the variable;
  marketing routes tree-shook it and the fallback masked it. Now guard 3.
- **A duplicate `.announce-close`** in the homepage band sat *later* in the
  file than the canonical rule and reintroduced white-on-gold (1.31:1).
  The announce bar is gold in **both** themes, so its tag, link and close
  now wear `--on-accent`, never `--ink-light`.

### Measurement bugs — recorded because they cost more than the real bugs

Contrast auditing produced false results three times before it produced a
true one. Anyone extending the suite should know:

1. Measuring in a **detached iframe** returned nonsense — readable nav at
   1.23:1.
2. **No visibility filter**, so a closed hamburger menu was audited.
3. The big one: `c.match(/[\d.]+/g)` parsed Tailwind v4's
   `oklab(0.958 0.0004 0.0098 / 0.8)` as near-black RGB. Every colour is
   now normalized through a 1×1 canvas with alpha compositing.

A fourth landed while writing *this* entry: auditing `.dark` declarations
against the **light** `@theme` values reported 11 mismatches, of which 9
were false — `globals.css` deliberately flips the `cream-*`/`ink-*` names
to the navy ramp inside `.dark`. **Compare a `.dark` rule against the
`.dark` table, never the light one.**

### Known broken — start here

- **The homepage composition, not its tokens.** Tokens resolve correctly
  (cream ground, navy ink). But the homepage band's `--text-dark-*` family
  means *"ink for the dark hero"*, and the repaint turned that hero cream.
  So `--text-dark-3` now paints 40%-navy ghosts on a light ground
  (`.stat-lbl` 2.47:1) and gold floats on near-white with no navy mass to
  anchor it. The page reads flat and cheap. **This is a composition
  problem — re-establish a navy band, or retire the `--text-dark-*`
  aliases; do not just raise the alphas.**
- **Contrast suite: 8 passed / 6 failed.** All six are `/`, `/guides`,
  `/company`. The `/guides` dark failures are fixed; what remains is the
  homepage issue above plus `.brand-mark` ("L", 1.04:1).
- **Decide before "fixing":** `.ps-*` is a 7–8px **mock phone screen** and
  `.ls-item` a deliberately-ghosted marquee. These are pictures of a UI,
  not UI. They likely want `aria-hidden` and an audit skip, not more
  contrast — inflating them will wreck the mock.
- **Visual baselines were never generated.** `e2e/visual.spec.ts` exists;
  run `npx playwright test --update-snapshots` *after* the homepage is
  fixed, or the baselines pin the broken look.
- **Playwright is not wired into `.github/workflows/ci.yml`** yet.
- `SUPABASE_ACCESS_TOKEN` / `SUPABASE_PROJECT_ID` repo secrets are unset,
  so CI's schema-drift job **skips** rather than fails.

### Near-miss worth keeping

`app/api/` does not exist, and the leaderboard cron was nearly documented
as 404ing. Route groups do not affect URLs — the handler is at
`app/(app)/api/cron/refresh-leaderboard`, returns 401 unauthenticated, and
its RPC is present. Verify a route by requesting it, not by reading paths.

## [2026-05-15] — Marketing → one React/MDX system

Retired the hand-crafted static-HTML marketing system. Every marketing
URL is now a statically-prerendered React route in one Next app, so the
nav/footer/design live in one place instead of 28 copied files.
Architecture Rule 5 ("don't JSX-ify marketing") is intentionally
retired (ONBOARDING updated).

### Structure
- Route groups: `app/(app)/` (live app, GA `G-5HY7LBXP8G`) and
  `app/(marketing)/` (marketing, GA **`G-2F8CTN4DNP`** — kept on its own
  stream deliberately). Root layout slimmed; default metadata split per
  group so the app's keywords/appleWebApp/OG no longer leak onto
  marketing pages.
- Guides: MDX in `content/guides/<slug>.mdx` (frontmatter-driven
  `GuideShell` + markdown body + `Callout`/`ArticleLinks`/`Faq`
  components) with a `<slug>.jsonld.json` sidecar emitted verbatim, so
  structured data is byte-identical regardless of shape (full/lean
  Article, FAQPage). Served by `app/(marketing)/[slug]`.
- Home (`/`), `/guides`, `/company`: RSC routes; bodies kept as trusted
  first-party markup for pixel parity, CSS folded into a HOMEPAGE band
  in `site.css`, the scroll-reveal + live-stats ported to a small
  client component.

### Tooling / safety
- `scripts/seo-snapshot.mjs` — captures title/meta/canonical/JSON-LD
  goldens and diffs live pages (entity- and root-slash-normalized,
  scans whole doc for JSON-LD). `scripts/content-check.mjs` — body-prose
  fidelity guard. `scripts/migrate-*.mjs` — the one-shot converters.
- Verified end to end: all 28 pages SEO-identical to the pre-migration
  goldens, all 25 guides content-faithful, `tsc` + `next build` green
  (44/44 static; `/`, `/guides`, `/company` prerendered, guides SSG).
  Lighthouse not run in this environment, but every marketing page is
  static with no added client JS beyond a tiny reveal/stats hook, so
  the zero-JS profile is preserved.

### Deleted
- All 28 `web/public/marketing/*.html` and the `next.config.ts`
  static-rewrite machinery. `site.css` / `lagoon-cta.js` / OG images
  stay (now the marketing stylesheet/scripts/assets).

### Fixed
- The `(marketing)` layout now loads `site.css` (React-19 precedence
  hoist) — without it the migrated guides rendered unstyled.

## [2026-05-15] — One design language across marketing + app

Closed the visible seam between the hand-crafted marketing pages and
the Next.js app now that they share `lagoonucsb.com`. Three separately
maintained visual systems (home.html's bespoke inline CSS, site.css for
the 25 guide pages, globals.css for the app) reconciled onto one
source-of-truth token set, documented in `docs/brand-guidelines.md`.

### Design tokens (Phase 1)
- site.css + home.html aligned to the app's cream/orange palette
  (page bg `#F2F1EF`→`#faf6ee`, ink, borders), shared dotted body
  texture, focus + selection styles.
- Gave the 25 light-only guide pages a `prefers-color-scheme: dark`
  variant matching home.html + the app's `.dark` palette — a dark-OS
  user no longer gets dark home/app but light guides.

### Shared chrome (Phase 2)
- Marketing header now matches the app navbar: gradient amber→orange
  "L" tile, ink wordmark + uppercase overline, orange "Get the App"
  pill, 64px height, cream-50/85 backdrop (site.css + home.html).
- Marketing footer moved off the near-black strip onto the unified
  cream surface with matching brand tile + orange CTA; tokenized for
  dark mode.
- Recolored the injected related-guides / updated-date blocks in all
  25 guides from the old UCSB-navy palette to shared CSS vars.
- footer.tsx: fixed the dead `app.lagoonucsb.com/captains` link.

### Professionalism (Phase 3)
- Unified button language onto the app's solid-orange pill; card
  radius normalized to 1.25rem; every leftover cold-blue gradient in
  site.css recolored warm; nav CTA no longer wraps on mobile.

### SEO (Phase 4)
- Added Twitter cards + BreadcrumbList JSON-LD to the 9 pages built
  from an older template (og:image dims too); all JSON-LD validated.
- sitemap.ts: dropped `/login` (robots.ts disallows it) so the
  sitemap and robots no longer disagree.

Verified: `tsc --noEmit` clean, `next build` passes (16/16), and the
marketing ⟷ app surfaces spot-checked in light and dark.

## [2026-05-15] — Mission Control: feedback, growth analytics, handbook

Turned `/admin` into a real internal ops portal, modeled on how Linear /
Vercel / Raycast run their internal dashboards.

### Feedback system (new)
- `feedback` table (migration `20260515120000_feedback.sql`) — kind/status
  workflow, pin, admin notes, RLS anon-insert only.
- Floating **"Feedback"** widget on every Next.js route (`FeedbackWidget`):
  kind picker (idea/bug/praise/question), message, optional email, honeypot,
  success state. The pattern every leading app ships.
- `POST /api/feedback` intake (validation, honeypot, audit log, best-effort
  insert, never 500s on the user).
- `/admin/feedback` triage inbox: status filter chips, kind badges, pin to
  top, mailto reply, `PATCH /api/admin/feedback/[id]`.

### Growth analytics (new, real data)
- `/admin` now leads with a **Growth** section sourced from `user_profiles`:
  total users, new in 7d/30d, onboarding-completion %, referred-signup %,
  and a 14-day new-signup chart.
- Feedback summary card (open count, by-kind, recent 4) in the sidebar.

### Team onboarding (new)
- `ONBOARDING.md` at repo root — zero-to-shipping doc (architecture, env
  vars, deploy, migration process, growth model, first-week checklist).
- `/admin/handbook` renders it in-app via a dependency-free Markdown
  renderer (`lib/mini-markdown.tsx`). Bundled into the lambda via
  `outputFileTracingIncludes`.

### Admin bar + nav
- Admin bar gains a live **New feedback** counter (pulses when > 0) and
  Feedback / Handbook quick links.
- `/admin` header gains Feedback (with unread badge) + Handbook buttons.

### Fixes
- Marketing homepage links (Live data / map / stats / brand) were still
  hardcoded to `app.lagoonucsb.com`, breaking now that it's one project.
  Rewritten to relative paths (`/stats`, `/map`, `/hub`, `/api/public/stats`).
  Removed now-dead cross-origin preconnect hints.

## [2026-05-15] — Site consolidation: one project, one domain

Merged the previously-separate marketing site (lagoonucsb.com — static HTML
in repo root) and the Next.js web app (app.lagoonucsb.com — `web/`) into a
single deployable.

### What changed
- Moved all 27 hand-crafted marketing pages into `web/public/marketing/` as
  flat `<slug>.html` files. Hand-crafted CSS/structured-data preserved
  verbatim — no JSX port. Served via Next.js rewrites in `web/next.config.ts`.
- Moved `site.css`, `lagoon-cta.js`, `og-card.png`, `og-card.svg`,
  `logo-amber.svg`, `llms.txt` into `web/public/` so root-relative asset
  paths resolve unchanged.
- Moved the live dashboard (formerly `/`) to `/hub`. Root path now serves
  the marketing homepage via a rewrite.
- Added `Hub` link to the navbar so signed-in users can reach the dashboard.
- Sitemap + robots updated: canonical host is now `lagoonucsb.com` (not
  the subdomain). Sitemap includes all 27 marketing slugs + interactive
  routes.
- `metadataBase`, OG URLs, Apple Smart Banner `app-argument` all point at
  `lagoonucsb.com`.

### Deleted
- 27 directory-style marketing pages from repo root.
- Root-level `site.css`, `og-card.*`, `lagoon-cta.js`, `robots.txt`,
  `sitemap.xml`, `llms.txt`, `logo.svg`, `logo-amber.svg`.
- Root `vercel.json` (was for the old marketing-only Vercel project).
- Root `package.json` / `package-lock.json` (were empty stubs).

### Required follow-up
- In Vercel: add `lagoonucsb.com` (and `www.lagoonucsb.com`) as production
  domain aliases on the **app** project. Remove them from the old marketing
  project, then delete that project.
- Once the alias swap propagates (~minutes), the old marketing-project
  redirects to `app.lagoonucsb.com` are no longer needed (they'd be
  unreachable anyway since the marketing project is gone).
- `app.lagoonucsb.com` can either stay as a permanent alias (recommended
  for backward compatibility with already-shared links) or be retired.

## [2026-05-14] — Growth funnel + captain program

### Marketing site (lagoonucsb.com)
- **OG previews fixed** — `og-card.png` (1200×630) replaces the SVG that was breaking
  iMessage/Slack/Discord/Twitter previews across the homepage and 25 guide pages.
  Added `og:image:width/height` and refreshed the JSON-LD image references.
- **Apple Smart Banner** (`<meta name="apple-itunes-app">`) on every page —
  iOS Safari shows the native INSTALL/OPEN bar over the site.
- **Sticky CTA + GA4 conversion tracking** (`lagoon-cta.js`) auto-loads on every
  page. Tracks `app_store_click` with a `cta_source` attribution dimension
  (nav, hero, features, dl-badge, footer, sticky-guide, related-guides…),
  plus `scroll_depth`, `form_submit`, `sticky_cta_shown/dismiss`, and a `conversion`
  event for GA4 key-event configuration.
- **Internal-linking pass** — "Related guides" block injected into all 25 UCSB
  guide pages, picking 5 contextual siblings via topic clusters
  (`scripts/add-related-guides.py`, idempotent).
- **Freshness signal** — visible "Updated: May 2026" stamp + `dateModified` JSON-LD
  Article schema on every guide (`scripts/add-updated-date.py`, idempotent).
- **Outreach playbook** — `outreach-templates.md` adds ready-to-send copy for
  Daily Nexus pitch, IG captain DM (short/long), r/UCSB seeding post, 4-email
  waitlist nurture sequence, 10 TikTok hooks, 4 Meta ad creative briefs.

### Web app (app.lagoonucsb.com)
- **Design polish**:
  - Navbar: real gradient logo mark + stacked wordmark; scroll-aware shadow;
    proper mobile hamburger drawer; "Get the App" now drives to the App Store.
  - Footer: tinted CTA strip + 4-column link grid w/ cross-links to marketing
    guides; live-status row in the legal bar.
  - Homepage hero CTA → App Store with attribution; closing band adds a
    "Become a captain" secondary CTA.
- **Captain (ambassador) program** — new `/captains` landing page:
  hero + 6-perk grid + 3-step "how it works" + "you're probably a captain if…"
  section + 60-second application form + 5-question FAQ.
- **Referral attribution** — new `/r/[code]` route sets a 60-day `lagoon_ref`
  cookie and 302s to the App Store. `?noredirect=1` renders a SEO-indexable
  landing page that credits the captain by name.
- **Admin** — new gated `/admin/captains` dashboard:
  filterable list, status mutation buttons (Review / Accept / Reject / Archive),
  attribution chips, Instagram & email shortcuts. Gated by `ADMIN_EMAILS`
  env var + Supabase magic-link auth.
- **API** — `POST /api/captains` (form intake, validation, honeypot, cookie
  attribution, audit logging) and `PATCH /api/admin/captains/[id]` (admin-only
  status updates).
- **Parity** — Apple Smart Banner, GA4 conversion events, scroll-depth tracking,
  and referral cookie persistence now match the marketing site.
- **Assets** — `public/og.png`, `public/icon.png`, `public/apple-icon.png`,
  `public/logo.svg` filled in (the directory was empty before).

### Database
- New migration `web/supabase/migrations/20260514220000_captain_applications.sql`:
  `captain_applications` table with RLS (anon INSERT only), email regex check,
  status enum check, unique `lower(email)` index, status+timestamp index for
  the admin list, and a partial index on `referral_code` for measuring captain
  attribution. Trigger auto-stamps `reviewed_at` on first status change.

### Required follow-up
- Run `cd web && supabase link --project-ref <ref> && supabase db push` to apply
  migration 0004 to the production Supabase project, then `npm run db:types`.
- Set `ADMIN_EMAILS` env var in Vercel (comma-separated) to access `/admin/captains`.
- In GA4 → Admin → Events, mark `app_store_click` as a Key event.

---

## [2026-03-31] — Warm Editorial Redesign

### Summary
Full visual and copy overhaul to match the current iOS app design direction: warmer surfaces, editorial typography, and expanded feature storytelling.

### Design System
- **New palette**: Warm charcoal backgrounds (`#0b0906`), cream text (`#ede3d0`), terracotta (`#c4572a`), ochre (`#c98b2a`) — replacing the previous cold dark-blue SaaS palette
- **Typography**: `DM Serif Display` for all headings (h1/h2/h3) + `Manrope` for UI/body — creates warm editorial authority
- **Texture**: Subtle CSS SVG noise layer over the entire page for a paper/canvas feel
- **Removed**: All `output/*.png` app screenshots (low quality, not representative of current design)
- **Phone mockups**: Fully CSS-only, warm-themed screens (no images required)

### New Sections
- **Widgets section**: Shows an iPhone home screen with a Lagoon schedule widget, copy about lock screen utility
- **Native News reading section**: Shows the editorial Daily Nexus reading experience with serif-forward article cards, copy emphasizing it's no longer a web link
- **Social / Compare Schedules**: Updated share card with warm ochre/terracotta tones replacing the cold indigo palette

### Copy Updates
- Hero H1: "Campus life, *beautifully yours.*" (one clear emotional promise)
- Hero subtext: references GOLD, Carrillo, Storke Plaza, Daily Nexus by name
- All feature card descriptions are UCSB-specific (HSSB, De La Guerra, Phelps, Campbell Hall, etc.)
- CTA: "Try Lagoon on TestFlight." — direct, confident, action-oriented
- Marquee updated: added Widgets + Friends & Share Cards
- Stats: 37k Gauchos, 4 dining halls, 200+ events/month, 1 app

### Conversion
- All CTAs point to `https://testflight.apple.com/join/hfmrM9K7` (public beta)
- Nav CTA is now a clickable link to TestFlight (was just a badge)
- Trust chips below hero actions: "Public beta · available now", "Native iPhone app", "iOS 17+", "Free to join"

### Product Story Additions
- Schedule section now mentions widgets explicitly in card copy
- Daily Nexus described as "native reading experience" not a feed/link dump
- Campus Happenings renamed from "Campus Events" to match app language
- Social/Friends features labeled "Coming soon" to set accurate expectations

---

## [2026-03-30] — UCSB Copy Pass + Social Section

### Added
- Social "Compare Schedules" section with CSS share card mockup
- All feature card descriptions updated with UCSB-specific location names
- Stats updated to real UCSB scale: 37k Gauchos, 200+ events/month
- Marquee updated with Widgets and Friends items

---

## [2026-03-28] — Initial Site Build

### Added
- Full landing page: hero, marquee, features bento, stats, highlight, CTA, footer
- CSS-only phone mockups (Home, Dining, Schedule screens)
- Fonts: Sora + Manrope
- TestFlight link in nav and CTA
- Scroll reveal animations
- Mobile responsive layout
- `vercel.json` with `cleanUrls: true`
