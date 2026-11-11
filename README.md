# Meat Shift — scrolling-world revision

A browser precision platformer with original pixel art. The game fills the window; its level selector, scores, and settings appear only when paused.

## Playing

Run `npm start`, then open http://127.0.0.1:4173. No dependencies or build step are required. The `dist` folder can be served by any static web host.

- A/D or left/right arrows move. Shift/X runs.
- Space/Z/W/Up jumps. Hold for height, release for a short hop.
- Push into a wall to slide; press jump again to kick upward and away.
- R retries with the same blackout as a death. Escape/H opens the pause menu.
- M toggles sound. F toggles fullscreen where supported.
- Touchscreens have unobtrusive movement, jump, run, and pause buttons over the scene.

Reach the mint-green friend. Each level leads directly into the next. Optional bandages are kept only when the same attempt reaches the exit. New maps use a separate save slot (`meat-shift-v2`), so old room records are not mistaken for records on the new courses. Sound and ghost preferences carry forward. The old save remains untouched.

## What changed

| System | Previous prototype | Current version |
| --- | --- | --- |
| Presentation | Website header, side panel, HUD, cards, footer | Full-window canvas, brief introductory text, pause-only menu |
| Full jump | About 109 pixels | About 185 pixels with a quicker downward arc |
| Horizontal top speed | 260 walk / 400 run | 240 walk / 340 run |
| Wall jump | 625 vertical / 320 horizontal | 865 vertical / 200 horizontal, shorter steering lock |
| Wall descent | Hard speed cap only while pressing into wall | Progressive braking, slow slide retained on release, brief detachment grace |
| Death | 230 ms burst then immediate reappearance | Impact stop, rapid fade to full black, reset under black, brief reveal; about 640 ms total |
| Camera | Fixed 960 × 540 room | Smooth horizontal/vertical follow with directional look-ahead and world bounds |
| Levels | Five single-screen rooms | Five scrolling routes with ascent, leftward travel, vertical shafts, and switchbacks |

Physics runs at 120 Hz. Vertical and horizontal collision remain separate, with forgiving damage boxes. A 100 ms ledge grace period and 120 ms jump buffer are retained. Wall grace lasts 140 ms, with a short 100 ms detachment delay to accept direction-before-jump inputs. These are custom tuning values, not a reconstruction of Team Meat's original constants.

## The five routes

1. **Higher Ground** — 2200 × 1060; a diagonal climb through progressively higher industrial rooftops.
2. **Wrong Way** — 2460 × 1060; starts at the right and climbs to the left through moving saws.
3. **The Chimney** — 1120 × 2240; a long wall-jumping ascent, changing sides to avoid hazards.
4. **Switchback** — 2160 × 1730; climbs right, turns at the top, then returns left along raised platforms.
5. **Overtime** — 2640 × 2030; a wall climb leads across a rising skyline, with crumbling platforms and a final turn back left.

These larger scrolling routes are a requested departure from the original game's emphasis on short, quickly readable challenges. Painted arrows and camera look-ahead keep the route understandable. There are no limited lives or loading screens between attempts.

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
- `tests/solve.mjs`: complete-route simulation using ordinary control inputs, without teleportation or disabling hazards.
- `tests/game.test.mjs`: route, physics, camera, and retry regression checks. Run `npm test`.

The game is a mechanics study with original art and custom tuning. It does not include the original game's bosses, characters, level editor, music, or simultaneous multi-attempt replay.
