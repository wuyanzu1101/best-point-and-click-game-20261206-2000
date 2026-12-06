// The screenshot scenes behind ?shot=cover|play|puzzle|end. Each one plays
// the real rules forward from a fresh world — the same click() a player
// uses — so the frame is what a real game looks like and the same seed
// always gives the same frame. No scene is painted: every pixel is the game
// drawing its own state.
//
// cover: the title screen over the attic, how-to-play panel open.
// play: the key taken, the cat's hint bubble open, one item in the pocket.
// puzzle: key and gear both taken, the music box named, ready to wind.
// end: the whole puzzle played through — the box sings, the win panel up.
import { HOTSPOTS } from './world.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id);
}

function clickHotspot(world, id) {
  const hotspot = hotspotById(id);
  return world.click(hotspot.x, hotspot.y);
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'cover' || name === 'start') {
    world.state.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    clickHotspot(world, 'key');
    world.click(10, 10); // dismiss the caption
    clickHotspot(world, 'cat');
    world.setHover(700, 606);
    return { screen: SCREEN_PLAY, best: 0, pointer: { x: 700, y: 606, inside: true } };
  }
  if (name === 'puzzle') {
    clickHotspot(world, 'key');
    world.click(10, 10);
    clickHotspot(world, 'gear');
    world.click(10, 10);
    world.setHover(762, 430);
    return { screen: SCREEN_PLAY, best: 0, pointer: { x: 762, y: 430, inside: true } };
  }
  // end: play the whole game through for real, with room time passing
  // between moves so the win reads like a real playthrough (0:45, 7 clicks).
  const idle = (seconds) => {
    for (let i = 0; i < seconds * 60; i += 1) world.step(1 / 60);
  };
  idle(5);
  clickHotspot(world, 'key');
  idle(8);
  world.click(10, 10);
  clickHotspot(world, 'gear');
  idle(8);
  world.click(10, 10);
  clickHotspot(world, 'cat');
  idle(8);
  world.click(10, 10);
  clickHotspot(world, 'box');
  idle(1);
  return { screen: SCREEN_WIN, best: 5 };
}
