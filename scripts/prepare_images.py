"""Ham görselleri (kaynak/) sitede kullanılacak hale getirir.

- Ürünler (kaynak/products): beyaz arka plan silinir, ürün sınırından sıkı kırpılır → public/assets/products/<id>.webp.
  Ürünün en/boy oranı ve tabanının yeri boxGeometry.json'a yazılır.
- Sahne (kaynak/sahne): arka plan olduğu gibi; kasa, tabak, sos kapları ve kutular stüdyo zemininden dekupe edilir
  → public/assets/scene/. Açık kutunun zemini ve menteşesi, kapalı kutunun penceresi boxGeometry.json'a yazılır.
"""
import json
import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "kaynak")
OUT = os.path.join(ROOT, "public", "assets")

PRODUCTS = {
    "brownie": "Gemini_Generated_Image_2jyww12jyww12jyw.jpg",
    "cookie": "Gemini_Generated_Image_3llh7b3llh7b3llh.jpg",
    "kruvasan": "Gemini_Generated_Image_6imgyk6imgyk6img.jpg",
    "tarcinli-rulo": "Gemini_Generated_Image_du5v25du5v25du5v.jpg",
    "cupcake": "Gemini_Generated_Image_hyszlfhyszlfhysz.jpg",
    "limonlu-kek": "Gemini_Generated_Image_mg9mimg9mimg9mim.jpg",
    "meyveli-tart": "Gemini_Generated_Image_o9zvg0o9zvg0o9zv.jpg",
    "donut": "Gemini_Generated_Image_vnbfauvnbfauvnbf.jpg",
    "muffin": "Gemini_Generated_Image_xzg6yzxzg6yzxzg6.jpg",
    "babka": "Gemini_Generated_Image_4eae334eae334eae.jpg",
    "cilekli-danish": "Gemini_Generated_Image_7vbc757vbc757vbc.jpg",
    "san-sebastian": "Gemini_Generated_Image_8wxs2j8wxs2j8wxs.jpg",
    "fistikli-rulo": "Gemini_Generated_Image_bl1aiubl1aiubl1a.jpg",
    "kakuleli-dugum": "Gemini_Generated_Image_ffl64bffl64bffl6.jpg",
}

# Sahne görselleri (kaynak/sahne/). Hepsi beyaz zeminde; arka plan hariç dekupe edilir.
SCENE = {
    "bg": "Gemini_Generated_Image_to0hcsto0hcsto0h.jpg",  # pembe çıtalı duvar, altında ceviz lambri (tezgâh)
    "tabak": "Gemini_Generated_Image_x8wlosx8wlosx8wl.jpg",
}
# Telefon için dikey sahne (9:16): üç katlı ceviz vitrin, altında tezgâh. → public/assets/scene/bg-mobile.webp
BG_MOBILE = "Gemini_Generated_Image_169g8r169g8r169g.jpg"

# Açık kutular ve kapalı hali. Ölçüler kaynak görselde piksel:
#   body: kutunun gövdesi (arka kenar üstü → ön yüz altı); üstündeki kısım açık kapak kanadıdır.
#   floor: iç zemin dörtgeni (arka kenar ve ön kenarın iç çizgisi).
# Şimdilik üç boy da aynı kapalı kutu görselini (büyük) kullanır; düz çekilmiş küçük/orta kapalı kutu gelince değiştirilir.
# Kutunun içi tam üstten görünür (kaynak/ustten): ürünlerin üstten fotoğrafı, üstten açık ve kapalı kutular.
TOP_PRODUCTS = {
    "muffin": "Gemini_Generated_Image_2kazxw2kazxw2kaz.jpg",
    "donut": "Gemini_Generated_Image_5yfhxu5yfhxu5yfh.jpg",
    "cookie": "Gemini_Generated_Image_bpa9ebbpa9ebbpa9.jpg",
    "limonlu-kek": "Gemini_Generated_Image_cayy0xcayy0xcayy.jpg",
    "tarcinli-rulo": "Gemini_Generated_Image_e6635ne6635ne663.jpg",
    "meyveli-tart": "Gemini_Generated_Image_lbjtwilbjtwilbjt.jpg",
    "kruvasan": "Gemini_Generated_Image_m0hrpnm0hrpnm0hr.jpg",
    "cupcake": "Gemini_Generated_Image_nskg6unskg6unskg.jpg",
    "brownie": "Gemini_Generated_Image_w1jw16w1jw16w1jw.jpg",
    "kakuleli-dugum": "Gemini_Generated_Image_a4iuxla4iuxla4iu.jpg",
    "babka": "Gemini_Generated_Image_ju5rhwju5rhwju5r.jpg",
    "san-sebastian": "Gemini_Generated_Image_noy6bsnoy6bsnoy6.jpg",
    "cilekli-danish": "Gemini_Generated_Image_oseicsoseicsosei.jpg",
    "fistikli-rulo": "Gemini_Generated_Image_rg2kzbrg2kzbrg2k.jpg",
}
BOXES = {
    # closed: yeşil fonda, üstten çekilmiş kapak; penceresi yeşil (şeffaf olur), üstünde bordo kurdele ve fiyonk.
    "kucuk": {"open": "Gemini_Generated_Image_1eugvz1eugvz1eug.jpg", "closed": "Gemini_Generated_Image_jup16jjup16jjup1.jpg"},
    "orta": {"open": "Gemini_Generated_Image_asusdasusdasusda.jpg", "closed": "Gemini_Generated_Image_le1ebcle1ebcle1e.jpg"},
    "buyuk": {"open": "Gemini_Generated_Image_uawpxmuawpxmuawp.jpg", "closed": "Gemini_Generated_Image_qtk2flqtk2flqtk2.jpg"},
}
KASA = "Gemini_Generated_Image_jnjoyfjnjoyfjnjo.jpg"  # önden, cevizli ve altın varaklı vintage kasa (kaynak/sahne)
# Yeşil fonda çekilmiş vitrin (kaynak/sahne). Yeşil anahtarlanır (chroma key).
VITRIN = "Gemini_Generated_Image_5u26ki5u26ki5u26.jpg"  # geniş bombeli cam vitrin: mermer raf + mermer taban, her birinde 9 tabak


def whiten(arr):
    """Köşelerden arka plan rengini bulur, kanalları ona göre ölçekler; açık ve renksiz pikselleri saf beyaz yapar."""
    corners = np.concatenate([arr[:24, :24].reshape(-1, 3), arr[:24, -24:].reshape(-1, 3), arr[-24:, :24].reshape(-1, 3), arr[-24:, -24:].reshape(-1, 3)])
    bg = np.median(corners, axis=0)
    out = np.clip(arr * (255.0 / bg), 0, 255)
    sat = out.max(axis=2) - out.min(axis=2)
    light = out.min(axis=2)
    # Arka plandaki hafif gradyanı yok et: çok açık ve renksiz pikseller beyaza, geçiş yumuşak.
    t = np.clip((light - 228) / 18.0, 0, 1) * np.clip((14 - sat) / 10.0, 0, 1)
    out = out * (1 - t[..., None]) + 255 * t[..., None]
    return out


