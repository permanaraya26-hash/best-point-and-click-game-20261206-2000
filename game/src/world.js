// The game's state and its one puzzle. The world holds the flags, the clue count, the click
// count and the current dialogue line; every click goes through interact(), which decides
// what happens and what is said. Nothing here draws or listens — it only answers.
//
// The puzzle chain: talk to Darno (clue 1) → lift the mat for the brass key → take the
// firefly jar → unlock the chest with the key (clue 2, the torn ticket) → light the great
// lantern with the jar (clue 3) → the ending. The cat is a red herring with a purr.

import { CLUES, HOTSPOTS, ITEMS } from './config.js';
import {
  RARA, catLine, chestLine, darnoLine, jarLine, lanternLitLine, matLine, wrongUseLine,
} from './dialogue.js';
import { createInventory } from './inventory.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_ENDING = 'ending';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1;
export const EVENT_UNLOCK = 2;
export const EVENT_TALK = 4;
export const EVENT_WIN = 8;
export const EVENT_WRONG = 16;

/** A fresh world: nothing found, nobody talked to, the lantern dark. */
export function createWorld(random) {
  const inventory = createInventory();
  const state = {
    phase: PHASE_TITLE,
    random,
    flags: {
      talked: false,
      keyFound: false,
      jarFound: false,
      chestOpen: false,
      lanternLit: false,
      catPetted: false,
    },
    cluesFound: new Set(),
    dialogue: null,
    clicks: 0,
    time: 0,
    fireflies: seedFireflies(random),
  };

  function seedFireflies(rng) {
    const flies = [];
    for (let i = 0; i < 26; i += 1) {
      flies.push({
        x: 60 + rng() * 1160,
        y: 80 + rng() * 380,
        phase: rng() * Math.PI * 2,
        speed: 0.4 + rng() * 0.8,
      });
    }
    return flies;
  }

  function start() {
    state.phase = PHASE_PLAY;
    state.dialogue = {
      speaker: RARA,
      text: 'The Lentera Agung is dark, one hour before the festival. Someone stole her light — and I will find it.',
    };
  }

  function restart() {
    state.phase = PHASE_TITLE;
    state.flags = {
      talked: false, keyFound: false, jarFound: false,
      chestOpen: false, lanternLit: false, catPetted: false,
    };
    state.cluesFound = new Set();
    inventory.reset();
    state.dialogue = null;
    state.clicks = 0;
    state.time = 0;
  }

  function addClue(id) {
    if (state.cluesFound.has(id)) return false;
    state.cluesFound.add(id);
    return true;
  }

  function clueCount() {
    return state.cluesFound.size;
  }

  function talkToDarno() {
    const firstTalk = !state.flags.talked;
    state.flags.talked = true;
    if (firstTalk) addClue('darno-story');
    state.dialogue = darnoLine(state.flags);
    return firstTalk ? EVENT_TALK : EVENT_TALK;
  }

  function liftMat() {
    if (state.flags.keyFound) {
      state.dialogue = matLine(state.flags);
      return EVENT_NONE;
    }
    state.flags.keyFound = true;
    inventory.add(ITEMS.brassKey.id);
    state.dialogue = matLine(state.flags);
    return EVENT_PICKUP;
  }

  function takeJar() {
    if (state.flags.jarFound) {
      state.dialogue = jarLine(state.flags);
      return EVENT_NONE;
    }
    state.flags.jarFound = true;
    inventory.add(ITEMS.fireflyJar.id);
    state.dialogue = jarLine(state.flags);
    return EVENT_PICKUP;
  }

  function petCat() {
    const firstPet = !state.flags.catPetted;
    state.flags.catPetted = true;
    state.dialogue = catLine(firstPet);
    return EVENT_NONE;
  }

  function openChest() {
    if (state.flags.chestOpen) {
      state.dialogue = chestLine(state.flags, false);
      return EVENT_NONE;
    }
    const selected = inventory.selected();
    if (selected === ITEMS.brassKey.id) {
      state.flags.chestOpen = true;
      addClue('torn-ticket');
      inventory.clearSelection();
      state.dialogue = chestLine(state.flags, true);
      return EVENT_UNLOCK;
    }
    if (selected) {
      state.dialogue = wrongUseLine(ITEMS[selected].name, 'lantern chest');
      return EVENT_WRONG;
    }
    state.dialogue = chestLine(state.flags, false);
    return EVENT_NONE;
  }

  function lightLantern() {
    // Lighting the lantern only works through the open chest, with the jar selected.
    if (!state.flags.chestOpen) return EVENT_NONE;
    const selected = inventory.selected();
    if (selected === ITEMS.fireflyJar.id) {
      state.flags.lanternLit = true;
      addClue('lantern-note');
      inventory.clearSelection();
      state.dialogue = lanternLitLine();
      state.phase = PHASE_ENDING;
      return EVENT_WIN;
    }
    if (selected) {
      state.dialogue = wrongUseLine(ITEMS[selected].name, 'great lantern');
      return EVENT_WRONG;
    }
    state.dialogue = {
      speaker: RARA,
      text: 'The Lentera Agung waits, dark and patient. She needs a light she trusts — the fireflies.',
    };
    return EVENT_NONE;
  }

  /**
   * The one entry point for a click or an Enter on a hotspot. Returns an event bitmask the
   * main loop turns into sound and announcements.
   */
  function interact(hotspotId) {
    if (state.phase !== PHASE_PLAY) return EVENT_NONE;
    state.clicks += 1;
    switch (hotspotId) {
      case 'darno': return talkToDarno();
      case 'mat': return liftMat();
      case 'jar': return takeJar();
      case 'cat': return petCat();
      case 'chest':
        // The chest and the lantern share one hotspot: locked → unlock, open → light.
        return state.flags.chestOpen ? lightLantern() : openChest();
      default: return EVENT_NONE;
    }
  }

  /** Advance the drifting fireflies; called once per fixed step. */
  function step(dt) {
    state.time += dt;
    for (const fly of state.fireflies) {
      fly.phase += dt * fly.speed;
    }
  }

  function hotspotById(id) {
    return HOTSPOTS.find((spot) => spot.id === id) ?? null;
  }

  function clues() {
    return CLUES.map((clue) => ({ ...clue, found: state.cluesFound.has(clue.id) }));
  }

  return {
    state,
    inventory,
    start,
    restart,
    interact,
    step,
    clueCount,
    clues,
    hotspotById,
  };
}
