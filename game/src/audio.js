// Sound, all of it synthesised with WebAudio: no audio files, nothing to load.
// Short blips and gobbles for the turkey's fortunes, and a jaunty little banjo-ish
// loop (plucked square waves over a walking bass) that speeds up with the stages.
// The context is created lazily on the first user gesture, as browsers require.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let musicTimer = 0;
  let nextNoteAt = 0;
  let beat = 0;

  function ensure() {
    if (ctx !== null) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      nextNoteAt = ctx.currentTime + 0.1;
      return true;
    } catch {
      return false;
    }
  }

  /** One oscillator note with a quick envelope: the only instrument we own. */
  function tone(freq, at, dur, type, vol, slideTo) {
    if (!ensure()) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(vol, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
    osc.connect(gain).connect(master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  function noise(at, dur, vol, freq) {
    if (!ensure()) return;
    const size = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(master);
    src.start(at);
  }

  const now = () => (ctx === null ? 0 : ctx.currentTime);

  // A pentatonic reel in G: cheerful, and it never repeats a phrase the ear minds.
  const MELODY = [392, 494, 587, 494, 659, 587, 494, 392, 440, 494, 587, 659, 587, 494, 440, 392];
  const BASS = [196, 147, 165, 196];

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted: () => muted,
    jump() {
      tone(300, now(), 0.16, 'square', 0.12, 620);
    },
    flap() {
      noise(now(), 0.12, 0.1, 1800);
      tone(520, now(), 0.1, 'square', 0.07, 760);
    },
    corn() {
      const t = now();
      tone(880, t, 0.09, 'triangle', 0.16);
      tone(1318, t + 0.07, 0.14, 'triangle', 0.16);
    },
    stumble() {
      const t = now();
      noise(t, 0.2, 0.22, 900);
      tone(220, t, 0.22, 'sawtooth', 0.14, 90);
    },
    knife() {
      // A thrown knife whooshes past the turkey's comb.
      noise(now(), 0.18, 0.13, 3200);
    },
    gobble() {
      const t = now();
      for (let i = 0; i < 5; i += 1) tone(180 + Math.random() * 60, t + i * 0.055, 0.05, 'sawtooth', 0.1, 120);
    },
    caught() {
      const t = now();
      tone(392, t, 0.2, 'square', 0.16);
      tone(330, t + 0.18, 0.2, 'square', 0.16);
      tone(262, t + 0.36, 0.45, 'square', 0.18);
      this.gobble();
    },
    escaped() {
      const t = now();
      [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.11, 0.22, 'triangle', 0.18));
      noise(t + 0.1, 0.3, 0.05, 4000);
    },
    /** Advance the music loop; call once a frame with the stage's tempo factor. */
    music(dt, tempo) {
      if (!ensure() || muted) return;
      musicTimer -= dt;
      const beatLen = 0.21 / tempo;
      while (nextNoteAt < ctx.currentTime + 0.15) {
        const at = Math.max(nextNoteAt, ctx.currentTime);
        const step = beat % 16;
        tone(MELODY[step], at, beatLen * 0.9, 'triangle', 0.055);
        if (step % 4 === 0) tone(BASS[(beat >> 2) % 4], at, beatLen * 1.8, 'sine', 0.11);
        if (step % 2 === 0) noise(at, 0.03, 0.015, 6000);
        nextNoteAt += beatLen;
        beat += 1;
      }
      musicTimer = 0;
    },
  };
}
