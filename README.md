# Meat Shift — Island & Assault

A browser precision platformer with original pixel art, five branching courses, an illustrated island world map, and a final chase against the bomb-throwing Warden.

## Play

Run `npm start`, then open the printed localhost address. No dependencies or build step are needed. Set `PORT` if 4173 is already occupied. Any static host can serve `dist`.

- Arrows / A D: move. Shift / X: run.
- Space / Up / W / Z: jump; hold a ground jump for height.
- Hold toward a wall and tap jump to climb; hold away to launch. Shift increases launch speed.
- Space during death skips into the blackout. Space / Enter skips the replay.
- R: retry. Escape: pause. M: sound. F: fullscreen where supported.
- Touch buttons provide movement, run, jump, and pause.

Play shows a five-panel opening comic on the first campaign visit. Panels reveal automatically; Space advances them. The title screen has an animated factory landscape. The map is a painted island with forests, hills, a river, bridges, factories, a windmill, a castle, and a character marker that moves along your selection. It begins with only Ricochet available. Each clear unlocks the next course. All five must be cleared before The Warden race opens. The controls guide lives behind How to play; the scenes contain only directional arrows. Arrow keys select unlocked courses on the map; Enter starts one. Space does not start a course while the map canvas is focused. Screen changes fade out, switch while fully dark, and fade in; a short input guard blocks double activation. The pause screen includes the current course, time, retries, and clearly grouped actions.

## Game flow

The timer sits about one fifth of the way across the screen, displaying seconds with two decimals. Levels and hazards start moving immediately, even before input. It stops on death, pause, and completion. The successful attempt determines the grade: A+ at or below par, A through 1.3× par, B through 1.7×, C through 2.3×, then D.

Death does not freeze saws, particles, the rival, or collapsing platforms. The normal sequence lingers for 440 ms, fades over 180 ms, resets under black at 900 ms, then reveals over 180 ms. A fresh Space press shortens the remaining death to at most 220 ms while preserving a continuous fade. Repeated presses never extend it. Red fragments gather around the returning character, with a landing pulse and squash.

At the girl, the camera eases from its captured current view into a 1.72× close-up over 1.35 seconds and stamps the grade and time beside the characters. The Warden abducts her again on courses 1–5. The final race instead reunites the couple. Every failed attempt and the successful run then replay together in an overview, without a special trail on the winning run. Replay stays at normal speed for its full duration. Space / Enter or the Skip button leaves it after a brief input guard. Normal courses return to the map; the final race leads to a single “The end” screen.

Records use `meat-shift-v5` in browser storage. Existing v4/v3 records for the first five courses and sound/ghost preferences migrate. The redesigned boss gets a fresh record. Earlier saves are untouched. Progress persists across visits; replay tracks and red scenery marks last for the current level session.

How to play includes Reset progress, available from the title screen or pause menu. Confirmation clears this browser's unlocks, times, bandages, deaths, current run and intro flag, then fades back to the title. Play shows the opening comic again and only the first course is unlocked. Sound and ghost preferences stay. An explicit empty current save prevents legacy records from being imported again; cancel leaves everything intact. The title screen uses a larger logo, raised buttons and a continuous factory rooftop with contact shadows, distant smoke, atmospheric layers and foreground machinery.

## Movement and presentation

Physics runs at 120 Hz with separate horizontal/vertical collision and forgiving damage boxes. Walk/run speeds are 420/650 pixels per second. Sprint reaches full speed in 110 ms. Ground jumps retain variable height, a 100 ms ledge grace period, and a 120 ms input buffer.

Wall contact releases immediately when steering away. The slide settles at 180–220 pixels per second. Wall jumps launch at 950 vertically, with 680 outward speed, 830 with sprint, or 380 when holding toward the wall to chain a climb. The steering lock lasts 35 ms; 120 ms of wall grace accepts direction-before-jump inputs. A quick tap does not cut the initial wall launch, and outward momentum survives for 320 ms. These are custom values, not the original game's constants.

Sprites have distance-driven footfalls, arm swings, body bounce, jump stretch, landing squash, and wall-slide poses. Running, sliding, landing, and dying paint floors, walls, spikes, and moving saws. Reduced-motion preferences suppress extra sprite bounce, camera shake, and speed echoes. The ordinary camera shows 860 world pixels vertically at typical desktop proportions.

## Courses

1. **Ricochet** — 1840 × 1150. A starting wall slot, a machine roof route, and a low underpass.
2. **Crosscut** — 1900 × 1270. Travel left through columns, choosing the roof or service tunnel.
3. **Needle Thread** — 1280 × 1850. Two narrow climbing shafts, moving saws, wall spikes, and a crossover.
4. **Pendulum** — 2200 × 1340. High machinery transfers or low crumbling bridges beneath swinging blades.
5. **Dead Reckoning** — 2000 × 1600. An outer loop returns over the engine; a tight central climb cuts through it.
6. **The Warden** — 3100 × 1800. A three-second countdown starts a rising chase, climbing 1376 pixels from spawn to finish. Beat the Warden's 12.56-second run to reunite the couple. The opponent uses a verified control-only recording through the same live course, with no teleporting or rubber-banding. The Warden winds up for 580 ms, marks the target, then throws a bomb along a fixed 620 ms arc. The blast lasts 340 ms. Every third throw becomes a double volley. Targets lock when the warning starts and never track the player afterward. Bombs and warnings pause with the game, reset on death, and appear in the attempt replay. Losing restarts both racers and the countdown.

## Verification and source

`npm test` runs 61 checks covering both routes in every normal course, all six collectible detours, boss wins/losses, powerful wall launches, immediate release, death skipping, moving death scenes, progression gates, save migration, progress reset, comic sequencing, timer format, replay retention, grades, paint, and camera coverage, constant-speed replay, smooth finish framing, input guards, and aimed boss attacks. `npm run build:rival` regenerates the opponent recording after physics or geometry changes.

`tests/solve.mjs` supplies ordinary controls through the actual simulation: no teleports, invulnerability, or disabled hazards. Several route plans wait for hazard phases. These establish reachability; player feedback remains useful for difficulty and feel.

`scripts/browser-qa.mjs` builds ignored local-only preview pages using those same input recordings, isolated in-memory progress, and optional holds during the ending/replay. Remove generated `dist/qa-*` files before publishing. They are not part of the hosted game.

Core files: `engine.js` (movement and simulation), `session.js` (campaign states and transitions), `boss.js` (telegraphed attacks), `world-art.js` (illustrated front end), `progress.js` (unlocks and records), `renderer.js` (world and camera), `actors.js` (characters), `story.js` (comic and ending), `blood.js` (surface marks), `replay.js` (recording), `levels.js` (courses), and `game.js` (input, sound, menus).

## Design references

The mechanics study follows Team Meat's emphasis on tuning controls through simple test rooms, forgiving input timing, short retries, and showing the player's attempts together. Sources consulted in earlier revisions: [Team Meat interview](https://www.gamereactor.eu/team-meat-vs-the-world-part-1/), [Team Meat postmortem](https://www.gamedeveloper.com/audio/postmortem-team-meat-s-i-super-meat-boy-i-), and [Tommy Refenes interview](https://github.com/Isetta-Team/Isetta-Website-Raw/blob/master/docs/interviews/TommyRefenes-interview.md).

The art, villain, courses, and tuning are original. No original game assets or music are included.
