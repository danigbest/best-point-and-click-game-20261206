// world.js — the state of the lighthouse keeper's cottage and the puzzle chain:
// brass key -> locked cabinet -> matches -> oil -> light the lantern -> radio the ship.
// Every step has a story reason; nothing combines with everything.

export const HOTSPOTS = {
  lantern: { id: 'lantern', label: 'Oil Lantern', x: 465, y: 245, w: 120, h: 165, cursor: 'pointer' },
  cabinet: { id: 'cabinet', label: 'Locked Cabinet', x: 55, y: 145, w: 210, h: 330, cursor: 'pointer' },
  radio: { id: 'radio', label: 'Old Radio', x: 895, y: 375, w: 170, h: 100, cursor: 'pointer' },
};

export const PEOPLE = {
  kirana: { id: 'kirana', label: 'Kirana, the lighthouse keeper', x: 690, y: 265, w: 110, h: 300 },
  darmo: { id: 'darmo', label: 'Pak Darmo, the old fisherman', x: 1105, y: 380, w: 130, h: 200 },
};

// A fresh game: Kirana already carries the brass key and the oil can —
// she is the keeper, after all. The matches are locked in the cabinet.
export function createWorld() {
  return {
    hasKey: true,
    hasOil: true,
    hasMatches: false,
    matchesUsed: false,
    cabinetUnlocked: false,
    lanternFilled: false,
    lanternLit: false,
    signalSent: false,
    won: false,
    selectedItem: null, // 'key' | 'oil' | 'matches' | null
    hovered: null, // hotspot or person id, or null
    dialogue: {
      speaker: 'Pak Darmo',
      text: 'Light the lantern, child — that ship needs the light.',
    },
    objective: 'Light the lantern before the night ship arrives.',
    shipFlash: 0, // 0..1, the answering flash from the ship
  };
}

// The two inventory slots, always filled: the key becomes matches once the
// cabinet is opened, and the oil can empties once the lantern is filled.
export function inventorySlots(world) {
  const first = world.hasMatches
    ? (world.matchesUsed ? 'matches-used' : 'matches')
    : 'key';
  const second = world.lanternFilled ? 'oil-empty' : 'oil';
  return [first, second];
}

export const ITEM_LABELS = {
  key: 'Brass Key',
  oil: 'Oil Can',
  matches: 'Matches',
  'matches-used': 'Spent Matches',
  'oil-empty': 'Empty Can',
};

function say(world, speaker, text) {
  world.dialogue = { speaker, text };
}

function objectiveFor(world) {
  if (world.won) return 'The light is back. The ship is safe.';
  if (world.lanternLit) return 'Signal the ship on the old radio.';
  if (world.lanternFilled) return 'Light the lantern with the matches.';
  if (world.hasMatches) return 'Fill the lantern with oil.';
  if (world.cabinetUnlocked) return 'Take the matches from the cabinet.';
  return 'Unlock the cabinet with the brass key.';
}

function refreshObjective(world) {
  world.objective = objectiveFor(world);
}

// Using an inventory item on a hotspot. Returns true when the click did
// something story-meaningful (so the sound can answer at once).
export function useItemOn(world, item, hotspotId) {
  if (hotspotId === 'cabinet') {
    if (item === 'key' && !world.cabinetUnlocked) {
      world.cabinetUnlocked = true;
      world.selectedItem = null;
      say(world, 'Kirana', 'The brass key turns. The cabinet creaks open — matches inside!');
      refreshObjective(world);
      return 'unlock';
    }
    if (item === 'key' && world.cabinetUnlocked) {
      say(world, 'Kirana', 'The cabinet is already open. The matches are waiting inside.');
      return 'hint';
    }
    say(world, 'Kirana', 'That does not belong on the cabinet.');
    return 'hint';
  }

  if (hotspotId === 'lantern') {
    if (item === 'oil' && !world.lanternFilled) {
      world.lanternFilled = true;
      world.selectedItem = null;
      say(world, 'Kirana', 'You pour the oil into the lantern. It glints, ready for a flame.');
      refreshObjective(world);
      return 'pour';
    }
    if (item === 'oil' && world.lanternFilled) {
      say(world, 'Kirana', 'The lantern is already full of oil.');
      return 'hint';
    }
    if (item === 'matches' && world.lanternFilled && !world.lanternLit) {
      world.lanternLit = true;
      world.matchesUsed = true;
      world.selectedItem = null;
      say(world, 'Kirana', 'The wick catches! Warm light floods the cottage.');
      refreshObjective(world);
      return 'ignite';
    }
    if (item === 'matches' && !world.lanternFilled) {
      say(world, 'Kirana', 'No oil in the lantern yet — a match alone will not catch.');
      return 'hint';
    }
    if (item === 'matches' && world.lanternLit) {
      say(world, 'Kirana', 'The lantern is already burning bright.');
      return 'hint';
    }
    if (item === 'key') {
      say(world, 'Kirana', 'The lantern has no keyhole. It needs oil, then a flame.');
      return 'hint';
    }
    say(world, 'Kirana', 'That will not light the lantern.');
    return 'hint';
  }

  if (hotspotId === 'radio') {
    if (!world.lanternLit) {
      say(world, 'Pak Darmo', 'Not yet, child. The ship cannot see a dark lighthouse. Light the lantern first.');
      return 'hint';
    }
    if (world.signalSent) {
      say(world, 'Pak Darmo', 'The ship has answered. She is coming home.');
      return 'hint';
    }
    world.signalSent = true;
    world.shipFlash = 1;
    world.won = true;
    say(world, 'Pak Darmo', 'There! The ship answers our light — she turns toward the harbour!');
    refreshObjective(world);
    return 'signal';
  }

  return 'hint';
}

