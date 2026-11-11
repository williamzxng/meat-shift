# Meat Shift — Ricochet update

A browser precision platformer with original pixel art. The game fills the window; its level selector, scores, and settings appear only when paused.

## Playing

Run `npm start`, then open http://127.0.0.1:4173. No dependencies or build step are required. The `dist` folder can be served by any static web host.

- A/D or left/right arrows move. Shift/X runs.
- Space/Z/W/Up jumps. Hold for height, release for a short hop.
- At a wall, hold toward it and tap jump to chain a tight climb. Hold away and jump to launch across a gap. Shift adds launch speed.
- R retries with the same blackout as a death. Escape/H opens the pause menu.
- M toggles sound. F toggles fullscreen where supported.
- Touchscreens have unobtrusive movement, jump, run, and pause buttons over the scene.

Reach the mint-green friend. Each level leads directly into the next. Optional bandages are kept only when the same attempt reaches the exit. New maps use a separate save slot (`meat-shift-v3`), so old records are not mistaken for records on the new courses. Sound and ghost preferences carry forward from v2 or v1. Earlier saves remain untouched.

## What changed

| System | Previous scrolling version | Ricochet update |
| --- | --- | --- |
| Horizontal top speed | 240 walk / 340 run | 380 walk / 560 run; sprint accelerates fully in under 0.1 seconds |
| Wall launch | 200 horizontal / 865 vertical | 475 outward, 580 with sprint, or 270 when holding toward the wall; 920 vertical |
| Steering | Slower acceleration and longer wall lock | Faster air control, 55 ms wall lock, outward launch momentum retained for 220 ms |
| Full jump | About 185 pixels | About 190 pixels, with variable height and a quick downward arc |
| Levels | Mostly ascending platform sequences | Two distinct routes per map: shafts, hanging machinery, underpasses, and a returning loop |
| Hazards | Linear moving saws and floor spikes | Linear, orbital, and chained pendulum saws; floor, wall, and ceiling spikes |
| Camera and feedback | Smooth follow | Faster follow, longer look-ahead, brief speed afterimages, and distinct climbable-wall markings |

The full-window scene, pause-only menu, progressive wall slide, and weighty blackout respawn remain. Death includes an impact stop, rapid fade to full black, reset under black, and a short reveal, taking about 640 ms in total.

Physics runs at 120 Hz. Vertical and horizontal collision remain separate, with forgiving damage boxes. A 100 ms ledge grace period and 120 ms jump buffer are retained. Wall grace lasts 140 ms, with a 75 ms detachment delay to accept direction-before-jump inputs. These are custom tuning values, not a reconstruction of Team Meat's original constants.

## The five routes

1. **Ricochet** — 1840 × 1150. A starting slot teaches chaining. Launch over the central machine and hanging column, or descend into a low underpass. A high side climb holds the bandage.
2. **Crosscut** — 1900 × 1270. Travel left through staggered columns. Take the exposed roof or thread the service tunnel under the machine, then climb out at the far end.
3. **Needle Thread** — 1280 × 1850. Two 160-pixel shafts flank a central spine. One has moving saws; the other has wall spikes and an outside bandage alcove. A middle opening connects the shafts.
4. **Pendulum** — 2200 × 1340. Hanging machines form a high transfer route. Below them, crumbling bridges pass beneath three swinging blades. An orbiting saw guards the upper collectible.
5. **Dead Reckoning** — 2000 × 1600. Follow the lower passage into the right-hand shaft, climb, then return left over the engine. A demanding central wall climb cuts out the outer loop.

These scrolling layouts are a requested departure from the original game's emphasis on short, quickly readable challenges. Painted arrows and camera look-ahead help reveal route choices. Upper and lower routes reconnect, allowing some missed transfers to become recoveries. There are no limited lives or loading screens between attempts.

## What the original developers said

**Tune controls through play, then build for them.** In their 2010 interview, Team Meat described using simple test levels to tune air friction and wall jumps. They added wall-contact forgiveness after observing players press away before jumping. That informed this revision's wall grace, stronger air control, and repeated-route tests. [Team Meat interview, Gamereactor](https://www.gamereactor.eu/team-meat-vs-the-world-part-1/)

**Reduce frustration around difficulty.** Their postmortem emphasized unlimited attempts, short respawn times, readable goals, and positive feedback. It also described the completed-level replay as a way to show improvement. Here the blackout adds weight without turning each mistake into a long wait. [Team Meat's postmortem](https://www.gamedeveloper.com/audio/postmortem-team-meat-s-i-super-meat-boy-i-)

**Build for feel rather than realistic physics.** Refenes described the movement as the result of iteration rather than physical accuracy. He also described a custom engine, layered PNG artwork in the original game, small level-data files, and cached visual palettes that kept loading quick. Our equivalent is a small, custom movement simulation, original Canvas sprites, and in-memory room resets; rebuilding their engine is unnecessary for the same design principles. [Tommy Refenes interview, Isetta Team](https://github.com/Isetta-Team/Isetta-Website-Raw/blob/master/docs/interviews/TommyRefenes-interview.md)

## Code and verification

- `dist/engine.js`: physics, collision, hazards, collectibles, death/reveal states.
- `dist/camera.js`: bounded camera follow and the blackout envelope.
- `dist/levels.js`: world dimensions, geometry, hazards, and directional cues.
- `dist/renderer.js`: scenery, pixel characters, particles, parallax, camera transforms.
- `dist/game.js`: input, sound, pause menu, automatic progression, storage.
- `tests/solve.mjs`: control-only plans for both routes through each map and all five bandage detours. No teleportation, invulnerability, or disabled hazards. A few plans wait briefly at the start to align with moving hazards.
- `tests/game.test.mjs`: 35 checks covering the ten routes, five collectible runs, distinct passages, launch speed, wall chains, camera visibility, hazards, and retries. Run `npm test`.

Route simulations establish reachability; they do not substitute for human difficulty tuning. Keyboard wall chains, sprint movement, the new scenery and moving hazards, level selection, and blackout respawns were also checked in the browser.

The game is a mechanics study with original art and custom tuning. It does not include the original game's bosses, characters, level editor, music, or simultaneous multi-attempt replay.
