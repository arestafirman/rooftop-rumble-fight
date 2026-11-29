// Rooftop Rumble — deterministic screenshot scenarios (?shot=<name>&seed=...).
// One job: drive the real game to a photogenic frozen frame, same seed = same frame.
import { blankInput } from './input.js';
import { startAttack } from './fighters.js';
import { MOVES } from './config.js';
import { mulberry32 } from './random.js';

const DT = 1 / 60;

function stepBoth(g, step, dt, in1, in2) {
  step(g, dt, in1, in2);
}

// Run the autopilot fight until both fighters have traded blows mid-action.
function shotFight(g, step) {
  let frames = 0;
  let damaged = false;
  while (frames < 1100) {
    const in1 = g.aiP1(g.p1, g.p2, DT);
    const in2 = g.aiP2(g.p2, g.p1, DT);
    stepBoth(g, step, DT, in1, in2);
    frames++;
    if (g.p1.hp < 100 || g.p2.hp < 100) damaged = true;
    if (g.phase !== 'fight') continue;
    if (damaged && frames > 200 && (g.p1.attackKey || g.p2.attackKey)) break;
  }
  if (!damaged || g.phase !== 'fight') {
    // Guarantee a lively cover: a fresh fight, close in, trade blows, show damage.
    g.p1.roundsWon = 0;
    g.p2.roundsWon = 0;
    g.round = 1;
    g.winner = null;
    g.phase = 'fight';
    g.phaseTime = 0;
    g.timeLeft = 60;
    g.roundWinner = null;
    g.roundEndReason = null;
    g.p1.x = 590;
    g.p2.x = 690;
    g.p1.y = 700;
    g.p2.y = 700;
    g.p1.hp = 82;
    g.p2.hp = 88;
    g.p1.facing = 1;
    g.p2.facing = -1;
    g.p1.state = 'idle';
    g.p2.state = 'idle';
    g.p1.attackKey = null;
    g.p2.attackKey = null;
    startAttack(g.p1, 'jab');
    startAttack(g.p2, 'swipe');
    for (let i = 0; i < 9; i++) stepBoth(g, step, DT, blankInput(), blankInput());
  }
  poseFight(g, step);
}

// Final cover pose: pigeon frozen mid Dive Slam above the rat, both
// attacks live — the pair spans the middle of the frame (hitbox labels
// at ~y425 and ~y640) instead of huddling small on the roof line.
function poseFight(g, step) {
  if (g.phase !== 'fight') return;
  const mid = 640;
  // Keep the bars visibly damaged but never one hit from a KO in the pose.
  if (g.p1.hp < 25) g.p1.hp = 80;
  if (g.p2.hp < 25) g.p2.hp = 70;
  for (const f of [g.p1, g.p2]) {
    f.y = 700;
    f.vy = 0;
    f.vx = 0;
    f.onGround = true;
    f.attackKey = null;
    f.attackTime = 0;
    f.attackHasHit = false;
    f.state = 'idle';
    f.stateTime = 0;
    f.hitFlash = 0;
    f.blockFlash = 0;
    f.cooldowns = { jab: 0, swipe: 0, dive: 0 };
  }
  // Park the rat well out of the dive's reach while the pigeon winds up, so the
  // slam stays frozen mid-air instead of landing and cancelling the pose.
  // (The dive's lunge carries its hitbox ~370 px; 420 px clear is safe.)
  g.p2.x = mid + 420;
  g.p2.y = 700;
  g.p2.facing = -1;
  // Pigeon mid Dive Slam: 14 frames in is inside the dive's active window.
  g.p1.x = mid - 55;
  g.p1.y = 540;
  g.p1.vy = 0;
  g.p1.vx = 0;
  g.p1.onGround = false;
  g.p1.facing = 1;
  startAttack(g.p1, 'dive');
  for (let i = 0; i < 14; i++) stepBoth(g, step, DT, blankInput(), blankInput());
  // Rat mid Tail Whip: 8 frames in is inside the swipe's active window.
  // The pigeon is airborne well above the swipe, so nothing connects.
  startAttack(g.p2, 'swipe');
  for (let i = 0; i < 8; i++) stepBoth(g, step, DT, blankInput(), blankInput());
  // Re-plant both: the lunge and gravity must not carry them off the pose.
  g.p1.x = mid - 55;
  g.p1.y = 540;
  g.p1.vx = 0;
  g.p1.vy = 0;
  g.p1.attackTime = 0.3;
  g.p2.x = mid + 55;
  g.p2.y = 700;
  g.p2.vx = 0;
  g.p2.vy = 0;
  g.p2.attackTime = 0.15;
  // Round ~3 s in: the timer reads 57, matching the damage on the bars.
  g.timeLeft = 57;
}

