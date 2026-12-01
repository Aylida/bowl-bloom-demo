// Arka plan müziği: Web Audio ile anında üretilir (ses dosyası yok), ölçü ölçü önceden zamanlanıp döngü hâlinde çalar.
// Üç Fransız kafe parçası arasından seçilir; seçim localStorage'da kalır ("off" = kapalı). Tarayıcı sesi ancak bir
// kullanıcı etkileşiminden sonra açtığı için müzik ilk dokunuşta başlatılır (BakeryBuilder).

const KEY = "bk-music";
const N = (m) => 440 * 2 ** ((m - 69) / 12); // MIDI nota → Hz

let ctx = null;
let out = null;
// Müzik ses düzeyi (0–1), kaydırıcıyla; 1'de bile efektlerin altında kalır (LEVEL).
const VOL_KEY = "bk-music-volume";
const LEVEL = 0.4;
let volume = 0.6;
try { const raw = window.localStorage?.getItem(VOL_KEY); if (raw !== null && Number(raw) >= 0 && Number(raw) <= 1) volume = Number(raw); } catch { /* yok */ }
export const musicVolume = () => volume;
export const setMusicVolume = (v) => {
  volume = v;
  if (out && ctx) out.gain.setTargetAtTime(Math.max(0.0001, v * LEVEL), ctx.currentTime, 0.05);
  try { window.localStorage?.setItem(VOL_KEY, String(v)); } catch { /* gizli sekme vb. */ }
};
let noiseBuffer = null;
let playing = null;

