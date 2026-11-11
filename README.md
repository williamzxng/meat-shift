# Meat Shift — The Factory Run

A browser precision platformer with original pixel art, six courses, a world map, and a final rival race. Play fills the window with a small timer; menus and the replay/grade screens sit outside active play.

## Playing

Run `npm start`, then open http://127.0.0.1:4173. No dependencies or build step are required. The `dist` folder can be served by any static web host.

- A/D or left/right arrows move. Shift/X runs.
- Space/Z/W/Up jumps. Hold for height, release for a short hop.
- At a wall, hold toward it and tap jump to chain a tight climb. Hold away and jump to launch across a gap. Shift adds launch speed.
- R retries with the same blackout as a death. Escape/H opens the pause menu.
- M toggles sound. F toggles fullscreen where supported.
- Touchscreens have unobtrusive movement, jump, run, and pause buttons over the scene.

From the main menu, choose Play to open the factory map, select a course, then enter it. All six courses are available for practice. The controls guide is available from the main menu and pause menu; the first course also has painted instructions in the scene.

Reach the mint-green girl with the bow. Optional bandages are kept only when the same attempt reaches the exit. The save slot is `meat-shift-v4`: records from the unchanged five v3 courses migrate, along with sound and ghost preferences. Earlier saves remain untouched. Scores and bandages persist in this browser; attempt replays and scenery stains last for the current level session.

## Animation, timing, and replay

- The character has distance-driven footfalls, arm swings, a running lean, body bounce, idle breathing/blinking, jump stretch, landing squash, and a wall-slide pose. Reduced-motion preferences suppress extra bounce, shaking, and speed echoes.
- The camera shows 860 world pixels vertically rather than 640 at a typical desktop aspect ratio, about 34% more of the scene. It still tracks fast transfers in both directions.
- Running, sliding, landing, and dying leave red marks. They attach to floors, walls, spikes, and moving/rotating saws. Retry does not clear the paint layer.
- Death freezes the impact briefly, leaves the burst visible for about 650 ms, fades to black over 280 ms, then resets under black. The complete sequence including reveal takes about 1.44 seconds.
- Reaching the girl freezes the timer and plays a 2.8-second sequence: the villain flies in, captures her in a beam, and carries her away. Winning the final race plays a rescue instead.
- The camera then shows the entire level and every attempt simultaneously, synchronized to each attempt's start. Failed runs burst where they ended; the successful run has a gold trail. Replay can be paused, skipped, or watched again from the result screen. Very long runs play faster to keep the review short; their timestamps remain aligned.
- Time-based grades are A+ at or below par, A through 1.3× par, B through 1.7×, C through 2.3×, then D. Deaths are shown separately. Pause, death, the ending sequence, and replay do not add to the successful attempt's time.
- Replay recordings keep every attempt, thinning older samples if necessary rather than dropping entire attempts. Long individual tracks also adapt their sampling rate. Paint is bounded to 2,400 decals to limit memory use.

## Movement tuning

| System | Earlier scrolling version | Current movement |
| --- | --- | --- |
| Horizontal top speed | 240 walk / 340 run | 380 walk / 560 run; sprint accelerates fully in under 0.1 seconds |
| Wall launch | 200 horizontal / 865 vertical | 475 outward, 580 with sprint, or 270 when holding toward the wall; 920 vertical |
| Steering | Slower acceleration and longer wall lock | Faster air control, 55 ms wall lock, outward launch momentum retained for 220 ms |
| Full jump | About 185 pixels | About 190 pixels, with variable height and a quick downward arc |
| Levels | Mostly ascending platform sequences | Two distinct routes per map: shafts, hanging machinery, underpasses, and a returning loop |
| Hazards | Linear moving saws and floor spikes | Linear, orbital, and chained pendulum saws; floor, wall, and ceiling spikes |
| Camera and feedback | Smooth follow | Faster follow, longer look-ahead, brief speed afterimages, and distinct climbable-wall markings |

The responsive movement from the Ricochet update is retained. This revision adds presentation and game flow without changing the established jump distances.

Physics runs at 120 Hz. Vertical and horizontal collision remain separate, with forgiving damage boxes. A 100 ms ledge grace period and 120 ms jump buffer are retained. Wall grace lasts 140 ms, with a 75 ms detachment delay to accept direction-before-jump inputs. These are custom tuning values, not a reconstruction of Team Meat's original constants.

## The six courses

