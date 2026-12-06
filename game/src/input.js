// Pointer and keyboard input. Clicks are queued as logical field
// coordinates and taken once by the loop, so a click between two frames is
// never lost and never counted twice. Pointer moves update the hover, so
// hotspots glow and name themselves under the cursor.
import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_DISMISS = 2;

export function createInput(canvas, world) {
  let actions = 0;
  const clicks = [];
  const pointer = { x: FIELD.width / 2, y: FIELD.height / 2, inside: false };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const x = (event.clientX - rect.left - (rect.width - FIELD.width * scale) / 2) / scale;
    const y = (event.clientY - rect.top - (rect.height - FIELD.height * scale) / 2) / scale;
    return { x, y };
  }

  canvas.addEventListener('pointermove', (event) => {
    const pos = toLogical(event);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.inside = true;
    world.setHover(pos.x, pos.y);
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    world.setHover(-1, -1);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const pos = toLogical(event);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.inside = true;
    clicks.push(pos);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_DISMISS;
      event.preventDefault();
    }
  });

  return {
    pointer,
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
