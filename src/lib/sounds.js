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

// Efekt ses düzeyi (0–1): tüm efektler ortak bir kazanç düğümünden geçer; kaydırıcıyla ayarlanır, localStorage'da kalır.
const VOL_KEY = "bk-sfx-volume";
let volume = 0.8;
try { const saved = Number(window.localStorage?.getItem(VOL_KEY)); if (saved >= 0 && saved <= 1 && window.localStorage?.getItem(VOL_KEY) !== null) volume = saved; } catch { /* yok */ }
let master = null;
export const effectsVolume = () => volume;
export const setEffectsVolume = (v) => {
  volume = v;
  if (master) master.gain.value = v;
  try { window.localStorage?.setItem(VOL_KEY, String(v)); } catch { /* gizli sekme vb. */ }
};

const audio = () => {
  if (!enabled || typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!ctx) {
    ctx = new Ctx();
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
};
const out = () => master;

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
  osc.connect(amp).connect(out());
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

// Sos döküldü: gerçek bir ıslak fışkırma kaydı (public/assets/sounds/KAYNAKLAR.txt, CC0). İlk kullanımda indirilip
// çözülür, sonra bellekten çalar; hafif perde farkı her seferinde biraz değişik duyulmasını sağlar.
const SAUCE_URL = "/assets/sounds/sos-fiskirma.wav";
let sauceBuffer = null;
const loadSauce = (ac) => {
  if (!sauceBuffer) sauceBuffer = fetch(SAUCE_URL).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).catch(() => { sauceBuffer = null; return null; });
  return sauceBuffer;
};
export async function playSauce() {
  const ac = audio();
  if (!ac) return;
  const buffer = await loadSauce(ac);
  if (!buffer) return;
  const src = ac.createBufferSource();
  const amp = ac.createGain();
  src.buffer = buffer;
  src.playbackRate.value = 0.95 + Math.random() * 0.1;
  amp.gain.value = 0.8;
  src.connect(amp).connect(out());
  src.start();
}

// FM çan: taşıyıcı tonun frekansı ikinci bir tonla oynatılır; parlaklık zamanla azalır (metalik, temiz tını).
function bell(ac, { f, ratio = 2, index = 0.6, at = 0, dur = 0.4, gain = 0.05 }) {
  const t = ac.currentTime + at;
  const carrier = ac.createOscillator();
  const mod = ac.createOscillator();
  const depth = ac.createGain();
  const amp = ac.createGain();
  carrier.frequency.value = f;
  mod.frequency.value = f * ratio;
  depth.gain.setValueAtTime(f * index, t);
  depth.gain.exponentialRampToValueAtTime(f * 0.05, t + dur);
  mod.connect(depth).connect(carrier.frequency);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  carrier.connect(amp).connect(out());
  carrier.start(t);
  mod.start(t);
  carrier.stop(t + dur + 0.03);
  mod.stop(t + dur + 0.03);
}

// Para kasaya düştü: mobil oyunlardaki gibi temiz, parlak iki çan (seçenek sayfasında "coin 4"). at: gecikme (saniye).
export function playCoin(at = 0) {
  const ac = audio();
  if (!ac) return;
  const pitch = 1 + (Math.random() - 0.5) * 0.08;
  bell(ac, { f: 1760 * pitch, at, dur: 0.35, gain: 0.05 });
  bell(ac, { f: 2349 * pitch, index: 0.5, at: at + 0.06, dur: 0.45, gain: 0.045 });
}

// Kasa fişi basıyor: yazıcının hızlı, kuru tıkırtıları; sonunda kâğıdın koparılma hışırtısı. dur: basma süresi.
let paper = null;
export function playPrint(dur = 1.3) {
  const ac = audio();
  if (!ac) return;
  if (!paper) {
    paper = ac.createBuffer(1, Math.round(ac.sampleRate * 0.4), ac.sampleRate);
    const data = paper.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const burst = (at, length, gain, freq, q) => {
    const t = ac.currentTime + at;
    const src = ac.createBufferSource();
    const filter = ac.createBiquadFilter();
    const amp = ac.createGain();
    src.buffer = paper;
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q;
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.002);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    src.connect(filter).connect(amp).connect(out());
    src.start(t);
    src.stop(t + length + 0.02);
  };
  // Satır satır basar: her satırda birkaç hızlı tık, satır arasında kısa duraklama.
  for (let at = 0; at < dur; at += 0.16) {
    for (let k = 0; k < 4; k += 1) burst(at + k * 0.028, 0.018, 0.09, 2600 + Math.random() * 600, 4);
  }
  burst(dur + 0.05, 0.22, 0.12, 1800, 0.8); // kâğıt koparılıyor
}
