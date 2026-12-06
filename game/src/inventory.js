// The inventory strip: two slots, one selected item at most. The world asks it what the
// player is holding; the renderer asks it what to draw in the strip.

import { ITEMS } from './config.js';

export function createInventory() {
  const items = [];
  let selectedId = null;

  function has(id) {
    return items.some((item) => item.id === id);
  }

  function add(id) {
    if (has(id)) return false;
    items.push(ITEMS[id]);
    return true;
  }

  function select(id) {
    if (!has(id)) return false;
    selectedId = selectedId === id ? null : id;
    return true;
  }

  function clearSelection() {
    selectedId = null;
  }

  function selected() {
    return selectedId;
  }

  function list() {
    return items.slice();
  }

  function count() {
    return items.length;
  }

  function reset() {
    items.length = 0;
    selectedId = null;
  }

  return { has, add, select, clearSelection, selected, list, count, reset };
}
