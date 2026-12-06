// Boot and the one loop: clicks are taken every frame, the world advances
// in fixed 1/60 s steps (several in a slow frame, none in a fast one), and
// the renderer paints what is there. The game moves between three screens:
// title, play and win.
//
// ?seed=N fixes the dust and the room's small chances. ?shot=cover|play|
// puzzle|end (with &seed=N) stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_DISMISS, createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
// A handle for live play-tests (CDP): the world state, nothing else.
window.__world = world;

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
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

// A tiny win chime, made with the Web Audio oscillator — no sound files.
let audio = null;
function chime() {
  try {
    audio = audio ?? new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, audio.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.12, audio.currentTime + i * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + i * 0.16 + 0.5);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(audio.currentTime + i * 0.16);
      osc.stop(audio.currentTime + i * 0.16 + 0.55);
    });
  } catch {
    // No audio, no problem.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, scene.pointer ?? null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    announce('Playing. Click things to look, take and use them. Fix the music box before midnight.');
  }

  function handleClicks() {
    for (const pos of input.takeClicks()) {
      if (screen === SCREEN_TITLE) {
        startGame();
        continue;
      }
      if (screen === SCREEN_WIN) {
        startGame();
        continue;
      }
      const before = world.state.screen;
      world.click(pos.x, pos.y);
      if (world.state.screen === SCREEN_WIN && before !== SCREEN_WIN) {
        screen = SCREEN_WIN;
        if (best === 0 || world.state.winClicks < best) {
          best = world.state.winClicks;
          saveBest(best);
        }
        chime();
        announce(`The music box sings again. Fixed in ${world.state.winClicks} clicks.`);
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_DISMISS && screen === SCREEN_PLAY) world.dismiss();
    else if (actions & ACTION_CONFIRM && screen !== SCREEN_PLAY) startGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClicks();
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    renderer.draw(world.state, screen, best, input.pointer.inside ? input.pointer : null);
  }

  // Leaving the tab does nothing dangerous here — the attic waits.
  announce('Pip and the Clockwork Attic. Click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
