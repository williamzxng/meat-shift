# Meat Shift — Night Shift

A browser precision platformer with original pixel art, five branching courses, a connected city world map, and a final chase against the bomb-throwing Warden.

## Play

Run `npm start`, then open the printed localhost address. No dependencies or build step are needed. Set `PORT` if 4173 is already occupied. Any static host can serve `dist`.

- Arrows / A D: move. Shift / X: run.
- Space / Up / W / Z: jump; hold a ground jump for height.
- Hold toward a wall and tap jump to climb; hold away to launch. Shift increases launch speed.
- Space during death skips into the blackout. Space / Enter skips the replay.
- R: retry. Escape: pause. M: sound. F: fullscreen where supported.
- Touch buttons provide movement, run, jump, and pause.

The title defaults to Play. Arrow keys move between menu buttons, and Space or Enter activates the highlighted choice; with no button focused, Space starts Play. Pause, How to play and session-reset dialogs use the same arrow navigation. On The End, Space or Enter returns to the title regardless of focus. Play always shows the five-panel opening, including when returning to the menu in the same visit. The opening uses inked borders, three arrival strokes in panel three, a speech-free final panel, larger close-ups, a goofy double take, and animated abduction and chase beats. Panels reveal automatically; Space advances them. The title screen has an animated factory landscape. The full-screen map is a layered factory district with loading docks, lift buildings, foundry blocks, a canal bridge, streetlights and the Warden’s clock tower. The character walks along the actual rounded streets, through every intervening district; changing selection reverses or extends that trip without teleporting. Buildings and the walker sort by their ground position. Play becomes available on arrival. All six stages are selectable immediately, labelled with their original course names. The boss has a pixel skull-and-crossbones crest. Every stage starts incomplete. Clears and grades last for this visit only. Map travel follows the same streets at 1,250 map units per second, about four times its previous speed. The controls guide lives behind How to play; the scenes contain only directional arrows. Arrow keys select any course on the map; Space and Enter both start the selected course after arrival and the input guard. Screen changes fade out, switch while fully dark, and fade in; a short input guard blocks double activation. The pause screen includes the current course, time, retries, and clearly grouped actions. Space and Enter activate its focused button; Resume receives focus when paused, and the activation cannot become a jump.

## Game flow

The timer sits about one fifth of the way across the screen, displaying seconds with two decimals. Levels and hazards start moving immediately, even before input. It stops on death, pause, and completion. The successful attempt determines the grade: A+ at or below par, A through 1.3× par, B through 1.7×, C through 2.3×, then D.

Death does not freeze saws, particles, the rival, or collapsing platforms. The normal sequence lingers for 380 ms, fades over 140 ms, resets under black at 780 ms, then reveals over 140 ms. A fresh Space press shortens the remaining death to at most 180 ms while preserving a continuous fade. Repeated presses never extend it. Red fragments gather around the returning character, with a landing pulse and squash. The same gathering animation plays on level entry and after the boss intro. Its clock waits through screen transitions, and those transitions do not add a second blackout.

At the girl, the camera eases from its captured current view into a 1.72× close-up over 0.64 seconds with sliding cinematic bars and stamps the grade and time beside the characters. The Warden abducts her again on courses 1–5, accelerating completely beyond the camera on the goal side: right for right-side exits and left for left-side exits. The flight does not stop at a fixed on-screen position. The final race instead reunites the couple. Every failed attempt and the successful run then replay together in an overview, without a special trail on the winning run. Replay stays at normal speed for its full duration. Space / Enter or the Skip button leaves it after a brief input guard. Normal courses return to the map; the final race leads to a dawn rooftop reunion, with warm city light, string lights, happy expressions, drifting hearts, and the Warden’s discarded hat.

Only sound-effects, music and ghost preferences are stored, under `meat-shift-settings`. Older records are ignored; their audio/ghost preferences can migrate. Completion marks, times, collectibles, deaths and intro flags stay in memory and reset on refresh. Existing legacy storage is left untouched.

