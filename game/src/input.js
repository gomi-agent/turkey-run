// Keyboard and pointer input for the run. Held keys (and a held pointer) say whether
// the turkey should jump or duck right now; one-shot presses (start, restart, pause,
// mute) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const DUCK = new Set(['ArrowDown', 'KeyS']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(target) {
  let jumpHeld = false;
  let duckHeld = false;
  let jumpPressed = false; // an edge, not a level: the world asks once per press
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (JUMP.has(event.code)) {
      if (!event.repeat) jumpPressed = true;
      jumpHeld = true;
    } else if (DUCK.has(event.code)) duckHeld = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (JUMP.has(event.code)) jumpHeld = false;
    else if (DUCK.has(event.code)) duckHeld = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    jumpHeld = false;
    duckHeld = false;
  });
  target.addEventListener('pointerdown', () => {
    jumpPressed = true;
    jumpHeld = true;
    actions |= ACTION_CONFIRM;
  });
  window.addEventListener('pointerup', () => {
    jumpHeld = false;
  });

  return {
    jumpHeld: () => jumpHeld,
    duckHeld: () => duckHeld,
    /** True once per fresh jump press since the last call. */
    takeJumpPress() {
      const pressed = jumpPressed;
      jumpPressed = false;
      return pressed;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
