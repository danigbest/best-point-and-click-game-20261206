// shots.js — reproducible screenshot moments. The page reads ?shot= and
// ?seed= and poses the game in one of four states, with animation frozen
// at a fixed time so the same query always paints the same pixels.
//   ?shot=start  the opening: Kirana and Pak Darmo, opening line, all
//                three hotspots visible, key and oil can in the strip
//   ?shot=play   mid-puzzle: the lantern hovered, key and oil can in hand
//   ?shot=light  the lantern burning, light across the room, the ship
//                answering, Pak Darmo remembering the dark
//   ?shot=end    the ending screen: the win message and Pak Darmo's
//                remembered line
// Without ?shot= the game plays normally from the opening state.

import { createWorld } from './world.js';

export const SHOT_TIME = 1.5;

export function readShotQuery(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') || '1', 10);
  return {
    shot: ['start', 'play', 'light', 'end'].includes(shot) ? shot : null,
    seed: Number.isFinite(seed) && seed > 0 ? seed : 1,
  };
}

// Pose the world for a screenshot. Returns the hotspot to hover, if any.
export function poseForShot(world, shot) {
  if (shot === 'start') {
    world.dialogue = {
      speaker: 'Pak Darmo',
      text: 'Light the lantern, child — that ship needs the light.',
    };
    return null;
  }
  if (shot === 'play') {
    world.dialogue = {
      speaker: 'Kirana',
      text: 'The oil lantern on the table — dry as a bone. It needs oil first.',
    };
    return { kind: 'hotspot', id: 'lantern' };
  }
  if (shot === 'light') {
    world.cabinetUnlocked = true;
    world.hasMatches = true;
    world.matchesUsed = true;
    world.lanternFilled = true;
    world.lanternLit = true;
    world.objective = 'Signal the ship on the old radio.';
    world.dialogue = {
      speaker: 'Pak Darmo',
      text: 'The light is back! Now call the ship on the radio, quick!',
    };
    return { kind: 'hotspot', id: 'radio' };
  }
  if (shot === 'end') {
    world.cabinetUnlocked = true;
    world.hasMatches = true;
    world.matchesUsed = true;
    world.lanternFilled = true;
    world.lanternLit = true;
    world.signalSent = true;
    world.shipFlash = 1;
    world.won = true;
    world.objective = 'The light is back. The ship is safe.';
    world.dialogue = {
      speaker: 'Pak Darmo',
      text: 'You did it, child. The light is back — the ship is safe.',
    };
    return null;
  }
  return null;
}

// A fresh world already posed for the shot, for tests and screenshots.
export function worldForShot(shot) {
  const world = createWorld();
  poseForShot(world, shot);
  return world;
}
