import fs from "fs";
import path from "path";
import { bowlPresets, resolveBowlPreset } from "./bowlPresets";
import { categories, ingredients } from "./ingredients";

const expected = {
  "fresh-green": ["mixed-greens", "falafel", "avocado", "kidney-beans", "cherry-tomato", "broccoli", "pickles"],
  "protein-boost": ["quinoa", "chicken", "kidney-beans", "broccoli", "zucchini", "caramelized-onions", "avocado"],
  "color-pop": ["rice", "salmon", "radish", "kidney-beans", "zucchini", "baby-corn", "cherry-tomato"],
};

it.each(bowlPresets.map((recipe) => [recipe.id]))("%s resolves exactly to the approved recipe and real image files", (id) => {
  const result = resolveBowlPreset(id);
  expect(result.ok).toBe(true);
  expect(result.preset.ingredients.map((item) => item.id)).toEqual(expected[id]);
  for (const item of result.preset.ingredients) {
    expect(item).toBe(ingredients.find((entry) => entry.id === item.id));
    for (const image of [item.image, item.plate]) {
      expect(image).toBeTruthy();
      expect(fs.existsSync(path.join(process.cwd(), "public", image))).toBe(true);
    }
  }
  for (const category of categories) {
    const count = result.preset.ingredients.filter((item) => item.category === category.id).length;
    expect(count).toBeLessThanOrEqual(category.max);
    if (["base", "protein"].includes(category.id)) expect(count).toBe(1);
    if (["sauce", "meze"].includes(category.id)) expect(count).toBe(0);
  }
});

it("rejects missing ingredients instead of silently loading a partial recipe", () => {
  const result = resolveBowlPreset("color-pop", ingredients.filter((item) => item.id !== "baby-corn"));
  expect(result.ok).toBe(false);
  expect(result.preset).toBeUndefined();
  expect(result.issues.join(" ")).toContain("baby-corn");
});

it("rejects an unavailable bowl photo and unknown recipe IDs", () => {
  const inventory = ingredients.map((item) => item.id === "broccoli" ? { ...item, plate: null } : item);
  expect(resolveBowlPreset("protein-boost", inventory).ok).toBe(false);
  expect(resolveBowlPreset("unknown").ok).toBe(false);
});