// Rat mid-air Dive Slam landing on the pigeon, impact sparks frozen.
function shotSpecial(g, step) {
  g.p1.x = 600;
  g.p1.y = 700;
  g.p1.facing = 1;
  g.p2.x = 830;
  g.p2.y = 430;
  g.p2.vy = 0;
  g.p2.vx = 0;
  g.p2.facing = -1;
  startAttack(g.p2, 'dive');
  let frames = 0;
  while (frames < 120 && !g.p2.attackHasHit) {
    stepBoth(g, step, DT, blankInput(), blankInput());
    frames++;
    if (g.phase !== 'fight') break;
  }
  for (let i = 0; i < 2; i++) stepBoth(g, step, DT, blankInput(), blankInput());
  // Round ~12 s in when the slam lands: timer 48, matching the damage.
  g.timeLeft = 48;
}

// The KO moment: pigeon dive slams the rat to 0 HP, "K.O.!" banner up.
function shotKo(g, step) {
  g.p2.hp = 6;
  g.p1.x = 560;
  g.p2.x = 660;
  g.p1.y = 700;
  g.p2.y = 700;
  g.p1.facing = 1;
  g.p2.facing = -1;
  startAttack(g.p1, 'dive');
  let frames = 0;
  while (frames < 300 && g.phase === 'fight') {
    stepBoth(g, step, DT, blankInput(), blankInput());
    frames++;
  }
  // Let the K.O. banner settle for ~0.4 s so it reads in the shot.
  for (let i = 0; i < 24; i++) stepBoth(g, step, DT, blankInput(), blankInput());
  // Round ~19 s in when the KO lands: timer 41, matching the full pigeon bar.
  g.timeLeft = 41;
}

// The winner screen: pigeon takes the match 2–1.
function shotWin(g, step) {
  g.p2.hp = 6;
  g.p1.roundsWon = 1;
  g.p2.roundsWon = 1;
  g.round = 3;
  g.p1.x = 560;
  g.p2.x = 660;
  g.p1.y = 700;
  g.p2.y = 700;
  g.p1.facing = 1;
  g.p2.facing = -1;
  startAttack(g.p1, 'dive');
  let frames = 0;
  while (frames < 600 && g.phase !== 'matchEnd') {
    stepBoth(g, step, DT, blankInput(), blankInput());
    frames++;
  }
  for (let i = 0; i < 18; i++) stepBoth(g, step, DT, blankInput(), blankInput());
  // Final round value: the deciding KO landed with 41 s left on the clock.
  g.timeLeft = 41;
}

export function runShot(g, step, name, seed) {
  g.rng = mulberry32(seed || 20261129);
  // Start a real match from the title screen so intro + bell run for real.
  g.mode = 'versus';
  g.p1.roundsWon = 0;
  g.p2.roundsWon = 0;
  g.round = 1;
  g.winner = null;
  // Walk through the intro into the fight.
  g.phase = 'intro';
  g.phaseTime = 0;
  g.timeLeft = 60;
  g.p1.hp = 100;
  g.p2.hp = 100;
  const runners = { fight: shotFight, special: shotSpecial, ko: shotKo, win: shotWin };
  const run = runners[name];
  if (!run) throw new Error(`unknown shot: ${name}`);
  // Step through the intro first (1.2 s) so the fight phase is live.
  for (let i = 0; i < 72; i++) stepBoth(g, step, DT, blankInput(), blankInput());
  run(g, step);
}
