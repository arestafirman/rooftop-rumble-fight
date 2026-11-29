// Rooftop Rumble — fighter state: creation, reset, attacks, hitboxes.
// One job: what a fighter IS. Movement and hit resolution live in combat.js.
import { ARENA, FIGHTER_DEFS, MOVES } from './config.js';

// A fresh fighter standing on the rooftop, facing its rival.
export function createFighter(kind, x, facing) {
  const def = FIGHTER_DEFS[kind];
  return {
    kind,
    def,
    x,
    y: ARENA.groundY,
    vx: 0,
    vy: 0,
    w: def.width,
    h: def.height,
    facing,
    hp: 100,
    maxHp: 100,
    onGround: true,
    state: 'idle', // idle | walk | jump | attack | hit | block | ko
    stateTime: 0,
    attackKey: null,
    attackTime: 0,
    attackHasHit: false,
    cooldowns: { jab: 0, swipe: 0, dive: 0 },
    roundsWon: 0,
    hitFlash: 0,
    blockFlash: 0,
    walkCycle: 0,
  };
}

// Put a fighter back at its start spot for a new round (rounds won stay).
export function resetFighter(f, x, facing) {
  f.x = x;
  f.y = ARENA.groundY;
  f.vx = 0;
  f.vy = 0;
  f.facing = facing;
  f.hp = f.maxHp;
  f.onGround = true;
  f.state = 'idle';
  f.stateTime = 0;
  f.attackKey = null;
  f.attackTime = 0;
  f.attackHasHit = false;
  f.cooldowns = { jab: 0, swipe: 0, dive: 0 };
  f.hitFlash = 0;
  f.blockFlash = 0;
}

// Can this fighter start a new move right now?
export function canAttack(f) {
  return f.state !== 'ko' && f.state !== 'hit' && f.attackKey === null;
}

// Begin a move. Returns false when the move is on cooldown or busy.
export function startAttack(f, key) {
  const move = MOVES[key];
  if (!move || f.attackKey !== null) return false;
  if (f.state === 'ko' || f.state === 'hit') return false;
  if (f.cooldowns[key] > 0) return false;
  f.attackKey = key;
  f.attackTime = 0;
  f.attackHasHit = false;
  f.state = 'attack';
  f.stateTime = 0;
  f.vx = f.facing * move.lunge;
  if (move.hop !== 0) {
    f.vy = move.hop;
    f.onGround = false;
  }
  return true;
}

// Which phase of its move is the fighter in: startup | active | recover | null.
export function attackPhase(f) {
  if (!f.attackKey) return null;
  const m = MOVES[f.attackKey];
  const t = f.attackTime;
  if (t < m.startup) return 'startup';
  if (t < m.startup + m.active) return 'active';
  if (t < m.startup + m.active + m.recover) return 'recover';
  return 'done';
}

// The live hitbox of an attack in its active window, or null.
// A dive is a slam: its hitbox drops from the fighter to the rooftop floor,
// so it can catch a grounded rival even while the attacker is still airborne.
export function attackHitbox(f) {
  if (attackPhase(f) !== 'active') return null;
  const m = MOVES[f.attackKey];
  const front = f.facing > 0 ? f.x + f.w / 2 : f.x - f.w / 2 - m.range;
  if (f.attackKey === 'dive') {
    const top = f.y - f.h - 26;
    // Wide arc: 70 px behind the fighter as well as the full reach ahead,
    // so the slam still connects when the lunge carries it past a close rival.
    return { x: f.x - f.w / 2 - 70, y: top, w: m.range + 70 + f.w, h: ARENA.groundY + 10 - top };
  }
  const top = f.y - f.h + 8;
  return { x: front, y: top, w: m.range, h: 64 };
}

// The fighter's body box, for taking hits.
export function bodyBox(f) {
  return { x: f.x - f.w / 2, y: f.y - f.h, w: f.w, h: f.h };
}

// Axis-aligned box overlap test.
export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
