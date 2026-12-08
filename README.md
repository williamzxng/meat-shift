# Meat Shift

[**Play Meat Shift**](https://williamzxng.github.io/meat-shift/) · [Gameplay preview](#gameplay-preview)

Meat Shift is a browser precision platformer with five factory courses and a final chase against the Warden. Pick a route on the city map, use wall jumps and sprinting to clear hazards, and beat the target time for a better grade. Failed attempts feed the visual replay after a clear.

**Stack** · Vanilla JavaScript, HTML/CSS, Canvas 2D, Web Audio, Node.js for local serving and tests, GitHub Pages. The game has no third-party runtime packages.

## Controls

| Action | Keyboard |
| --- | --- |
| Move | A/D or left/right arrows |
| Jump or wall-jump | Space, Z, W, or up arrow. Hold jump for more height |
| Sprint | Shift or X |
| Retry or pause | R or Esc |

Touch play uses the on-screen movement, jump, and sprint buttons.

## How it was built

1. **Start with the feel of movement.** The original project discussion centred on a small platformer where input, physics, and collision could be understood independently. The finished engine steps at 120 Hz. Holding jump changes ascent, and jumping off a wall adds horizontal velocity. The renderer runs on browser frames while the simulation advances in fixed steps.
2. **Author courses as data.** Each level defines its start, geometry, hazards, goal, and time targets. Course layout lives separately from collisions, so a new route can reuse the movement model. The Warden finale adds chase behavior, attack warnings, and a different failure condition.
3. **Keep attempts and presentation outside movement.** The session controls the title, comic, map, running level, and finish flow. It records attempt data so failures and the successful run can be replayed. Progress in the current session resets on refresh. Audio and ghost preferences can persist locally.
4. **Build atmosphere with the browser’s drawing and audio APIs.** Canvas layers the world, character, camera, and effects. Web Audio handles the score and reactive sounds separately from the physics tick.

## Find your way around the code

| File | Responsibility |
| --- | --- |
| [dist/game.js](dist/game.js) | Browser startup, input, UI updates, and fixed-step scheduling |
| [dist/engine.js](dist/engine.js) and [levels.js](dist/levels.js) | Movement, hazards, timing, level data, and goal checks |
| [dist/session.js](dist/session.js), [progress.js](dist/progress.js), and [replay.js](dist/replay.js) | Session flow, course progress, and playback of attempts |
| [dist/boss.js](dist/boss.js) and [rival.js](dist/rival.js) | Warden attacks and chase logic |
| [dist/renderer.js](dist/renderer.js) and [music.js](dist/music.js) | Canvas presentation and Web Audio scheduling |

## Run and check a change

Use Node.js 22 or newer. Run `npm start` in the repository root and open `http://127.0.0.1:4173/`. Set `PORT` when you need another port. Run `npm test` separately to check physics, presentation, music, render regressions, and scaling.

The [Pages workflow](.github/workflows/pages.yml) serves the checked-in `dist/` directory from `main`. No bundling step is needed. For a level or movement change, test a short jump, a held jump, a wall jump, a death/reset, and a successful finish. If you change the last stage, also check Warden warnings, pause/resume, and replay. See the [bundled font license](dist/fonts/OFL.txt).

## Gameplay preview

[![Meat Shift gameplay preview](https://pbs.twimg.com/amplify_video_thumb/2120878317184425984/img/j7eQbemPPhFJQFns.jpg)](https://x.com/willz4400/status/2120878672907514190)

[Watch the original recording on X](https://x.com/willz4400/status/2120878672907514190).
