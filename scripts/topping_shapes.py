# Malzeme fotoğraflarının dış hattını ölçer ve src/data/toppingShapes.js dosyasını yazar.
# bowlLayout.js bu ölçülerle her öbeğin dış kenarını kasede aynı çembere oturtur.
# Malzeme fotoğrafı eklenince ya da değişince çalıştırılır: python scripts/topping_shapes.py
# Gerekenler: pip install pillow numpy
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
STEPS = 36

lines = []
for path in sorted((ROOT / "public/assets/toppings/plate/bowl").glob("*.webp")):
    alpha = np.array(Image.open(path).convert("RGBA"))[..., 3] > 128
    height, width = alpha.shape
    y, x = np.nonzero(alpha)
    x = (x + 0.5) / width - 0.5
    y = (y + 0.5 - height / 2) / width
    sector = np.round(np.degrees(np.arctan2(y, x)) / (360 / STEPS)).astype(int) % STEPS
    radius = np.hypot(x, y)
    reach = [radius[sector == i].max() if (sector == i).any() else 0 for i in range(STEPS)]
    lines.append(f'  "{path.stem}": [{", ".join(f"{r:.2f}" for r in reach)}],')

(ROOT / "src/data/toppingShapes.js").write_text(
    "// scripts/topping_shapes.py üretir, elle değiştirilmez.\n"
    f"// Fotoğraf merkezinden dış hatta uzaklık, {360 // STEPS} derecede bir (görsel genişliği = 1).\n"
    "export const toppingShapes = {\n" + "\n".join(lines) + "\n};\n",
    encoding="utf-8", newline="\n")
