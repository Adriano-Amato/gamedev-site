# Adriano Amato — Game Developer Portfolio

A one-page portfolio for **Adriano Amato**, a game developer based in Ascea, Campania (Italy). Built with **React 19**, **TypeScript**, and **Vite**.

The page includes a RobCo boot sequence that replays on every load, a Pip-Boy terminal-themed hero with a live system bar, an operator card with segmented engine meters, HP/RAD/AP readouts and a career-route map with stop dossiers, nine filterable work entries in 16:9 media frames, keyboard-accessible case-study dialogs with optional screenshot reels and source excerpts, a V.A.T.S. targeting overlay that puts body-part reticles on every project and opens its dossier, a V.A.T.S.-only target cursor that snaps brackets around the hovered card, scroll-spy navigation, a terminal-style devlog, a S.P.E.C.I.A.L. sheet in the resident file, a persisted master sound switch with synthesized UI cues plus recorded V.A.T.S. and Geiger cues, a radio panel with three local broadcasts, an OPTIONS tab for separate UI/radio volume, phosphor theme, CRT intensity, a V.A.T.S.-only target cursor and reduced effects, a relay-backed contact form, and a hidden Vault-Tec morale archive with Fallout-style notifications.

![Portfolio social preview](public/assets/img/og-card.png)

> **Content sources:** the profile, roles, and links come from Adriano's public LinkedIn profile and GitHub account. Project descriptions combine his own notes with the public store or project pages linked from each card. The longer write-ups and code excerpts were checked against the linked personal repositories; no studio code is quoted. Nothing on the page claims a metric, award, or employer that is not publicly verifiable. See [Known gaps](#known-gaps).

---

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19 with function components and hooks |
| Language | TypeScript (strict) |
| Build/dev server | Vite 8 |
| Styling | Hand-written CSS in `public/assets/css/styles.css` |
| Audio | Web Audio API plus bundled MP3 cues |
| Persistence | `localStorage` for sound, audio levels, phosphor theme, CRT intensity, motion and V.A.T.S. cursor preferences |

The only runtime dependencies are React and React DOM. There is no CSS framework, state library, router, or analytics script.

---

## Preview locally

