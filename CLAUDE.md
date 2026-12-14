# Pace clock — project context

A pace clock for the swimming pool at **Dungannon Leisure Centre** (run by
**Mid Ulster District Council**). It is used during club training sessions by
**Dungannon Swimming Club** and **Island Triathlon Club**.

## Display hardware

- **NovaStar** LED screen, **500×500 pixels**, about **2m × 2m** (~4mm pixel pitch).
- Read from up to **25m away** (across a 25m pool), often from in the water with
  goggles on. Keep hands, numbers and text large and high-contrast.
- Design and test at exactly 500×500 CSS pixels.

## How the page is loaded

- The NovaStar player's **built-in web widget** loads the **live URL**
  (https://paulmcclean.com/paceclock).
- The widget is likely an old embedded browser. Keep the code conservative:
  ES5 JavaScript (no arrow functions, `let`/`const`, modules, etc.) and simple CSS.
- The page must be self-contained (CSS, JS and SVGs inlined via Eleventy includes)
  with no external requests.
- Right-click copies the page as a `data:` URL. This is a fallback for offline
  use and is not used in practice.

## Time source

- The page uses the player device's clock (`new Date()`). The player is synced by
  NTP, so no server time offset is needed.

## Operation

- The **facility operator** schedules the clock URL for club session times. At
  other times the screen shows the operator's rotating playlist. The clubs cannot
  change the schedule.
- **Every push to `main` deploys straight to the live pool screen** (GitHub Pages).

## Rules for changes

- Before pushing to `main`, test every change locally: `npm run build`, then
  `npm run serve`, and view it at a 500×500 viewport.
- Edit `src/` only. `public/` is generated.
- Keep one shared page for both clubs. All three logos are always shown:
  `club.svg` (Dungannon Swimming Club, top left), `council.svg`
  (Mid Ulster District Council, top right), `itc-logo.svg`
  (Island Triathlon Club, bottom right).

## Current features

- Analog pace clock face with four coloured hands 15 seconds apart. The black hand
  is at 12 on :00 (red, green and yellow follow at 15s offsets).
- 12-hour digital time of day and the full date below the face.

## Scope

- Now: free-running display only. No interaction.
- Maybe later: coach controls (stopwatch, countdown, interval sets). These would
  need an input method that works with the NovaStar setup.
