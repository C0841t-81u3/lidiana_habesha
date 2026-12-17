"""Make a runway cut-out from a full-length photo.

    pip install "rembg[cpu]" scipy
    python scripts/cutout.py src/assets/photos/my-photo.jpg

Writes src/assets/runway/my-photo.webp. Then add three square close-ups as
src/assets/details/my-photo-1.webp to -3.webp and list the look in
src/data/runway.ts.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from rembg import new_session, remove
from scipy import ndimage

root = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1])
cut = np.array(remove(Image.open(src).convert("RGB"), session=new_session("isnet-general-use")).convert("RGBA"))

# tighten the edge and drop stray specks
alpha = np.clip((cut[..., 3].astype(float) - 70) / (225 - 70), 0, 1) * 255
labels, count = ndimage.label(ndimage.binary_opening(alpha > 110, iterations=3))
sizes = ndimage.sum(labels > 0, labels, range(1, count + 1))
keep = np.isin(labels, [i + 1 for i, s in enumerate(sizes) if s > 0.05 * sizes.max()])
alpha[~ndimage.binary_dilation(keep, iterations=4)] = 0
cut[..., 3] = alpha.astype(np.uint8)

out = Image.fromarray(cut)
out = out.crop(out.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
out.thumbnail((2000, 1100), Image.LANCZOS)
target = root / "src/assets/runway" / f"{src.stem}.webp"
out.save(target, quality=88, method=6)
print(target, out.size)
