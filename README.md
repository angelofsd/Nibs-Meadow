# Nib's Meadow

A gentle, open-ended tablet game about Nib the axolotl. No goals, no words, no losing. The pond is finished; the farmyard and treehouse come later.

## Try it

- `npm install` once, then `npm run dev` and open the address it prints.
- **On a tablet on the same Wi-Fi:** `npm run tablet`, then open one of the "Network" addresses it prints in Chrome (usually the one marked Wi-Fi or Ethernet). This is for playing only: installing it and playing offline need the game to be on an https website.
- `npm run build` makes the finished website in `dist/`.

## Bigger surprises in the pond

Thought bubbles show, without words, what something is waiting for. Tapping one wiggles the thing to look for.

- **Garden:** a sunflower gives a seed. Drop it in the soil patch, tap a cloud (or bring a bucket of pond water), then tap the sun. Tap the moon or sun at night for a moonflower.
- **Dragon behind the waterfall:** tap the waterfall a few times, then feed the dragon a berry (snow), a starfruit (falling stars) or a mushroom (everyone grows).
- **Lantern:** at night, drag three fireflies in for the northern lights.
- **Drums:** play all three close together for a party.
- **Dress-up:** the basket holds things to wear. Four dressed-up friends start a parade; two things on the scarecrow wake it up.
- **Eggs:** hatch all three and the duck comes for them. **Boat:** put a friend on it for a ride.

**Grown-ups' menu:** hold the top-left corner for 3 seconds (sound, start again, back to game).

## Where things are

| To change | Look in |
| --- | --- |
| Any sound | `src/games/meadow/data/sounds.ts`: put recordings in `public/sounds/` as `giggle-1.mp3`, `giggle-2.mp3` and so on, then write `takes: recorded('giggle', 2)`. Silence is trimmed for you |
| What a creature or object does | `src/games/meadow/data/creatures.ts`, `props.ts` |
| Things to wear | `src/games/meadow/data/wear.ts` |
| The bigger surprises | `src/games/meadow/PondWonders.ts`, with their objects and movements in `data/wonders.ts` and `data/wonderReactions.ts` |
| How a reaction moves and sounds | `src/games/meadow/data/reactions.ts` |
| Where things stand in the pond | `src/games/meadow/data/pond.ts` |
| Drawings | `src/games/meadow/art/` |
| Reusable parts (touch, drag and drop, scrolling, audio, hints, parent menu) | `src/toybox/` |
| App icons | `npm run icons` redraws them from Nib's artwork |

`models/clay-nib/` holds the 3D clay Nib, saved for a future project. The game does not use it.
`scripts/browser-test-sounds.js` draws and measures the sounds. `scripts/browser-test-helpers.js` and `browser-test-wonders.js` have the fake-finger helpers used for testing in a desktop browser.
