# Adriano Amato — Game Developer Portfolio

A one-page portfolio for **Adriano Amato**, a game developer based in Ascea, Campania (Italy). Hand-written HTML, CSS, and vanilla JavaScript — no framework, no build step, no package manager.

The page includes a particle-backed hero, a player-card HUD, nine filterable work entries, keyboard-accessible case-study dialogs with source excerpts, a scroll-spy navigation, expandable technical notes, and a copy-to-clipboard contact action.

![Portfolio social preview](assets/img/og-card.png)

> **Content sources:** the profile, roles, and links come from Adriano's public LinkedIn profile and GitHub account. Project descriptions combine his own notes with the public store or project pages linked from each card. The longer write-ups and code excerpts were checked against the linked personal repositories; no studio code is quoted. Nothing on the page claims a metric, award, or employer that is not publicly verifiable. See [Known gaps](#known-gaps).

---

## Preview locally

The site works by opening `index.html` directly. For the most accurate preview (and to avoid browser restrictions on local files), run a small static server from the project root:

```bash
# Python 3
python -m http.server 5173

# or Node.js
npx serve .
```

Then open <http://localhost:5173>.

There is no install, compile, or watch step. Edit a file, refresh the browser.

---

## What is on the page

| Section | Contents |
| --- | --- |
| Hero | Headline, short bio, three stats, and a player card with current role and primary engines. |
| Work | Nine entries with covers, tags, dates, and a type filter. |
| About | Bio, player-sigil portrait card, short timeline, and grouped skills. |
| Notes | Seven technical notes adapted from the Tower of Color, BBall Shootout and Clumsy Spaceships READMEs. |
| Contact | Email, copy-email button, location/availability, GitHub and LinkedIn. |

### Work entries

