# Adriano Amato — Game Developer Portfolio

A one-page portfolio for **Adriano Amato**, a game developer based in Ascea, Campania (Italy). Hand-written HTML, CSS, and vanilla JavaScript — no framework, no build step, no package manager.

The page includes a Termlink password-cracker intro with the answer buried in a full-screen memory dump, replaying on every load, a Pip-Boy terminal-themed hero with a live system bar, an operator card with segmented engine meters plus HP/RAD/AP readouts, nine filterable work entries in 16:9 media frames, keyboard-accessible case-study dialogs with optional screenshot reels and source excerpts, scroll-spy navigation, a terminal-style devlog, a S.P.E.C.I.A.L. sheet in the resident file, a persisted master sound switch with synthesized UI and Geiger cues, and a copy-to-clipboard contact action.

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
| Hero | System bar, headline, short bio, three stats, and an operator card with current role and engine meters. |
| Work | Nine entries with 16:9 covers, stage numbers, type badges, tags, dates, and a type filter. |
| About | Bio, operator portrait card, career log, and grouped loadout. |
| Devlog | Seven technical notes adapted from the Tower of Color, BBall Shootout and Clumsy Spaceships READMEs, presented in a terminal-style log. |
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

The grid reads as a terminal file index: each card carries a `Log 01–09` label and a studio/personal/university badge over a 16:9 cover. Every project media frame uses `aspect-ratio: 16 / 9` with `object-fit: cover`; the `--media-focus` custom property on the `<img>` sets the crop's focal point (for example `style="--media-focus: 50% 35%"`).

---

## Editing the content

### Identity and copy

Most content lives in [`index.html`](index.html):

- `<head>` — title, description, Open Graph/Twitter metadata, canonical URL, theme color, JSON-LD `Person`.
- Header — name, role, navigation.
- Hero — status pill, headline, intro, stats, player card, current-role block.
- Work — card titles, summaries, tags, dates, and the filter counts.
- About — bio, portrait card, timeline, skill groups.
- Devlog — note titles, bodies, tags, and source labels.
- Contact — availability, email, social links.
- Footer — copyright name and note.

### Case studies

Detailed content for the four case-study projects lives in the `projects` object in [`assets/js/main.js`](assets/js/main.js). Each of those projects appears **twice**:

1. A summary card in `index.html` (title, description, tags, cover).
2. An entry in the `projects` object (long description, facts, highlights, tools, links, optional code notes, `devlog` flag).

Keep the `data-project` values and the object keys in sync. A project with `devlog: true` shows the “Read the notes” button; Tower of Color, BBall Shootout and Clumsy Spaceships set it. `url` adds “View repository”, while `build` adds a store or itch.io button. The four case-study cards use a `<button data-open-project>` hit area instead of a whole-card link. The two playable personal projects also carry a direct `.project-ext` link in the card meta row, layered above that hit area (`z-index: 4` vs `3`) so the store page is one click away without opening the dialog.

Each case study can also show a **capture reel** under the main media. Add 16:9 stills to that project's `gallery` array:

```js
gallery: [
  { src: "assets/img/shots/bball-01.jpg", alt: "Drag-to-shoot aiming line", label: "Aim" },
  { src: "assets/img/shots/bball-02.jpg", alt: "Score screen with skins", label: "Skins" },
],
```

