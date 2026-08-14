# Doomsday

A mobile-first PWA for practicing the [doomsday algorithm](https://en.wikipedia.org/wiki/Doomsday_rule) — mental math for naming the day of the week for any date. Ported from a self-contained HTML prototype to React + TypeScript + Vite.

Fresh random date every round, optional timer mode with a running average, and a step-by-step breakdown of the odd+11 method for each answer.

## Development

```sh
bun install
bun dev
```

## Build

```sh
bun run build
bun run preview
```

## Deploy

Live at https://doomsday-game.netlify.app, deployed manually:

```sh
bun run build
netlify deploy --prod --dir=dist
```
