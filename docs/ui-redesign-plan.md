# Sin Fronteras – UI redesign plan

Same approach as vic-website (PR liornz/vic-website#16): Tailwind v4 + shadcn, top bar instead of the MUI drawer, SCSS removed, a11y pass. The structure here mirrors vic-website (`[lng]` routes, gray-matter data, i18next, Serwist), so most layout pieces port over directly.

## Audit findings

**Layout / nav**
- MUI permanent drawer (240px) on desktop. It eats about 20% of the width and repeats every country, plus an AppBar that only holds the logo. On mobile there's a hamburger + MUI drawer. `@mui/*` + `@emotion/*` are only used by `sideDrawer.tsx` and `footer.tsx`.
- Footer is offset by `drawerWidth` and shows a hard-coded "©2021". The newsletter form is in the footer.
- `globals.css` still has the create-next-app gradient and a dark-mode rule. `preflight.css`, `styles/globals.scss` and the `_variables.scss` stack are all loaded. `viewport.maximumScale: 1` blocks pinch-zoom (a11y).
- All components live in `src/old_components/*` with SCSS modules.

**Home**
- Header video is a 78 MB folder (webm/mp4, autoplay). The poster is a different image. It ignores prefers-reduced-motion.
- "About me" is one big justified paragraph (rivers of white space on mobile) stored in `common.json` (`metext`).
- The country tiles are full-width stacked images with flags. They're huge, so you need many screens to scroll past six countries.
- Featured chapters open a modal player (`react-youtube`) with no close button, no Esc key, no focus trap and size computed once from `window.innerWidth`.

**Country page**
- Glassy cards over a blurred background image. The text sits under the image in a separate box, so the hit area and visual hierarchy are unclear. Titles repeat the country ("Bangkok - Thailand").

**Episode (site) page**
- Title and subtitle are grey italic. The YouTube iframe loads eagerly (about 1 MB+ of JS per page, which hurts LCP) and uses youtube.com rather than youtube-nocookie.
- "About this video" text and the map are in two boxes. On mobile the map stacks below a long text.
- No breadcrumb, no previous/next episode, no "more from this country".
- Comment form + list are grey boxes with an unstyled submit button. Comments show no date.

**Bug (live in prod)**
- The `src/proxy.ts` matcher redirects `/icon.png`, `/apple-icon.png`, `/robots.txt` and the OG/Twitter images to `/{lng}/…` → 404. It's the same bug fixed in vic-website. Fix first, as its own small PR.

**Other pages**
- Shop: "under construction" placeholder, linked from the main nav.
- Contact: small grey form box (same pattern vic-website had).
- 404, error and offline pages are basic.
- Toasts use react-toastify.

## Phases

### Phase 0 – Foundation
1. Add Tailwind v4 + `@tailwindcss/postcss` + `tw-animate-css`, `components.json`, `cn()`. Port vic-website's `globals.css` tokens and replace `preflight.css`.
2. Theme tokens: Sin Fronteras orange `--brand` (#f79523) plus near-black surfaces (see question 1).
3. Fonts via `next/font`: a display font for headings + Inter (or keep Lato) for body.
4. Port shadcn `button`, `sheet`, `navigation-menu`, `input`, `textarea`, `label`, `sonner`, `dialog` from vic-website.
5. Remove `maximumScale`, the dark-mode rule and the gradient.

### Phase 1 – Nav + footer (remove MUI)
1. `site-header.tsx` ported from vic-website: fixed top bar, logo on the left. A Destinations dropdown with country thumbnails + flags and "All destinations", then Contact, Shop (or hidden), and a language pill. Hides on scroll down, transparent over the home video and episode heroes.
2. Mobile: a Sheet with large links, a 2-column country grid with flags, language pill and socials.
3. New footer (no drawer offset; dynamic year), with logo, nav, socials and the newsletter form restyled with shadcn inputs + sonner.
4. Remove `@mui/*`, `@emotion/*` and `sideDrawer.tsx`.

### Phase 2 – Video experience (the core of the blog)
1. **Lite YouTube facade** for every embed: show the poster image + play button and load the `youtube-nocookie` iframe only on click. This is the biggest performance win.
2. **Episode page redesign:**
   - A cinematic hero video at full content width, with a breadcrumb (Destinations › Thailand) and a display-font title/subtitle (no grey italics).
   - Two columns on desktop: the description (prose, max-width 68ch), plus a sticky side panel with the map, country flag and "Watch on YouTube".
   - Previous/next episode within the country + a "More from Thailand" card strip.
3. **Video modal** (home featured + cards): a shadcn Dialog with the facade inside, an aspect-video box, Esc/close button, focus trap, and autoplay on open. Remove `react-youtube`.
4. **Map:** keep the AdvancedMarker map. Lazy-load it when scrolled into view and match it to the theme (rounded card).

### Phase 3 – Pages
1. **Home:**
   - Hero video with a reduced-motion check, a matching poster and a smaller encode (check the 78 MB).
   - Intro / About with the bio moved to `data/{en,es}/about.md`, a portrait and short paragraphs (no justify).
   - Country grid as compact image tiles (2–3 columns) with flag + episode count.
   - Featured episodes as video cards that open the modal.
2. **Destinations index + country page:**
   - Country hero image + flag + intro.
   - Episode card grid: thumbnail with play badge, title without the " - Thailand" suffix, subtitle.
   - One `ArtCard`-style component for countries and episodes.
3. **Comments:** card list with name, relative date (if stored; see question 4) and avatar initials. Form uses shadcn inputs, inline validation and sonner. Keep the honeypot + zod actions.
4. **Contact:** the vic-website two-column layout (intro + email/socials | form). Keep the `onSubmit` + `useTransition` pattern.
5. **Shop:** see question 3.
6. **404 / error / offline:** port `StatusMessage`.
7. Move `old_components` → `components`, delete all SCSS modules, `styles/`, `sass` and `react-toastify`.

### Phase 4 – Verify
1. Browser check at 375/768/1280, en + es, every page type.
2. Keyboard + screen-reader pass: skip link, menu, video modal, comments form.
3. `pnpm lint`, `pnpm build`, and Lighthouse before/after (LCP should drop a lot once the facade is in).

Suggested PRs: Phase 0+1 → PR1, Phase 2 → PR2, Phase 3 split per page, Phase 4 fixes.

## Decisions (2026-12-02)
- Theme: **dark cinematic**. Near-black surfaces, orange `--brand` (#f79523) accent, video-first. The logo stays as it is (orange on black).
- Fonts: **Inter** body + bold condensed sans display for headings (Oswald-style; pick in Phase 0).
- Shop: **hidden from nav/footer**. The route stays as a nicer "coming soon" page.
- Comments: already store `date` → show relative dates.
- Tailwind v4 + shadcn re-added (reverses the earlier "drop Tailwind").
- Home video: re-encode smaller + matching poster; static poster when reduced-motion is on.
- About: bio moves to `data/{en,es}/about.md`.