How to play includes Restart session to clear the current visit and return to the opening without refreshing. All stages remain selectable. Audio and ghost preferences stay. Menus share a locally bundled Barlow Condensed ExtraBold font, square beveled plates and copper action buttons. The title retains its large logo and layered factory rooftop.

## Movement and presentation

Physics runs at 120 Hz with separate horizontal/vertical collision and forgiving damage boxes. Ground walk/run speeds are 420/650 pixels per second; air targets are 390/580. Ground jumps cap inherited sideways speed at 580. Sprint reaches full speed in 110 ms. Ground jumps retain variable height, a 100 ms ledge grace period, and a 120 ms input buffer.

Wall contact releases immediately when steering away. The slide settles at 180–220 pixels per second. Ground jump launch speed is 805 pixels per second. Wall jumps launch at 930 vertically, with 560 outward speed, 680 with sprint, or 380 when holding toward the wall to chain a climb. The steering lock lasts 35 ms; 120 ms of wall grace accepts direction-before-jump inputs. A quick tap does not cut the initial wall launch, and outward momentum survives for 320 ms. These are custom values, not the original game's constants.

Finishing a course clears speed echoes and suppresses old-run ghosts during the close-up, including airborne finishes. Extended boundary walls retain fixed world coordinates for their bricks and roof details as the camera moves. The boss skull sits over its map endpoint, within the scenery layer; the hero is painted in front of it. The title skyline, facade bricks and foreground pipes extend to the visible bottom edge, including tall embedded views. A continuous decorative foundation connects the floor spike beds and wall ends across every course, reaching beyond the visible replay frame. Boundary spike artwork continues sideways without changing tooth spacing or damage boxes. The ending scene has no inset border.

Sprites have distance-driven footfalls, arm swings, body bounce, jump stretch, landing squash, and wall-slide poses. Running, sliding, landing, and dying paint floors, walls, spikes, and moving saws. Reduced-motion preferences suppress extra sprite bounce, camera shake, and speed echoes. The ordinary camera shows 860 world pixels vertically at typical desktop proportions. A broad dead zone (28–72% horizontally, 23–79% vertically) allows ordinary jumps without camera motion. Each axis scrolls only when the player leaves that zone, with no velocity-driven vertical lead. Portrait screens use a readable 620-unit minimum width instead of shrinking the character to fit a desktop view. Oversized views center the level; full-level replays reserve space for the controls. Buildings touching the world edges extend beyond the visible frame while collision geometry and interior platforms remain unchanged. The map character compensates for the map projection so his proportions match gameplay at every aspect ratio. Facial animation includes blinking, looking around, wide-eyed goofy sprinting with a flat mouth, surprise in jumps, fear on falls, and smiles at reunion.

## Courses

The city remix widens dock transfers, opens the canal underpass, adds a lift-shaft crossover, re-spaces the foundry gantries, adds a return bridge over the power station, and revises the rising boss route. Each normal course retains two distinct paths. Completion records last only for the current page visit.

1. **Ricochet** — 1840 × 1150. A starting wall slot, a machine roof route, and a low underpass.
2. **Crosscut** — 1900 × 1270. Travel left through columns, choosing the roof or service tunnel.
3. **Needle Thread** — 1280 × 1850. Two narrow climbing shafts, moving saws, wall spikes, and a crossover.
4. **Pendulum** — 2200 × 1340. High machinery transfers or low crumbling bridges beneath swinging blades.
5. **Dead Reckoning** — 2000 × 1600. An outer loop returns over the engine; a tight central climb cuts through it.
6. **The Warden** — 3100 × 1800. A skippable, one-time opening shot introduces a rising chase, climbing 1376 pixels from spawn to finish. Beat the Warden's 14.5-second flight to reunite the couple. The opponent starts directly above the player and hovers along a fixed smooth flight route above the rooftops, with no teleporting or rubber-banding. Bombs originate from the craft at its actual flight position. The Warden winds up for 580 ms, marks the target, then throws a bomb along a fixed 620 ms arc. The blast lasts 340 ms. Every third throw becomes a double volley. Targets lock when the warning starts and never track the player afterward. Bombs and warnings pause with the game, reset on death, and appear in the attempt replay. Losing restarts both racers immediately after the short respawn; there is no countdown. The intro plays once per visit and returns on refresh.

