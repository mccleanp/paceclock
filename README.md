# paceclock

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

The site is deployed automatically to
[paulmcclean.com/paceclock](https://paulmcclean.com/paceclock) via GitHub Pages.

On every push to `main`, the GitHub Actions workflow
(`.github/workflows/deploy.yml`) installs dependencies, runs `npm run build`,
and publishes the generated `public/` folder to GitHub Pages. The workflow can
also be triggered manually from the Actions tab (`workflow_dispatch`).
