// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between three screens: title, play and ending.
//
// ?seed=N fixes the fireflies and stars. ?shot=cover|examine|inventory|ending (with
// &seed=N) stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
//
// A debug handle, window.__lanternGame, exposes the world and the hotspot rectangles so a
// play-test can click the game the way a player would; it changes nothing about the game.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_PICKUP, EVENT_TALK, EVENT_UNLOCK, EVENT_WIN, EVENT_WRONG,
  PHASE_ENDING, PHASE_PLAY, PHASE_TITLE, createWorld,
} from './world.js';
import {
  ACTION_CONFIRM, ACTION_ESCAPE, ACTION_RESTART, createInput,
} from './input.js';
import { createRenderer, SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

window.__lanternGame = { world, seed };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const staged = stageShot(name, world, renderer);
  let painted = 0;
  function paint() {
    renderer.draw(world, staged.screen, readBest(), staged.focusIndex, staged.hoverId, staged.showAllHotspots);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  renderer.resize();
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.toLogical);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each event.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.start();
    screen = SCREEN_PLAY;
    announce('Playing. Find the stolen light of the great lantern.');
  }

  function endGame() {
    screen = SCREEN_ENDING;
    if (best === 0 || world.state.clicks < best) {
      best = world.state.clicks;
      saveBest(best);
    }
    announce(`The festival is saved. ${world.state.cluesFound.size} clues found in ${world.state.clicks} clicks.`);
  }

  function playEventSound(event) {
    if (event & EVENT_WIN) audio.playWin();
    else if (event & EVENT_UNLOCK) audio.playUnlock();
    else if (event & EVENT_PICKUP) audio.playPickup();
    else if (event & EVENT_TALK) audio.playTalk();
    else if (event & EVENT_WRONG) audio.playWrong();
    else audio.playClick();
  }

  function handleClick(click) {
    if (!click) return;
    audio.unlock();
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (click.kind === 'slot') {
      const items = world.inventory.list();
      const item = items[click.slot];
      if (item) {
        world.inventory.select(item.id);
        announce(`${item.name} selected. Click a hotspot to use it.`);
      } else {
        world.inventory.clearSelection();
      }
      input.clearSlotSelection();
      return;
    }
    if (click.kind === 'hotspot') {
      const event = world.interact(click.id);
      playEventSound(event);
      if (world.state.phase === PHASE_ENDING) endGame();
      else if (world.state.dialogue) announce(`${world.state.dialogue.speaker}: ${world.state.dialogue.text}`);
      return;
    }
    // An empty click clears the held item and dismisses the line.
    world.inventory.clearSelection();
    world.state.dialogue = null;
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_ENDING) { world.restart(); startGame(); }
      else {
        const spot = input.focusedHotspot();
        handleClick({ kind: 'hotspot', id: spot.id });
      }
    }
    if (actions & ACTION_ESCAPE && screen === SCREEN_PLAY) {
      world.inventory.clearSelection();
      world.state.dialogue = null;
    }
    if (actions & ACTION_RESTART && screen === SCREEN_ENDING) {
      world.restart();
      startGame();
    }
  }

  function step() {
    world.step(STEP);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClick(input.takeClick());
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world, screen, best, input.focusedIndex(), input.hoveredHotspot(), false);
  }

  // Leaving the tab keeps the world as it is: a point-and-click game waits for the player.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  window.addEventListener('resize', () => renderer.resize());
  renderer.resize();
  announce('The Last Lantern of Pasar Malam. Press Enter or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
