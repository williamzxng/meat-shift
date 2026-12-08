# Meat Shift

[Play Meat Shift](https://williamzxng.github.io/meat-shift/) · [Watch the demo clip on X](https://x.com/willz4400/status/2120878672907514190)

Sprint and wall-jump through five branching factory courses, then chase the Warden. Pick a stage from the city map and beat its target time for a better grade. Hold jump for height or push away from a wall as you jump to launch across a gap.

## How it works

The game draws its pixel art on a browser canvas. `dist/levels.js` lays out the courses, `dist/engine.js` handles movement and collisions, and `dist/renderer.js` draws the result. The game ships as plain JavaScript and runs directly from `dist/`.

## Run locally

```sh
npm start
```

[Bundled font license](dist/fonts/OFL.txt).