def save_webp(arr, path, size=None, quality=88):
    mode = "RGBA" if arr.shape[2] == 4 else "RGB"
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode)
    if size:
        img = img.resize(size, Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, "WEBP", quality=quality, method=6)


def largest_component(mask):
    """En büyük bağlı bölgeyi bırakır (kırıntılar gider). Hızlı olsun diye küçültülmüş maskede bulunur."""
    small = Image.fromarray((mask * 255).astype(np.uint8)).resize((256, 256), Image.NEAREST)
    labels = np.zeros((256, 256), int)
    sm = np.asarray(small) > 0
    best, best_size, current = 0, 0, 0
    for y in range(256):
        for x in range(256):
            if sm[y, x] and not labels[y, x]:
                current += 1
                stack, size = [(y, x)], 0
                labels[y, x] = current
                while stack:
                    cy, cx = stack.pop()
                    size += 1
                    for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                        if 0 <= ny < 256 and 0 <= nx < 256 and sm[ny, nx] and not labels[ny, nx]:
                            labels[ny, nx] = current
                            stack.append((ny, nx))
                if size > best_size:
                    best, best_size = current, size
    keep = Image.fromarray(((labels == best) * 255).astype(np.uint8)).resize(mask.shape[::-1], Image.NEAREST)
    keep = keep.filter(ImageFilter.MaxFilter(9))  # küçültmede kaybolan kenarı geri ver
    return mask & (np.asarray(keep) > 0)


# Altındaki yansıması ürün rengine yakın olanlar için daha geniş temizleme eşiği (doygunluk).
GLARE_SAT = {"kruvasan": 80, "meyveli-tart": 70}


