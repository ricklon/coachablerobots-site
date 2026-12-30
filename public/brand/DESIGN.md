# Coachable Robots design guide

One look for every Coachable Robots page and tool: the start page, the Coglet
site, the SmartCar guide, the hub dashboard, and anything new. It comes from
the Big Trak toy and the SmartCar4Activities operator console, and it is
implemented in **`cr.css`** (this folder). See it working:
<https://coachablerobots.org/brand/>.

## Voice

No-nonsense, clean, professional. The site looks like the tools people will
use. Write short, plain sentences that say what to do and what happens. Name
real things (the board, the button, the command) rather than abstractions.
No hype, no exclamation marks, no emoji in interface text.

## The look in one paragraph

Brown body, black-edged panels, a yellow/orange/red racing stripe under the
header and over the footer, and chunky keypad buttons in green, blue, gold and
red. Day mode is the toy's off-white; night mode is its brown. IBM Plex Sans
everywhere; IBM Plex Mono only for readouts, code, commands and logs.

## Logo

Two keypad keys side by side, a small red one and a bigger yellow one, over
the three-colour stripe where there's room for it.

- **The red key is smaller than the yellow one, on purpose:** red 14, yellow
  18, measured to the outside of the black edge. Don't even them up.
- They touch, and share the same centre line. Red is always on the left.
- Colours are `--cr-red` and `--cr-key` with a black edge, in both modes.
- In a page header use `.cr-logo`, which draws the two keys without the stripe.
  Everywhere else use the files in `icons/`; don't redraw it.

| File | Use for |
|---|---|
| `icons/favicon.svg` | Browser tabs, login pages, anywhere it can scale |
| `icons/favicon.ico` | Older browsers (16, 32 and 48px) |
| `icons/icon-192.png`, `icons/icon-512.png` | Phone and installed-app icons, on the day page colour |

`tests/logo.test.mjs` in the `coachablerobots-site` repo checks these sizes
before every publish.

## Colour

Use the tokens, never raw hex. All are defined in `cr.css` as `--cr-*`.

| Role | Token | Day | Night | Use for |
|---|---|---|---|---|
| Page | `--cr-bg` | `#efe9dd` | `#49392c` | Page background (with `--cr-grad`) |
| Panel | `--cr-panel` | `#faf7f0` | `#584536` | Cards, plates, anything with a black edge |
| Soft | `--cr-soft` | `#ebe3d4` | `#785e49` | Hover, table heads, step headers |
| Deep | `--cr-deep` | `#e3dac8` | `#2e241c` | Alternate bands, header bar, inline code |
| Edge | `--cr-line` | `#1c1510` | `#1c1510` | Every panel border (3px), dividers (2px) |
| Text | `--cr-ink` | `#1f1812` | `#f8f5f0` | Body text and headings |
| Muted | `--cr-mute` | `#5a4938` | `#dccdbd` | Secondary text, descriptions |
| Accent | `--cr-accent` | `#9a4a06` | `#f6c14d` | Links and highlighted text |
| OK | `--cr-ok` | `#15803d` | `#3fd35f` | Check marks, online dots |
| Bad | `--cr-bad` | `#ee7a1f` | `#ee7a1f` | Warning icons and borders, **not text** |

**Keypad colours** are the same in both modes. Each fill has its text colour:

| Key | Fill | Text | Means |
|---|---|---|---|
| Go | `--cr-go` `#008219` | `#f6f6f6` | The main action on the page; online, OK |
| Blue | `--cr-blue` `#1877a1` | `#f6f6f6` | Ordinary actions; category labels |
| Gold | `--cr-key` `#f2b11f` | `#2a1d11` | Secondary action; step numbers; day/night |
| Red | `--cr-red` `#d2352b` | `#fff7ef` | Stop, recording, danger, active tab |

One green button per view at most. Red is for stop and danger, never decoration.

### Contrast (checked)

All text pairs above meet WCAG AA (4.5:1) except these. Follow the rule:

- **Muted or accent text on Soft in night mode** (3.9 and 3.6:1). Put text on
  Panel or Deep instead; use Soft only behind `--cr-ink` (5.5:1).
- **`--cr-bad` orange** is 2.6:1 on a day panel. Use it for icons and borders
  next to text that says the same thing, never as the only signal.
- **The original Big Trak blue `#1f9bd1` and green `#008f1c`** (still in the
  SmartCar dashboard) fail with white text (2.9 and 3.9:1). The kit uses
  `#1877a1` and `#008219`, which pass; move old UIs over when they're touched.