Requires Node.js **20.19+** or **22.12+** (Vite 8's engine range).

```bash
npm install
npm run dev
```

Open <http://localhost:5173>. The Vite dev server supports hot module replacement, so component and data edits update without a full reload.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server. |
| `npm run build` | Type-check the project and emit a production build to `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run typecheck` | Run `tsc -b` without emitting files. |

`index.html` is the Vite entry document and holds metadata, font links, the pre-paint preference and boot-state inline scripts, a static `<noscript>` overview, and the mount node. The interactive page itself is rendered by `src/main.tsx` and `src/App.tsx`.

### Contact relay

The contact form is provider-agnostic. It posts JSON to `VITE_CONTACT_ENDPOINT` and adds `VITE_CONTACT_ACCESS_KEY` when one is present. The destination inbox is configured in the provider's dashboard, so it is absent from the current source and client bundle.

> **History caveat:** the address was published earlier in this repository and its git history, so removing the current references does not erase the old commits or any build deployed before this change. Treat it as already public. If that matters, rewrite the repository history (for example with `git filter-repo`) and redeploy; changing the form endpoint does not require keeping the old address anywhere in the project.

```bash
cp .env.example .env.local   # Windows: copy .env.example .env.local
```

| Provider | `VITE_CONTACT_ENDPOINT` | `VITE_CONTACT_ACCESS_KEY` |
| --- | --- | --- |
| Web3Forms | `https://api.web3forms.com/submit` | The form's access key. |
| Formspree | `https://formspree.io/f/<form-id>` | Leave empty. |
| Custom worker | Your worker URL | Optional shared token, if the worker expects one. |

Both values are compiled into the bundle at build time. The access key is public by design and only identifies the form; it is not an inbox address. Restart `npm run dev` after changing `.env.local`. Without an endpoint, the form validates normally and shows an offline message instead of pretending to send; the dev build names the missing variable. The form also includes a honeypot and Web3Forms' `botcheck` trap, plus a 15-second timeout and a rate-limit message for `429` responses.

On GitHub Pages, add the same names as **repository variables** under **Settings → Secrets and variables → Actions → Variables**. The deploy workflow forwards them to `npm run build`. On Netlify, Vercel or Cloudflare Pages, add them to the project's build environment.

---

## What is on the page

| Section | Contents |
| --- | --- |
| Hero | System bar, headline, short bio, three stats, and an operator card with current role and engine meters. |
| Work | Nine entries with 16:9 covers, stage numbers, type badges, tags, dates, and a type filter. The toolbar also hosts V.A.T.S., a targeting overlay that opens any project's dossier. |
| About | Bio, operator portrait card, career log, and grouped loadout. |
| Devlog | Seven technical notes adapted from the Tower of Color, BBall Shootout and Clumsy Spaceships READMEs, presented in a terminal-style log. |
| Contact | Relay-backed requisition form, location/availability, GitHub and LinkedIn. |

### Work entries

Each card keeps its normal link, and every entry also has a public dossier that can be opened through V.A.T.S.

| Entry | Type | Normal-mode link |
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

BBall Shootout and Clumsy Spaceships carry case-study code notes drawn from their repositories. Their source repositories (`BBall`, `SpaceGame`) were public when the excerpts were captured but are expected to go private, so those cards link to the playable build and deliberately omit a repository URL. The published snippets stay on the page; only the repository links would break, and none are shown.

Battle Rivals was sunset by Miniclip on 11 March 2026 and its store listing is gone, so the card points at LinkedIn. Baseball Home Run was sunset in October 2024, so it links to the launch trailer. Gladiator Imperium's App Store listing is live; the card uses its May 2025 release and the public June 2025 end date. MedQueue is dated 2020–21 because the repository was created in October 2020 and last updated in June 2021.

All nine cards have a public dossier. The five studio entries use short summaries built from the card copy and the public store, trailer, or role-history links; they deliberately avoid team sizes, individual outcomes, and studio code. V.A.T.S. is the only path to a studio dossier, so a normal whole-card click still goes to the external link.

Each card's media frame uses `aspect-ratio: 16 / 9` with `object-fit: cover`; the `--media-focus` custom property on the `<img>` sets the crop's focal point (for example `50% 35%`). The grid reads as a terminal file index: every card carries a `Log 01–09` label and a studio/personal/university badge over its cover. Pointing at a cover runs a scanner: a soft circle follows the pointer and reveals the full-colour capture under the green phosphor, with an amber reticle and a `Scan 01 // spectrum` readout. Keyboard focus reveals the whole colour frame instead, and touch devices keep the green cover.

---

## Editing the content

Content lives in typed data modules, not in the markup. Layout components read from those modules and from `src/types.ts`.

| File | Contents |
| --- | --- |
| `src/data/projects.ts` | The nine work entries: card copy, cover, gallery, dossier text, facts, highlights, tags, links, code notes and V.A.T.S. metadata. |
| `src/data/about.ts` | Bio, career log, loadout groups and S.P.E.C.I.A.L. values. |
| `src/data/devlog.ts` | The seven devlog entries and their paragraph segments. |
| `src/data/site.ts` | Navigation items, radio stations and the scroll-spy section list. |
| `src/data/careerRoute.ts` | The five map stops: place, role, organization, period, note, pin coordinates and related case studies. |
| `index.html` | Title, description, Open Graph/Twitter metadata, canonical URL, theme color and JSON-LD `Person`. |
| `src/types.ts` | Shared interfaces for projects, devlog entries, radio stations and the career route. |

Layout and behavior are split by section:

| File | Responsibility |
| --- | --- |
| `src/App.tsx` | Page shell, work filter state, global shortcuts, V.A.T.S. state, case-study selection and section wiring. |
| `src/components/Header.tsx` | System bar, brand sprite animation, navigation, mobile menu and the master SFX switch. |
| `src/components/Hero.tsx` | Hero copy and layout. |
| `src/components/PlayerCard.tsx` | Pip-Boy tabs, inventory, career data, devlog links, radio and options panels, and the Geiger proximity meter. |
| `src/components/CareerMap.tsx` | Career-route map, numbered stop pins, stop dossier and case-study links. |
| `src/components/RadioPanel.tsx` | Station list, tuning transition and radio playback state. |
| `src/components/OptionsPanel.tsx` | OPTIONS sheet: audio levels, phosphor theme, CRT intensity, motion preference and reset. |
| `src/components/Work.tsx` | Filter toolbar, V.A.T.S. toggle and the project grid. |
| `src/components/ProjectCard.tsx` | One work card, including its V.A.T.S. target layer. |
| `src/components/CaseStudyDialog.tsx` | Native `<dialog>` dossier, gallery preview, code notes and focus restoration. |
| `src/components/EasterEggs.tsx` | Hidden key/click triggers, Fallout-style notifications and the morale archive mount. |
| `src/components/EasterEggTerminal.tsx` | Native `<dialog>` morale archive of holotapes and survey reactions. |
| `src/components/EggIcons.tsx` | Shared thumbs-up/thumbs-down icon for notifications and the survey. |
| `src/components/About.tsx` | Resident file, portrait card, career log and loadout. |
| `src/components/Devlog.tsx` | Terminal-style `<details>` log and quick-link targets. |
| `src/components/Contact.tsx` | Contact panel, validated form, submit states and success receipt. |
| `src/components/BootOverlay.tsx` | RobCo boot sequence. |
| `src/components/HeroCanvas.tsx` | Animated particle field with reduced-motion fallback. |
| `src/components/VatsOverlay.tsx` | V.A.T.S. HUD, veil and exit control. |
| `src/lib/audio.ts` | Web Audio sound layer, persisted master switch and UI volume. |
| `src/lib/hooks.ts` | Scroll spy, reveal-on-scroll, preference, reduced-motion, sound-state and theme hooks. |
| `src/lib/preferences.ts` | Persisted UI/radio volume, CRT intensity and motion preferences, applied to the document root. |
| `src/lib/theme.ts` | Phosphor theme store shared by the header toggle and OPTIONS tab. |
| `src/lib/easterEggs.ts` | Morale-archive event bus, discovered-program state and cross-tab sync. |

### Case studies

Detailed content for all nine projects lives in `src/data/projects.ts`. Each entry feeds both the card and its dialog, so there is no second copy to keep in sync.

The `Project` interface in `src/types.ts` documents every field. In short:

- `card` holds the grid-facing copy: `size` (`lg`, `sm` or `wide`), `status` (`studio`, `personal` or `university`), year, CTA label, description, tags, meta rows and the hit area.
- The top-level `title`, `eyebrow`, `status`, `year`, `image`, `imageAlt`, `imageFocus`, `lead`, `facts`, `body`, `highlights` and `tags` feed the dialog.
- `devlog: true` shows the “Read the notes” button. `url` adds “View repository”; `build` adds a store or itch.io button.
- `vats` carries the decorative targeting metadata described below.
- `gallery` and `code` are optional arrays.

The filter counts, section aside and ARIA status are derived from the same array, so adding or removing a project needs no manual count updates.

Each case study can also show a **capture reel** under the main media. Add 16:9 stills to that project's `gallery` array:

```ts
gallery: [
  { src: "assets/img/shots/bball-01.jpg", alt: "Drag-to-shoot aiming line", label: "Aim" },
  { src: "assets/img/shots/bball-02.jpg", alt: "Score screen with skins", label: "Skins" },
],
```

The strip is hidden automatically when the array is empty. Each entry accepts an optional `label` (shown on the thumbnail) and `focus` (an `object-position` value used when that shot replaces the main image). The dialog opens on the project cover with nothing marked current; clicking a thumbnail swaps the main image and moves `aria-current` to it.

### V.A.T.S. targeting mode

The work toolbar button (or `V`) dims the page, raises the project cards and overlays two targeting reticles per card. Each reticle carries a body-part label and a joke hit percentage. Clicking the media, clicking anywhere on the card, or focusing a target and pressing Enter exits targeting and opens the existing case-study dialog. `Esc`, the HUD's Exit button and clicking the dim veil all leave targeting. The mode is filter-aware: only the cards currently shown get focusable targets, and the HUD count follows the filter.

Target metadata lives beside the dossier:

```ts
vats: {
  head: { label: "Mobile", chance: 74 },
  torso: { label: "Economy", chance: 91 },
},
```

`head` and `torso` are the two supported zones; both are rendered when present. Labels are rendered uppercase and should stay short enough for the card. `chance` is purely cosmetic: there is no random roll and no effect on the dialog. The reticle tier is visual only — 85+ is green, 65–84 amber, below 65 coral. A project without `vats` is skipped; if no project has metadata, the toolbar button hides itself. Add both zones when adding a card.

The target layer is rendered by `ProjectCard.tsx`; the overlay state, global `V`/`Esc` handling and inert management live in `App.tsx`. A 160 ms hit flash plays before the dialog unless `prefers-reduced-motion` is set. On close, focus returns to the card's original `.project-hit`.

While the overlay is open, `TargetCursor.tsx` replaces the native pointer on fine-pointer devices with the same language: a static square of amber brackets follows the mouse, then springs out and snaps around the hovered target card or the HUD Exit control. It is deliberately scoped to V.A.T.S. — it is never mounted on the normal page. The reticle is skipped on touch/coarse pointers, when the OS or in-page Reduce motion setting is on, and when the OPTIONS switch is off; leaving the mode or opening a native dialog restores the native pointer immediately.

Accessibility and implementation notes:

- The toolbar button is a real button with `aria-pressed` and `aria-keyshortcuts="V"`; the HUD exposes an Exit button.
- Entering targeting sets `inert` on the header, hero, filters, other sections and the normal card links, moves focus to the first visible target, and announces the target count through a polite live region. Leaving removes the inert attributes and restores focus to the toggle.
- Each target has an accessible name listing the project, both body-part labels and their percentages, and the dialog action. The visible HUD status is decorative and `aria-hidden`.
- `V` is ignored while typing, during the boot sequence, while a dialog is open, or when the mobile nav locks the body. `Esc` exits the overlay.
- The `.vats` wrapper is intentionally unpositioned; giving it `position: fixed` or a z-index would create a stacking context and trap the HUD below the raised cards. Cards use `z-index: 70` above the veil (`65`), with the HUD at `76` and the toggle at `74`.
- Enter, lock, hit and exit cues use the bundled `fallout-vats.mp3`, `fallout-vats-lock.mp3` and `VATS-Selected.mp3` recordings through the sound layer and follow the master SFX switch.

All percentages are part of the joke. They are not telemetry, difficulty, or a ranking of the projects.

### Easter eggs

The hidden morale archive is a small, data-driven easter-egg system. Content lives in `src/data/easterEggs.ts`; the event bus, discovery persistence and cross-tab sync live in `src/lib/easterEggs.ts`.

| Program | How to find it |
| --- | --- |
| *Who won the lottery? I did!* — Oliver Swanick | Tap the header Vault Boy five times in a row, or type `lottery` while the page has focus. |
| *Patrolling the Mojave almost makes you wish for a nuclear winter.* — NCR Trooper | Enter the Konami sequence: ↑ ↑ ↓ ↓ ← → ← → B A. |
| *Okie dokie!* — Lucy MacLean | Type `okie dokie` (the space is ignored) while the page has focus. |
| *[Everyone liked that]* | Open the morale archive and choose the approval response. |
| *[Everyone disliked that]* | Open the morale archive and choose the disapproval response. |

Open the archive from the Pip-Boy **DATA** tab (`Vault-Tec morale subroutine`) or the tiny radiation glyph in the footer. It is a native `<dialog>`, so focus trapping, Escape and focus restoration come from the browser. The archive is modal: close it before entering the key sequences or clicking the header. Discovered programs persist in `localStorage` under `aa-easter-eggs`; the archive count and the Pip-Boy counter stay in sync, including across tabs. The survey reactions replay with a deliberately deflated cue and a coral accent.

Triggers are ignored while an input is focused, during the boot sequence, inside another dialog, with the mobile nav open, and in V.A.T.S. The global listener also ignores the single-key `M` and `V` shortcuts and does not consume keypresses.

**Adding an egg:** append an entry to the `easterEggs` array:

```ts
{
  id: "my-egg",
  code: "MY EGG",
  kind: "quote", // or "reaction" with tone: "liked" | "disliked"
  quote: "…",
  speaker: "…",
  source: "…",
  hint: "Shown until the program is played.",
  note: "Optional flavour line.",
}
```

It appears in the archive and counters automatically. Trigger it from a component with `triggerEasterEgg("my-egg")`, or add a typed sequence to `TYPED_EGGS` in `EasterEggs.tsx`. The archive's own buttons call the same path, so discovery, the notification, the sound and the persisted state are handled once. If an egg needs a dedicated location, call `openEasterEggTerminal()` for the archive itself.

### Code notes

`code` is an array of `{ path, label, language, note, snippet }` entries rendered inside the dialog as `<figure>` blocks. `label` is the short tag on the right of the file path and falls back to `language`. `codeIntro` is an optional paragraph above them. Both are optional; Tower of Color and MedQueue have no code notes.

Snippets are rendered as React text nodes, so angle brackets and quotes in code are safe. Each `<pre>` is focusable (`tabIndex={0}`, `role="region"`) and scrolls horizontally on narrow screens, so long lines never widen the page.

- **BBall Shootout** — `Assets/Scripts/GameLogic/BallisticSolver.cs`, `SwipeScriptD.cs`, `Score.cs` and `UnlockSkins.cs` from `Adriano-Amato/BBall`.
- **Clumsy Spaceships** — `Assets/Scripts/Player/Movement.cs`, `Assets/Scripts/Enemy/EnemyMove.cs`, `Assets/Scripts/Player/Death.cs` and the unused `Assets/Scripts/Enemy/EnemyAI.cs` prototype from `Adriano-Amato/SpaceGame`.

Both repositories also contain third-party packages (the A* Pathfinding Project, LeanTween, Google Play Games). Only project-owned scripts are quoted, and the page credits the A* package rather than presenting the search algorithm as original work. The Clumsy Spaceships dialog labels `EnemyAI` as the A* prototype; `Movement`, `EnemyMove` and `Death` are the controllers used by the playable build. No studio code is quoted.

The “Ask me about it” button closes a dossier and hands its title to the contact form as a removable `RE:` reference. The destination inbox is configured in the form relay's dashboard, not in this repository; see [Contact relay](#contact-relay).

### Visual design

Design tokens are at the top of `public/assets/css/styles.css`:

```css
:root {
  --bg: #040a05;
  --surface: #08140c;
  --text: #d8ffe1;
  --muted: #9bc9a5;
  --accent: #4dff88;
  --amber: #ffc857;
  --font-mono: "Share Tech Mono", ui-monospace, Consolas, monospace;
  --font-display: var(--font-mono);
  --font-body: var(--font-mono);
}
```

The theme is a Pip-Boy terminal: near-black green surfaces, phosphor-green primary actions, amber telemetry and caution stripes, all set in Share Tech Mono. Buttons and tags use clipped corners, panels use corner brackets, and the hero keeps a perspective grid floor behind the particle field. A fixed `.crt` overlay, tuned to the [Vault66](https://vault66.dev/?preset=fallout) **fallout** preset, adds 2px phosphor scanlines, a 12-second coloured sweep, a 40px edge bloom, a 0.3 vignette with 0.6 curved-glass shading and 0.2 RF noise; project covers stay green phosphor until a pointer scanner reveals the full-colour capture under an amber reticle. A fixed system bar and a two-pixel scroll progress line complete the in-game framing.

Deeper terminal details sit in section 21 of the stylesheet: the boot sequence (`.boot`), HP/RAD/AP vitals (`.vitals`), the S.P.E.C.I.A.L. sheet (`.special`), and the stencilled Vault-Tec labels (`.vault-tag`, `.contact-form`). V.A.T.S. styling is section 22: the amber targeting palette, dim veil, HUD, reticles, target tags and their reduced-motion fallbacks. The V.A.T.S.-only target cursor is section 27: the fixed bracket layer, snap geometry and its native-pointer fallbacks. The boot class is set by the inline script in `<head>` and the overlay is rendered by `BootOverlay.tsx`; it replays on every full page load (including reloads) unless reduced motion is requested. Any keypress, click, or a 2.4-second timeout dismisses it.

The sound layer is gesture-gated. A persisted **master SFX switch** in the header (also bound to `M`) controls all audio. It starts enabled, but the AudioContext is only created from a real gesture, so nothing autoplays on load. Hover, click and Pip-Boy tab changes get short synthesized blips; pointer proximity to the RAD meter drives a Geiger counter whose clicks get denser as you approach it, sampled from `assets/audio/geiger-counter-clicking.mp3`; V.A.T.S. adds enter, lock, hit and exit cues from `fallout-vats.mp3`, `fallout-vats-lock.mp3` and `VATS-Selected.mp3`; and the RADIO tab adds a synthesized hiss and mains hum under a broadcast whenever the radio switch is on (off by default). Muting stops any running radio, clip or ambient layer and is remembered in `localStorage` (`aa-sound-enabled`). The OPTIONS tab's UI volume scales synthesized and recorded cues below that switch; radio volume has its own level. The cue recordings live in `public/assets/audio/`; the remaining cues are synthesized in `src/lib/audio.ts`.

The page is an unofficial fan tribute to the *Fallout* series and is not affiliated with Bethesda Softworks. That note is repeated in the footer.

The palette is intentionally dark-only. Share Tech Mono loads from Google Fonts with system fallbacks, so an offline or blocked request degrades gracefully. To remove the third-party request entirely, download the font and replace the Google Fonts `<link>` in `index.html` with a local `@font-face` rule. The CRT animations and the boot sequence are disabled automatically under `prefers-reduced-motion` or when the OPTIONS tab's **Reduce motion** switch is on. When JavaScript is unavailable, the static `<noscript>` block in `index.html` still exposes the name, role, selected projects, and social links; it points to GitHub and LinkedIn instead of publishing an address.

### Terminal preferences

The OPTIONS tab on the operator card collects the display and audio settings:

| Setting | Default | Storage key | Effect |
| --- | --- | --- | --- |
| UI volume | 100% | `aa-ui-volume` | Scales synthesized blips and recorded V.A.T.S./Geiger clips. The header SFX switch remains the global mute. |
| Radio volume | 50% | `aa-radio-volume` | Scales the broadcast, tuning sweep and synthesized static/hum. 50% reproduces the original 0.25 broadcast and 0.3 sweep levels. |
| Phosphor theme | Green | `aa-phosphor-theme` | Applies P1 green, P3 amber or P4 blue. The header theme control and the OPTIONS tab share the same store. |
| CRT intensity | 40% | `aa-crt-intensity` | Sets `--crt-strength`; the fixed `.crt` overlay fades with it and is hidden at 0%. |
| V.A.T.S. target cursor | On | `aa-target-cursor` | Replaces the native pointer with target brackets only while V.A.T.S. is open. The normal pointer stays everywhere else; skipped on touch/coarse pointers and when Reduce motion is on. |
| Reduce motion | Off | `aa-reduced-motion` | Sets `data-motion="reduced"` on `<html>`, pausing particles, flicker, the rolling beam, V.A.T.S. animation and the boot replay. The OS `prefers-reduced-motion` setting still applies when this is off. |

The inline script in `<head>` applies the saved theme, CRT strength and motion flag before first paint; volumes are read when the sound layer and radio mount. Every control persists immediately. **Reset preferences** clears the six keys above and restores the defaults, but deliberately leaves the header SFX master mute (`aa-sound-enabled`) untouched, so resetting does not turn sound back on.

### Artwork and project media

All artwork is local and in `public/assets/img/`. The current project covers are placeholder SVGs so the layout is complete; the page is ready for real 16:9 captures. A focused acquisition and naming guide lives in [`public/assets/img/README.md`](public/assets/img/README.md).

- `avatar.svg` — geometric “A” sigil in an orbit ring, used in the hero and About card. It is a monogram, not a photograph.
- `vaultboy-thumbsup.png` — seven-frame Vault Boy thumbs-up sprite sheet used in the header brand on hover and click.
- `cover-*.svg` — placeholder project covers. The source SVGs are 1200×750, but every slot renders as a 16:9 frame with `object-fit: cover`, so replacing them with 1920×1080 or 1280×720 captures needs no CSS change.
- `shots/` — optional folder for 16:9 gallery captures used by the case-study capture reel.
- `og-card.png` — 1200×630 social sharing card (referenced by the Open Graph/Twitter tags).
- `favicon.ico` — Vault Boy browser icon.

**Master ratio: 16:9.** Prefer 1920×1080, with 1280×720 as the minimum. Landscape store screenshots, press-kit art and trailer frames all work; avoid dropping portrait 9:16 phone screenshots straight in. If a capture must be cropped, keep the subject away from the extreme edges and tune `imageFocus` (cards and dialog) or the shot's `focus` value (gallery) rather than editing the image. The dialog hero is a cinematic crop of the 16:9 master, so a centred subject is safest there.

To swap a cover, drop the new file into `public/assets/img/` and update the project's `image`, `imageAlt` and `imageFocus` in `src/data/projects.ts`. The card and dialog both read those fields. To add a capture reel, add entries to that project's `gallery` array. Both places are documented in the media guide.

The theme applies a green-phosphor filter to covers and case-study media in CSS (`.project-media img`, `.case-media img`, `.case-thumb img`). Card covers carry a second, unfiltered copy that the pointer scanner masks in, so new artwork needs no per-image treatment. Keyboard focus reveals the full colour frame and reduced motion keeps the old full-colour hover; touch devices leave the green cover intact. The social preview `og-card.png` uses the same terminal palette; regenerate it if the theme or domain changes.

### Devlog notes

The devlog is a set of technical write-ups adapted from the project READMEs for [Tower of Color](https://github.com/Adriano-Amato/ToC), BBall Shootout and Clumsy Spaceships. They intentionally carry `LOG 01–07` labels instead of publication dates, because no dated devlog exists; the right-hand label names the source project. If a real devlog is started, replace the labels with dates and update the section aside in `Devlog.tsx`. The BBall and Clumsy Spaceships repositories are not linked because they may go private; only the published excerpts stay on the page.

---

## Deploy

The site is a static Vite build and deploys anywhere that serves the contents of `dist/`.

### GitHub Pages (GitHub Actions)

A workflow at `.github/workflows/deploy.yml` builds the site and publishes `dist/` whenever `main` is pushed.

1. Push the repository to `Adriano-Amato/gamedev-site`.
2. Open **Settings → Pages** and set **Source** to *GitHub Actions*.
3. Under **Settings → Secrets and variables → Actions → Variables**, add `VITE_CONTACT_ENDPOINT` and, if the provider needs one, `VITE_CONTACT_ACCESS_KEY`.
4. Push to `main` (or run the workflow manually) and wait for the deployment URL.

The Vite `base` is `./`, so the build also works from a project subpath such as `https://adriano-amato.github.io/gamedev-site/`.

### Netlify / Vercel / Cloudflare Pages

Create a new project from the repository and use:

- **Build command:** `npm run build`
- **Output / publish directory:** `dist`
- **Node version:** 20.19+ or 22.12+
- **Environment:** `VITE_CONTACT_ENDPOINT` (required for the contact form) and `VITE_CONTACT_ACCESS_KEY` (only for providers that use one).

### Manual preview

```bash
npm run build
npm run preview
```

Do not open `index.html` directly from disk: it is a Vite entry document and needs either the dev server or a built `dist/` on an HTTP origin.

Canonical and Open Graph URLs currently point at `https://adriano-amato.github.io/gamedev-site/`, which assumes GitHub Pages without a custom domain. There is no `CNAME` file in the repo. If a custom domain is added, update the canonical link, the Open Graph/Twitter URLs, and the JSON-LD `url` and `image` in `index.html`, then regenerate `og-card.png`.

---

## Project structure

```text
gamedev-site/
├── index.html                  # Vite entry, metadata, pre-paint and boot scripts
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages build + deploy
├── public/
│   └── assets/
│       ├── audio/
│       │   └── *.mp3
│       ├── css/
│       │   └── styles.css
│       └── img/
│           ├── README.md
│           ├── avatar.svg
│           ├── cover-*.svg
│           ├── favicon.ico
│           ├── og-card.png
│           ├── shots/          # optional 16:9 case-study captures
│           └── vaultboy-thumbsup.png
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── types.ts
    ├── components/
    │   ├── About.tsx
    │   ├── BootOverlay.tsx
    │   ├── CaseStudyDialog.tsx
    │   ├── Contact.tsx
    │   ├── Devlog.tsx
    │   ├── EasterEggs.tsx
    │   ├── EasterEggTerminal.tsx
    │   ├── EggIcons.tsx
    │   ├── Footer.tsx
    │   ├── Header.tsx
    │   ├── Hero.tsx
    │   ├── HeroCanvas.tsx
    │   ├── Marquee.tsx
    │   ├── OptionsPanel.tsx
    │   ├── PlayerCard.tsx
    │   ├── ProjectCard.tsx
    │   ├── RadioPanel.tsx
    │   ├── ScrollProgress.tsx
    │   ├── TargetCursor.tsx
    │   ├── VatsOverlay.tsx
    │   ├── VatsReticle.tsx
    │   └── Work.tsx
    ├── data/
    │   ├── about.ts
    │   ├── devlog.ts
    │   ├── easterEggs.ts
    │   ├── projects.ts
    │   └── site.ts
    └── lib/
        ├── audio.ts
        ├── dom.ts
        ├── easterEggs.ts
        ├── hooks.ts
        ├── preferences.ts
        └── theme.ts
```

---

## Accessibility and behavior notes

- Semantic landmarks, a skip link, and a single `h1`.
- In-page section links use `aria-current="location"`; the Pip-Boy career-map pins use `aria-pressed` because they select one stop's dossier, and the case-study thumbnail reel uses `aria-current="true"` because it selects one item from a set.
- Case-study dialogs use the native `<dialog>` element with focus trapping, Escape/backdrop close, focus restoration, and a body scroll lock.
- The dialog capture reel is optional; when present, each thumbnail is a real button with an `aria-label`, and the active shot is exposed with `aria-current`.
- Internal links inside the dialog close it, move focus to the target section, and update the URL hash.
- Project filters expose `aria-pressed` and announce the result count through a live region.
- V.A.T.S. is keyboard-operable: `V` enters or leaves, `Esc` exits, and Tab reaches every visible target plus the HUD Exit button. While it is open the rest of the page is `inert`, the toolbar toggle reports `aria-pressed`, the target count is announced politely, and focus returns to the toggle or the originating card link.
- V.A.T.S. reticles, labels and percentages are decorative; the target buttons carry the same information in their accessible names, and `prefers-reduced-motion` or the in-page Reduce motion switch removes the reticle, flash and HUD animations.
- The V.A.T.S. target cursor is decorative and only mounted while V.A.T.S. is open. The native pointer stays in place outside the mode, on touch/coarse devices, with Reduce motion on, and when the OPTIONS switch is off. The reticle layer is `aria-hidden`; target buttons keep their full accessible names and the existing V.A.T.S. readouts.
- The project-cover scanner is decorative and pointer-driven. Its reticle and readout are `aria-hidden`, keyboard focus reveals the full-colour cover without the scanner, reduced motion falls back to the old full-colour hover, and touch devices leave the green cover in place.
- The fixed scroll-progress line and HUD corner brackets are decorative and `aria-hidden`.
- Code notes are labelled `role="region"` scroll areas with a visible focus ring, and snippets are rendered as text so markup in code cannot break the page.
- Mobile navigation exposes `aria-expanded`, closes on link selection and Escape, and locks background scrolling while open.
- The OS `prefers-reduced-motion` setting or the in-page Reduce motion switch disables reveals, smooth scrolling, the boot sequence, and the animated hero canvas, painting a static starfield instead.
- The boot overlay is `aria-hidden`, dismisses on any key or click, and is skipped entirely when scripts are blocked (React renders nothing).
- The OPTIONS tab uses native range inputs with labels and value text, `role="switch"` buttons with `aria-checked` for the V.A.T.S. cursor and Reduce motion, and a polite status region. **Reset preferences** announces the restored defaults, and every change saves immediately.
- The morale archive is a native `<dialog>` with focus trapping and restoration; its comeback notifications are announced through a polite live region, and their dismiss timers pause while the pointer or keyboard focus is inside them. Reduced-motion preferences skip the decryption animation and smooth scroll.
- The master SFX switch exposes `aria-pressed` and a visible on/off state, is keyboard reachable, and can be toggled with `M`. Its preference is persisted; audio never starts without a gesture, and muting stops the radio, bundled clips and synthesized ambience. The OPTIONS tab's UI volume scales cues separately from radio volume.
- No cookies, analytics, or tracking scripts. Preferences (sound, UI/radio volume, theme, CRT intensity, motion and the V.A.T.S. target cursor) and easter-egg discoveries are stored in `localStorage`. The only outbound request is a contact message, sent to the configured relay when the visitor submits the form.

The layout uses modern CSS (custom properties, `clamp()`, `svh`), the native `<dialog>` API, and `IntersectionObserver`; evergreen browsers are required for the full experience. The React conversion was smoke-tested at 1440 px in Chromium-based Edge, covering boot dismissal, filtering, the V.A.T.S. handoff, dialog open/close and focus restoration, Pip-Boy tab switching, the OPTIONS controls and reset, the morale archive and its hidden triggers, and scroll-spy updates. The original vanilla-JS layout was tested at 320, 390, 820, 1024, 1440, and 1920 px widths.

---

## Known gaps

These are the open items that still need input from Adriano. Nothing below is silently invented on the page.

- [ ] **LinkedIn project list** — LinkedIn blocks automated access (HTTP 999). The LinkedIn titles and dates were recovered from public search snippets; confirm the list is complete and that Sus Platformer should stay excluded.
- [ ] **Per-project dates** — Golf Strike, Baseball Home Run and Golf Battle use the Nov 2022 – Mar 2024 Miniclip window. BBall Shootout shows 2025 from its last Play update. Clumsy Spaceships has no public date and is labelled Prototype.
- [ ] **Gladiator Imperium start date** — only the end date (June 2025) is public. The card shows the 2025 release and end date instead of guessing a project start.
- [ ] **Battle Rivals link** — Miniclip sunset the game on 11 March 2026 and removed its store listing, so the card points to LinkedIn.
- [ ] **Baseball Home Run link** — the game was sunset in October 2024, so the card points at the YouTube launch trailer.
- [x] **V.A.T.S. metadata** — all nine dossiers include head/torso labels and hit chances. The percentages are deliberately cosmetic and do not imply difficulty, popularity, or a ranking.
- [x] **Code highlights** — BBall Shootout and Clumsy Spaceships include the technical highlights and representative excerpts from their public personal repositories. The `BBall` and `SpaceGame` repos may be private later; the excerpts remain and no repository link is shown for them. Studio code is never quoted.
- [x] **A* framing** — `SpaceGame` vendors the A* Pathfinding Project, but the spawned enemy prefab uses `EnemyMove` chase-and-separation steering, not `EnemyAI`. The page presents the A* work as a bundled prototype and credits the package rather than the search algorithm.
- [ ] **Project media** — all nine covers are still placeholder SVGs. The frames, focal points and capture-reel plumbing are finished, but the real 16:9 stills are pending. Get them from press kits, official trailers or your own builds, then follow [`public/assets/img/README.md`](public/assets/img/README.md).
- [ ] **Portrait** — no public headshot is used. The avatar is a monogram; swap in a photo if one becomes available, and update the `alt` text.
- [ ] **Full job history** — only three roles are public (Youbiquo, Spicy Sparks, Miniclip). Older roles are omitted rather than guessed.
- [ ] **Education dates** — the University of Salerno degree is mentioned without dates, so the MAP dossier labels its period “DATES UNLISTED”. The 2014–2018 technical diploma is listed only as “2018, 95/100”.
- [ ] **Personal socials** — only GitHub and LinkedIn are confirmed. No itch.io, Bluesky, X, or personal site is linked.
- [ ] **Domain** — GitHub Pages URL is the assumed canonical. Update metadata and `og-card.png` if a custom domain is added.
- [ ] **Notes dates** — the seven notes are undated adaptations, not a historical devlog.
- [x] **Contact form** — an in-page requisition form posts to a provider-agnostic relay (Web3Forms, Formspree, or a custom worker). The destination address stays in the provider dashboard; the client bundle only carries the endpoint and an optional public key. The live site needs `VITE_CONTACT_ENDPOINT` set in the build environment.
- [ ] **Analytics/privacy** — none included.

The page intentionally avoids numbers it cannot support: there are no download counts, award claims, or team sizes.
