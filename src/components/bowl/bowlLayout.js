// Hilal Polat / bowl-bloom: src/data/bowlLayout.js (malzeme yeri, 3. meze ve tohum serpme eklendi).
// Kase içindeki plate fotoğraflarının yerleşimi.
// Tüm konum ve genişlikler .bloom-bowl elemanının yüzdesidir.

const BOWL_CENTER = { x: 50, y: 47 };

// Parça merkezlerinin kase kenarına taşmaması için en büyük yarıçap.
const MAX_RADIUS = 25;

// Malzemelerin proteinin çevresindeki yerleri (derece, 0 = sağ).
// Sıra, ardışık seçimlerin kasenin farklı taraflarına düşmesini sağlar.
const SLOT_ANGLES = [158, 14, 86, 230, 302, 194, 50, 266];
const SLOT_RADIUS = 14;

const DEPTH = { low: 0, mid: 1, high: 2 };

const hash = (text) => {
  let value = 2166136261;

  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }

  return value >>> 0;
};

// Aynı malzeme her seçimde aynı doğal düzensizlikle yerleşir.
const createRandom = (seedText) => {
  let state = hash(seedText);

  return (min = 0, max = 1) => {
    state = (state + 0x6d2b79f5) >>> 0;

    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);

    const unit = ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;

    return min + unit * (max - min);
  };
};

const toRadians = (degrees) => (degrees * Math.PI) / 180;

const clampToBowl = (x, y) => {
  const dx = x - BOWL_CENTER.x;
  const dy = y - BOWL_CENTER.y;
  const distance = Math.hypot(dx, dy);

  if (distance <= MAX_RADIUS) return { x, y };

  const ratio = MAX_RADIUS / distance;

  return {
    x: BOWL_CENTER.x + dx * ratio,
    y: BOWL_CENTER.y + dy * ratio,
  };
};

const createPiece = ({ image, x, y, width, rotate, scale, depth }) => ({
  image,
  ...clampToBowl(x, y),
  width,
  rotate,
  scale,
  depth,
});

// Protein yığınının kase genişliğine oranı (%). Fotoğraflardaki yığınların
// sıklığı farklı olduğundan bazılarının boyutu ayrıca ayarlanır.
const PROTEIN_WIDTH = 32;
const PROTEIN_WIDTHS = {
  chicken: 33,
  meatballs: 30,
  falafel: 35,
  beef: 35,
  salmon: 35,
  calamari: 40,
};

// Protein yığını kasenin ortasına oturur.
export const buildProteinLayout = (image, id) => ({
  pieces: [
    createPiece({
      image,
      x: BOWL_CENTER.x,
      y: BOWL_CENTER.y,
      width: PROTEIN_WIDTHS[id] ?? PROTEIN_WIDTH,
      rotate: 0,
      scale: 1,
      depth: DEPTH.high,
    }),
  ],
});

// Her malzeme proteinin çevresinde kendi yerine tek öbek olarak oturur.
export const buildToppingLayout = (image, slot) => {
  const random = createRandom(`topping-${image}`);
  const radial = toRadians(
    SLOT_ANGLES[slot % SLOT_ANGLES.length] + random(-7, 7)
  );

  return {
    pieces: [
      createPiece({
        image,
        x: BOWL_CENTER.x + Math.cos(radial) * SLOT_RADIUS,
        y: BOWL_CENTER.y + Math.sin(radial) * SLOT_RADIUS,
        width: 30,
        rotate: random(-20, 20),
        scale: 1,
        depth: DEPTH.mid,
      }),
    ],
  };
};

// Meze porsiyonları kasenin iç duvarına değecek kadar kenarda, karşılıklı oturur.
const DOLLOP_SPOTS = [
  { x: 67, y: 34 },
  { x: 34, y: 61 },
  { x: 34, y: 34 },
];

export const BOWL_CENTER_PCT = BOWL_CENTER;

export const buildDollopLayout = (image, index) => ({
  pieces: [
    createPiece({
      image,
      ...DOLLOP_SPOTS[index % DOLLOP_SPOTS.length],
      width: 15,
      rotate: 0,
      scale: 1,
      depth: DEPTH.high,
    }),
  ],
});

// Tohumlar (garnitür) proteinin üstüne, ortaya yakın küçük serpintiler halinde düşer.
const SEED_SPOTS = [
  { x: 44, y: 42 },
  { x: 57, y: 52 },
  { x: 55, y: 39 },
  { x: 43, y: 54 },
];

export const buildSeedLayout = (image, index) => {
  const random = createRandom(`seed-${image}`);
  const spot = SEED_SPOTS[index % SEED_SPOTS.length];
  return {
    pieces: [
      createPiece({ image, ...spot, width: 18, rotate: random(-30, 30), scale: 1, depth: DEPTH.high }),
    ],
  };
};
