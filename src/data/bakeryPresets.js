import { boxById, productById, ribbons } from "./products";

// Hazır kutular aynı ürün listesine bağlanır; fiyat ve ürün bilgisi tekrar yazılmaz.
export const bakeryPresets = [
  {
    id: "kahvalti",
    name: "Kahvaltı Kutusu",
    boxId: "orta",
    ribbonId: "adacayi",
    productIds: ["kruvasan", "kruvasan", "tarcinli-rulo", "muffin", "limonlu-kek", "cookie"],
  },
  {
    id: "cay-saati",
    name: "Çay Saati",
    boxId: "buyuk",
    ribbonId: "pudra",
    productIds: ["cupcake", "cupcake", "cookie", "donut", "brownie", "meyveli-tart", "cupcake", "limonlu-kek", "donut", "kruvasan", "muffin", "tarcinli-rulo", "brownie", "cookie", "donut", "cupcake", "tarcinli-rulo", "brownie", "limonlu-kek", "meyveli-tart"],
  },
  {
    id: "tatli-kacamak",
    name: "Tatlı Kaçamak",
    boxId: "kucuk",
    ribbonId: "bordo",
    productIds: ["brownie", "cupcake", "donut", "meyveli-tart"],
  },
];

// Eksik ya da hatalı bir tarif yarım kutu açmaz; ya tamamı yüklenir ya hiç.
export function resolveBakeryPreset(id, inventory = productById) {
  const recipe = bakeryPresets.find((item) => item.id === id);
  if (!recipe) return { ok: false, issues: ["Hazır kutu bulunamadı."] };

  const issues = [];
  const box = boxById[recipe.boxId];
  if (!box) issues.push(`${recipe.boxId} kutu boyutu yok.`);
  if (!ribbons.some((ribbon) => ribbon.id === recipe.ribbonId)) issues.push(`${recipe.ribbonId} kurdele rengi yok.`);
  for (const productId of recipe.productIds) {
    if (!inventory[productId]) issues.push(`${productId} ürün listesinde yok.`);
  }
  if (box && recipe.productIds.length > box.capacity) issues.push(`${box.label} için fazla ürün var.`);

  return issues.length
    ? { ok: false, name: recipe.name, issues }
    : { ok: true, preset: { id: recipe.id, name: recipe.name, boxId: recipe.boxId, ribbonId: recipe.ribbonId, items: [...recipe.productIds] } };
}
