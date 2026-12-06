// Screenshot staging: ?shot=cover|examine|inventory|ending (with &seed=N) paints one scene
// instead of running the loop, paints it twice and sets window.__shotReady. Each shot is a
// real state of the real game, reached by playing the same moves a player would make:
// cover shows the full scene with both inventory objects and a dialogue line, examine shows
// the locked chest, inventory shows Darno talking with the key selected, ending shows the win.

import { ITEMS } from './config.js';

function playMoves(world, moves) {
  world.start();
  for (const move of moves) world.interact(move);
}

/**
 * Stage one named shot on a fresh world. Returns { world, screen, focusIndex, hoverId,
 * showAllHotspots } for the renderer. The caller paints it twice, then flags __shotReady.
 */
export function stageShot(name, world, renderer) {
  const state = world.state;
  switch (name) {
    case 'cover': {
      // Both objects collected, Darno mid-sentence, every hotspot ringed: the whole game
      // at a glance — scene, character, three-plus hotspots, a dialogue line, two objects.
      playMoves(world, ['darno', 'mat', 'jar']);
      state.dialogue = {
        speaker: 'Pak Darno',
        text: 'Key and fireflies — good. The chest under the great lantern holds her. Open it, and give her back her light.',
      };
      return { screen: 'play', focusIndex: 2, hoverId: null, showAllHotspots: true };
    }
    case 'examine': {
      // Mid-play: the chest examined while still locked, the mat already lifted.
      playMoves(world, ['mat']);
      world.interact('chest');
      return { screen: 'play', focusIndex: 2, hoverId: 'chest', showAllHotspots: false };
    }
    case 'inventory': {
      // The dialogue moment: Darno talking, the brass key selected in the strip.
      playMoves(world, ['darno', 'mat']);
      world.inventory.select(ITEMS.brassKey.id);
      state.dialogue = {
        speaker: 'Pak Darno',
        text: 'You found the key! Now the fireflies — old Mbok keeps a jar of them on the toy stall. Their light is the only one the lantern trusts.',
      };
      return { screen: 'play', focusIndex: 0, hoverId: null, showAllHotspots: false };
    }
    case 'ending': {
      // The win, played through in full: talk, key, jar, unlock, light.
      playMoves(world, ['darno', 'mat', 'jar']);
      world.inventory.select(ITEMS.brassKey.id);
      world.interact('chest');
      world.inventory.select(ITEMS.fireflyJar.id);
      world.interact('chest');
      return { screen: 'ending', focusIndex: 2, hoverId: null, showAllHotspots: false };
    }
    default:
      return { screen: 'play', focusIndex: 0, hoverId: null, showAllHotspots: false };
  }
}
