# paceclock

## About

A swimming pace clock for the pool at Dungannon Leisure Centre (Mid Ulster
District Council). Dungannon Swimming Club and Island Triathlon Club use it
during training sessions. It is shown on a 500×500 pixel NovaStar LED screen
(about 2m × 2m) and must be readable from across a 25m pool. The facility
operator schedules the live URL on the screen for club sessions, so **every push
to `main` goes straight onto the pool screen**: test locally at 500×500 first.

See [CLAUDE.md](CLAUDE.md) for full context and constraints.

## Development

The site is built with [Eleventy](https://www.11ty.dev/). Source files live in
`src/`:

- `src/index.njk` — the page template
- `src/_includes/` — partials and assets (`app.js`, `style.css`, SVGs)

## Build

The contents of the `public/` folder are generated — do not edit them directly.
Edit the source files in `src/` and regenerate the output with:

```sh
npm run build
```

This runs Eleventy with `--input=src --output=public`.

## Deployment

**This is the old address.** The clock now lives in `timersion/paceclock` and runs at
`paceclock.timersion.com/<clock-id>`. This page stays up because the pool screen still
opens it. It sends the screen on once the new clock's relay has answered, and is a normal
clock until then (`src/_includes/move.js`). The clock ID comes from the Actions secret
`CLOCK_ID`. To turn the redirect off, delete the secret and run the workflow again.

The site is deployed automatically to
[paulmcclean.com/paceclock](https://paulmcclean.com/paceclock) via GitHub Pages.

On every push to `main`, the GitHub Actions workflow
(`.github/workflows/deploy.yml`) installs dependencies, runs `npm run build`,
and publishes the generated `public/` folder to GitHub Pages. The workflow can
also be triggered manually from the Actions tab (`workflow_dispatch`).