def cutout(arr, glare_sat=34, trim=True):
    """Beyaz arka planı ve gölgeyi ayırır. Dönüş: RGBA dizi ve ürün maskesi."""
    sat = arr.max(axis=2) - arr.min(axis=2)
    light = arr.min(axis=2)
    lum = arr.mean(axis=2)
    # Gölge beyazdan koyudur ama renksizdir; krema/glazür/vurgu ise neredeyse beyazdır ama hafif renklidir.
    # Bu yüzden doygunluğu koyuluğa oranlıyoruz: düşük oran = arka plan ya da gölge.
    ratio = sat / (256 - lum)
    cand = ((lum > 248) & (sat < 7)) | ((ratio < 0.55) & (light > 100))
    m = Image.fromarray((cand * 255).astype(np.uint8)).copy()
    h, w = cand.shape
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        if m.getpixel(seed) == 255:
            ImageDraw.floodfill(m, seed, 128)
    bg = np.asarray(m) == 128
    # İkinci geçiş: zemindeki parlak, renksize yakın yansıma ürünün altına yapışık kalabiliyor.
    # Yalnızca ürünün alt kısmında, arka plandan içeri doğru temizle; üstteki glazür/krema korunur.
    ys = np.where(~bg)[0]
    top, bottom = (ys.min(), ys.max()) if len(ys) else (0, h - 1)
    cut = int(top + (bottom - top) * 0.55)
    glare = ((lum > 170) & (sat < glare_sat)) | ((lum > 225) & (ratio < 1.6)) | bg
    glare[:cut] = bg[:cut]
    m2 = Image.fromarray((glare * 255).astype(np.uint8)).copy()
    for seed in [(0, h - 1), (w - 1, h - 1), (w // 2, h - 1), (0, cut), (w - 1, cut)]:
        if m2.getpixel(seed) == 255:
            ImageDraw.floodfill(m2, seed, 128)
    bg = bg | (np.asarray(m2) == 128)
    # Kenardaki beyaz haleyi at: maske birkaç piksel içeri çekilir, sonra yumuşatılır.
    fg = Image.fromarray(((~bg) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
    fg_mask = largest_component(np.asarray(fg) > 0)
    # Alt kenardaki yansıma, ürünle aynı renkte ince ve düzensiz çıkıntılar bırakır: alt kısımda
    # büyük bir açma (erozyon + genişletme) ile bu çıkıntılar kırpılır, ürünün dolgun gövdesi kalır.
    ys = np.where(fg_mask)[0]
    k = max(9, int(min(h, w) * 0.05)) | 1
    opened = Image.fromarray((fg_mask * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(k)).filter(ImageFilter.MaxFilter(k))
    low = int(ys.min() + (ys.max() - ys.min()) * 0.6)
    if trim:  # kulp gibi ince parçası olan nesnelerde (sos kabı) kapatılır
        fg_mask[low:] &= np.asarray(opened)[low:] > 0
    inner = Image.fromarray((fg_mask * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5))
    fg_alpha = np.asarray(inner.filter(ImageFilter.GaussianBlur(1.3))).astype(float) / 255
    # Yarı saydam kenarda kalan beyaz karışımını koyulaştır (beyaz yerine ürün rengine yakın).
    edge = np.clip(1 - fg_alpha, 0, 1)[..., None] * (fg_alpha > 0)[..., None]
    arr = arr * (1 - 0.35 * edge)
    # Gölge eklenmez: ürün olduğu gibi, tamamen şeffaf zeminde kalır (sayfada CSS gölgesi verilir).
    alpha = fg_alpha
    color = arr
    return np.dstack([color, alpha * 255]), fg_mask


# Zemini gölgeli / kirli beyaz olan fotoğraflar: ürün zeminden rengiyle (doygunluk) ya da koyuluğuyla ayrılır.
# Ürünün içindeki açık yerler (inci şeker, krema) delik olarak kalmasın diye maske içi doldurulur.
SAT_CUT = {"san-sebastian", "kakuleli-dugum"}


def sat_cutout(arr, sat_min=34, dark=150):
    sat = arr.max(axis=2) - arr.min(axis=2)
    lum = arr.mean(axis=2)
    mask = (sat > sat_min) | (lum < dark)
    img = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
    filled = img.copy()
    h, w = mask.shape
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if filled.getpixel(seed) == 0:
            ImageDraw.floodfill(filled, seed, 128)
    mask = np.asarray(filled) != 128
    mask = largest_component(mask)
    # Gölge ürünün altına doygun bir şerit bırakabilir: ince çıkıntılar açma ile kırpılır.
    k = max(5, int(min(h, w) * 0.012)) | 1
    opened = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(k)).filter(ImageFilter.MaxFilter(k))
    mask = largest_component(np.asarray(opened) > 0)
    soft = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
    return np.dstack([arr, np.asarray(soft).astype(float)]), mask


def prepare_product(pid, name):
    arr = whiten(np.asarray(Image.open(os.path.join(SRC, "products", name)).convert("RGB")).astype(float))
    rgba, mask = sat_cutout(arr) if pid in SAT_CUT else cutout(arr, GLARE_SAT.get(pid, 34))
    ys, xs = np.where(mask)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    pad_x = int((x1 - x0) * 0.03)
    pad_top = int((y1 - y0) * 0.03)
    pad_bottom = int((y1 - y0) * 0.08)  # temas gölgesine yer
    x0, x1 = max(0, x0 - pad_x), min(arr.shape[1] - 1, x1 + pad_x)
    crop = rgba[max(0, y0 - pad_top):min(arr.shape[0], y1 + pad_bottom + 1), x0:x1 + 1].copy()
    ch, cw = crop.shape[:2]
    # Gölge kırpma kenarında aniden kesilmesin: kenara doğru şeffaflaşsın (ürünün kendisine dokunmaz).
    fade_x = np.clip(np.minimum(np.arange(cw), np.arange(cw)[::-1]) / (cw * 0.06), 0, 1)
    fade_y = np.clip(np.minimum(np.arange(ch), np.arange(ch)[::-1]) / (ch * 0.06), 0, 1)
    fade = np.minimum(fade_y[:, None], fade_x[None, :])
    obj = mask[max(0, y0 - pad_top):min(arr.shape[0], y1 + pad_bottom + 1), x0:x1 + 1]
    crop[..., 3] = np.where(obj, crop[..., 3], crop[..., 3] * fade)
    base = (y1 - max(0, y0 - pad_top)) / ch  # ürünün tabanı kırpılmış görselin neresinde
    scale = 512 / max(ch, cw)
    save_webp(crop, os.path.join(OUT, "products", f"{pid}.webp"), (round(cw * scale), round(ch * scale)))
    return {"base": round(float(base), 3), "aspect": round(cw / ch, 4)}


# Ortası delik ürünler: sos maskesinde ortada bu yarıçapta (genişliğe oranla) yuvarlak boşluk (sos deliğe dökülmez).
MASK_HOLES = {"donut": 0.2}


def prepare_top_mask(src, dst, hole=0):
    """Sos maskesi: ürünün üstten görünüşünün biçimi, kenardan biraz içeri çekilip yumuşatılır. Sos ürünün dışına
    taşmaz, kenara yaklaşınca yavaşça silinir (kruvasan uçları, cheesecake dilimi gibi dar yerler)."""
    alpha = Image.open(src).convert("RGBA").getchannel("A").point(lambda v: 255 if v > 128 else 0)
    side = min(alpha.size)
    erode = max(3, round(side * 0.035)) | 1
    alpha = alpha.filter(ImageFilter.MinFilter(erode))
    if hole:
        w, h = alpha.size
        rad = w * hole
        ImageDraw.Draw(alpha).ellipse((w / 2 - rad, h / 2 - rad, w / 2 + rad, h / 2 + rad), fill=0)
    alpha = alpha.filter(ImageFilter.GaussianBlur(side * 0.03))
    out = Image.new("RGBA", alpha.size, (255, 255, 255, 0))
    out.putalpha(alpha)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    out.save(dst, "WEBP", quality=80)


def prepare_top_product(pid, name):
    """Üstten çekilmiş ürün: gölge her yöne düşebilir, bu yüzden yalnızca ilk (oran) geçiş kullanılır."""
    arr = whiten(np.asarray(Image.open(os.path.join(SRC, "ustten", "urunler", name)).convert("RGB")).astype(float))
    rgba, mask = sat_cutout(arr) if pid in SAT_CUT else cutout(arr, glare_sat=0, trim=False)
    ys, xs = np.where(mask)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    crop = rgba[y0:y1, x0:x1]
    ch, cw = crop.shape[:2]
    scale = 400 / max(ch, cw)
    os.makedirs(os.path.join(OUT, "products", "top"), exist_ok=True)
    save_webp(crop, os.path.join(OUT, "products", "top", f"{pid}.webp"), (round(cw * scale), round(ch * scale)))
    return round(cw / ch, 4)


def studio_cutout(arr, tint=26):
    """Sahne görselleri için: zemin düz açık gri/beyaz, nesneler pastel renkli.
    Kenarlardan bağlantılı ve neredeyse tamamen renksiz (gri) pikseller zemin ya da gölgedir."""
    sat = arr.max(axis=2) - arr.min(axis=2)
    light = arr.min(axis=2)
    lum = arr.mean(axis=2)
    cand = ((sat < 11) | ((sat < tint) & (lum < 226))) & (light > 120)
    h, w = cand.shape
    m = Image.fromarray((cand * 255).astype(np.uint8)).copy()
    seeds = [(x, 0) for x in range(0, w, 16)] + [(x, h - 1) for x in range(0, w, 16)] + [(0, y) for y in range(0, h, 16)] + [(w - 1, y) for y in range(0, h, 16)]
    for seed in seeds:
        if m.getpixel(seed) == 255:
            ImageDraw.floodfill(m, seed, 128)
    bg = np.asarray(m) == 128
    fg = Image.fromarray(((~bg) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    mask = largest_component(np.asarray(fg) > 0)
    inner = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5))
    alpha = np.asarray(inner.filter(ImageFilter.GaussianBlur(1.1))).astype(float)
    return np.dstack([arr, alpha])


# Gölge eşiği (doygunluk): gölgeli yüzü kremaya yakın nesnelerde düşük tutulur.
TINT = {"tabak": 14}


def load(name, folder="sahne"):
    return whiten(np.asarray(Image.open(os.path.join(SRC, folder, name)).convert("RGB")).astype(float))


def tight(rgba, pad=0.02):
    ys, xs = np.where(rgba[..., 3] > 10)
    px, py = int((xs.max() - xs.min()) * pad), int((ys.max() - ys.min()) * pad)
    x0, y0 = max(0, xs.min() - px), max(0, ys.min() - py)
    x1, y1 = min(rgba.shape[1], xs.max() + px + 1), min(rgba.shape[0], ys.max() + py + 1)
    return rgba[y0:y1, x0:x1], (x0, y0, x1, y1)


# Sos kapları: üçü yan yana, mavi fonda tek fotoğraf (soldan sağa krem peynir, çikolata, fıstık). Mavi anahtarlanır.
JUGS = ("Gemini_Generated_Image_xdxl5gxdxl5gxdxl.jpg", ["sos-krem-peynir", "sos-cikolata", "sos-fistik"])


# Dökülmüş sos spiralleri: aynı düzen (krem peynir, çikolata, fıstık), mavi fonda. Ürünün üstüne konur.
DRIZZLES = ("Gemini_Generated_Image_tr2544tr2544tr25.jpg", ["drizzle-krem-peynir", "drizzle-cikolata", "drizzle-fistik"])


def prepare_jugs(spec=None, max_side=720, warm=False):
    """Mavi fazlası (B - max(R, G)) yüksekse fon (altındaki koyu mavi gölge de). Kenardaki mavi yansıma silinir.
    Nesneler sütunlara göre ayrılır, her biri sıkı kırpılır."""
    name, keys = spec or JUGS
    a = np.asarray(Image.open(os.path.join(SRC, "sahne", name)).convert("RGB")).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    excess = b - np.maximum(r, g)
    to_img = lambda m: Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8))
    alpha = np.clip((90 - excess) / 50, 0, 1)  # fazla < 40: kap, > 90: fon, arası yumuşak kenar
    solid = np.asarray(to_img(alpha > 0.5).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))) > 0
    alpha = np.minimum(alpha, np.asarray(to_img(solid).filter(ImageFilter.MaxFilter(3))) / 255)
    out = a.copy()
    out[..., 2] = np.minimum(b, np.maximum(r, g) + 2)  # mavi yansıma
    if warm:  # soslarda (krem, çikolata, fıstık) hep R ≥ G ≥ B: gölgelerdeki mavi-gri yansıma sıcak tona çekilir
        out[..., 1] = np.minimum(out[..., 1], out[..., 0] + 3)
        out[..., 2] = np.minimum(out[..., 2], out[..., 1] - 4)
    # Yarı saydam kenarda mavi fonla karışmış rengi geri çıkar.
    bg = np.median(a[:40, :40].reshape(-1, 3), axis=0)
    al = alpha[..., None]
    out = np.where(al > 0.05, (out - (1 - al) * np.minimum(bg, out)) / np.maximum(al, 0.4), out)
    cols = np.where(solid.any(axis=0))[0]
    gaps = np.where(np.diff(cols) > 20)[0]
    bounds = np.split(cols, gaps + 1)
    assert len(bounds) == len(keys), f"{len(bounds)} kap bulundu"
    aspects = {}
    for key, xs in zip(keys, bounds):
        part = np.dstack([np.clip(out, 0, 255), alpha * 255])[:, xs.min():xs.max() + 1]
        crop, _ = tight(part, 0.02)
        h, w = crop.shape[:2]
        scale = min(1, max_side / max(h, w))
        save_webp(crop, os.path.join(OUT, "scene", f"{key}.webp"), (round(w * scale), round(h * scale)))
        aspects[key] = round(w / h, 4)
    return aspects