The strip is hidden automatically when the array is empty. Each entry accepts an optional `label` (shown on the thumbnail) and `focus` (an `object-position` value used when that shot replaces the main image). The dialog opens on the project cover with nothing marked current; clicking a thumbnail swaps the main image and moves `aria-current` to it.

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
  --bg: #040a05;
  --surface: #08140c;
  --text: #d8ffe1;
  --muted: #9bc9a5;
  --accent: #4dff88;
  --amber: #ffc857;
  --font-display: "Oswald", system-ui, sans-serif;
  --font-body: "Space Grotesk", system-ui, sans-serif;
  --font-mono: "Share Tech Mono", ui-monospace, Consolas, monospace;
  --font-terminal: "VT323", ui-monospace, Consolas, monospace;
}
```

The theme is a Pip-Boy terminal: near-black green surfaces, phosphor-green primary actions, amber telemetry and caution stripes, Oswald condensed headings, VT323 terminal readouts and Share Tech Mono data. Space Grotesk still carries the body copy. Buttons and tags use clipped corners, panels use corner brackets, and the hero keeps a perspective grid floor behind the particle field. A fixed `.crt` overlay adds scanlines, a vignette and a slow rolling beam; the project covers are filtered to green phosphor and return to full colour on hover. A fixed system bar and a two-pixel scroll progress line complete the in-game framing.

Deeper terminal details sit in section 21 of the stylesheet: the boot sequence (`.boot`), HP/RAD/AP vitals (`.vitals`), the S.P.E.C.I.A.L. sheet (`.special`), and the stencilled Vault-Tec labels (`.vault-tag`, `.contact-form`). The boot is a Termlink password-cracker screen: the inline script in `<head>` injects the CRT shell, `main.js` fills the whole tube with memory blocks and hides the candidate words in the random glyphs, and a short timeline highlights two wrong guesses, burns the attempt fuses, selects `RENDER`, plays `assets/audio/Fallout - Terminal Hack Success Sound.mp3`, clears the dump and resolves into a `WELCOME, OPERATOR` access prompt. The CRT opens on a `TERMLINK READY` standby screen: the first click or key press unlocks audio and starts the crack, while an untouched screen starts it silently after 2.2 seconds. It replays on every full page load (including reloads). Once the sequence starts, any keypress, click, or a 3.8-second timeout dismisses it.

The sound layer follows the same rule. A persisted **master SFX switch** in the header (also bound to `M`) controls all audio. It starts enabled, but the WebAudio context is only created from a real gesture, so nothing autoplays on load. Hover, click and Pip-Boy tab changes get short synthesized blips; pointer proximity to the RAD meter drives a Geiger counter whose clicks get denser as you approach it; and the RADIO tab adds a synthesized hiss and mains hum under a broadcast whenever the existing radio switch is on (off by default). Muting stops any running radio or ambient layer and is remembered in `localStorage` (`aa-sound-enabled`). The Termlink success MP3 remains the boot payoff, still gated by the master switch. No new Fallout audio is bundled: every new cue is synthesized in `assets/js/main.js`, while the existing Termlink and radio MP3s stay in `assets/audio/`.

The page is an unofficial fan tribute to the *Fallout* series and is not affiliated with Bethesda Softworks. That note is repeated in the footer.

The palette is intentionally dark-only. Fonts load from Google Fonts with system fallbacks, so an offline or blocked request degrades gracefully. To remove the third-party request entirely, download the four font families and replace the Google Fonts `<link>` in `index.html` with local `@font-face` rules. The CRT animations and the boot sequence are disabled automatically under `prefers-reduced-motion`.

### Artwork and project media

All artwork is local and in [`assets/img/`](assets/img/). The current project covers are placeholder SVGs so the layout is complete; the page is ready for real 16:9 captures. A focused acquisition and naming guide lives in [`assets/img/README.md`](assets/img/README.md).

- `avatar.svg` — geometric “A” sigil in an orbit ring, used in the hero and About card. It is a monogram, not a photograph.
- `vaultboy-thumbsup.png` — seven-frame Vault Boy thumbs-up sprite sheet used in the header brand on hover and click.
- `cover-gladiator-imperium.svg`, `cover-battle-rivals.svg`, `cover-golf-strike.svg`, `cover-baseball-home-run.svg`, `cover-golf-battle.svg`, `cover-bball-shootout.svg`, `cover-clumsy-spaceships.svg`, `cover-tower-of-color.svg`, `cover-medqueue.svg` — placeholder project covers. The source SVGs are 1200×750, but every slot renders as a 16:9 frame with `object-fit: cover`, so replacing them with 1920×1080 or 1280×720 captures needs no CSS change.
- `shots/` — optional folder for 16:9 gallery captures used by the case-study capture reel.
- `og-card.png` — 1200×630 social sharing card (referenced by the Open Graph/Twitter tags).
- `favicon.ico` — Vault Boy browser icon.

**Master ratio: 16:9.** Prefer 1920×1080, with 1280×720 as the minimum. Landscape store screenshots, press-kit art and trailer frames all work; avoid dropping portrait 9:16 phone screenshots straight in. If a capture must be cropped, keep the subject away from the extreme edges and tune `--media-focus` (cards) or the shot's `focus` value (gallery) rather than editing the image. The dialog hero is a cinematic crop of the 16:9 master, so a centred subject is safest there.

To swap a cover, update `src` and `alt` in `index.html`, then the matching `image`, `imageAlt` and `imageFocus` in `assets/js/main.js`. To add a capture reel, add entries to that project's `gallery` array. Both places are documented in the media guide.

The theme applies a green-phosphor filter to covers and case-study media in CSS (`.project-media img`, `.case-media img`, `.case-thumb img`). Card covers return to their original colours on hover/focus, so new artwork needs no per-image treatment. The social preview `og-card.png` uses the same terminal palette; regenerate it if the theme or domain changes.

### Devlog notes

The devlog is a set of technical write-ups adapted from the project READMEs for [Tower of Color](https://github.com/Adriano-Amato/ToC), BBall Shootout and Clumsy Spaceships. They intentionally carry `LOG 01–07` labels instead of publication dates, because no dated devlog exists; the right-hand label names the source project. If a real devlog is started, replace the labels with dates and update the section aside. The BBall and Clumsy Spaceships repositories are not linked because they may go private; only the published excerpts stay on the page.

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
    │   ├── README.md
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
    │   ├── favicon.ico
    │   ├── og-card.png
    │   ├── shots/          # optional 16:9 case-study captures
    │   └── vaultboy-thumbsup.png
    └── js/
        └── main.js
```

