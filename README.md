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

## Build process

I focused on how it feels to run, jump and try again. The movement engine updates 120 times a second. Holding jump changes the ascent, and jumping off a wall adds horizontal velocity. The courses define their geometry, hazards and time targets as data, so each can reuse the same movement rules.

The session connects the city map, levels, finish and replay. It records attempts for playback. Canvas draws the scene and Web Audio handles the score and sound cues alongside the simulation.

## What I learned

I wanted to understand how a set of files adds up to a playable game. Following one jump from keyboard input through the physics tick to the next drawn frame made the roles of input, simulation and rendering clear. It also gave me a way to think about game feel through specific things like jump height, wall-jump direction and reset timing.

## Gameplay preview

https://github.com/user-attachments/assets/5d35426f-d07a-4f55-a806-2a3d17b39d72

[Bundled font license](dist/fonts/OFL.txt)

