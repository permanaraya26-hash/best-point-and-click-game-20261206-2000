// Mouse and keyboard, nothing else. The canvas reports clicks in logical playfield pixels
// (the renderer owns the scale), hover moves the cursor, and the keyboard cycles the
// hotspots with Tab or the arrow keys, Enter or Space interacts, 1/2 pick inventory items,
// Esc closes a dialogue or drops the held item, and R restarts from the ending.

import { FIELD, HOTSPOTS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_NEXT = 2;
export const ACTION_PREV = 4;
export const ACTION_ESCAPE = 8;
export const ACTION_RESTART = 16;

export function createInput(canvas, toLogical) {
  let actions = 0;
  let click = null;
  let hover = null;
  let focusIndex = 0;
  let selectedSlot = -1;
  const pressedKeys = new Set();

  function logicalPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return toLogical(event.clientX - rect.left, event.clientY - rect.top);
  }

  function hotspotAt(point) {
    for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
      const spot = HOTSPOTS[i];
      if (point.x >= spot.x && point.x <= spot.x + spot.w
        && point.y >= spot.y && point.y <= spot.y + spot.h) {
        return { spot, index: i };
      }
    }
    return null;
  }

  function slotAt(point) {
    // The inventory strip lives at the bottom of the playfield; two 56px slots from x=64.
    if (point.y < 656 || point.y > 712) return -1;
    if (point.x >= 64 && point.x <= 120) return 0;
    if (point.x >= 132 && point.x <= 188) return 1;
    return -1;
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = logicalPoint(event);
    const hit = hotspotAt(point);
    hover = hit ? hit.spot.id : null;
    canvas.style.cursor = hit || slotAt(point) >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const point = logicalPoint(event);
    const slot = slotAt(point);
    if (slot >= 0) {
      selectedSlot = slot;
      click = { kind: 'slot', slot };
      return;
    }
    const hit = hotspotAt(point);
    if (hit) {
      focusIndex = hit.index;
      click = { kind: 'hotspot', id: hit.spot.id };
    } else {
      click = { kind: 'empty', point };
    }
  });

  function cycleFocus(delta) {
    focusIndex = (focusIndex + delta + HOTSPOTS.length) % HOTSPOTS.length;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    pressedKeys.add(event.code);
    switch (event.code) {
      case 'Enter':
      case 'Space':
        actions |= ACTION_CONFIRM;
        event.preventDefault();
        break;
      case 'Tab':
        cycleFocus(event.shiftKey ? -1 : 1);
        actions |= event.shiftKey ? ACTION_PREV : ACTION_NEXT;
        event.preventDefault();
        break;
      case 'ArrowRight':
      case 'ArrowDown':
        cycleFocus(1);
        actions |= ACTION_NEXT;
        event.preventDefault();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        cycleFocus(-1);
        actions |= ACTION_PREV;
        event.preventDefault();
        break;
      case 'Escape':
        actions |= ACTION_ESCAPE;
        break;
      case 'KeyR':
        actions |= ACTION_RESTART;
        break;
      case 'Digit1':
        selectedSlot = 0;
        click = { kind: 'slot', slot: 0 };
        break;
      case 'Digit2':
        selectedSlot = 1;
        click = { kind: 'slot', slot: 1 };
        break;
      default:
        break;
    }
  });

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  function takeClick() {
    const taken = click;
    click = null;
    return taken;
  }

  function focusedHotspot() {
    return HOTSPOTS[focusIndex];
  }

  function hoveredHotspot() {
    return hover;
  }

  function focusedIndex() {
    return focusIndex;
  }

  function selectedSlotIndex() {
    return selectedSlot;
  }

  function clearSlotSelection() {
    selectedSlot = -1;
  }

  return {
    takeActions,
    takeClick,
    focusedHotspot,
    hoveredHotspot,
    focusedIndex,
    selectedSlotIndex,
    clearSlotSelection,
    hotspotAt,
    slotAt,
    logicalPoint,
  };
}

/** The playfield rectangle inside the canvas, for the renderer to share with input. */
export function fieldRect(canvas) {
  const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  return {
    scale,
    x: (canvas.width - FIELD.width * scale) / 2,
    y: (canvas.height - FIELD.height * scale) / 2,
  };
}