## Music

The 150 BPM chase arrangement plays continuously through the menu, comic, world map, normal courses, finish and replay. Returning to the map keeps the same musical position and playing instruments. The boss uses a distinct 164 BPM arrangement, continuing through the finish and replay. The 96 BPM reunion arrangement starts only on The End, after that replay. Two earlier menu/map arrangements remain in the source. All five original 32-bar arrangements have eight composed melody phrases, changing harmony, syncopated bass, a quieter middle eight, and a varied return. Filtered harmonic instruments provide keys, mallets, lead, brass, pads and plucked chords; pitched kicks/toms, snares, brushed percussion and fills supply rhythm. Stereo placement and a short filtered delay soften the sound. Music begins after the first interaction, stays continuous across retries, ducks while paused, and mutes in hidden tabs. Music and sound effects have independent toggles in How to play and Pause.

## Verification and source

`npm test` runs 84 checks covering both routes in every normal course, all six collectible detours, boss wins/losses, controlled wall launches, immediate release, death skipping, moving death scenes, all-stage access, refresh reset, preferences, comic sequencing, timer format, replay retention, grades, paint, and camera coverage, constant-speed replay, smooth finish framing, input guards, aimed boss attacks, path-following map movement, camera dead zones, expressive faces, and one-time race intros, off-screen directional exits and audio scheduling, five distinct arrangements, continuous music across normal scene changes, portrait/ultrawide camera coverage, full-level replay fitting, boundary artwork extension, fixed brick and grass coordinates while panning, clean airborne finish sprites, arrival visibility through screen transitions, foreground boss-marker layering, tall title scenery coverage, continuous replay foundations, boundary hazard extensions, delayed reunion music, and proportional map characters.

`tests/solve.mjs` supplies ordinary controls through the actual simulation: no teleports, invulnerability, or disabled hazards. Several route plans wait for hazard phases. These establish reachability; player feedback remains useful for difficulty and feel.

`scripts/browser-qa.mjs` builds ignored local-only preview pages using those same input recordings, isolated in-memory progress, and optional holds during the ending/replay. Its overview mode runs the recorded winning controls through the real simulation before displaying each replay, for checking all six levels. Remove generated `dist/qa-*` files before publishing. They are not part of the hosted game.

Core files: `engine.js` (movement and simulation), `session.js` (campaign states and transitions), `boss.js` (flight and telegraphed attacks), `music.js` (instruments and playback), `score.js` (five original arrangements), `world-art.js` (title scene), `city-map.js` (district map and route walker), `progress.js` (unlocks and records), `renderer.js` (world and camera), `actors.js` (characters), `comic.js` (opening panels), `story.js` (race intro and ending), `blood.js` (surface marks), `replay.js` (recording), `levels.js` (courses), and `game.js` (input, sound, menus).

## Design references

The mechanics study follows Team Meat's emphasis on tuning controls through simple test rooms, forgiving input timing, short retries, and showing the player's attempts together. Sources consulted in earlier revisions: [Team Meat interview](https://www.gamereactor.eu/team-meat-vs-the-world-part-1/), [Team Meat postmortem](https://www.gamedeveloper.com/audio/postmortem-team-meat-s-i-super-meat-boy-i-), and [Tommy Refenes interview](https://github.com/Isetta-Team/Isetta-Website-Raw/blob/master/docs/interviews/TommyRefenes-interview.md).

The art, villain, courses, score and tuning are original. No original game assets or music are included. The UI font is [Barlow Condensed ExtraBold](https://github.com/google/fonts/tree/main/ofl/barlowcondensed), bundled with its SIL Open Font License in `dist/fonts/OFL.txt`.