// Clicking a hotspot with nothing selected: look at it, or open it.
export function lookAtHotspot(world, hotspotId) {
  if (hotspotId === 'cabinet') {
    if (!world.cabinetUnlocked) {
      say(world, 'Kirana', 'The old cabinet is locked. The brass key should open it.');
      return 'hint';
    }
    if (!world.hasMatches) {
      world.hasMatches = true;
      say(world, 'Kirana', 'Inside the cabinet: a box of matches, dry as bone. Just what I need.');
      refreshObjective(world);
      return 'take';
    }
    say(world, 'Kirana', 'The cabinet stands open. Nothing left but dust and old rope.');
    return 'hint';
  }

  if (hotspotId === 'lantern') {
    if (world.lanternLit) {
      say(world, 'Kirana', 'The lantern burns steady and bright. The whole cove can see it.');
      return 'hint';
    }
    if (world.lanternFilled) {
      say(world, 'Kirana', 'The lantern is full of oil. One match and the dark is beaten.');
      return 'hint';
    }
    say(world, 'Kirana', 'The oil lantern on the table — dry as a bone. It needs oil first.');
    return 'hint';
  }

  if (hotspotId === 'radio') {
    if (world.won) {
      say(world, 'Pak Darmo', 'The ship has answered. She is coming home.');
      return 'hint';
    }
    if (world.lanternLit) {
      // The lantern burns: one call on the radio is the whole point now.
      world.signalSent = true;
      world.shipFlash = 1;
      world.won = true;
      say(world, 'Pak Darmo', 'There! The ship answers our light — she turns toward the harbour!');
      refreshObjective(world);
      return 'signal';
    }
    say(world, 'Kirana', 'The old radio crackles. No use calling the ship until the lantern burns.');
    return 'hint';
  }

  return 'hint';
}

// Talking to a person. Pak Darmo remembers what the player has already done:
// his lines change once the lantern is lit, and again once the ship answers.
export function talkTo(world, personId) {
  if (personId === 'darmo') {
    if (world.won) {
      say(world, 'Pak Darmo', 'You did it, child. The light is back — the ship is safe.');
      return 'talk';
    }
    if (world.lanternLit) {
      say(world, 'Pak Darmo', 'The light is back! Now call the ship on the radio, quick!');
      return 'talk';
    }
    if (world.cabinetUnlocked) {
      say(world, 'Pak Darmo', 'Matches, eh? Good. Oil in the lantern, then a flame. The storm will not wait.');
      return 'talk';
    }
    say(world, 'Pak Darmo', 'The sea is dark tonight, child. Light the lantern, or the night ship will miss the harbour.');
    return 'talk';
  }

  if (personId === 'kirana') {
    if (world.won) {
      say(world, 'Kirana', 'We did it. The lighthouse shines again.');
      return 'talk';
    }
    say(world, 'Kirana', world.objective);
    return 'talk';
  }

  return 'hint';
}

// One click in the scene: an item in hand goes to the hotspot, otherwise the
// hotspot (or person) is examined or spoken to.
export function clickScene(world, target) {
  if (!target) return 'none';
  if (target.kind === 'hotspot') {
    if (world.selectedItem) return useItemOn(world, world.selectedItem, target.id);
    return lookAtHotspot(world, target.id);
  }
  if (target.kind === 'person') return talkTo(world, target.id);
  return 'none';
}

export function selectItem(world, item) {
  if (!inventorySlots(world).includes(item)) return false;
  world.selectedItem = world.selectedItem === item ? null : item;
  return true;
}