def prepare_scene_item(key, name, max_side=720, folder="sahne"):
    arr = load(name, folder)
    crop, _ = tight(studio_cutout(arr, TINT.get(key, 26)))
    h, w = crop.shape[:2]
    scale = min(1, max_side / max(h, w))
    save_webp(crop, os.path.join(OUT, "scene", f"{key}.webp"), (round(w * scale), round(h * scale)))
    return round(w / h, 4)


def kraft_mask(arr):
    """Kese kağıdı (ve üstündeki koyu kahve yazı): kırmızı > yeşil > mavi. Pembe karton ve beyaz zemin elenir."""
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    mask = (r - g > 12) & (g - b > 8)
    img = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
    return largest_component(np.asarray(img) > 0)


def solid_rect(mask, frac=0.75):
    """Maskenin dolu dikdörtgen çekirdeği: satır/sütunların en az frac kadarı maske olan aralık."""
    ys, xs = np.where(mask)
    sub = mask[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    cols = np.where(sub.mean(axis=0) > frac)[0]
    rows = np.where(sub.mean(axis=1) > frac)[0]
    return xs.min() + cols.min(), ys.min() + rows.min(), xs.min() + cols.max() + 1, ys.min() + rows.max() + 1


def box_body(arr):
    """Üstten kutu: zeminden ayrılır; gölge (renksiz gri) atılır. Dönüş: RGBA ve gövde sınırı."""
    rgba = studio_cutout(arr, 24)
    ys, xs = np.where(rgba[..., 3] > 128)
    return rgba, (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)


def fill_from_around(arr, unknown, passes=(24, 10, 4)):
    """Bilinmeyen pikselleri çevredeki bilinen renklerle doldurur (normalize bulanıklaştırma). Düz kapak yüzeyi için yeterli."""
    out = arr.copy()
    known = (~unknown).astype(float)
    def box(x, r, axis):
        c = np.cumsum(np.pad(x, [(r + 1, r) if i == axis else (0, 0) for i in range(2)], mode="edge"), axis=axis)
        hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis)
        lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)
        return (hi - lo) / (2 * r + 1)

    def blur(x, r):  # üç kez kutu bulanıklığı ≈ Gauss
        for _ in range(3):
            x = box(box(x, r, 0), r, 1)
        return x
    for r in passes:
        k = blur(known, r)
        for c in range(3):
            v = blur(out[..., c] * known, r) / np.maximum(k, 1e-4)
            out[..., c] = np.where(unknown & (k > 1e-3), v, out[..., c])
    return out


