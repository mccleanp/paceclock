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
- Maybe later: coach controls (stopwatch, countdown, interval sets).

## Coach controls (in design)

- Nobody can touch the screen, and the operator's scheduled URL cannot change.
- Chosen approach: a **phone remote via a relay**. A coach page on a phone writes
  state to a small hosted store; the clock page polls it (XHR every 1–2s).
- Poolside mobile data is reliable, so phones can reach the relay.
- Send **absolute times** (e.g. `startAt`), not "start now" commands. Both clocks
  are NTP-synced, so the screen starts on time whatever the polling delay, and it
  recovers correctly after a reload.
- First step: find out what the NovaStar widget supports. Changing the screen's
  URL is hard, so the checks run **on the main clock page**. Their results show
  as 10 tiny dots in the bottom-left corner (green pass, red fail, yellow
  pending), starting 5s after load. Read them from a photo of the screen.
  Results from the real screen are still pending.

### Capability dots (left to right)

| # | Check | Green means |
|---|-------|-------------|
| 1 | ES6 syntax | `let`, arrow functions and template literals work |
| 2 | Promise + fetch | both exist |
| 3 | EventSource | exists (server-sent events possible) |
| 4 | localStorage | can write and read |
| 5 | XHR same-origin | request to the page's own URL works |
| 6 | Clock vs server | device clock within ±2s of the server's `Date` header |
| 7 | XHR cross-origin A | request to `httpbin.org` works (CORS) |
| 8 | XHR cross-origin B | request to `api.github.com` works (CORS) |
| 9 | WebSocket | connects to `wss://echo.websocket.org` |
| 10 | Polling | 30 requests 2s apart (about 1 minute) all succeed; yellow while running |

- The checks live in `src/_includes/probe.js` (order: `PROBE_CHECKS`). Every
  check is wrapped so it can never break the clock.
- `src/probe.njk` (`/paceclock/probe/`) shows the same checks as a full table,
  for local testing.
- Remove the dots once the results are known.
