import { toppingShapes } from "./toppingShapes";

// Kase içindeki plate fotoğraflarının yerleşimi.
// Tüm konum ve genişlikler .bloom-bowl elemanının yüzdesidir.

const BOWL_CENTER = { x: 50, y: 47 };

// Parça merkezlerinin kase kenarına taşmaması için en büyük yarıçap.
const MAX_RADIUS = 25;

// Malzemelerin proteinin çevresindeki yerleri (derece, 0 = sağ).
// Sıra, ardışık seçimlerin kasenin farklı taraflarına düşmesini sağlar.
const SLOT_ANGLES = [158, 14, 86, 230, 302];

// Her malzeme öbeğinin dış kenarının kase merkezine uzaklığı.
const TOPPING_EDGE = 27;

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
  falafel: 31,
  beef: 35,
  salmon: 35,
  calamari: 35,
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

// Malzeme öbeğinin kase genişliğine oranı (%). Taneleri fotoğrafta iri
// duranların boyutu ayrıca ayarlanır.
const TOPPING_WIDTH = 30;
const TOPPING_WIDTHS = {
  "kidney-beans": 22,
  pickles: 22,
  mushrooms: 22,
  jalapeno: 22,
  radish: 22,
  "caramelized-onions": 22,
  "bell-peppers": 22,
  "baby-corn": 22,
};

// Öbeğin en dış noktası TOPPING_EDGE çemberine değecek şekilde merkezinin
// kase merkezine uzaklığını bulur; küçük ya da ince uzun öbekler de aynı hizada durur.
const toppingRadius = (id, width, rotate, radial) => {
  const shape = toppingShapes[id] ?? Array(36).fill(0.5);

  return Math.min(
    ...shape.map((reach, index) => {
      const angle =
        toRadians((index * 360) / shape.length + rotate) - radial;
      const along = Math.cos(angle) * reach * width;
      const across = Math.sin(angle) * reach * width;

      return Math.sqrt(TOPPING_EDGE ** 2 - across ** 2) - along;
    })
  );
};

// Her malzeme proteinin çevresinde kendi yerine tek öbek olarak oturur.
export const buildToppingLayout = (image, slot, id) => {
  const random = createRandom(`topping-${image}`);
  const radial = toRadians(
    SLOT_ANGLES[slot % SLOT_ANGLES.length] + random(-7, 7)
  );
  const rotate = random(-20, 20);
  const width = TOPPING_WIDTHS[id] ?? TOPPING_WIDTH;
  const radius = toppingRadius(id, width, rotate, radial);

  return {
    pieces: [
      createPiece({
        image,
        x: BOWL_CENTER.x + Math.cos(radial) * radius,
        y: BOWL_CENTER.y + Math.sin(radial) * radius,
        width,
        rotate,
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
];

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