---

## Accessibility and behavior notes

- Semantic landmarks, a skip link, and a single `h1`.
- Case-study dialogs use the native `<dialog>` element with focus trapping, Escape/backdrop close, focus restoration, and a body scroll lock.
- The dialog capture reel is optional; when present, each thumbnail is a real button with an `aria-label`, and the active shot is exposed with `aria-current`.
- Internal links inside the dialog close it, move focus to the target section, and update the URL hash.
- Project filters expose `aria-pressed` and announce the result count through a live region.
- The fixed scroll-progress line and HUD corner brackets are decorative and `aria-hidden`.
- Code notes are labelled `role="region"` scroll areas with a visible focus ring, and snippets are inserted as text so markup in code cannot break the page.
- Mobile navigation exposes `aria-expanded`, closes on link selection and Escape, and locks background scrolling while open.
- `prefers-reduced-motion` disables reveals, smooth scrolling, the boot sequence, and the animated hero canvas, painting a static starfield instead.
- The boot overlay is `aria-hidden`, dismisses on any key or click, and is skipped entirely when scripts are blocked (it is only rendered when the inline script sets `is-booting`).
- The master SFX switch exposes `aria-pressed` and a visible on/off state, is keyboard reachable, and can be toggled with `M`. Its preference is persisted; audio never starts without a gesture, and muting stops the radio and synthesized ambience.
- No cookies, analytics, or tracking scripts. The only stored value is the sound preference in `localStorage`.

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
- [ ] **Project media** — all nine covers are still placeholder SVGs. The frames, focal points and capture-reel plumbing are finished, but the real 16:9 stills are pending. Get them from press kits, official trailers or your own builds, then follow [`assets/img/README.md`](assets/img/README.md).
- [ ] **Portrait** — no public headshot is used. The avatar is a monogram; swap in a photo if one becomes available, and update the `alt` text.
- [ ] **Full job history** — only three roles are public (Youbiquo, Spicy Sparks, Miniclip). Older roles are omitted rather than guessed.
- [ ] **Education dates** — the University of Salerno degree is mentioned without dates. The 2014–2018 technical diploma is listed only as “2018, 95/100”.
- [ ] **Personal socials** — only GitHub and LinkedIn are confirmed. No itch.io, Bluesky, X, or personal site is linked.
- [ ] **Domain** — GitHub Pages URL is the assumed canonical. Update metadata and `og-card.png` if a custom domain is added.
- [ ] **Notes dates** — the seven notes are undated adaptations, not a historical devlog.
- [ ] **Contact form** — the site uses `mailto:` and clipboard copy only. Add a form service if an in-page form is wanted.
- [ ] **Analytics/privacy** — none included.

The page intentionally avoids numbers it cannot support: there are no download counts, award claims, or team sizes.
