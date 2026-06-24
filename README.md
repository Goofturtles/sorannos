# Soranno's Restaurant — website

A cinematic, multi-page site for Soranno's (family-run Italian restaurant, Port Credit, Mississauga).
It re-themes the scroll-driven "film" design language from the portfolio at
`goofturtles.github.io/portfolio` — GSAP + Lenis smooth scroll, full-bleed chapter
interstitials, big Anton display type, numbered sections, marquees and a custom cursor — into a warm Italian palette
(espresso / cream / red / trattoria gold).

## Stack
- Vanilla **HTML / CSS / JS** — no build step, no framework.
- **GSAP + ScrollTrigger + Lenis** loaded from CDN (`<script defer>`).
- Google Fonts: Anton, Playfair Display, EB Garamond, Inter, Pinyon Script.

## Structure
```
sorannos/
  index.html          Home
  our-story.html      Tony & Nadia / Puglia → Port Credit story
  menu.html           Full menu (filterable: feature/starters/mains/pasta/sides/desserts/drinks)
  reservations.html   Reservation request form
  contact.html        Contact + catering/events + map + delivery
  experiences.html    Private events / catering + "what's on" empty state
  css/styles.css      Design system + every shared component
  js/main.js          Shared engine (smooth scroll, reveals, cursor, nav, menu, forms)
```
The header / fullscreen menu / footer shell is **duplicated in each page** (intentional for a
no-build static site) — edit nav or footer in all six files.

## Run locally
Any static server works. With Python:
```
python -m http.server 3480 -d sorannos
# → http://localhost:3480/
```

## Deploy to a .com
It's static — upload the `sorannos/` contents to any static host (Netlify, Vercel,
GitHub Pages, Cloudflare Pages, or plain cPanel/FTP). No server runtime needed.

### Before you point a domain at it (pre-launch checklist)
1. **Self-host the photos.** Every image is one of Soranno's own photos, hotlinked from
   their live Wix CDN (`static.wixstatic.com`) — the storefront, their food, the set table
   and the Puglia street. Download these and serve them from a local `img/` folder before
   launch (and update the `<img src>`/`og:image` URLs), since hotlinking the old Wix site is
   fragile. For richer interior shots, add the restaurant's own photography.
2. **Update canonical + Open Graph URLs.** Every page's `<link rel="canonical">` and
   `og:url`/`og:image` point at `https://www.sorannosrestaurant.com/…`. Keep them only if
   you deploy to that exact domain; otherwise update them to the real deploy URL.
3. **Forms are `mailto:`-based** (no backend). Submitting opens the visitor's email client
   addressed to `sorannosrestaurant@gmail.com`. For real online booking, wire the forms to
   a service (e.g. Formspree) or a reservations platform; the phone number is the primary
   path either way.
4. **Optional performance polish:** add `<link rel="preload" as="image">` + `fetchpriority="high"`
   to the home hero image, explicit `width`/`height` on content images, and `loading="lazy"`
   on below-the-fold images for better LCP/CLS.

## Accessibility & motion
Honors `prefers-reduced-motion` (kills smooth scroll, parallax, marquees, cursor, count-ups),
ships visible keyboard focus rings, an accessible fullscreen menu (focus trap + `aria-expanded`
sync, removed from tab order when closed), labelled form fields, and AA-checked contrast.
