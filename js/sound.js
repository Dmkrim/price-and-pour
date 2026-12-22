/* All sounds are made in code (Web Audio). No sound files. */
(function () {
  var A = null, out, mg, sg, timer = 0, beat = 0, next = 0, song = 0, on = { sound: true, music: true, vib: true };
  function init() { if (A) { if (A.state === 'suspended') A.resume(); return; } var C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { A = new C(); } catch (e) { return; } out = A.createDynamicsCompressor(); out.connect(A.destination); mg = A.createGain(); sg = A.createGain(); mg.gain.value = on.music ? 0.16 : 0; sg.gain.value = on.sound ? 0.5 : 0; mg.connect(out); sg.connect(out); }
  function tone(f, t, d, type, v, to, bus) { var o = A.createOscillator(), g = A.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.3, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(bus || sg); o.start(t); o.stop(t + d + 0.03); }
  var nb; function noise(t, d, f, q, v, to, bus) { if (!nb) { nb = A.createBuffer(1, A.sampleRate, A.sampleRate); var a = nb.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } var s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(bus || sg); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02); }
  var FX = {
    tap: function (t) { tone(520, t, 0.07, 'triangle', 0.25, 760); }, tick: function (t) { tone(900, t, 0.03, 'triangle', 0.14); },
    squeeze: function (t) { noise(t, 0.16, 700, 2, 0.5, 1800); tone(240, t, 0.1, 'sine', 0.2, 420); }, ice: function (t) { [2100, 2700, 2400].forEach(function (f, i) { tone(f, t + i * 0.05, 0.09, 'sine', 0.12); }); },
    coin: function (t) { tone(1180, t, 0.09, 'square', 0.07); tone(1760, t + 0.07, 0.28, 'square', 0.07); }, sad: function (t) { tone(330, t, 0.16, 'triangle', 0.12, 240); },
    star: function (t) { [784, 988, 1318].forEach(function (f, i) { tone(f, t + i * 0.07, 0.35, 'triangle', 0.2); }); }, bell: function (t) { tone(1046, t, 0.9, 'sine', 0.25); tone(2093, t, 0.6, 'sine', 0.1); },
    lock: function (t) { tone(65, t, 1.3, 'sine', 0.9, 48); tone(130, t, 0.7, 'triangle', 0.4, 98); noise(t, 0.3, 200, 1, 0.5, 90); [523, 659, 784, 1046].forEach(function (f, i) { tone(f, t + 0.16 + i * 0.08, 0.7, 'triangle', 0.2); }); },
    fire: function (t) { for (var i = 0; i < 4; i++) { noise(t + i * 0.36, 0.5, 900, 0.7, 0.28, 160); tone(700, t + i * 0.36 - 0.0, 0.14, 'sine', 0.05, 1900); } },
    rewind: function (t) { for (var i = 0; i < 26; i++) tone(300 + (i % 5) * 160 + i * 18, t + i * 0.155, 0.12, 'sawtooth', 0.05, 180); noise(t, 4.1, 500, 1.2, 0.2, 3200); },
    crowd: function (t) { for (var i = 0; i < 7; i++) noise(t + i * 0.28, 0.4, 500 + Math.random() * 500, 3, 0.1); }, dog: function (t) { [0, 0.2].forEach(function (q) { tone(420, t + q, 0.12, 'sawtooth', 0.16, 210); }); },
    win: function (t) { [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) { tone(f, t + i * 0.11, 0.3, 'triangle', 0.24); }); }, whoosh: function (t) { noise(t, 0.35, 300, 1, 0.3, 2200); }
  };
  /* light music: one tune per place */
  var SONG = [
    { bpm: 104, ch: [[261, 329, 392], [220, 261, 329], [174, 220, 261], [196, 246, 293]], m: [784, 0, 659, 784, 880, 0, 784, 0, 659, 0, 587, 659, 523, 0, 0, 0, 698, 0, 659, 698, 880, 0, 698, 0, 587, 0, 659, 587, 493, 0, 0, 0] },
    { bpm: 92, ch: [[293, 369, 440], [246, 293, 369], [196, 246, 293], [220, 277, 329]], m: [880, 0, 0, 740, 880, 0, 988, 0, 740, 0, 0, 659, 587, 0, 0, 0, 587, 0, 659, 740, 784, 0, 740, 659, 554, 0, 659, 0, 880, 0, 0, 0] }
  ];
  function sched() { if (!A || !on.music || A.state !== 'running') return; var s = SONG[song % 2], up = [1, 1, 1.122, 1.122, 0.944, 1.059, 1.189, 0.891, 1.26, 1][song], st = 30 / (s.bpm + [0, 0, -6, 14, 4, 8, 10, -4, 18, 6][song]); if (next < A.currentTime) next = A.currentTime + 0.06; while (next < A.currentTime + 0.35) { var i = beat % 32, c = s.ch[Math.floor(i / 8)]; if (s.m[(i + (song > 1 ? song * 4 : 0)) % 32]) tone(s.m[(i + (song > 1 ? song * 4 : 0)) % 32] * up, next, 0.28, 'triangle', 0.5, 0, mg); if (i % 4 === 0) tone(c[0] / 2 * up, next, 0.36, 'sine', 0.8, 0, mg); if (i % 2 === 1) { tone(c[1] * up, next, 0.12, 'triangle', 0.22, 0, mg); tone(c[2] * up, next, 0.12, 'triangle', 0.22, 0, mg); } if (i % 4 === 2) noise(next, 0.05, 6000, 1, 0.25, 0, mg); beat++; next += st; } }
  window.Snd = {
    unlock: function () { init(); if (A && !timer) { timer = setInterval(sched, 120); } }, play: function (n) { if (!A || !on.sound || !FX[n]) return; try { FX[n](A.currentTime + 0.005); } catch (e) {} },
    song: function (i) { song = i % 10; }, set: function (k, v) { on[k] = v; if (A) { mg.gain.value = on.music ? 0.16 : 0; sg.gain.value = on.sound ? 0.5 : 0; } },
    vib: function (p) { if (on.vib && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }, sleep: function (b) { if (A) b ? A.suspend() : A.resume(); }
  };
})();
