# Yarım baz fotoğraflarını (beyaz zemin, solda sol yarım + sağda sağ yarım) ayırır:
# arka planı kaldırır ve her yarımı 640x640 şeffaf kareye, dairenin kendi yarısına yerleştirir.
# Kullanım: python split_half_bases.py <kaynak_klasör> <çıktı_klasör>
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
SIZE = 640

NAMES = {
    "1u5nzc1u5nzc1u5n": "romaine",
    "4svhfg4svhfg4svh": "rolled-oats",
    "77b8ts77b8ts77b8": "pearl-couscous",
    "95v7ub95v7ub95v7": "rice",
    "ancacgancacganca": "soba",
    "awijjhawijjhawij": "quinoa",
    "ay6siiay6siiay6s": "orzo",
    "bl3fcubl3fcubl3f": "whole-wheat-pasta",
    "bpo9ssbpo9ssbpo9": "oatmeal",
    "d24oged24oged24o": "arugula",
    "enn4wwenn4wwenn4": "lettuce",
    "k62iek62iek62iek": "mashed-potatoes",
    "njka4pnjka4pnjka": "mixed-greens",
    "offkg4offkg4offk": "roasted-potatoes",
    "p40xvmp40xvmp40x": "couscous",
}


def bounds(proj, min_count):
    idx = np.where(proj >= min_count)[0]
    return int(idx[0]), int(idx[-1])


def fill_holes(mask):
    """Nesnenin içindeki açık renkli (beyaz pirinç, püre) alanları da nesneye kat."""
    h, w = mask.shape
    pad = np.zeros((h + 2, w + 2), np.uint8)
    pad[1:-1, 1:-1] = mask * 255
    im = Image.fromarray(pad)
    ImageDraw.floodfill(im, (0, 0), 128)
    a = np.array(im)[1:-1, 1:-1]
    return a != 128


def cut(region, side):
    """region: RGB float dizi (tek bir yarım). side: 'left' (düz kenar sağda) / 'right'."""
    h, w, _ = region.shape
    border = np.concatenate([region[:6].reshape(-1, 3), region[-6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    diff = np.abs(region - bg).max(axis=2)

    # Yarıçap: yumuşak gölgeleri dışarıda bırakan sıkı eşikle
    strict = diff > 45
    top, bottom = bounds(strict.sum(axis=1), 6)
    left, right = bounds(strict.sum(axis=0), 6)
    r0 = (bottom - top + 1) / 2
    cy = (top + bottom) / 2
    flat = right + 1 if side == "left" else left  # düz kenar = dairenin merkez çizgisi
    # Kesimi yiyeceğin biraz içinden yap: düz kenardaki ve dış kenardaki açık gölge kalmasın
    inset = r0 * 0.065
    cx = flat - inset if side == "left" else flat + inset
    r = r0 - r0 * 0.06

    # Nesne maskesi: gölgeyi dışarıda bırakan eşik + iç boşlukları doldur
    obj = fill_holes(diff > 30)

    # Daire yarısı (kenarlar yumuşak): gölgeleri ve taşan yaprakları keser
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dist = np.sqrt((xx + 0.5 - cx) ** 2 + (yy + 0.5 - cy) ** 2)
    disc = np.clip(r - dist + 1.0, 0, 1)
    half = (xx + 0.5 <= cx + 1) if side == "left" else (xx + 0.5 >= cx - 1)

    alpha_obj = np.array(Image.fromarray((obj * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
    alpha = alpha_obj * disc * half

    rgba = np.dstack([region, alpha * 255]).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(rgba, "RGBA")

    # Dairenin tam karesine kırp (diğer yarı şeffaf kalır), 640x640'a getir
    box = (round(cx - r), round(cy - r), round(cx + r), round(cy + r))
    canvas = Image.new("RGBA", (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0))
    canvas.paste(im.crop((max(box[0], 0), max(box[1], 0), min(box[2], w), min(box[3], h))),
                 (max(-box[0], 0), max(-box[1], 0)))
    return canvas.resize((SIZE, SIZE), Image.LANCZOS), r


for path in sorted(SRC.glob("*.jpg")):
    key = next((k for k in NAMES if k in path.name), None)
    if key is None or "(1)" in path.name:
        print("atlandı:", path.name)
        continue
    name = NAMES[key]
    arr = np.asarray(Image.open(path).convert("RGB"), np.float32)
    mid = arr.shape[1] // 2
    for side, region in (("left", arr[:, :mid]), ("right", arr[:, mid:])):
        img, r = cut(region, side)
        img.save(OUT / f"{name}-{side}.webp", "WEBP", quality=86, method=6)
        print(f"{name}-{side}.webp  yarıçap={r:.0f}px")
