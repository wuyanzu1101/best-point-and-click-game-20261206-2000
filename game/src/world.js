// The game's rules and state, with no drawing and no browser in it: the
// hotspots, the inventory, the dialogue, the puzzle chain and the win.
// click() takes logical field coordinates and returns what happened, so the
// screenshot stager can play the real rules forward the same way a player
// does. Nothing here allocates after createWorld returns.
import { FIELD, STEP } from './config.js';

export const HOTSPOT_BOX = 'box';
export const HOTSPOT_KEY = 'key';
export const HOTSPOT_GEAR = 'gear';
export const HOTSPOT_CAT = 'cat';

export const ITEM_KEY = 'key';
export const ITEM_GEAR = 'gear';

/**
 * Hotspots, in logical coordinates. `shape` is an ellipse (rx, ry) or a
 * circle (r). The box sits on the workbench, the key hangs by the round
 * window, the gear rests on the shelf, the cat naps on the rug.
 */
export const HOTSPOTS = [
  { id: HOTSPOT_BOX, label: 'Brass music box', x: 762, y: 430, rx: 98, ry: 78 },
  { id: HOTSPOT_KEY, label: 'Brass winding key', x: 1008, y: 322, rx: 46, ry: 52 },
  { id: HOTSPOT_GEAR, label: 'Brass gear', x: 196, y: 292, rx: 48, ry: 40 },
  { id: HOTSPOT_CAT, label: 'Marmalade the cat', x: 700, y: 606, rx: 92, ry: 46 },
];

export const ITEMS = {
  [ITEM_KEY]: { name: 'Winding key', hint: 'Brass, warm from the lamp.' },
  [ITEM_GEAR]: { name: 'Spare gear', hint: 'Small, toothed, still oily.' },
};

const CAT_FIRST =
  'Mrrp. Key on the hook, gear on the shelf. Even a cat can see it.';
const CAT_AGAIN = 'Mrrp. (She has gone back to sleep.)';

function insideHotspot(hotspot, x, y) {
  const dx = (x - hotspot.x) / hotspot.rx;
  const dy = (y - hotspot.y) / hotspot.ry;
  return dx * dx + dy * dy <= 1;
}

export function createWorld(random) {
  const state = {
    screen: 'title', // title | play | win
    inventory: [], // item ids, in the order taken
    selected: null, // the inventory item the player is holding up
    narration: null, // { text } — the top caption bar
    speech: null, // { speaker, text, x, y } — a bubble by a character
    hover: null, // hotspot id under the pointer
    clicks: 0,
    elapsed: 0,
    winClicks: 0,
    winTime: 0,
    catTalked: false,
    keyTaken: false,
    gearTaken: false,
    boxExamined: false,
    // Dust motes, fixed at boot from the seed so every run looks the same.
    motes: [],
  };
  for (let i = 0; i < 26; i += 1) {
    state.motes.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height,
      r: 1 + random() * 2.2,
      drift: 4 + random() * 10,
      phase: random() * Math.PI * 2,
    });
  }

  function reset() {
    state.screen = 'play';
    state.inventory = [];
    state.selected = null;
    state.narration = null;
    state.speech = null;
    state.hover = null;
    state.clicks = 0;
    state.elapsed = 0;
    state.winClicks = 0;
    state.winTime = 0;
    state.catTalked = false;
    state.keyTaken = false;
    state.gearTaken = false;
    state.boxExamined = false;
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  function narrate(text) {
    state.narration = { text };
    state.speech = null;
  }

  function say(speaker, text, x, y) {
    state.speech = { speaker, text, x, y };
    state.narration = null;
  }

  function dismiss() {
    state.narration = null;
    state.speech = null;
  }

  function take(item) {
    state.inventory.push(item);
    if (item === ITEM_KEY) state.keyTaken = true;
    if (item === ITEM_GEAR) state.gearTaken = true;
  }

  /** The music box: the heart of the puzzle. */
  function useBox() {
    const missing = [];
    if (!has(ITEM_KEY)) missing.push('the winding key');
    if (!has(ITEM_GEAR)) missing.push('a spare gear');
    if (missing.length === 0) {
      state.screen = 'win';
      state.winClicks = state.clicks;
      state.winTime = state.elapsed;
      state.narration = null;
      state.speech = null;
      return 'win';
    }
    state.boxExamined = true;
    narrate(
      `The music box is silent. Its mainspring is gone — it still needs ${missing.join(' and ')}.`,
    );
    return 'hint';
  }

  /**
   * One click at logical coordinates. Returns 'dismiss', 'win', 'hint',
   * 'take', 'talk', 'select' or 'nothing'.
   */
  function click(x, y) {
    if (state.screen !== 'play') return 'nothing';
    state.clicks += 1;

    // A caption or bubble open: this click closes it and does nothing else.
    if (state.narration || state.speech) {
      dismiss();
      return 'dismiss';
    }

    // The inventory strip: pick an item up, or put it back down.
    if (y >= 652 && y <= 720 && x >= 24 && x <= 24 + 2 * 66) {
      const slot = Math.floor((x - 24) / 66);
      const item = state.inventory[slot];
      if (item) {
        state.selected = state.selected === item ? null : item;
        return 'select';
      }
      return 'nothing';
    }

    for (const hotspot of HOTSPOTS) {
      if (!insideHotspot(hotspot, x, y)) continue;
      if (hotspot.id === HOTSPOT_BOX) return useBox();
      if (hotspot.id === HOTSPOT_KEY) {
        if (state.keyTaken) {
          narrate('The hook is empty now. The key is in your pocket.');
          return 'hint';
        }
        take(ITEM_KEY);
        narrate('Pip takes the brass winding key. It is warm from the lamp.');
        return 'take';
      }
      if (hotspot.id === HOTSPOT_GEAR) {
        if (state.gearTaken) {
          narrate('The shelf holds jars and books now — the gear is yours.');
          return 'hint';
        }
        take(ITEM_GEAR);
        narrate('Pip pockets the spare gear. Small, toothed, still oily.');
        return 'take';
      }
      // The cat.
      say('Marmalade', state.catTalked ? CAT_AGAIN : CAT_FIRST, 700, 520);
      state.catTalked = true;
      return 'talk';
    }
    return 'nothing';
  }

  function setHover(x, y) {
    if (state.screen !== 'play') {
      state.hover = null;
      return;
    }
    state.hover = null;
    for (const hotspot of HOTSPOTS) {
      if (insideHotspot(hotspot, x, y)) {
        state.hover = hotspot.id;
        return;
      }
    }
  }

  function hotspotById(id) {
    return HOTSPOTS.find((h) => h.id === id) ?? null;
  }

  /** One fixed step: the clock of the room (dust, lamp flicker, pendulum). */
  function step(dt) {
    state.elapsed += dt;
  }

  return { state, reset, click, setHover, hotspotById, has, dismiss, step };
}