def ribbon_lid(name):
    """Yeşil fonda kurdeleli kapak → (kurdelesiz kapak RGBA, kurdele RGBA, pencere dikdörtgeni). Kurdele katmanının
    rengi gri ton (parlaklık), alfası kurdelenin kendisi: sayfada seçilen kurdele rengiyle boyanır."""
    a = np.asarray(Image.open(os.path.join(SRC, "ustten", "sahne", name)).convert("RGB")).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    excess = g - np.maximum(r, b)
    green = excess > 60
    to_img = lambda m: Image.fromarray((m * 255).astype(np.uint8))
    # Kurdele koyu ve doygun kırmızı; kutunun gölgeli kenarı da kırmızımsı ama daha açık ve soluk ((r-g)/r düşük).
    raw = (r - g > 55) & ((r - g) / np.maximum(r, 1) > 0.5) & (a.mean(axis=2) < 175) & ~green
    # Açma (9 px) ile kenardaki ince çizgiler elenir, sonra kurdelenin ince uçları ham maskeden geri alınır.
    # Saten parlaklıkları daha açık: çekirdeğin yakınında gevşek renk eşiği (pembe karton lum ~210, hariç).
    core = np.asarray(to_img(raw).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(19))) > 0
    # Düğümün ortası ve kıvrım gölgeleri neredeyse siyah (renk farkı yok): çekirdeğin yakınındaki koyu pikseller de kurdele.
    dark = a.mean(axis=2) < 85
    zone = np.asarray(to_img(core).filter(ImageFilter.MaxFilter(41))) > 0  # düğüm çevresi daha geniş aranır
    ribbon = (core & (r - g > 28) & (a.mean(axis=2) < 192) | zone & dark) & (excess < 12)
    # Kıvrım içindeki küçük boşluklar kapanır (yalnızca yeşil olmayan yerlerde).
    ribbon = np.asarray(to_img(ribbon).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))) > 0
    ribbon &= excess < 12
    # Pencere üstünde kurdelenin kenarı yeşil fonla karışık: yarı saydam kenar olarak alınır, yeşil yansıma silinir.
    near = np.asarray(to_img(ribbon).filter(ImageFilter.MaxFilter(5))) > 0
    fringe = near & ~ribbon & (excess >= 12) & (excess < 150)
    # Kutunun dış sınırı: yeşil olmayan en büyük bölge; pencere: onun içindeki yeşil (kurdele altı da sayılır).
    outer = to_img(~green).copy()
    h, w = green.shape
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if outer.getpixel(seed) == 0:
            ImageDraw.floodfill(outer, seed, 128)
    outside = np.asarray(outer) == 128
    body = ~outside
    ys, xs = np.where(body)
    bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    wys, wxs = np.where(green & body)  # kutunun içindeki yeşil yalnızca penceredir
    wx0, wy0, wx1, wy1 = wxs.min(), wys.min(), wxs.max() + 1, wys.max() + 1
    in_win = np.zeros_like(green)
    in_win[wy0:wy1, wx0:wx1] = True
    # Kapak: kurdelenin kapak üstündeki kısmı çevredeki pembe kartonla doldurulur, penceredeki kısmı şeffaf.
    under = np.asarray(to_img(ribbon).filter(ImageFilter.MaxFilter(9))) > 0
    lid = a.copy()
    lid[..., 1] = np.minimum(g, np.maximum(r, b))  # yeşil yansıma
    lid = fill_from_around(lid, under | (excess > 8))
    radius = int(min(wx1 - wx0, wy1 - wy0) * 0.05)
    hole = Image.new("L", (w, h), 0)
    ImageDraw.Draw(hole).rounded_rectangle((wx0 + 1, wy0 + 1, wx1 - 2, wy1 - 2), radius=radius, fill=255)
    hole = np.asarray(hole.filter(ImageFilter.GaussianBlur(1))).astype(float) / 255
    lid_alpha = np.asarray(to_img(body).filter(ImageFilter.GaussianBlur(0.8))).astype(float) * (1 - hole)
    # Kurdele: parlaklık, ortalaması orta gri (128) olacak şekilde; kenarı yumuşak.
    clean = a.copy()
    clean[..., 1] = np.minimum(g, np.maximum(r, b))
    lum = clean @ np.array([0.3, 0.55, 0.15])
    shade = np.clip(128 + (lum - lum[ribbon].mean()) * 1.6, 0, 255)
    soft = np.clip(1 - (excess - 12) / 138, 0, 1) * fringe
    rib_alpha = np.maximum(np.asarray(to_img(ribbon).filter(ImageFilter.GaussianBlur(0.7))).astype(float), soft * 255)
    rib = np.dstack([shade, shade, shade, rib_alpha])
    crop = lambda x: x[by0:by1, bx0:bx1]
    return crop(np.dstack([lid, lid_alpha])), crop(rib), (wx0 - bx0, wy0 - by0, wx1 - bx0, wy1 - by0)


def prepare_box(size, spec):
    """Üstten açık kutu + aynı gövdeye oturtulmuş kapalı hali (penceresi şeffaf). Geometri yüzde olarak yazılır."""
    arr = load(spec["open"], "ustten/sahne")
    rgba, (x0, y0, x1, y1) = box_body(arr)
    crop = rgba[y0:y1, x0:x1].copy()
    h, w = crop.shape[:2]
    fx0, fy0, fx1, fy1 = solid_rect(kraft_mask(arr)[y0:y1, x0:x1], 0.9)
    pct = lambda x, y: [round(100 * x / w, 2), round(100 * y / h, 2)]
    quad = lambda a, b, c, d: {"tl": pct(a, b), "tr": pct(c, b), "br": pct(c, d), "bl": pct(a, d)}

    # Kapalı kutu: kurdelesiz kapak (penceresi şeffaf, kapanınca ürünler görünür) ve ayrı kurdele katmanı,
    # ikisi de açık kutunun gövdesine oturtulur.
    lid, rib, (wx0, wy0, wx1, wy1) = ribbon_lid(spec["closed"])
    to_size = lambda x: Image.fromarray(np.clip(x, 0, 255).astype(np.uint8), "RGBA").resize((w, h), Image.LANCZOS)
    piece, ribbon = to_size(lid), to_size(rib)
    sx, sy = w / lid.shape[1], h / lid.shape[0]

    scale = min(1, 900 / max(w, h))
    size_px = (round(w * scale), round(h * scale))
    save_webp(crop, os.path.join(OUT, "scene", f"box-{size}-open.webp"), size_px)
    save_webp(np.asarray(piece).astype(float), os.path.join(OUT, "scene", f"box-{size}-closed.webp"), size_px)
    save_webp(np.asarray(ribbon).astype(float), os.path.join(OUT, "scene", f"box-{size}-ribbon.webp"), size_px)
    return {
        "floor": quad(fx0, fy0, fx1, fy1),
        "window": quad(wx0 * sx, wy0 * sy, wx1 * sx, wy1 * sy),
        "aspect": round(w / h, 4),
    }


# Vitrin, büyük kutu üstüne binmesin diye yukarı alınır: üstteki duvardan BG_SHIFT kadar kırpılır, tezgâhın
# düz mermer ön yüzü (BG_FRONT aralığı, görsel yüksekliğinin oranı) aynı miktarda dikey uzatılır.
BG_SHIFT = 0  # yeni vitrin zaten yukarıda; eski arka plan için 0.08 kullanılıyordu
BG_FRONT = (0.68, 0.92)


# Ekran sahneden geniş ya da uzun olunca kalan boşluk bulanık değil, aynı görüntüyle dolsun: arka plan her yöne
# kenarından aynalanarak uzatılır (BG_PAD: genişliğin/yüksekliğin oranı). Ayna kenardan başladığı için dikiş görünmez.
# CSS'teki .bk-scene-bg konumu bu oranlarla aynı olmalı.
BG_PAD = (0.35, 0.4)
# Uzatmada aynalanan kenar şeritleri (üst, alt parke, sol tezgâh+duvar, sağ duvar+parke), görselin oranı. 0 = kenar satırı tekrarı.
# Alt şerit tezgâhın süpürgeliğine değmeyecek kadar ince olmalı.
BG_BAND = (0, 0.045, 0.09, 0.07)


