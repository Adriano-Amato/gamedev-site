# Project media guide

Everything here is a **16:9 landscape master**. The site never crops for you at
build time — `object-fit: cover` plus a focal point does the cropping in the
browser — so one good master works in the card, the dialog hero and the capture
reel.

The current `cover-*.svg` files are placeholders. They exist so the layout is
complete; replace them with real captures when you have them.

---

## 1. Specs

| Property | Preferred | Acceptable |
| --- | --- | --- |
| Aspect ratio | 16:9 | 16:9 (no exceptions) |
| Resolution | 1920 × 1080 | 1280 × 720 |
| Format | WebP | JPEG (quality ~82) |
| File size | ≤ 250 KB | ≤ 450 KB |
| Colour | sRGB | sRGB |

- No letterboxing. If a trailer frame has black bars, crop them off and rescale
  back to 1920 × 1080.
- No device frames, no mockup phones, no drop shadows baked into the image. The
  card already draws its own frame and scanline overlay.
- Keep the subject out of the outer ~8% of the frame. The dialog hero is a
  shorter cinematic crop of the same master, so centred subjects survive both.
- Do not upscale a small image to 1920 × 1080. A clean 1280 × 720 beats a mushy
  upscale.

Portrait 9:16 phone screenshots are the usual trap. They look fine on a store
page and terrible in a 16:9 slot. Use a landscape capture, a press-kit still or
a trailer frame instead.

---

## 2. Where to get them

Prefer official, high-resolution sources in this order:

1. **Press kit / media kit** — best quality, already landscape, usually
   watermark-free. Check the publisher's press page first.
2. **Trailer frames** — pause the official trailer at a readable moment, hide
   the player chrome, and grab a full-resolution frame. YouTube's own screenshot
   is 1280 × 720; a frame pulled from a 1080p download is better.
3. **Store listing screenshots** — convenient, but often portrait and sometimes
   annotated with marketing text. Take only the landscape ones.
4. **Your own capture** — for personal projects this is usually the best option:
   run the build, set a clean state, hide debug UI, and screenshot the game
   window at 16:9.

Per project:

| Project | Slug | Suggested source |
| --- | --- | --- |
| Gladiator Imperium | `gladiator-imperium` | App Store listing, Spicy Sparks press material |
| Battle Rivals | `battle-rivals` | Archived press stills or trailer (store listing is gone) |
| Golf Strike | `golf-strike` | Google Play landscape shots, Miniclip press kit |
| Baseball Home Run | `baseball-home-run` | Launch trailer frames |
| Golf Battle | `golf-battle` | Google Play landscape shots, Miniclip press kit |
| BBall Shootout | `bball-shootout` | Capture from the Android build |
| Clumsy Spaceships | `clumsy-spaceships` | Capture from the Unity/HTML5 build |
| Tower of Color | `tower-of-color` | Capture from the Unity build |
| MedQueue | `medqueue` | Desktop app screenshot, framed at 16:9 |

Only use images of games you actually worked on, and keep the publisher's
trademark intact. Studio stills are portfolio evidence, not assets to relicense.

---

## 3. Naming

```
assets/img/
├── cover-<slug>.webp          # card + dialog hero
├── shots/
│   ├── <slug>-01.webp         # capture reel, first shot
│   ├── <slug>-02.webp
│   └── ...
```

`<slug>` is exactly the `data-project` value in `index.html` and the key in the
`projects` object in `assets/js/main.js`: `gladiator-imperium`,
`battle-rivals`, `golf-strike`, `baseball-home-run`, `golf-battle`,
`bball-shootout`, `clumsy-spaceships`, `tower-of-color`, `medqueue`.

Number shots from `01` in the order you want them to appear.

---

## 4. Swapping a cover

A cover lives in **two** places. Update both or the card and the dialog will
disagree.

**a. The card** in `index.html` (search for the project's comment):

```html
<img src="assets/img/cover-bball-shootout.webp"
     alt="BBall Shootout: aiming line drawn from the ball to the hoop"
     width="1920" height="1080" loading="lazy"
     style="--media-focus: 50% 45%">
```

- Change `src`, `alt`, and the `width`/`height` pair to the real file's pixel
  size. The ratio hint prevents layout shift.
- `--media-focus` is an `object-position` value. `50% 45%` keeps the middle and
  nudges slightly above centre, which suits most game captures. Use
  `50% 60%` to favour the lower half, `35% 50%` to favour the left, and so on.

**b. The case-study entry** in `assets/js/main.js` (only the four dialog
projects: `bball-shootout`, `clumsy-spaceships`, `tower-of-color`, `medqueue`):

```js
image: "assets/img/cover-bball-shootout.webp",
imageAlt: "BBall Shootout: aiming line drawn from the ball to the hoop",
imageFocus: "50% 45%",
```

Keep `imageAlt` identical to the card `alt` so screen reader users hear the same
description in both places. Studio projects have no `projects` entry — update the
card only.

`alt` should describe what is happening in the shot, not repeat the title. If a
capture is purely decorative, prefer a real description anyway; it is the only
thing a screen reader gets.

---

## 5. Adding a capture reel

The dialog strip is driven by the project's `gallery` array. It hides itself
when the array is empty, so nothing breaks while you fill it in.

```js
gallery: [
  {
    src: "assets/img/shots/bball-01.webp",
    alt: "Drag-to-shoot aiming line with the power meter filling",
    label: "Aim",
    focus: "50% 40%",
  },
  {
    src: "assets/img/shots/bball-02.webp",
    alt: "Score screen showing unlocked ball skins",
    label: "Skins",
  },
],
```

| Field | Required | Purpose |
| --- | --- | --- |
| `src` | yes | Path to the 16:9 still |
| `alt` | yes | Describes the shot; used when it becomes the main image |
| `label` | no | Short caption on the thumbnail (2–10 characters works best) |
| `focus` | no | `object-position` applied when the shot is shown large |

Clicking a thumbnail swaps the dialog's main image and sets `aria-current` on
the active thumb. The dialog opens on the project cover with no thumb selected,
so the reel reads as "more captures" rather than a second cover.

Use the same 1920 × 1080 master for thumbnails — they render at 112 px wide, and
the browser downsamples cleanly. Do not create separate tiny thumbnails.

---

## 6. Optimising

- Export at 1920 × 1080, then compress. WebP at quality 80–85 is usually
  indistinguishable at these display sizes.
- Check the file size before committing. A 2 MB PNG cover defeats the point of a
  static site.
- Keep masters out of the repo. If you want to retain full-resolution originals
  for a press kit, store them outside `assets/` or in an ignored folder.
- If you keep `.jpg` files instead of `.webp`, use the same names with the other
  extension and update the paths accordingly.

---

## 7. Checklist

- [ ] 16:9, at least 1280 × 720, ideally 1920 × 1080
- [ ] No letterbox bars, device frames or marketing text overlays
- [ ] Subject survives a centre-weighted crop
- [ ] Named `cover-<slug>.webp` or `shots/<slug>-NN.webp`
- [ ] Card `src`, `alt`, `width`, `height` and `--media-focus` updated
- [ ] `image`, `imageAlt`, `imageFocus` updated for the four dialog projects
- [ ] `gallery` entries added where a reel makes sense
- [ ] File under ~250 KB and visually sharp at card size
- [ ] Page reloaded at 390 px and 1440 px to confirm the crop still reads
