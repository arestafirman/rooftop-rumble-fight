// Rooftop Rumble — all drawing: sunset rooftop, fighters, HUD, screens.
// One job: everything the judge SEES. All art is procedural canvas shapes.
import { ARENA, MOVES, PLATFORMS } from './config.js';
import { attackHitbox, attackPhase } from './fighters.js';

// ---- backdrop: sunset sky, skyline, rooftop slab ---------------------------
function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  g.addColorStop(0, '#2c2a55');
  g.addColorStop(0.42, '#8a4a72');
  g.addColorStop(0.68, '#e8704f');
  g.addColorStop(1, '#ffb26b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  // Low sun.
  const sun = ctx.createRadialGradient(880, 470, 10, 880, 470, 150);
  sun.addColorStop(0, 'rgba(255,236,170,0.95)');
  sun.addColorStop(0.5, 'rgba(255,180,90,0.55)');
  sun.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(700, 300, 360, 340);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(880, 470, 52, 0, Math.PI * 2);
  ctx.fill();
  // Distant birds drifting across the sky.
  ctx.strokeStyle = 'rgba(40,30,60,0.75)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const bx = ((t * 14 + i * 330) % 1500) - 110;
    const by = 120 + i * 46 + Math.sin(t * 1.4 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by);
    ctx.quadraticCurveTo(bx, by - 9, bx + 12, by);
    ctx.stroke();
  }
}

function drawSkyline(ctx, layer, color, baseY) {
  ctx.fillStyle = color;
  let x = -40;
  let i = 0;
  while (x < ARENA.width + 60) {
    const w = 60 + ((i * 37 + layer * 53) % 70);
    const h = 90 + ((i * 91 + layer * 137) % 190);
    ctx.fillRect(x, baseY - h, w, h);
    // Antenna nubs on some towers.
    if ((i + layer) % 3 === 0) ctx.fillRect(x + w / 2 - 2, baseY - h - 26, 4, 26);
    x += w + 14;
    i++;
  }
  // Lit windows.
  ctx.fillStyle = 'rgba(255,214,130,0.85)';
  x = -40;
  i = 0;
  while (x < ARENA.width + 60) {
    const w = 60 + ((i * 37 + layer * 53) % 70);
    const h = 90 + ((i * 91 + layer * 137) % 190);
    for (let wy = baseY - h + 14; wy < baseY - 14; wy += 26) {
      for (let wx = x + 10; wx < x + w - 12; wx += 22) {
        if ((wx * 7 + wy * 13 + layer) % 5 === 0) ctx.fillRect(wx, wy, 9, 12);
      }
    }
    x += w + 14;
    i++;
  }
}

