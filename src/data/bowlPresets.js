import { categories, ingredients } from "./ingredients";

// Recipes reference canonical inventory IDs; no duplicate ingredient data or prices.
// Topping order is preserved through selection, slot allocation and layer ordering.
export const bowlPresets = [
  {
    id: "fresh-green",
    name: "Fresh & Green",
    ingredientIds: ["mixed-greens", "falafel", "avocado", "kidney-beans", "cherry-tomato", "broccoli", "pickles"],
  },
  {
    id: "protein-boost",
    name: "Protein Boost",
    ingredientIds: ["quinoa", "chicken", "kidney-beans", "broccoli", "zucchini", "caramelized-onions", "avocado"],
  },
  {
    id: "color-pop",
    name: "Color Pop",
    ingredientIds: ["rice", "salmon", "radish", "kidney-beans", "zucchini", "baby-corn", "cherry-tomato"],
  },
];

// Resolve against the same inventory as manual selection. Never load a partial bowl.
export function resolveBowlPreset(id, inventory = ingredients) {
  const recipe = bowlPresets.find((item) => item.id === id);
  if (!recipe) return { ok: false, issues: ["Hazır kase bulunamadı."] };

  const issues = [];
  const selection = [];
  if (new Set(recipe.ingredientIds).size !== recipe.ingredientIds.length) {
    issues.push("Tarifte tekrar eden malzeme var.");
  }
  for (const ingredientId of recipe.ingredientIds) {
    const ingredient = inventory.find((item) => item.id === ingredientId);
    if (!ingredient) {
      issues.push(`${ingredientId} henüz malzeme listesinde yok.`);
    } else {
      if (!ingredient.plate) issues.push(`${ingredient.name} için kase içi görseli henüz hazır değil.`);
      selection.push(ingredient);
    }
  }
  for (const category of categories) {
    const count = selection.filter((item) => item.category === category.id).length;
    if (count > category.max) issues.push(`${category.label} seçim sınırı aşılıyor.`);
    if (["base", "protein"].includes(category.id) && count !== 1) {
      issues.push(`${category.label} seçimi eksik.`);
    }
    if (["sauce", "meze"].includes(category.id) && count !== 0) {
      issues.push("Hazır kase sos ve meze seçilmeden açılmalı.");
    }
  }
  return issues.length
    ? { ok: false, name: recipe.name, issues }
    : { ok: true, preset: { id: recipe.id, name: recipe.name, ingredients: selection } };
}
