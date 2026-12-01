// Küçük efekt sesleri, Web Audio ile anında üretilir (ses dosyası yok). Tarayıcı sesi ancak bir kullanıcı
// etkileşiminden sonra açar; ilk tıklamada AudioContext kurulur. Ses kapalıysa (localStorage) hiçbiri çalmaz.

const KEY = "bk-sound";
let ctx = null;
let enabled = typeof window === "undefined" ? true : window.localStorage?.getItem(KEY) !== "off";

export const soundOn = () => enabled;
export const setSoundOn = (on) => {
  enabled = on;
  try { window.localStorage?.setItem(KEY, on ? "on" : "off"); } catch { /* gizli sekme vb. */ }
};

const audio = () => {
  if (!enabled || typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!ctx) ctx = new Ctx();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
};

// Tek bir ton: frekans kayabilir (from → to), sesi hızla açılıp üstel olarak söner.
function tone(ac, { type = "sine", from, to = from, at = 0, dur = 0.15, gain = 0.2 }) {
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

// Vitrinden ürün seçildi: yumuşak, yukarı kayan "pop".
export function playAdd() {
  const ac = audio();
  if (!ac) return;
  tone(ac, { from: 420, to: 880, dur: 0.12, gain: 0.18 });
  tone(ac, { type: "triangle", from: 1320, at: 0.05, dur: 0.1, gain: 0.05 });
}

// Kutudan ürün çıkarıldı: aşağı kayan, daha boğuk "pop".
export function playRemove() {
  const ac = audio();
  if (!ac) return;
  tone(ac, { from: 700, to: 260, dur: 0.16, gain: 0.16 });
}

// Sos döküldü: kısa, ıslak "blop". Aşağı kayan boğuk bir ton (koyu kıvam) ile çok kısa, alçak geçiren süzgeçten
// geçmiş bir şıpırtı; ardından daha küçük ikinci bir damla.
let noise = null;
function splat(ac, at, gain, cutoff) {
  if (!noise) {
    noise = ac.createBuffer(1, Math.round(ac.sampleRate * 0.3), ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime + at;
  const src = ac.createBufferSource();
  src.buffer = noise;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cutoff, t);
  filter.frequency.exponentialRampToValueAtTime(cutoff * 0.3, t + 0.12);
  const amp = ac.createGain();
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
  src.stop(t + 0.16);
}
export function playSauce() {
  const ac = audio();
  if (!ac) return;
  tone(ac, { from: 340, to: 110, dur: 0.14, gain: 0.22 });
  splat(ac, 0, 0.16, 1400);
  tone(ac, { from: 260, to: 520, at: 0.16, dur: 0.07, gain: 0.08 });
  splat(ac, 0.15, 0.06, 1000);
}

// Para kasaya düştü: metalik çınlama (iki yüksek ton, uyumsuz armonikle). at: saniye cinsinden gecikme.
export function playCoin(at = 0) {
  const ac = audio();
  if (!ac) return;
  const pitch = 1 + (Math.random() - 0.5) * 0.08;
  tone(ac, { type: "triangle", from: 1975 * pitch, at, dur: 0.22, gain: 0.07 });
  tone(ac, { type: "sine", from: 2637 * pitch, at: at + 0.035, dur: 0.3, gain: 0.06 });
  tone(ac, { type: "sine", from: 5274 * pitch, at: at + 0.035, dur: 0.12, gain: 0.015 });
}