def save_background(img, name="bg", pad=None):
    os.makedirs(os.path.join(OUT, "scene"), exist_ok=True)
    arr = np.asarray(img)
    pad = pad or BG_PAD
    px, py = round(img.width * pad[0]), round(img.height * pad[1])
    # Uzatma net kalır (esnetme/bulanıklık yok):
    # - üst: duvar çıtaları dikey olduğundan en üst satır yukarı doğru tekrarlanır, çıtalar kesintisiz devam eder;
    # - alt, sol, sağ: kenardaki şerit (BG_BAND) ileri geri aynalanarak tekrarlanır (parke, tezgâh panelleri, duvar).
    def extend(a, n, band, axis, at_start):
        if n <= 0:
            return a
        if band <= 1:
            edge = np.take(a, [0] if at_start else [a.shape[axis] - 1], axis=axis)
            ext = np.repeat(edge, n, axis=axis)
            return np.concatenate([ext, a] if at_start else [a, ext], axis=axis)
        size = a.shape[axis]
        strip = np.take(a, range(band) if at_start else range(size - band, size), axis=axis)
        parts, total, k = [], 0, 0
        while total < n:
            part = np.flip(strip, axis=axis) if k % 2 == 0 else strip
            parts.append(part); total += part.shape[axis]; k += 1
        ext = np.take(np.concatenate(parts, axis=axis), range(n), axis=axis)
        return np.concatenate([np.flip(ext, axis=axis), a] if at_start else [a, ext], axis=axis)

    top, bottom, left, right = BG_BAND
    wide = extend(arr, py, round(img.height * top), 0, True)
    wide = extend(wide, py, round(img.height * bottom), 0, False)
    wide = extend(wide, px, round(img.width * left), 1, True)
    wide = extend(wide, px, round(img.width * right), 1, False)
    Image.fromarray(wide).save(os.path.join(OUT, "scene", f"{name}.webp"), "WEBP", quality=80, method=6)
    return round(img.width / img.height, 4)


# Geniş ekran arka planı: görselin tamamı sahnedir; ekran sahneden geniş/uzun olunca kenarlarından uzatılır (BG_PAD).
def prepare_background():
    """Pembe çıtalı duvar ve altında ceviz lambri (tezgâhın önü). Sahne oranına (1.7917) göre ortadan kırpılır; alta
    biraz eklenir ki lambrinin üstü (vitrinin oturduğu tezgâh) sahnenin %63.5'ine gelsin (BakeryBuilder.js wide.counter)."""
    arr = np.asarray(Image.open(os.path.join(SRC, "sahne", SCENE["bg"])).convert("RGB"))  # 1584 x 672, lambri üstü y=465
    extra = 60
    tall = np.concatenate([arr, arr[-extra:][::-1]], axis=0)
    h = tall.shape[0]
    w = round(h * 1.7917)
    x0 = (arr.shape[1] - w) // 2
    # Yanlara uzatma (BG_PAD) kırpılan gerçek görüntüyle başlar; görsel bitince fotoğrafın kendi kenarından aynalanır.
    # Kenarda lambri çerçevesi var, ayna orada dikiş bırakmaz (kırpma kenarından aynalamak panelleri ortadan kesiyordu).
    px = round(w * BG_PAD[0])
    wide = np.pad(tall, ((0, 0), (px, px), (0, 0)), mode="symmetric")[:, x0:x0 + w + 2 * px]
    save_background(Image.fromarray(np.ascontiguousarray(wide)), pad=(0, BG_PAD[1]))
    return round(w / h, 4)


