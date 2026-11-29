// Rooftop Rumble — a simple solo opponent (bonus mode) and shot autopilot.
// One job: decide inputs for a computer-controlled fighter.
import { blankInput } from './input.js';
import { MOVES } from './config.js';

// A tiny brain: close in, pick a move by range, sometimes jump or block.
export function createAI(rng) {
  let thinkTimer = 0;
  let plan = { approach: true };
  let blockTimer = 0;
  return function decide(self, foe, dt) {
    const out = blankInput();
    thinkTimer -= dt;
    blockTimer -= dt;
    if (thinkTimer <= 0) {
      thinkTimer = 0.18 + rng() * 0.25;
      const dist = Math.abs(foe.x - self.x);
      plan = {
        approach: dist > 130,
        retreat: dist < 46 && rng() < 0.3,
        jumpIn: dist > 260 && rng() < 0.35,
        wantBlock: foe.attackKey !== null && rng() < 0.55,
      };
    }
    const toward = foe.x > self.x ? 'right' : 'left';
    const away = foe.x > self.x ? 'left' : 'right';
    if (plan.wantBlock && blockTimer <= 0) {
      blockTimer = 0.4;
      out[away] = true; // hold away from the rival = block
      return out;
    }
    if (plan.retreat) {
      out[away] = true;
      return out;
    }
    const dist = Math.abs(foe.x - self.x);
    if (plan.jumpIn && self.onGround) out.jump = true;
    if (dist > MOVES.jab.range + 20) {
      out[toward] = true;
    } else if (self.attackKey === null && self.cooldowns.dive <= 0 && rng() < 0.02) {
      out.dive = true;
    } else if (self.attackKey === null && dist <= MOVES.swipe.range && self.cooldowns.swipe <= 0 && rng() < 0.09) {
      out.swipe = true;
    } else if (self.attackKey === null && dist <= MOVES.jab.range && rng() < 0.14) {
      out.jab = true;
    }
    return out;
  };
}
