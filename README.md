# Nib's Meadow

A gentle, open-ended tablet game about Nib the axolotl. No goals, no words, no losing. The pond is finished; the farmyard and treehouse come later.

## Try it

- `npm install` once, then `npm run dev` and open the address it prints.
- **On a tablet on the same Wi-Fi:** `npm run tablet`, then open one of the "Network" addresses it prints in Chrome (usually the one marked Wi-Fi or Ethernet). This is for playing only: installing it and playing offline need the game to be on an https website.
- `npm run build` makes the finished website in `dist/`.

**Grown-ups' menu:** hold the top-left corner for 3 seconds (sound, start again, back to game).

## Where things are

| To change | Look in |
| --- | --- |
| Any sound | `src/games/meadow/data/sounds.ts`: swap the numbers for a file, e.g. `['./sounds/giggle.mp3']`, put in `public/sounds/` |
| What a creature or object does | `src/games/meadow/data/creatures.ts`, `props.ts` |
| How a reaction moves and sounds | `src/games/meadow/data/reactions.ts` |
| Where things stand in the pond | `src/games/meadow/data/pond.ts` |
| Drawings | `src/games/meadow/art/` |
| Reusable parts (touch, drag and drop, scrolling, audio, hints, parent menu) | `src/toybox/` |
| App icons | `npm run icons` redraws them from Nib's artwork |

`models/clay-nib/` holds the 3D clay Nib, saved for a future project. The game does not use it.
`scripts/browser-test-helpers.js` has the fake-finger helpers used for testing in a desktop browser.
