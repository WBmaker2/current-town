/* Tiny WebAudio synth: every sound is generated, no media files. */
window.GAAudio = (function () {
  'use strict';
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.22;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    const ac = ensure();
    if (!ac) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(gain || 0.3, ac.currentTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.connect(g); g.connect(master);
    o.start(); o.stop(ac.currentTime + dur + 0.03);
  }

  function noise(dur, gain, filterFreq, type) {
    const ac = ensure();
    if (!ac) return;
    const length = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 1234567;
    for (let i = 0; i < length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 4294967296) * 2 - 1;
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.value = filterFreq || 1800;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain || 0.25, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    src.connect(filter); filter.connect(g); g.connect(master);
    src.start();
  }

  function seq(notes, dur, type, gain) {
    notes.forEach((f, i) => {
      setTimeout(() => tone(f, dur, type, gain), i * 90);
    });
  }

  const sounds = {
    click: () => tone(640, 0.05, 'square', 0.12),
    wire: () => { tone(420, 0.09, 'triangle', 0.22, 780); noise(0.04, 0.08, 2600); },
    snip: () => noise(0.045, 0.16, 3000, 'highpass'),
    switch: () => { tone(240, 0.04, 'square', 0.18); tone(180, 0.05, 'square', 0.1); },
    probe: () => tone(1040, 0.07, 'sine', 0.14),
    spark: () => { noise(0.18, 0.35, 2400); tone(90, 0.18, 'sawtooth', 0.12); },
    fuse: () => { noise(0.22, 0.3, 900); tone(70, 0.28, 'sine', 0.24); },
    ding: () => { tone(880, 0.35, 'sine', 0.2); tone(1320, 0.3, 'sine', 0.08); },
    star: () => seq([523, 659, 784], 0.22, 'triangle', 0.18),
    coin: () => seq([1046, 1318], 0.1, 'square', 0.08),
    win: () => seq([523, 659, 784, 1046, 1318], 0.32, 'triangle', 0.2),
    lose: () => seq([392, 330, 262], 0.34, 'sine', 0.18),
    storm: () => { noise(0.9, 0.3, 400, 'lowpass'); tone(55, 0.9, 'sine', 0.2); },
    page: () => noise(0.12, 0.12, 1200, 'lowpass')
  };

  return {
    ensure,
    play(name) {
      if (muted) return;
      const fn = sounds[name];
      if (fn) fn();
    },
    setMuted(value) {
      muted = !!value;
      if (master) master.gain.value = muted ? 0 : 0.22;
    },
    get muted() { return muted; }
  };
})();
