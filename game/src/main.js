// Rooftop Rumble — game loop, phases, particles, events.
// One job: run the match. Rules live in combat.js, drawing in render.js.
import { ARENA } from './config.js';
import { createFighter, resetFighter } from './fighters.js';
import { resolveAttack, stepFighter } from './combat.js';
import { blankInput, createKeyboard, menuPressed, readP1, readP2 } from './input.js';
import { createAI } from './ai.js';
import { drawGame } from './render.js';
import { createSound } from './audio.js';
import { mulberry32, range } from './random.js';
import { runShot } from './shots.js';

// A fresh match, waiting on the title screen.
export function createGame(seed) {
  const rng = mulberry32(seed || 20261129);
  return {
    phase: 'title',
    phaseTime: 0,
    round: 1,
    timeLeft: ARENA.roundTime,
    p1: createFighter('pigeon', 430, 1),
    p2: createFighter('rat', 850, -1),
    particles: [],
    shake: 0,
    hitstop: 0,
    events: [],
    mode: 'versus',
    rng,
    aiP1: createAI(rng),
    aiP2: createAI(rng),
    sound: createSound(),
    time: 0,
    roundWinner: null,
    roundEndReason: null,
    winner: null,
  };
}

export function startRound(g) {
  resetFighter(g.p1, 430, 1);
  resetFighter(g.p2, 850, -1);
  g.timeLeft = ARENA.roundTime;
  g.phase = 'intro';
  g.phaseTime = 0;
  g.roundWinner = null;
  g.roundEndReason = null;
}

export function startMatch(g, mode) {
  g.mode = mode;
  g.p1.roundsWon = 0;
  g.p2.roundsWon = 0;
  g.round = 1;
  g.winner = null;
  startRound(g);
}

// ---- particles -----------------------------------------------------------------
function burst(g, x, y, kind, n, heavy) {
  for (let i = 0; i < n; i++) {
    const a = g.rng() * Math.PI * 2;
    const sp = range(g.rng, 60, heavy ? 420 : 260);
    g.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 120,
      rot: g.rng() * Math.PI * 2,
      vr: range(g.rng, -9, 9),
      life: range(g.rng, 0.35, 0.8),
      maxLife: 0.8,
      size: kind === 'spark' ? range(g.rng, 6, 12) : range(g.rng, 3, 7),
      color: kind === 'feather' ? (g.rng() < 0.5 ? '#e8e8ec' : '#8d99ae') : kind === 'spark' ? '#ffd850' : '#b09a7a',
      kind,
    });
  }
}

function stepParticles(g, dt) {
  for (const p of g.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 900 * dt;
    p.rot += p.vr * dt;
    if (p.y > ARENA.groundY + 6) {
      p.y = ARENA.groundY + 6;
      p.vy *= -0.3;
      p.vx *= 0.7;
    }
  }
  g.particles = g.particles.filter((p) => p.life > 0);
}

// ---- events: sparks, shake, hitstop, sound --------------------------------------
function consumeEvents(g) {
  for (const ev of g.events) {
    if (ev.type === 'hit') {
      burst(g, ev.x, ev.y, 'spark', ev.heavy ? 10 : 6, ev.heavy);
      burst(g, ev.x, ev.y, ev.kind, ev.heavy ? 12 : 7, ev.heavy);
      g.shake = ev.heavy ? 15 : 7;
      g.hitstop = ev.heavy ? 0.09 : 0.05;
      g.sound.hit(ev.heavy);
      if (ev.heavy) g.sound.squawk();
    } else if (ev.type === 'block') {
      burst(g, ev.x, ev.y, 'spark', 4, false);
      g.sound.block();
    } else if (ev.type === 'ko') {
      const loser = ev.loser;
      burst(g, loser.x, loser.y - 40, loser.def.particle, 22, true);
      burst(g, loser.x, loser.y - 40, 'spark', 12, true);
      g.shake = 18;
      g.sound.ko();
    }
  }
  g.events.length = 0;
}

