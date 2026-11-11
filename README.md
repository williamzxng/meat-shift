# Meat Shift

A playable five-room precision platformer inspired by the movement and retry loop of Super Meat Boy, with original procedural pixel art. This is a mechanics study with custom tuning, not a recreation of the original game's code or assets.

## Play locally

Run `npm start` from this folder and open http://127.0.0.1:4173. There are no packages to install and no build step. The `dist` directory is also ready for any static web host. JavaScript modules need an HTTP server rather than opening the HTML file directly.

Move with A/D or left/right arrows. Jump with Space, Z, W, or Up. Hold Shift or X to run. Release jump early for a short hop. Push toward a wall to slide, then press jump again to kick off. R restarts and Escape pauses. Touch controls appear on touchscreens.

Reach the mint-green friend. Collecting a bandage only counts if you finish that same attempt. Best times, bandages, completed rooms, deaths, sound preference, and ghost preference are saved in browser storage. Sound is opt-in. All five rooms are available immediately.

## The mechanics and what had to be built

| System | Purpose and implementation |
| --- | --- |
| Horizontal movement | Acceleration, friction, 260 px/s walking, 400 px/s running, and strong air steering. The velocity carries into a jump. |
| Variable jumps | A 650 px/s upward impulse and 1900 px/s² gravity. Releasing jump cuts upward speed so taps make short hops. |
| Wall movement | Pushing toward a wall caps falling speed at 115 px/s. A fresh jump input kicks the player away at 320 px/s and upward at 625 px/s. A brief steering lock makes the push readable. |
| Forgiving input | 85 ms of coyote time and 110 ms of jump buffering. These are tuning choices for this prototype, not a claim about the original game's exact constants. |
| Collision | Axis-separated rectangle collision at a fixed 120 Hz simulation rate. Damage boxes are slightly smaller than the art. Saws use circle-to-rectangle checks. |
| Hazards | Spikes, repeating moving saw paths, pits, and platforms that crumble 0.6 seconds after landing. |
| Retry loop | One hit kills. A 230 ms particle burst leads straight back to a reset room. R gives an immediate manual restart. No limited lives or mid-room checkpoints. |
| Level progression | Five small, handcrafted, single-screen rooms. Each introduces a mechanic before the finale combines them. |
| Goals and rewards | Reach the friend, beat the target for A+, find one optional bandage per room, and improve the locally saved best time. |
| Feedback | Original pixel characters, industrial scenery, particles, a little screen shake, and synthesized sound. Reduced-motion preferences suppress shake and particles. |
| Ghost | Optional playback of the immediately preceding attempt at the same attempt time. It is visual only and cannot collide. |
| Game states | Ready, playing, paused, dead/respawning, complete, and help. Backgrounding the page automatically pauses. |
| Interface | Room selector, time/death/best counters, controls, help dialog, touch input, and campaign progress. |

## Five-level progression

1. **The First Cut** — three stepped platforms teach speed, variable jumps, and a simple spike obstacle.
2. **Cling Film** — a shaft teaches wall slides and repeated wall kicks before a raised exit route.
3. **Safety Third** — moving saws test the timing and takeoff position of familiar jumps.
4. **Falling Apart** — short-lived floors reward planning the next jump before landing.
5. **The Last Shift** — a wall climb, spikes, moving saws, and crumbling platforms combine the previous lessons.

## Project structure

- `dist/engine.js`: deterministic physics and room state, independent of rendering.
- `dist/levels.js`: editable room geometry, spawn/exit positions, hazards, collectibles, and target times.
- `dist/renderer.js`: Canvas pixel art, scenery, characters, animated hazards, and particles.
- `dist/game.js`: input, fixed-step loop, sound, UI, and browser persistence.
- `dist/index.html` and `dist/style.css`: responsive game shell and instructions.
- `tests/game.test.mjs`: complete-room routes and focused physics/retry checks. Run `npm test`.
- `tests/solve.mjs`: deterministic route runner and optional seeded route search using normal controls.

The scope intentionally excludes bosses, unlockable characters, warp zones, a level editor, online leaderboards, gamepad support, and the original game's simultaneous multi-attempt replay. Those are later expansions; movement feel, collision, fast retries, and good level layouts form the playable foundation.

Reference for the original game's wall-leaping, saws, crumbling environments, and wider features: [Super Meat Boy's official Steam listing](https://store.steampowered.com/app/40800/Super_Meat_Boy/).
