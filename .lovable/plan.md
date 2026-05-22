## Goal

A polished, frontend-only UI for an African-focused mineral intelligence platform: GIS map of mineral sites, news (video feed + AI-generated article briefs), with demo login and a freemium/paid tier badge. All data mocked. Mock auth via localStorage — no backend.

## Design Direction — "Earthen Pro"

- Palette (oklch tokens in `src/styles.css`):
  - `--background` deep earth black `#0f1410`
  - `--card` `#1a2018`
  - `--primary` malachite green `#2f9e6b`
  - `--accent` ochre/copper `#c98a3c`
  - `--muted-foreground` warm stone gray
- Typography: Space Grotesk (headings) + Inter (body) via Google Fonts.
- Density: data-dense, mission-control feel (inspired by reference 3), but refined cards (inspired by 1 & 2). Thin borders, subtle inner glow on active items, monospaced numerals for stats.
- Components: shadcn/ui (already installed) + lucide-react icons. Skeleton loaders from `src/components/ui/skeleton.tsx` shown for ~800ms on initial mount of each panel to demo loading states.

## Routes (TanStack Start, file-based)

```
src/routes/
  __root.tsx          (existing — add fonts, providers)
  index.tsx           Landing page (hero + features + pricing tiers + CTA)
  login.tsx           Demo sign in
  signup.tsx          Demo sign up
  _authenticated.tsx  Pathless layout: checks mock auth, redirects to /login
  _authenticated/dashboard.tsx   Main workspace
```

A small `useAuth` hook reads/writes `{ email, tier: 'free' | 'pro' }` to localStorage. `_authenticated.tsx` `beforeLoad` redirects to `/login` if absent.

## Dashboard Layout

```text
┌─────────────────────────────────────────────────────────────┐
│ Topbar: logo · search · tier badge · upgrade · user menu    │
├──────┬──────────────────────────────────────┬───────────────┤
│ Side │                                      │  News Rail    │
│ nav  │       MapLibre GIS Panel             │  ┌─────────┐  │
│ icons│       (mineral sites, filters,       │  │ Video   │  │
│      │        legend, layer toggles)        │  │ feed    │  │
│      │                                      │  ├─────────┤  │
│      │                                      │  │ AI Brief│  │
│      │                                      │  │ cards   │  │
│      ├──────────────────────────────────────┤  │ (mocked)│  │
│      │ Bottom strip: selected-site detail   │  └─────────┘  │
│      │ (commodity, grade, operator, news)   │               │
└──────┴──────────────────────────────────────┴───────────────┘
```

### Panels

1. **Sidebar (collapsible, shadcn sidebar)** — icons for Dashboard, Sites, News, Reports (locked w/ Pro badge), Settings.
2. **Map panel** — MapLibre GL with free Carto dark-matter tiles, centered on Africa. ~25 mocked mineral sites (gold, copper, cobalt, lithium, bauxite, iron ore, diamonds, rare earths) across DRC, Zambia, SA, Ghana, Mali, Namibia, Guinea, Zimbabwe, Tanzania. Color-coded markers by commodity. Click marker → bottom strip + flies to location. Top-left: commodity filter chips + search. Bottom-left: legend.
3. **News rail (right column, tabs)**
   - **Video feed tab**: vertical card list, each with thumbnail, title, source, duration, play overlay. Clicking opens a `Dialog` with an `<video>` placeholder.
   - **AI Briefs tab**: cards labeled "AI Summary" with ochre accent, 3–4 bullet TL;DR per article, source link, timestamp. Pro-only briefs are blurred with an "Upgrade to Pro" overlay when tier=free.
4. **Site detail strip** — appears when a marker is selected: commodity, est. reserves, operator, country, related news count, mini sparkline of price (mocked).
5. **Tier UX** — header shows `Free` badge with "Upgrade" button → opens pricing dialog (Free / Pro $49 / Enterprise). Clicking "Upgrade" in demo just flips localStorage tier to `pro`, removes blurs, unlocks Reports nav item.

### Skeleton loaders

Each panel mounts with an 800ms simulated load via `useEffect` + `setTimeout`, showing shadcn `Skeleton` placeholders shaped like the final content (map = full block, news cards = stacked rows, detail strip = bars).

## Mock data

`src/data/sites.ts` — array of mineral sites `{ id, name, country, commodity, lat, lng, operator, reservesT, grade, status }`.
`src/data/news.ts` — articles `{ id, title, source, publishedAt, country, commodity, summary: string[], videoThumb, durationSec, proOnly }`.

## Dependencies to add

- `maplibre-gl` + types
- Google Fonts via `<link>` in `__root.tsx` head

(shadcn/ui, lucide-react, tanstack already present.)

## File list

New:
- `src/hooks/use-auth.ts`
- `src/data/sites.ts`, `src/data/news.ts`, `src/data/commodities.ts`
- `src/routes/login.tsx`, `src/routes/signup.tsx`
- `src/routes/_authenticated.tsx`, `src/routes/_authenticated/dashboard.tsx`
- `src/components/dashboard/AppSidebar.tsx`
- `src/components/dashboard/Topbar.tsx`
- `src/components/dashboard/MapPanel.tsx`
- `src/components/dashboard/NewsRail.tsx` (with VideoFeed + AIBriefs subtabs)
- `src/components/dashboard/SiteDetailStrip.tsx`
- `src/components/dashboard/UpgradeDialog.tsx`
- `src/components/skeletons/*` (MapSkeleton, NewsSkeleton, DetailSkeleton)

Modified:
- `src/styles.css` — Earthen Pro tokens + maplibre CSS import
- `src/routes/index.tsx` — replace placeholder with landing page
- `src/routes/__root.tsx` — fonts + meta

## Out of scope (this pass)

- Real backend, real AI calls, real payments, real news ingestion.
- Reports page contents (just a locked nav item).
- Password reset flow (demo auth only).