function context() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!ctx) {
    ctx = new Ctx();
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 7000;
    out = ctx.createGain();
    out.gain.value = Math.max(0.0001, volume * LEVEL);
    out.connect(lowpass).connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// Tek bir nota: dalga biçimi, süzgeç, isteğe bağlı vibrato; yumuşak açılış ve sönüş.
function voice(ac, dest, { type = "triangle", f, at, dur, gain = 0.1, attack = 0.006, release = 0, cut = 2400, detune = 0, vib = 0 }) {
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const filter = ac.createBiquadFilter();
  osc.type = type;
  osc.frequency.value = f;
  osc.detune.value = detune;
  filter.type = "lowpass";
  filter.frequency.value = cut;
  if (vib) {
    const lfo = ac.createOscillator();
    const depth = ac.createGain();
    lfo.frequency.value = 5;
    depth.gain.value = vib;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(at);
    lfo.stop(at + dur + 0.1);
  }
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(gain, at + attack);
  if (release) amp.gain.setValueAtTime(gain, at + Math.max(attack, dur - release));
  amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(filter).connect(amp).connect(dest);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

// Fırça davul: kısa, bant geçiren süzgeçten geçmiş gürültü.
function brush(ac, dest, at) {
  if (!noiseBuffer) {
    noiseBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const src = ac.createBufferSource();
  const filter = ac.createBiquadFilter();
  const amp = ac.createGain();
  src.buffer = noiseBuffer;
  filter.type = "bandpass";
  filter.frequency.value = 4000;
  filter.Q.value = 0.7;
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(0.015, at + 0.003);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
  src.connect(filter).connect(amp).connect(dest);
  src.start(at);
  src.stop(at + 0.14);
}

// Fa majör akor dizisi (Fmaj7 – Dm7 – B♭maj7 – C7): [bas, akor notaları].
const PROG = [[41, [65, 69, 72, 76]], [38, [62, 65, 69, 72]], [46, [62, 65, 70, 74]], [36, [64, 67, 70, 72]]];
const MELODY = [72, 74, 76, 77, 79, 81, 84];
const melodyNote = (chord, k) => {
  const pool = MELODY.filter((n) => chord.some((c) => (n - c) % 12 === 0));
  return pool[(k * 7 + Math.floor(Math.random() * pool.length)) % pool.length];
};

export const tracks = [
  {
    id: "fransiz-kafesi", name: "Fransız kafesi", nameEn: "French café", bpm: 112, beats: 3,
    // Akordeon tınılı um-pa-pa: bas, iki akor vuruşu, üstünde uzun bir ezgi notası.
    bar: (ac, d, t, b, k) => {
      const [bass, chord] = PROG[k % 4];
      voice(ac, d, { type: "sawtooth", f: N(bass + 12), at: t, dur: b * 0.8, gain: 0.045, cut: 900 });
      [1, 2].forEach((i) => chord.slice(1).forEach((n) => voice(ac, d, { type: "sawtooth", f: N(n), at: t + i * b, dur: b * 0.6, gain: 0.014, cut: 1400, vib: 3 })));
      voice(ac, d, { type: "sawtooth", f: N(melodyNote(chord, k)), at: t, dur: b * 2.8, gain: 0.03, cut: 1800, attack: 0.04, release: 0.1, vib: 4, detune: 6 });
    },
  },
  {
    id: "musette", name: "Musette valsi", nameEn: "Musette waltz", bpm: 150, beats: 3,
    // Hızlı Paris valsi (Do majör): akordeon ezgisi akor notalarından iner.
    bar: (ac, d, t, b, k) => {
      const prog = [[36, [64, 67, 72]], [43, [65, 67, 71]], [43, [65, 67, 71]], [36, [64, 67, 72]], [41, [65, 69, 72]], [36, [64, 67, 72]], [43, [65, 67, 71]], [36, [64, 67, 72]]];
      const [bass, chord] = prog[k % 8];
      voice(ac, d, { type: "sawtooth", f: N(bass), at: t, dur: b * 0.7, gain: 0.05, cut: 800 });
      [1, 2].forEach((i) => chord.forEach((n) => voice(ac, d, { type: "sawtooth", f: N(n), at: t + i * b, dur: b * 0.45, gain: 0.012, cut: 1500, vib: 3 })));
      [chord[2] + 12, chord[1] + 12, chord[0] + 12].forEach((n, i) => voice(ac, d, { type: "sawtooth", f: N(n), at: t + i * b, dur: b * 0.95, gain: 0.026, cut: 2000, attack: 0.02, vib: 5, detune: 5 }));
    },
  },
  {
    id: "bistro", name: "Akşam bistrosu", nameEn: "Evening bistro", bpm: 84, beats: 4,
    // Yavaş, hüzünlü (La minör): uzun akordeon akorları, yürüyen bas, fırça davul, ara ara ezgi.
    bar: (ac, d, t, b, k) => {
      const prog = [[45, [57, 60, 64]], [41, [57, 60, 65]], [43, [59, 62, 67]], [40, [56, 59, 64]]];
      const [bass, chord] = prog[k % 4];
      chord.forEach((n) => voice(ac, d, { type: "sawtooth", f: N(n), at: t, dur: b * 3.9, gain: 0.011, cut: 1100, attack: 0.25, release: 0.4, vib: 3 }));
      [0, 1, 2, 3].forEach((i) => {
        voice(ac, d, { type: "sine", f: N(bass + (i % 2 ? 7 : 0)), at: t + i * b, dur: b * 0.9, gain: 0.07 });
        brush(ac, d, t + i * b);
      });
      voice(ac, d, { type: "sawtooth", f: N(chord[Math.floor(Math.random() * 3)] + 12), at: t + b, dur: b * 2.6, gain: 0.022, cut: 1700, attack: 0.08, release: 0.3, vib: 5 });
    },
  },
];
export const DEFAULT_TRACK = tracks[0].id;

export function musicChoice() {
  try {
    const saved = window.localStorage?.getItem(KEY);
    if (saved === "off" || tracks.some((track) => track.id === saved)) return saved;
  } catch { /* gizli sekme vb. */ }
  return DEFAULT_TRACK;
}
export function setMusicChoice(id) {
  try { window.localStorage?.setItem(KEY, id); } catch { /* gizli sekme vb. */ }
}

export function stopMusic() {
  if (!playing || !ctx) return;
  clearInterval(playing.timer);
  const { gain } = playing;
  gain.gain.cancelScheduledValues(ctx.currentTime);
  gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
  setTimeout(() => gain.disconnect(), 1500);
  playing = null;
}

export function startMusic(id) {
  const track = tracks.find((item) => item.id === id);
  if (!track) { stopMusic(); return; }
  if (playing?.id === id) return;
  stopMusic();
  const ac = context();
  if (!ac) return;
  const beat = 60 / track.bpm;
  const barLength = beat * track.beats;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(1, ac.currentTime + 1.5); // yavaşça açılır
  gain.connect(out);
  let next = ac.currentTime + 0.1;
  let bar = 0;
  // Sekme arka plandayken zamanlayıcı yavaşlar; ileriye 0,6 sn'lik pay bırakılır, geç kalan ölçüler atlanır.
  const timer = setInterval(() => {
    if (next < ac.currentTime - barLength) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.6) { track.bar(ac, gain, next, beat, bar); next += barLength; bar += 1; }
  }, 100);
  playing = { id, timer, gain };
}