| Entry | Type | Link |
| --- | --- | --- |
| Gladiator Imperium | Studio — Spicy Sparks, iOS (2025) | [App Store](https://apps.apple.com/app/gladiator-imperium/id6745550481) |
| Battle Rivals | Studio — Miniclip (2023–24) | [LinkedIn](https://www.linkedin.com/in/adrianoloved) |
| Golf Strike | Studio — Miniclip (2022–24) | [Google Play](https://play.google.com/store/apps/details?id=games.onebutton.golfstrike) |
| Baseball Home Run | Studio — Miniclip (2022–24) | [Launch trailer](https://www.youtube.com/watch?v=YI7q1x0HCAM) |
| Golf Battle | Studio — Miniclip (2022–24) | [Google Play](https://play.google.com/store/apps/details?id=games.onebutton.golfbattle) |
| BBall Shootout | Personal — Android (2025) | Case study → [Google Play](https://play.google.com/store/apps/details?id=com.AdrLVD.BBallShootout) |
| Clumsy Spaceships | Personal prototype — Unity/HTML5 | Case study → [itch.io](https://adrianolvd.itch.io/clumbsy-spaceships) |
| Tower of Color | Personal (2023) | Case study → [ToC](https://github.com/Adriano-Amato/ToC) |
| MedQueue | University (2020–21) | Case study → [FRAA](https://github.com/Adriano-Amato/FRAA) |

The studio entries combine Adriano's own project notes with the public store pages. The LinkedIn project list is included — **Gladiator Imperium**, **Battle Rivals** and **MedQueue** — while **Sus Platformer** (May 2021) is deliberately excluded. **Golf Strike**, **Baseball Home Run** and **Golf Battle** are Miniclip titles; their 2022–24 labels use the Miniclip tenure window (Nov 2022 – Mar 2024) because per-project dates were not supplied. BBall Shootout's 2025 label comes from the Play listing's last update. Clumsy Spaceships has no public date, so its badge says **Prototype** instead of guessing a year.

BBall Shootout and Clumsy Spaceships open case-study dialogs with code notes drawn from their repositories. Their source repositories (`BBall`, `SpaceGame`) were public when the excerpts were captured but are expected to go private, so those cards link to the playable build and deliberately omit a repository URL. The published snippets stay on the page; only the repository links would break, and none are shown.

Battle Rivals was sunset by Miniclip on 11 March 2026 and its store listing is gone, so the card points at LinkedIn. Baseball Home Run was sunset in October 2024, so it links to the launch trailer. Gladiator Imperium's App Store listing is live; the card uses its May 2025 release and the public June 2025 end date. MedQueue is dated 2020–21 because the repository was created in October 2020 and last updated in June 2021.

The studio cards deliberately avoid case-study dialogs: the public detail covers the games and dates, not team sizes or individual outcomes, and the page does not invent them.

Filters are driven by the `data-status` attribute on each card (`studio`, `personal`, `university`). Counts are duplicated in the filter labels and the section aside, so update all three places when the list changes. MedQueue uses the `project--wide` modifier so the final row spans the full grid.

---

## Editing the content

### Identity and copy

Most content lives in [`index.html`](index.html):

- `<head>` — title, description, Open Graph/Twitter metadata, canonical URL, theme color, JSON-LD `Person`.
- Header — name, role, navigation.
- Hero — status pill, headline, intro, stats, player card, current-role block.
- Work — card titles, summaries, tags, dates, and the filter counts.
- About — bio, portrait card, timeline, skill groups.
- Notes — note titles, bodies, tags, and source labels.
- Contact — availability, email, social links.
- Footer — copyright name and note.

### Case studies

Detailed content for the four case-study projects lives in the `projects` object in [`assets/js/main.js`](assets/js/main.js). Each of those projects appears **twice**:

1. A summary card in `index.html` (title, description, tags, cover).
2. An entry in the `projects` object (long description, facts, highlights, tools, links, optional code notes, `devlog` flag).

Keep the `data-project` values and the object keys in sync. A project with `devlog: true` shows the “Read the notes” button; Tower of Color, BBall Shootout and Clumsy Spaceships set it. `url` adds “View repository”, while `build` adds a store or itch.io button. The four case-study cards use a `<button data-open-project>` hit area instead of a whole-card link. The two playable personal projects also carry a direct `.project-ext` link in the card meta row, layered above that hit area (`z-index: 4` vs `3`) so the store page is one click away without opening the dialog.

### Code notes

`code` is an array of `{ path, label, language, note, snippet }` entries rendered inside the dialog as `<figure>` blocks. `label` is the short tag on the right of the file path and falls back to `language`. `codeIntro` is an optional paragraph above them. Both are optional; Tower of Color and MedQueue have no code notes.

Snippets are inserted with `textContent`, so angle brackets and quotes in code are safe. Each `<pre>` is focusable (`tabindex="0"`, `role="region"`) and scrolls horizontally on narrow screens, so long lines never widen the page.

- **BBall Shootout** — `Assets/Scripts/GameLogic/BallisticSolver.cs`, `SwipeScriptD.cs`, `Score.cs` and `UnlockSkins.cs` from `Adriano-Amato/BBall`.
- **Clumsy Spaceships** — `Assets/Scripts/Player/Movement.cs`, `Assets/Scripts/Enemy/EnemyMove.cs`, `Assets/Scripts/Player/Death.cs` and the unused `Assets/Scripts/Enemy/EnemyAI.cs` prototype from `Adriano-Amato/SpaceGame`.

Both repositories also contain third-party packages (the A* Pathfinding Project, LeanTween, Google Play Games). Only project-owned scripts are quoted, and the page credits the A* package rather than presenting the search algorithm as original work. The Clumsy Spaceships dialog labels `EnemyAI` as the A* prototype; `Movement`, `EnemyMove` and `Death` are the controllers used by the playable build. No studio code is quoted.

The contact address used by the “Ask me about it” button is read from the `data-copy-email` attribute on the copy button, so updating that attribute and the visible `mailto:` link is enough.

### Visual design

Design tokens are at the top of [`assets/css/styles.css`](assets/css/styles.css):

```css
:root {
  --bg: #0b0908;
  --surface: #151110;
  --text: #f6f0e9;
  --muted: #a99f96;
  --accent: #ff8a3d;
  --teal: #5eead4;
  --font-display: "Space Grotesk", "Segoe UI", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;
}
```

The palette is warm orange over near-black, with teal and cream as secondary accents. The site is intentionally dark-only. Fonts load from Google Fonts with system fallbacks, so an offline or blocked request degrades gracefully. To remove the third-party request entirely, download the two font families and replace the Google Fonts `<link>` in `index.html` with local `@font-face` rules.

### Artwork

All artwork is local and in [`assets/img/`](assets/img/):

- `avatar.svg` — geometric “A” sigil in an orbit ring, used in the hero and About card. It is a monogram, not a photograph.
- `cover-gladiator-imperium.svg`, `cover-battle-rivals.svg`, `cover-golf-strike.svg`, `cover-baseball-home-run.svg`, `cover-golf-battle.svg`, `cover-bball-shootout.svg`, `cover-clumsy-spaceships.svg`, `cover-tower-of-color.svg`, `cover-medqueue.svg` — 1200×750 project covers.
- `og-card.png` — 1200×630 social sharing card (referenced by the Open Graph/Twitter tags).
- `favicon.svg` — browser icon.

Covers are cropped with `object-fit: cover`, so keep focal details near the centre. Replace a file and update the `src`/`alt` values in both the card and the matching `projects` entry.

### Devlog → Notes

The notes are technical write-ups adapted from the project READMEs for [Tower of Color](https://github.com/Adriano-Amato/ToC), BBall Shootout and Clumsy Spaceships. They intentionally carry `NOTE 01–07` labels instead of publication dates, because no dated devlog exists; the right-hand label names the source project. If a real devlog is started, replace the labels with dates and update the section aside. The BBall and Clumsy Spaceships repositories are not linked because they may go private; only the published excerpts stay on the page.

---

## Deploy

The site is static and deploys anywhere that serves files.

### GitHub Pages

1. Push the repository to `Adriano-Amato/gamedev-site`.
2. Open **Settings → Pages**.
3. Set **Source** to *Deploy from a branch*.
4. Choose the `main` branch and the `/ (root)` folder.
5. Save and wait for the deployment URL.

Canonical and Open Graph URLs currently point at `https://adriano-amato.github.io/gamedev-site/`, which assumes GitHub Pages without a custom domain. There is no `CNAME` file in the repo.

### Netlify / Vercel / Cloudflare Pages

Create a new project from the repository and use:

- **Build command:** none (leave empty)
- **Output / publish directory:** `.` (the repository root)

No environment variables are required.

### Custom domain

Add the domain in the host's dashboard and create the DNS records it provides. Then update the canonical link, the Open Graph/Twitter URLs, the JSON-LD `url` and `image`, and regenerate `og-card.png` so the card text matches the final domain.

---

## Project structure

```text
gamedev-site/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── styles.css
    ├── img/
    │   ├── avatar.svg
    │   ├── cover-baseball-home-run.svg
    │   ├── cover-battle-rivals.svg
    │   ├── cover-bball-shootout.svg
    │   ├── cover-clumsy-spaceships.svg
    │   ├── cover-gladiator-imperium.svg
    │   ├── cover-golf-battle.svg
    │   ├── cover-golf-strike.svg
    │   ├── cover-medqueue.svg
    │   ├── cover-tower-of-color.svg
    │   ├── favicon.svg
    │   └── og-card.png
    └── js/
        └── main.js
```

---

## Accessibility and behavior notes

- Semantic landmarks, a skip link, and a single `h1`.
- Case-study dialogs use the native `<dialog>` element with focus trapping, Escape/backdrop close, focus restoration, and a body scroll lock.
- Internal links inside the dialog close it, move focus to the target section, and update the URL hash.
- Project filters expose `aria-pressed` and announce the result count through a live region.
- Code notes are labelled `role="region"` scroll areas with a visible focus ring, and snippets are inserted as text so markup in code cannot break the page.
- Mobile navigation exposes `aria-expanded`, closes on link selection and Escape, and locks background scrolling while open.
- `prefers-reduced-motion` disables reveals, smooth scrolling, and the animated hero canvas, painting a static starfield instead.
- No cookies, analytics, or tracking scripts.

Tested in current Chromium-based Edge at 320, 390, 820, 1024, 1440, and 1920 px widths. The layout uses modern CSS (custom properties, `clamp()`, `svh`) and the native dialog API; evergreen browsers are required for the full experience.

---

## Known gaps

These are the open items that still need input from Adriano. Nothing below is silently invented on the page.

- [ ] **LinkedIn project list** — LinkedIn blocks automated access (HTTP 999). The LinkedIn titles and dates were recovered from public search snippets; confirm the list is complete and that Sus Platformer should stay excluded.
- [ ] **Per-project dates** — Golf Strike, Baseball Home Run and Golf Battle use the Nov 2022 – Mar 2024 Miniclip window. BBall Shootout shows 2025 from its last Play update. Clumsy Spaceships has no public date and is labelled Prototype.
- [ ] **Gladiator Imperium start date** — only the end date (June 2025) is public. The card shows the 2025 release and end date instead of guessing a project start.
- [ ] **Battle Rivals link** — Miniclip sunset the game on 11 March 2026 and removed its store listing, so the card points to LinkedIn.
- [ ] **Baseball Home Run link** — the game was sunset in October 2024, so the card points at the YouTube launch trailer.
- [x] **Code highlights** — BBall Shootout and Clumsy Spaceships include the technical highlights and representative excerpts from their public personal repositories. The `BBall` and `SpaceGame` repos may be private later; the excerpts remain and no repository link is shown for them. Studio code is never quoted.
- [x] **A* framing** — `SpaceGame` vendors the A* Pathfinding Project, but the spawned enemy prefab uses `EnemyMove` chase-and-separation steering, not `EnemyAI`. The page now presents the A* work as a bundled prototype and the page credits the package rather than the search algorithm.
- [ ] **Portrait** — no public headshot is used. The avatar is a monogram; swap in a photo if one becomes available, and update the `alt` text.
- [ ] **Full job history** — only three roles are public (Youbiquo, Spicy Sparks, Miniclip). Older roles are omitted rather than guessed.
- [ ] **Education dates** — the University of Salerno degree is mentioned without dates. The 2014–2018 technical diploma is listed only as “2018, 95/100”.
- [ ] **Personal socials** — only GitHub and LinkedIn are confirmed. No itch.io, Bluesky, X, or personal site is linked.
- [ ] **Domain** — GitHub Pages URL is the assumed canonical. Update metadata and `og-card.png` if a custom domain is added.
- [ ] **Notes dates** — the seven notes are undated adaptations, not a historical devlog.
- [ ] **Contact form** — the site uses `mailto:` and clipboard copy only. Add a form service if an in-page form is wanted.
- [ ] **Analytics/privacy** — none included.

The page intentionally avoids numbers it cannot support: there are no download counts, award claims, or team sizes.