1. **Ricochet** — 1840 × 1150. A starting slot teaches chaining. Launch over the central machine and hanging column, or descend into a low underpass. A high side climb holds the bandage.
2. **Crosscut** — 1900 × 1270. Travel left through staggered columns. Take the exposed roof or thread the service tunnel under the machine, then climb out at the far end.
3. **Needle Thread** — 1280 × 1850. Two 160-pixel shafts flank a central spine. One has moving saws; the other has wall spikes and an outside bandage alcove. A middle opening connects the shafts.
4. **Pendulum** — 2200 × 1340. Hanging machines form a high transfer route. Below them, crumbling bridges pass beneath three swinging blades. An orbiting saw guards the upper collectible.
5. **Dead Reckoning** — 2000 × 1600. Follow the lower passage into the right-hand shaft, climb, then return left over the engine. A demanding central wall climb cuts out the outer loop.
6. **Redline** — 3100 × 1400. A three-second countdown starts a race across machinery, shafts, and saws. Reach the girl before the rival's 13.30-second finish to win the game. Losing automatically restarts the race with a fresh countdown. The rival follows a verified control-only run through the same physics and live hazards; it does not teleport or change speed to match the player. Pausing also pauses the rival.

These scrolling layouts are a requested departure from the original game's emphasis on short, quickly readable challenges. Painted arrows and camera look-ahead help reveal route choices. Upper and lower routes reconnect, allowing some missed transfers to become recoveries. There are no limited lives or loading screens between attempts.

## What the original developers said

**Tune controls through play, then build for them.** In their 2010 interview, Team Meat described using simple test levels to tune air friction and wall jumps. They added wall-contact forgiveness after observing players press away before jumping. That informed this revision's wall grace, stronger air control, and repeated-route tests. [Team Meat interview, Gamereactor](https://www.gamereactor.eu/team-meat-vs-the-world-part-1/)

**Reduce frustration around difficulty.** Their postmortem emphasized unlimited attempts, short respawn times, readable goals, and positive feedback. It also described the completed-level replay as a way to show improvement. Here the blackout adds weight and the synchronized replay shows the whole sequence of attempts. [Team Meat's postmortem](https://www.gamedeveloper.com/audio/postmortem-team-meat-s-i-super-meat-boy-i-)

**Build for feel rather than realistic physics.** Refenes described the movement as the result of iteration rather than physical accuracy. He also described a custom engine, layered PNG artwork in the original game, small level-data files, and cached visual palettes that kept loading quick. Our equivalent is a small, custom movement simulation, original Canvas sprites, and in-memory room resets; rebuilding their engine is unnecessary for the same design principles. [Tommy Refenes interview, Isetta Team](https://github.com/Isetta-Team/Isetta-Website-Raw/blob/master/docs/interviews/TommyRefenes-interview.md)

## Code and verification

- `dist/engine.js`: physics, collision, hazards, collectibles, death/reveal states.
- `dist/camera.js`: bounded camera follow and the blackout envelope.
- `dist/levels.js`: world dimensions, geometry, hazards, and directional cues.
- `dist/renderer.js`: scenery, pixel characters, particles, parallax, camera transforms.
- `dist/actors.js`: character animation and the capture/rescue choreography.
- `dist/blood.js`: surface-attached persistent paint and particle impacts.
- `dist/replay.js`: timestamp sampling and bounded recording compression.
- `dist/session.js`: play, pause, countdown, endings, replay, and result states.
- `dist/game.js`: input, sound, menus, map, timer, and UI connections.
- `dist/progress.js`: grades, save migration, and personal-best records.
- `dist/rival.js`: the rival's recorded course. Regenerate with `npm run build:rival` after changing its geometry or physics.
- `tests/solve.mjs`: control-only plans for the ten branching routes, boss route, all six bandage detours, and rival. No teleportation, invulnerability, or disabled hazards. Some plans wait briefly to align with hazards.
- `tests/game.test.mjs` and `tests/presentation.test.mjs`: 46 checks covering routes, physics, replay retention, pause/timer behavior, race outcomes, grades, migration, and surface marks. Run `npm test`.
- `scripts/browser-qa.mjs`: creates two ignored local-only preview files that substitute verified inputs into the real game UI. It uses separate in-memory progress. Remove generated `dist/qa-game.js` and `dist/qa-preview.html` before packaging; they are not part of the hosted game.

Route simulations establish reachability; they do not substitute for human difficulty tuning. Browser checks cover the menus, scene instructions, keyboard movement, persistent marks, longer death sequence, capture/rescue animation, simultaneous replay, and result screens.

The game is a mechanics study with original art, an original villain and rival, and custom tuning. It does not include the original game's assets, level editor, or music.