// ---- the match state machine ------------------------------------------------------
export function stepGame(g, dt, in1, in2) {
  g.time += dt;
  g.phaseTime += dt;
  g.shake = Math.max(0, g.shake - dt * 34);
  if (g.hitstop > 0) {
    g.hitstop -= dt;
    stepParticles(g, dt);
    return;
  }
  if (g.phase === 'title') {
    stepFighter(g.p1, g.p2, blankInput(), dt);
    stepFighter(g.p2, g.p1, blankInput(), dt);
    stepParticles(g, dt);
    return;
  }
  if (g.phase === 'intro') {
    if (g.phaseTime >= 1.2) {
      g.phase = 'fight';
      g.phaseTime = 0;
      g.sound.bell();
    }
    stepParticles(g, dt);
    return;
  }
  if (g.phase === 'fight') {
    g.timeLeft = Math.max(0, g.timeLeft - dt);
    stepFighter(g.p1, g.p2, in1, dt);
    stepFighter(g.p2, g.p1, in2, dt);
    resolveAttack(g.p1, g.p2, in1, in2, g.events);
    resolveAttack(g.p2, g.p1, in2, in1, g.events);
    consumeEvents(g);
    stepParticles(g, dt);
    if (g.p1.hp <= 0 || g.p2.hp <= 0) {
      endRound(g, g.p1.hp <= 0 ? 'p2' : 'p1', 'ko');
    } else if (g.timeLeft <= 0) {
      if (g.p1.hp === g.p2.hp) endRound(g, null, 'draw');
      else endRound(g, g.p1.hp > g.p2.hp ? 'p1' : 'p2', 'time');
    }
    return;
  }
  if (g.phase === 'roundEnd') {
    stepFighter(g.p1, g.p2, blankInput(), dt);
    stepFighter(g.p2, g.p1, blankInput(), dt);
    stepParticles(g, dt);
    if (g.phaseTime >= 2.4) {
      if (g.winner) {
        g.phase = 'matchEnd';
        g.phaseTime = 0;
      } else if (g.roundEndReason === 'draw') {
        startRound(g);
      } else {
        g.round += 1;
        startRound(g);
      }
    }
    return;
  }
  if (g.phase === 'matchEnd') {
    stepParticles(g, dt);
  }
}

function endRound(g, winner, reason) {
  g.phase = 'roundEnd';
  g.phaseTime = 0;
  g.roundWinner = winner;
  g.roundEndReason = reason;
  if (winner) {
    const w = winner === 'p1' ? g.p1 : g.p2;
    const l = winner === 'p1' ? g.p2 : g.p1;
    w.roundsWon += 1;
    l.state = 'ko';
    l.stateTime = 0;
    l.attackKey = null;
    if (w.roundsWon >= ARENA.roundsToWin) g.winner = winner;
  }
}

// ---- browser bootstrap -------------------------------------------------------------
function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || 20261129);
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const g = createGame(seed);
  window.__game = g;

  if (shot) {
    // Deterministic screenshot mode: run the scripted fight, render once, freeze.
    // Hide the page hint so the 1280x800 frame is pure game canvas.
    const hint = document.getElementById('hint');
    if (hint) hint.style.display = 'none';
    runShot(g, stepGame, shot, seed);
    drawGame(ctx, g, g.time);
    window.__ready = true;
    document.title = `Rooftop Rumble — shot ${shot}`;
    return;
  }

  const kb = createKeyboard();
  kb.attach();
  let last = performance.now();
  let musicStarted = false;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    g.sound.unlock();
    if (g.phase === 'title') {
      if (menuPressed(kb, 'Enter') || menuPressed(kb, 'NumpadEnter')) {
        startMatch(g, 'versus');
        if (!musicStarted) {
          g.sound.startMusic();
          musicStarted = true;
        }
      } else if (menuPressed(kb, 'Digit2')) {
        startMatch(g, 'solo');
        if (!musicStarted) {
          g.sound.startMusic();
          musicStarted = true;
        }
      }
    } else if (g.phase === 'matchEnd' && menuPressed(kb, 'KeyR')) {
      startMatch(g, g.mode);
    }
    if (menuPressed(kb, 'KeyM')) {
      if (musicStarted) {
        g.sound.stopMusic();
        musicStarted = false;
      } else {
        g.sound.startMusic();
        musicStarted = true;
      }
    }
    let in1 = readP1(kb);
    let in2 = readP2(kb);
    if (g.mode === 'solo' && g.phase === 'fight') in2 = g.aiP2(g.p2, g.p1, dt);
    stepGame(g, dt, in1, in2);
    drawGame(ctx, g, g.time);
    kb.endFrame();
    window.__ready = true;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