function drawRoof(ctx, t) {
  // Rooftop slab and its sunlit edge.
  ctx.fillStyle = '#4a3f45';
  ctx.fillRect(0, ARENA.groundY, ARENA.width, ARENA.height - ARENA.groundY);
  ctx.fillStyle = '#6b5560';
  ctx.fillRect(0, ARENA.groundY, ARENA.width, 8);
  ctx.fillStyle = 'rgba(255,178,107,0.35)';
  ctx.fillRect(0, ARENA.groundY + 8, ARENA.width, 3);
  // Roof seams and a puddle catching the sunset.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 120; x < ARENA.width; x += 220) {
    ctx.beginPath();
    ctx.moveTo(x, ARENA.groundY + 12);
    ctx.lineTo(x, ARENA.height);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,150,90,0.28)';
  ctx.beginPath();
  ctx.ellipse(640, 762, 150, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Platforms: AC unit and antenna base.
  for (const p of PLATFORMS) {
    ctx.fillStyle = '#3a3238';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#7d6a72';
    ctx.fillRect(p.x, p.y, p.w, 5);
    if (p.kind === 'ac') {
      ctx.fillStyle = '#8f97a3';
      ctx.fillRect(p.x + 14, p.y - 58, 90, 58);
      ctx.fillStyle = '#5d6673';
      ctx.fillRect(p.x + 14, p.y - 58, 90, 8);
      ctx.strokeStyle = '#3c434e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x + 59, p.y - 29, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x + 59, p.y - 49);
      ctx.lineTo(p.x + 59, p.y - 9);
      ctx.moveTo(p.x + 39, p.y - 29);
      ctx.lineTo(p.x + 79, p.y - 29);
      ctx.stroke();
      ctx.fillStyle = '#aab3bf';
      ctx.fillRect(p.x + 118, p.y - 40, 76, 40);
    } else {
      ctx.fillStyle = '#5a4a42';
      ctx.fillRect(p.x + 20, p.y - 44, 66, 44);
      ctx.strokeStyle = '#2e2622';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(p.x + 150, p.y);
      ctx.lineTo(p.x + 150, p.y - 150);
      ctx.stroke();
      ctx.strokeStyle = '#8f97a3';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x + 150, p.y - 118, 30, -Math.PI * 0.7, Math.PI * 0.25);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x + 150, p.y - 118);
      ctx.lineTo(p.x + 178, p.y - 138);
      ctx.stroke();
      // Blinking beacon.
      const on = Math.sin(t * 4) > 0;
      ctx.fillStyle = on ? '#ff4444' : '#7a2020';
      ctx.beginPath();
      ctx.arc(p.x + 150, p.y - 152, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---- fighters ----------------------------------------------------------------
function drawPigeon(ctx, f, t) {
  const d = f.def;
  const bob = f.state === 'idle' ? Math.sin(t * 3 + f.x) * 2 : 0;
  const phase = attackPhase(f);
  ctx.save();
  ctx.translate(f.x, f.y - bob);
  if (f.state === 'ko') {
    ctx.rotate(f.facing * 1.35);
    ctx.translate(0, 26);
  } else if (f.attackKey === 'dive') {
    ctx.rotate(f.facing * -0.5);
  } else if (f.state === 'hit') {
    ctx.rotate(f.facing * -0.18);
  }
  ctx.scale(f.facing, 1);
  if (f.hitFlash > 0) ctx.globalAlpha = 0.75;
  // Tail.
  ctx.fillStyle = '#6d7787';
  ctx.beginPath();
  ctx.moveTo(-22, -34);
  ctx.lineTo(-44, -18);
  ctx.lineTo(-40, -8);
  ctx.lineTo(-20, -20);
  ctx.closePath();
  ctx.fill();
  // Body.
  ctx.fillStyle = d.body;
  ctx.beginPath();
  ctx.ellipse(0, -38, 30, 26, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Belly.
  ctx.fillStyle = d.belly;
  ctx.beginPath();
  ctx.ellipse(6, -28, 20, 15, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Wing: tucked, raised, or extended by move.
  const wingReach = f.attackKey === 'swipe' && phase !== 'recover' ? 52 : 30;
  const wingLift = f.state === 'jump' || f.attackKey === 'dive' ? -26 : -6;
  ctx.fillStyle = d.accent;
  ctx.beginPath();
  ctx.ellipse(-2, -44 + wingLift * 0.4, wingReach, 12, wingLift * 0.02 - 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(-2, -46 + wingLift * 0.4, wingReach * 0.7, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head + beak (peck extends on jab).
  const peck = f.attackKey === 'jab' && phase === 'active' ? 16 : 0;
  ctx.fillStyle = d.body;
  ctx.beginPath();
  ctx.arc(24, -62, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4caf6d';
  ctx.beginPath();
  ctx.arc(24, -66, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = d.beak;
  ctx.beginPath();
  ctx.moveTo(36 + peck, -64);
  ctx.lineTo(50 + peck, -59);
  ctx.lineTo(36 + peck, -55);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(29, -65, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(30, -66, 1.2, 0, Math.PI * 2);
  ctx.fill();
  // Feet.
  ctx.strokeStyle = '#e07a2f';
  ctx.lineWidth = 3;
  const step = f.state === 'walk' ? Math.sin(f.walkCycle) * 6 : 0;
  ctx.beginPath();
  ctx.moveTo(-8, -12);
  ctx.lineTo(-8 + step, 0);
  ctx.moveTo(10, -12);
  ctx.lineTo(10 - step, 0);
  ctx.stroke();
  ctx.restore();
}

function drawRat(ctx, f, t) {
  const d = f.def;
  const phase = attackPhase(f);
  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.state === 'ko') {
    ctx.rotate(f.facing * -1.4);
    ctx.translate(0, 20);
  } else if (f.attackKey === 'dive') {
    ctx.rotate(f.facing * -0.45);
  } else if (f.state === 'hit') {
    ctx.rotate(f.facing * -0.15);
  }
  ctx.scale(f.facing, 1);
  if (f.hitFlash > 0) ctx.globalAlpha = 0.75;
  // Tail: long, curling; whips out on swipe.
  const tailOut = f.attackKey === 'swipe' && phase !== 'recover' ? 66 : 34;
  ctx.strokeStyle = '#d98a94';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-30, -18);
  ctx.quadraticCurveTo(-30 - tailOut, -26, -30 - tailOut - 18, -8 + Math.sin(t * 5) * 4);
  ctx.stroke();
  // Body.
  ctx.fillStyle = d.body;
  ctx.beginPath();
  ctx.ellipse(0, -30, 36, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = d.belly;
  ctx.beginPath();
  ctx.ellipse(4, -20, 24, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + snout (lunge stretches on jab/dive).
  const lunge = (f.attackKey === 'jab' || f.attackKey === 'dive') && phase === 'active' ? 14 : 0;
  ctx.fillStyle = d.body;
  ctx.beginPath();
  ctx.arc(32 + lunge * 0.5, -44, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(44 + lunge, -40, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = d.beak;
  ctx.beginPath();
  ctx.arc(55 + lunge, -40, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.fillStyle = d.body;
  ctx.beginPath();
  ctx.arc(26, -58, 8, 0, Math.PI * 2);
  ctx.arc(38, -57, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e88ca0';
  ctx.beginPath();
  ctx.arc(26, -58, 4.5, 0, Math.PI * 2);
  ctx.arc(38, -57, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(36 + lunge * 0.5, -47, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // Whiskers.
  ctx.strokeStyle = 'rgba(240,240,240,0.8)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(46 + lunge, -44);
  ctx.lineTo(62 + lunge, -50);
  ctx.moveTo(46 + lunge, -40);
  ctx.lineTo(62 + lunge, -38);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = '#5d4f42';
  ctx.lineWidth = 4;
  const step = f.state === 'walk' ? Math.sin(f.walkCycle) * 5 : 0;
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(-14 + step, 0);
  ctx.moveTo(14, -12);
  ctx.lineTo(14 - step, 0);
  ctx.stroke();
  ctx.restore();
}

// ---- particles, hitbox, HUD ---------------------------------------------------
function drawParticles(ctx, particles) {
  for (const p of particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    if (p.kind === 'feather') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x - p.size, p.y);
      ctx.lineTo(p.x + p.size, p.y);
      ctx.moveTo(p.x, p.y - p.size);
      ctx.lineTo(p.x, p.y + p.size);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a + 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawAttackBox(ctx, f) {
  const box = attackHitbox(f);
  if (!box) return;
  ctx.save();
  ctx.fillStyle = 'rgba(255,220,80,0.22)';
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = 'rgba(255,220,80,0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd850';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(f.def.moves[f.attackKey].toUpperCase(), box.x + box.w / 2, box.y - 7);
  ctx.restore();
}

function healthBar(ctx, x, y, w, hp, maxHp, color, flip) {
  ctx.fillStyle = 'rgba(10,10,18,0.72)';
  ctx.fillRect(x - 3, y - 3, w + 6, 26);
  ctx.fillStyle = '#3a2a2e';
  ctx.fillRect(x, y, w, 20);
  const frac = Math.max(0, hp / maxHp);
  const bw = w * frac;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#ffe08a');
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - bw, y, bw, 20);
  else ctx.fillRect(x, y, bw, 20);
  // Damage ghost: the bar's pale remainder.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  if (flip) ctx.fillRect(x, y, w - bw, 20);
  else ctx.fillRect(x + bw, y, w - bw, 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 3, y - 3, w + 6, 26);
}

function roundPips(ctx, cx, y, won, total) {
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(cx + (i - (total - 1) / 2) * 26, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? '#ffd850' : 'rgba(255,255,255,0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawHUD(ctx, g) {
  const { p1, p2 } = g;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  // Names.
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 6;
  ctx.fillText('PIGEON', 44, 52);
  ctx.textAlign = 'right';
  ctx.fillText('RAT', ARENA.width - 44, 52);
  ctx.shadowBlur = 0;
  // Health bars.
  healthBar(ctx, 44, 62, 480, p1.hp, p1.maxHp, '#3e6fb0', false);
  healthBar(ctx, ARENA.width - 44 - 480, 62, 480, p2.hp, p2.maxHp, '#8a4b3a', true);
  // Round pips.
  roundPips(ctx, 330, 104, p1.roundsWon, 2);
  roundPips(ctx, ARENA.width - 330, 104, p2.roundsWon, 2);
  // Dive cooldown lamps under each bar — hidden on the winner screen, where
  // the dim overlay would turn the spent lamp into an unreadable smudge.
  if (g.phase !== 'matchEnd') {
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = p1.cooldowns.dive <= 0 ? '#ffd850' : 'rgba(255,255,255,0.45)';
    ctx.fillText(p1.cooldowns.dive <= 0 ? '● DIVE SLAM READY' : '○ DIVE SLAM…', 44, 122);
    ctx.textAlign = 'right';
    ctx.fillStyle = p2.cooldowns.dive <= 0 ? '#ffd850' : 'rgba(255,255,255,0.45)';
    ctx.fillText(p2.cooldowns.dive <= 0 ? 'LUNGE BITE READY ●' : '…LUNGE BITE ○', ARENA.width - 44, 122);
  }
  // Timer.
  ctx.fillStyle = 'rgba(10,10,18,0.72)';
  ctx.fillRect(ARENA.width / 2 - 52, 44, 104, 62);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(ARENA.width / 2 - 52, 44, 104, 62);
  ctx.fillStyle = g.timeLeft <= 10 ? '#ff5a4e' : '#fff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(g.timeLeft)), ARENA.width / 2, 92);
  // Controls footer.
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('P1  WASD move · F peck · G wing · H dive     —     P2  Arrows · , nibble · . tail · / lunge', ARENA.width / 2, ARENA.height - 12);
  ctx.restore();
}

function bigText(ctx, text, y, size, color, outline) {
  ctx.save();
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 14;
  ctx.lineWidth = 10;
  ctx.strokeStyle = outline || 'rgba(20,10,20,0.9)';
  ctx.strokeText(text, ARENA.width / 2, y);
  ctx.fillStyle = color;
  ctx.fillText(text, ARENA.width / 2, y);
  ctx.restore();
}

// ---- the whole frame -----------------------------------------------------------
export function drawGame(ctx, g, t) {
  ctx.save();
  if (g.shake > 0.2) {
    // Deterministic shake from the game clock, so a seeded shot replays exactly.
    ctx.translate(Math.sin(t * 61.3) * g.shake * 0.5, Math.cos(t * 47.7) * g.shake * 0.5);
  }
  drawSky(ctx, t);
  drawSkyline(ctx, 1, 'rgba(58,42,84,0.85)', 560);
  drawSkyline(ctx, 2, 'rgba(38,28,58,0.95)', 620);
  drawRoof(ctx, t);
  // Fighters (KO loser under the winner).
  const order = g.p1.state === 'ko' ? [g.p1, g.p2] : [g.p2, g.p1];
  for (const f of order) {
    if (f.kind === 'pigeon') drawPigeon(ctx, f, t);
    else drawRat(ctx, f, t);
  }
  drawAttackBox(ctx, g.p1);
  drawAttackBox(ctx, g.p2);
  drawParticles(ctx, g.particles);
  // Block flash.
  for (const f of [g.p1, g.p2]) {
    if (f.blockFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, f.blockFlash * 4);
      ctx.strokeStyle = '#9fd8ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(f.x, f.y - f.h / 2, f.w * 0.75, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();

  drawHUD(ctx, g);

  // Phase overlays.
  if (g.phase === 'title') {
    ctx.fillStyle = 'rgba(24,14,34,0.45)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    bigText(ctx, 'ROOFTOP RUMBLE', 250, 92, '#ffd850');
    bigText(ctx, 'PIGEON  vs  RAT', 330, 46, '#ffffff');
    ctx.save();
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 8;
    ctx.fillText('First to 2 rounds — 3 moves each: jab · swipe · dive', ARENA.width / 2, 400);
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('ENTER — 2 players, one keyboard        2 — solo vs CPU rat', ARENA.width / 2, 452);
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText('P1: WASD + F peck · G wing swipe · H dive slam', ARENA.width / 2, 500);
    ctx.fillText('P2: Arrows + , nibble · . tail whip · / lunge bite', ARENA.width / 2, 530);
    ctx.fillText('Hold BACK to block · M music · R rematch', ARENA.width / 2, 566);
    ctx.restore();
  } else if (g.phase === 'intro') {
    bigText(ctx, `ROUND ${g.round}`, 330, 84, '#ffffff');
    if (g.phaseTime > 0.45) bigText(ctx, 'FIGHT!', 440, 110, '#ffd850');
  } else if (g.phase === 'roundEnd') {
    if (g.roundEndReason === 'ko') bigText(ctx, 'K.O.!', 330, 120, '#ff4b3e');
    else bigText(ctx, 'TIME UP!', 330, 96, '#ffffff');
    if (g.roundWinner) {
      const name = g.roundWinner === 'p1' ? 'PIGEON' : 'RAT';
      bigText(ctx, `${name} TAKES ROUND ${g.round}`, 420, 44, '#ffd850');
    }
  } else if (g.phase === 'matchEnd') {
    ctx.fillStyle = 'rgba(24,14,34,0.55)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    const name = g.winner === 'p1' ? 'PIGEON' : 'RAT';
    bigText(ctx, `${name} WINS!`, 300, 104, '#ffd850');
    bigText(ctx, `${g.p1.roundsWon}  —  ${g.p2.roundsWon}`, 400, 60, '#ffffff');
    ctx.save();
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 8;
    ctx.fillText('Press R — rematch on the rooftop', ARENA.width / 2, 470);
    ctx.restore();
  }
}
