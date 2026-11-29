// Rooftop Rumble — keyboard input for two players on one keyboard.
// One job: turn raw keys into per-player intents. No game logic here.
const P1_KEYS = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  jab: 'KeyF',
  swipe: 'KeyG',
  dive: 'KeyH',
};
const P2_KEYS = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  jab: 'Comma',
  swipe: 'Period',
  dive: 'Slash',
};

// A keyboard that remembers held keys and edge-pressed keys per frame.
export function createKeyboard() {
  const down = new Set();
  const pressed = new Set();
  const kb = {
    down,
    pressed,
    attach() {
      window.addEventListener('keydown', (e) => {
        if (e.repeat) return;
        down.add(e.code);
        pressed.add(e.code);
        if (Object.values(P1_KEYS).includes(e.code) || Object.values(P2_KEYS).includes(e.code)) {
          e.preventDefault();
        }
      });
      window.addEventListener('keyup', (e) => down.delete(e.code));
      window.addEventListener('blur', () => {
        down.clear();
        pressed.clear();
      });
    },
    // Call once per frame after the game step: edge presses are single-use.
    endFrame() {
      pressed.clear();
    },
  };
  return kb;
}

// Read one player's intent from the keyboard state.
function readPlayer(kb, map) {
  return {
    left: kb.down.has(map.left),
    right: kb.down.has(map.right),
    jump: kb.pressed.has(map.jump),
    jab: kb.pressed.has(map.jab),
    swipe: kb.pressed.has(map.swipe),
    dive: kb.pressed.has(map.dive),
  };
}

export function readP1(kb) {
  return readPlayer(kb, P1_KEYS);
}
export function readP2(kb) {
  return readPlayer(kb, P2_KEYS);
}

// One-shot keys the menus use (Enter to start, R to rematch, 1/2 for mode).
export function menuPressed(kb, code) {
  return kb.pressed.has(code);
}

// Feed synthetic intents in tests and screenshot mode without a keyboard.
export function blankInput() {
  return { left: false, right: false, jump: false, jab: false, swipe: false, dive: false };
}
