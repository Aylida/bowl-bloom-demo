# Malzeme fotoğrafını kasede görünen plate görseline çevirir:
# arka planı ve gölgeyi BiRefNet (rembg) ile kaldırır, nesneye kırpar, 640x640 şeffaf kareye ortalar.
# Kurulum: pip install rembg   (model ilk çalıştırmada ~1 GB iner, ~/.rembg altına)
# Kullanım: python make_plate.py <kategori> <isim> <kaynak.jpg> [<kategori> <isim> <kaynak.jpg> ...]
#   ör.     python make_plate.py protein beef yeni.jpg
#   çıktı:  public/assets/<kategori>/plate/bowl/<isim>.webp
import sys
from pathlib import Path
from PIL import Image
from rembg import new_session, remove

SIZE = 640
ROOT = Path(__file__).resolve().parent.parent / "public" / "assets"


def make(session, src, out):
    im = remove(Image.open(src).convert("RGB"), session=session)
    # Yarı saydam gürültüyü at, kenar yumuşaklığı kalsın
    a = im.getchannel("A").point(lambda v: 0 if v < 8 else v)
    im.putalpha(a)
    im = im.crop(a.getbbox())
    scale = SIZE / max(im.size)
    im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    canvas.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2), im)
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out, "WEBP", quality=90, method=6)
    print(out.relative_to(ROOT.parent.parent))


if __name__ == "__main__":
    args = sys.argv[1:]
    session = new_session("birefnet-general")
    for i in range(0, len(args), 3):
        category, name, src = args[i:i + 3]
        make(session, Path(src), ROOT / category / "plate" / "bowl" / f"{name}.webp")
