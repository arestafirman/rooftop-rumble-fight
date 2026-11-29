// Rooftop Rumble — combat: movement, physics, hit resolution, rounds.
// One job: how a fight PLAYS. Rendering lives in render.js, state in fighters.js.
import { ARENA, MOVES, PLATFORMS } from './config.js';
import { attackHitbox, attackPhase, bodyBox, boxesOverlap, startAttack } from './fighters.js';

// Is the defender holding away from the attacker (a block)?
export function isBlocking(defender, attacker, input) {
  if (!defender.onGround || defender.attackKey !== null) return false;
  if (defender.state === 'hit' || defender.state === 'ko') return false;
  const away = attacker.x > defender.x ? input.left : input.right;
  return !!away;
}

// Step one fighter: walk, jump, attack timing, gravity, platforms, walls.
export function stepFighter(f, foe, input, dt) {
  f.stateTime += dt;
  f.hitFlash = Math.max(0, f.hitFlash - dt);
  f.blockFlash = Math.max(0, f.blockFlash - dt);
  for (const k of Object.keys(f.cooldowns)) {
    f.cooldowns[k] = Math.max(0, f.cooldowns[k] - dt);
  }
  if (f.state === 'ko') {
    f.vx *= 1 - Math.min(1, 6 * dt);
    applyPhysics(f, dt);
    return;
  }
  if (f.state === 'hit') {
    applyPhysics(f, dt);
    if (f.stateTime >= f.hitStun) {
      f.state = 'idle';
      f.stateTime = 0;
    }
    return;
  }

  // Face the rival whenever free to act.
  if (f.attackKey === null) f.facing = foe.x >= f.x ? 1 : -1;

  if (f.attackKey !== null) {
    f.attackTime += dt;
    const phase = attackPhase(f);
    if (phase === 'done') {
      f.cooldowns[f.attackKey] = MOVES[f.attackKey].cooldown;
      f.attackKey = null;
      f.state = 'idle';
      f.stateTime = 0;
      f.vx = 0;
    } else if (f.attackKey !== 'dive') {
      // Ground moves root the fighter; the dive keeps its lunge.
      f.vx *= 1 - Math.min(1, 10 * dt);
    }
    applyPhysics(f, dt);
    return;
  }

  // Free movement: walk, jump, and read the three attacks.
  let move = 0;
  if (input.left) move -= 1;
  if (input.right) move += 1;
  f.vx = move * ARENA.walkSpeed;
  if (move !== 0) {
    f.state = 'walk';
    f.walkCycle += dt * 11;
  } else if (f.onGround) {
    f.state = 'idle';
  }
  if (input.jump && f.onGround) {
    f.vy = ARENA.jumpVelocity;
    f.onGround = false;
    f.state = 'jump';
  }
  if (!f.onGround) f.state = 'jump';
  if (input.jab) startAttack(f, 'jab');
  else if (input.swipe) startAttack(f, 'swipe');
  else if (input.dive) startAttack(f, 'dive');
  applyPhysics(f, dt);
}

// Gravity, ground, platforms, walls.
function applyPhysics(f, dt) {
  const prevFeet = f.y;
  f.vy += ARENA.gravity * dt;
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  if (f.x < ARENA.leftWall + f.w / 2) f.x = ARENA.leftWall + f.w / 2;
  if (f.x > ARENA.rightWall - f.w / 2) f.x = ARENA.rightWall - f.w / 2;
  // Rooftop floor.
  if (f.y >= ARENA.groundY) {
    f.y = ARENA.groundY;
    f.vy = 0;
    f.onGround = true;
    return;
  }
  // Land on a platform only when falling onto it from above.
  if (f.vy >= 0) {
    for (const p of PLATFORMS) {
      if (prevFeet <= p.y + 4 && f.y >= p.y && f.x > p.x - 6 && f.x < p.x + p.w + 6) {
        f.y = p.y;
        f.vy = 0;
        f.onGround = true;
        return;
      }
    }
  }
  f.onGround = false;
}

// Resolve one attacker's live hitbox against the defender.
// Pushes events the game loop turns into sparks, shake and sound.
export function resolveAttack(att, def, attInput, defInput, events) {
  const box = attackHitbox(att);
  if (!box || att.attackHasHit) return;
  if (!boxesOverlap(box, bodyBox(def))) return;
  att.attackHasHit = true;
  const move = MOVES[att.attackKey];
  if (def.state === 'ko') return;
  if (isBlocking(def, att, defInput)) {
    def.vx = att.facing * 160;
    def.blockFlash = 0.25;
    def.state = 'block';
    def.stateTime = 0;
    events.push({ type: 'block', x: def.x - att.facing * def.w * 0.6, y: def.y - def.h * 0.6 });
    return;
  }
  def.hp = Math.max(0, def.hp - move.damage);
  def.vx = att.facing * move.knockback;
  def.vy = -140;
  def.onGround = false;
  def.state = 'hit';
  def.stateTime = 0;
  def.hitStun = move.hitstun;
  def.hitFlash = 0.22;
  def.attackKey = null;
  events.push({
    type: 'hit',
    x: def.x - att.facing * def.w * 0.6,
    y: def.y - def.h * 0.55,
    move: att.attackKey,
    kind: def.def.particle,
    heavy: move.damage >= 18,
  });
  if (def.hp <= 0) events.push({ type: 'ko', loser: def });
}