## Type

- **IBM Plex Sans** 400/500/600/700 for everything. **IBM Plex Mono** 500 for
  readouts, commands, code, file names, device ids and logs.
- Headings: 700, tight (`line-height:1.1`, `letter-spacing:-.015em`), balanced.
  `h1` 34-58px fluid, `h2` 26-38px, `h3` 18px/600.
- Body 16px/1.6. Lead paragraphs 17px in `--cr-mute`, max 62 characters wide.
- Buttons and chips: uppercase, 700, slight letter spacing. Nothing else is
  uppercase except small section labels.
- Serve the fonts from your own site (`fonts/`, SIL OFL). Don't use Google
  Fonts: workshop tools must work offline and shouldn't call third parties.

## Components

All in `cr.css` with the `cr-` prefix. The gallery shows each one.

| Component | Class | Notes |
|---|---|---|
| Panel | `.cr-panel` | 3px black edge, 16px radius, soft shadow. The basic plate. |
| Button | `.cr-btn` `.go` `.key` `.stop` `.sm` | Keypad key: black edge, light inner rim, presses down. Min 48px tall (36px for `.sm`). |
| Chip | `.cr-chip` `.ok` `.key` `.warn` | Status and category labels. Short: one or two words. |
| Step number | `.cr-n` | Gold key with a number. For ordered steps. |
| Stripe | `.cr-stripe` | 12px yellow/orange/red. Under the header, over the footer. Nowhere else. |
| Header | `.cr-top` `.cr-logo` `.cr-mode` | Sticky; logo left, nav, day/night key right. |
| Check list | `.cr-checks` | Green check per item; `li.warn` gives an orange `!`. |
| Console | `.cr-console` | Always dark. `b` for a device name (gold), `em` for OK (green). |
| Cards | `.cr-cards` + `.cr-panel.cr-card` | Title row with a chip, a line of text, one link. |
| Band | `.cr-band`, `.cr-band.deep` | Page sections; alternate plain and deep. |

Rules:

- **Edges:** panels and keys always have the black edge; nothing floats
  without one. Use 3px for panels and keys, 2px for internal dividers.
- **Radius:** 16px panels and buttons, 12px small buttons and consoles, 10px
  step numbers. No sharp corners, no pill shapes except chips.
- **Spacing:** 14px between cards, 22px panel padding, bands 36-72px tall.
- **Icons:** prefer text and chips. If you need icons, use simple filled
  shapes in key colours with a black edge, like the logo.
- **Motion:** only the recording dot blinks. Buttons press down 2px. Respect
  reduced motion.

## Day and night

Use `light-dark()` only around colours. Browsers released before 2026
(Chrome 147 is one) reject it around a gradient or image and drop the whole
declaration, which left kit pages with no background; build gradients from
colour tokens instead, as `--cr-grad` does.

Both modes are required. Default to the system setting; the gold **Day/Night**
key (`theme.js`) overrides it and remembers the choice (`localStorage`
`cr-theme`). Use `light-dark()` tokens so a component needs no mode-specific
CSS. Check every new screen in both modes.

## Using the kit in a project

1. Copy `cr.css`, `theme.js`, `fonts/` and `icons/` into the project (for example
   `brand/`). Don't hotlink coachablerobots.org: the Coglet flasher and the
   SmartCar dashboard run at workshops with poor or no internet.
2. Link it: `<link rel="stylesheet" href="brand/cr.css">` and
   `<script src="brand/theme.js" defer></script>`; add
   `<button class="cr-mode" id="cr-mode" type="button">Night</button>` to the header.
3. Build pages from the components. Put page-specific CSS in the page, using
   the `--cr-*` tokens.
4. When the canonical kit changes, copy it again. The canonical copy lives in
   the `coachablerobots-site` repo under `public/brand/`.

Frameworks: in React/Tailwind projects (the SmartCar dashboard), map the
tokens into the Tailwind theme (`colors.panel = "var(--cr-panel)"` and so on)
and import `cr.css` once, rather than re-typing values.

## Don't

- Don't make the logo's two keys the same size, or redraw it.
- Don't add new colours. If something needs one, it's probably a chip or a key.
- Don't use the stripe as a divider inside content.
- Don't put text in `--cr-bad` orange, or white text on the old blue/green.
- Don't use gradients other than `--cr-grad` (page) and `--cr-stripe`.
- Don't mix in another typeface, or use Plex Mono for prose.
- Don't load fonts or scripts from third-party CDNs.
