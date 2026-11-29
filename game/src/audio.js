// Rooftop Rumble — procedural WebAudio: hits, squawks, bells, a bass loop.
// One job: every sound is synthesized; no audio files, no network.
export function createSound() {
  let ctx = null;
  let musicTimer = null;
  let musicOn = false;
  const s = {
    // Browsers need a user gesture first; call from any key or click.
    unlock() {
      if (!ctx) {
        try {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch {
          ctx = null;
        }
      }
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    tone(freq, dur, type, vol, slideTo) {
      if (!ctx) return;
      const t0 = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    },
    noise(dur, vol, low) {
      if (!ctx) return;
      const t0 = ctx.currentTime;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = low || 900;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(f).connect(g).connect(ctx.destination);
      src.start(t0);
    },
    hit(heavy) {
      s.noise(heavy ? 0.22 : 0.12, heavy ? 0.5 : 0.32, heavy ? 500 : 1100);
      s.tone(heavy ? 110 : 170, 0.14, 'sine', 0.5, 45);
    },
    block() {
      s.tone(1400, 0.06, 'square', 0.12, 900);
      s.noise(0.05, 0.14, 3000);
    },
    whiff() {
      s.noise(0.09, 0.1, 2400);
    },
    squawk() {
      s.tone(920, 0.16, 'sawtooth', 0.14, 420);
    },
    bell() {
      s.tone(880, 0.5, 'sine', 0.28);
      s.tone(1320, 0.4, 'sine', 0.14);
    },
    ko() {
      s.noise(0.5, 0.5, 420);
      s.tone(90, 0.5, 'sine', 0.55, 32);
      s.tone(660, 0.3, 'square', 0.1, 220);
    },
    // A quiet two-bar bass loop; never loud enough to fight the effects.
    startMusic() {
      if (musicOn || !ctx) return;
      musicOn = true;
      const notes = [55, 55, 65.4, 49, 55, 55, 82.4, 73.4];
      let i = 0;
      musicTimer = window.setInterval(() => {
        if (!ctx) return;
        s.tone(notes[i % notes.length], 0.42, 'triangle', 0.07);
        if (i % 4 === 2) s.tone(notes[i % notes.length] * 2, 0.2, 'sine', 0.03);
        i++;
      }, 460);
    },
    stopMusic() {
      musicOn = false;
      if (musicTimer !== null) window.clearInterval(musicTimer);
      musicTimer = null;
    },
  };
  return s;
}