def green_cutout(name, glass_alpha, glass_color, interior=None):
    """Yeşil fondan dekupe. Fon saf yeşil; camın arkasından görünen fon soluk yeşil kalır. Bu yüzden yeşil fazlası
    (G - max(R, B)) çok yüksekse fon, orta düzeydeyse cam sayılır: cam düz renkle, glass_alpha saydamlığında çizilir.
    interior (y0, y1, x0, x1): vitrinin içi; oradaki açık renkli tabaklar ve yansımalar da cama çevrilir."""
    a = np.asarray(Image.open(os.path.join(SRC, "sahne", name)).convert("RGB")).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    excess = g - np.maximum(r, b)
    out = a.copy()
    out[..., 1] = np.minimum(g, np.maximum(r, b))  # kenardaki yeşil yansımayı (spill) sil
    screen = excess > 150
    glass = (excess > 14) & ~screen
    if interior:
        y0, y1, x0, x1 = interior
        box = np.zeros_like(glass)
        box[y0:y1, x0:x1] = True
        pale = box & (a.mean(axis=2) > 150) & (a.max(axis=2) - a.min(axis=2) < 60) & (excess > -6)
        glass |= np.asarray(Image.fromarray((pale * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
        glass &= ~screen
    alpha = np.where(screen, 0.0, np.where(glass, glass_alpha, 1.0))
    edge = (excess > 60) & ~screen
    alpha = np.where(edge, np.interp(excess, [60, 150], [glass_alpha, 0]), alpha)
    out = np.where(glass[..., None], np.array(glass_color, float), out)
    alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(float)
    rgba, _ = tight(np.dstack([np.clip(out, 0, 255), alpha]), 0)
    return rgba


def remove_end_plates(rgba, keep=7):
    """Vitrindeki raflarda 9 tabak var, ürün 7 tane: her raftaki uçtaki boş tabaklar silinir. Tabak (açık, renksiz)
    pikselleri sütunlara göre gruplanır. Uçtaki tabağın alanında raf yüzeyinin üstü (cam, direk) dikey olarak yukarıdan
    uzatılır, raf yüzeyi her satırda yandaki boşluktaki raf renginden kopyalanır; kenar yumuşatılır."""
    a = rgba.astype(float).copy()
    h, w = a.shape[:2]
    rgb = a[..., :3]
    lum = rgb.mean(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    plate = (lum > 195) & (sat < 45) & (a[..., 3] > 200)
    dense = plate.sum(axis=1) > w * 0.05
    bands, start = [], None
    for y in range(h):
        if dense[y] and start is None:
            start = y
        elif not dense[y] and start is not None:
            if y - start > h * 0.02:
                bands.append((start, y))
            start = None
    rng = np.random.default_rng(3)
    for y0, y1 in bands:
        cols = plate[y0:y1].sum(axis=0) > (y1 - y0) * 0.15
        runs, s0 = [], None
        for x in range(w):
            if cols[x] and s0 is None:
                s0 = x
            elif not cols[x] and s0 is not None:
                if x - s0 > w * 0.03:
                    runs.append((s0, x))
                s0 = None
        if len(runs) <= keep:
            continue
        for end, inner_run in ((runs[0], runs[1]), (runs[-1], runs[-2])):
            x0, x1 = end
            ys = np.where(plate[:, x0:x1].any(axis=1))[0]
            ys = ys[(ys >= y0 - (y1 - y0)) & (ys <= y1 + (y1 - y0))]
            py0, py1 = ys.min(), ys.max()
            pw, ph = x1 - x0, py1 - py0
            ex0, ex1 = max(0, int(x0 - pw * 0.09)), min(w, int(x1 + pw * 0.09))
            ey0, ey1 = int(py0 - ph * 0.45), min(h, int(py1 + ph * 0.55))
            # Yandaki boşluk (iki tabak arası), ortadaki birkaç sütun: raf rengi buradan alınır.
            gx0, gx1 = (end[1], inner_run[0]) if end[0] < inner_run[0] else (inner_run[1], end[0])
            gc = (gx0 + gx1) // 2
            gap = np.median(a[:, max(gx0 + 2, gc - 4):min(gx1 - 2, gc + 5)], axis=1)  # her satır için
            # Raf yüzeyinin üst çizgisi: boşlukta açık bej, opak piksellerin başladığı ilk satır.
            shelf_top = next((y for y in range(ey0, ey1) if gap[y, 3] > 240 and gap[y, :3].mean() > 150 and gap[y, 0] - gap[y, 2] > 12), py0 + ph // 3)
            fill = np.empty((ey1 - ey0, ex1 - ex0, 4))
            above = a[ey0 - 1, ex0:ex1]  # tabağın üstündeki son temiz satır, aşağı uzatılır
            for y in range(ey0, ey1):
                fill[y - ey0] = above if y < shelf_top else gap[y]
            # Yalnızca tabağın ve gölgesinin pikselleri değişir: tabağa yakın (MaxFilter) ve olması gereken renkten
            # belirgin farklı olanlar. Böylece rafın eğik uçları, cam köşeleri ve arka çıta olduğu gibi kalır.
            orig = a[ey0:ey1, ex0:ex1]
            core = plate[ey0:ey1, ex0:ex1]
            near = np.asarray(Image.fromarray((core * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(17))) > 0
            diff = np.abs(orig[..., :3] - fill[..., :3]).sum(axis=2) + np.abs(orig[..., 3] - fill[..., 3])
            sel = near & (diff > 30)
            sel = np.asarray(Image.fromarray((sel * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
            sel &= near
            # Tabağın kendisi (kenar parıltısı ve hafif gölgesiyle) her durumda seçilir.
            sel |= np.asarray(Image.fromarray((core * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13))) > 0
            # Tabağın raf üstündeki gölgesi: tabağın altında, yandaki raftan koyu kalan pikseller.
            below = np.asarray(Image.fromarray((core * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(25))) > 0
            sel |= below & (orig[..., :3].mean(axis=2) < fill[..., :3].mean(axis=2) - 6) & (orig[..., 3] > 200)
            # Satır satır: seçili her aralık, hemen solundaki ve sağındaki gerçek piksel arasında doğrusal geçişle
            # doldurulur. Böylece rafın eğik ucu, cam ve ışık geçişi kendiliğinden devam eder; sonra hafif yumuşatılır.
            fill = orig.copy()
            for yy in range(sel.shape[0]):
                row = sel[yy]
                xs = np.where(np.diff(np.concatenate(([0], row.astype(int), [0]))) != 0)[0].reshape(-1, 2)
                for xa, xb in xs:
                    if ey0 + yy < shelf_top:
                        # Raf yüzeyinin üstü (cam, direk): tabağın üstündeki temiz satır aşağı uzatılır.
                        fill[yy, xa:xb] = a[ey0 - 1, ex0 + xa:ex0 + xb]
                        continue
                    # Raf yüzeyi: vitrinin içine bakan taraftaki (hep raf olan) renk satır boyunca devam eder; dış uçtaki
                    # eğik kenara doğru dıştaki gerçek piksele yumuşakça geçer.
                    gl, gr = ex0 + xa - 3, ex0 + xb + 1
                    left = a[ey0 + yy, max(0, gl):max(1, gl + 2)].mean(axis=0)
                    right = a[ey0 + yy, min(w - 2, gr):min(w - 1, gr + 2)].mean(axis=0)
                    inner, outer = (right, left) if end[0] < inner_run[0] else (left, right)
                    n = xb - xa
                    t = np.clip(np.linspace(1, -2, n) if end[0] < inner_run[0] else np.linspace(-2, 1, n), 0, 1)[:, None]
                    if outer[3] < 200:
                        t = np.zeros_like(t)  # dışı cam ya da çerçeve: hiç karıştırma
                    fill[yy, xa:xb] = inner * (1 - t) + outer * t
            # Yalnızca raf yüzeyi yumuşatılır (cam ile opak raf karıştırılırsa beyaz bir şerit çıkar).
            surf = np.arange(ey0, ey1)[:, None] >= shelf_top
            smooth = np.stack([np.asarray(Image.fromarray(np.clip(fill[..., c], 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))).astype(float) for c in range(4)], axis=2)
            fill = np.where((sel & surf & np.roll(surf, 3, axis=0))[..., None], smooth, fill)
            fill[..., :3] += rng.normal(0, 1.6, fill[..., :3].shape)
            m = Image.fromarray((sel * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))
            m = np.asarray(m).astype(float)[..., None] / 255
            a[ey0:ey1, ex0:ex1] = a[ey0:ey1, ex0:ex1] * (1 - m) + fill * m
    # Yeşil fon kesiminden kalan tırtıklı kenarlar: saydamlık kanalı küçük bir medyan süzgeçle düzeltilir (tek tük
    # noktalar ve çentikler gider, gerçek kenarlar yerinde kalır).
    alpha = Image.fromarray(np.clip(a[..., 3], 0, 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    a[..., 3] = np.asarray(alpha).astype(float)
    return np.clip(a, 0, 255)


def clean_cut_edges(rgba):
    """Yeşil fondan kesilen nesnenin kenarı: kenardaki yarı saydam pikseller açık gri kalıp beyaz bir hale ve tırtık
    yapıyordu. Opak kısmın rengi kenara taşınır (açık kalan kenar pikselleri komşu opak rengi alır), saydamlık hafifçe
    yumuşatılır; camın kendi yarı saydam dolgusu (kenardan uzak) değişmez."""
    a = rgba.astype(float).copy()
    alpha = a[..., 3]
    opaque = (alpha >= 235).astype(float)
    weight = np.asarray(Image.fromarray((opaque * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(float) / 255
    col = np.stack([np.asarray(Image.fromarray(np.clip(a[..., c] * opaque, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(float) for c in range(3)], axis=2)
    col = col / np.maximum(weight[..., None], 1e-3)
    ring = (alpha < 235) & (weight > 0.04)
    lighter = a[..., :3].mean(axis=2) > col.mean(axis=2) + 12
    fix = ring & lighter
    a[..., :3][fix] = col[fix]
    # Kenar saydamlığı: tırtıkları gidermek için çok hafif yumuşatma, yalnızca kenar bandında.
    soft = np.asarray(Image.fromarray(np.clip(alpha, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(float)
    band = (weight > 0.02) & (weight < 0.98)
    a[..., 3] = np.where(band, soft, alpha)
    return np.clip(a, 0, 255)


def prepare_green_item(key, rgba, max_side):
    h, w = rgba.shape[:2]
    scale = min(1, max_side / max(h, w))
    save_webp(rgba, os.path.join(OUT, "scene", f"{key}.webp"), (round(w * scale), round(h * scale)))
    return round(w / h, 4)


# Not kartının dokusu: eski kraft kutu fotoğrafının düz ön duvarından alınan gerçek karton yüzeyi.
# Işık farkı düzeltilir, parça aynalanarak dikey çoğaltılır (dikiş görünmez) → src/assets/img/kraft-card.webp
CARD_SRC = ("packages", "Gemini_Generated_Image_q3ky3q3ky3q3ky3q.jpg", (160, 632, 860, 708))
CARD_OUT = os.path.join(ROOT, "src", "assets", "img", "kraft-card.webp")


def prepare_card_texture():
    folder, name, box = CARD_SRC
    patch = np.asarray(Image.open(os.path.join(SRC, folder, name)).convert("RGB").crop(box)).astype(float)
    light = np.asarray(Image.fromarray(patch.astype(np.uint8)).filter(ImageFilter.GaussianBlur(40))).astype(float)
    flat = patch / np.maximum(light, 1) * light.reshape(-1, 3).mean(axis=0)
    tiles = [flat if i % 2 == 0 else flat[::-1] for i in range(5)]
    tex = np.clip(np.vstack(tiles), 0, 255).astype(np.uint8)
    os.makedirs(os.path.dirname(CARD_OUT), exist_ok=True)
    Image.fromarray(tex).save(CARD_OUT, "WEBP", quality=86, method=6)


GEOMETRY = os.path.join(ROOT, "src", "data", "boxGeometry.json")


def fresh(outputs, sources):
    """Çıktıların hepsi var ve kaynaklardan yeni mi? O zaman yeniden üretmeye gerek yok.
    Scriptin kendisi (eşikler, ölçüler) değişirse `--all` ile hepsi baştan üretilmeli."""
    try:
        newest = max(os.path.getmtime(x) for x in sources)
        return all(os.path.getmtime(x) > newest for x in outputs)
    except OSError:
        return False


def main():
    # Varsayılan: yalnızca yeni ya da değişen görseller işlenir; `--all` hepsini baştan üretir.
    force = "--all" in sys.argv
    try:
        old = json.load(open(GEOMETRY, encoding="utf-8"))
    except (OSError, ValueError):
        old = {}
    cached = lambda section, key: (old.get(section) or {}).get(key)

    def cache(section, key, outputs, sources, make):
        value = cached(section, key)
        if not force and value is not None and fresh(outputs, sources):
            return value
        print("işleniyor:", section, key)
        return make()

    scene_out = lambda key: [os.path.join(OUT, "scene", f"{key}.webp")]
    scene = {"bg": cache("scene", "bg", scene_out("bg"), [os.path.join(SRC, "sahne", SCENE["bg"])], prepare_background)}
    scene["bgMobile"] = cache("scene", "bgMobile", scene_out("bg-mobile"), [os.path.join(SRC, "sahne", BG_MOBILE)],
                              lambda: save_background(Image.open(os.path.join(SRC, "sahne", BG_MOBILE)).convert("RGB"), "bg-mobile"))
    for key, name in SCENE.items():
        if key != "bg":
            scene[key] = cache("scene", key, scene_out(key), [os.path.join(SRC, "sahne", name)], lambda key=key, name=name: prepare_scene_item(key, name))
    jug_keys = JUGS[1]
    if force or any(cached("scene", k) is None for k in jug_keys) or not fresh(sum((scene_out(k) for k in jug_keys), []), [os.path.join(SRC, "sahne", JUGS[0])]):
        print("işleniyor: sos kapları")
        scene.update(prepare_jugs())
    else:
        scene.update({k: cached("scene", k) for k in jug_keys})
    dr_keys = DRIZZLES[1]
    if force or any(cached("scene", k) is None for k in dr_keys) or not fresh(sum((scene_out(k) for k in dr_keys), []), [os.path.join(SRC, "sahne", DRIZZLES[0])]):
        print("işleniyor: sos spiralleri")
        scene.update(prepare_jugs(DRIZZLES, 512, warm=True))
    else:
        scene.update({k: cached("scene", k) for k in dr_keys})
    scene["kasa"] = cache("scene", "kasa", scene_out("kasa"), [os.path.join(SRC, "sahne", KASA)], lambda: prepare_scene_item("kasa", KASA))
    # Vitrinin camı saydam, içi görünür.
    scene["vitrin"] = cache("scene", "vitrin", scene_out("vitrin"), [os.path.join(SRC, "sahne", VITRIN)],
                            lambda: prepare_green_item("vitrin", clean_cut_edges(remove_end_plates(green_cutout(VITRIN, 0.22, (238, 240, 242)))), 2000))

    sizes = {}
    for pid, name in PRODUCTS.items():
        prev = cached("products", pid) or {}
        out_path = os.path.join(OUT, "products", f"{pid}.webp")
        if not force and "base" in prev and fresh([out_path], [os.path.join(SRC, "products", name)]):
            sizes[pid] = {"base": prev["base"], "aspect": prev["aspect"]}
        else:
            print("işleniyor: ürün", pid)
            sizes[pid] = prepare_product(pid, name)
    for pid, name in TOP_PRODUCTS.items():
        prev = (cached("products", pid) or {}).get("top")
        out_path = os.path.join(OUT, "products", "top", f"{pid}.webp")
        if not force and prev is not None and fresh([out_path], [os.path.join(SRC, "ustten", "urunler", name)]):
            sizes[pid]["top"] = prev
        else:
            print("işleniyor: üstten", pid)
            sizes[pid]["top"] = prepare_top_product(pid, name)
        mask_path = os.path.join(OUT, "products", "top-mask", f"{pid}.webp")
        if force or not fresh([mask_path], [out_path]):
            prepare_top_mask(out_path, mask_path, MASK_HOLES.get(pid, 0))

    boxes = {}
    for size, spec in BOXES.items():
        outs = [os.path.join(OUT, "scene", f"box-{size}-{v}.webp") for v in ("open", "closed", "ribbon")]
        srcs = [os.path.join(SRC, "ustten", "sahne", spec[v]) for v in ("open", "closed")]
        boxes[size] = cache("boxes", size, outs, srcs, lambda size=size, spec=spec: prepare_box(size, spec))

    if force or not fresh([CARD_OUT], [os.path.join(SRC, CARD_SRC[0], CARD_SRC[1])]):
        print("işleniyor: not kartı dokusu")
        prepare_card_texture()

    out = {"products": sizes, "boxes": boxes, "scene": scene}
    with open(GEOMETRY, "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=2)
    print("tamam")


if __name__ == "__main__":
    main()
