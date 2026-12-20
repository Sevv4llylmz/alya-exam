"""Copies the pictures this page uses from the other games (no new pictures were made)."""
import re, shutil
from pathlib import Path

R = Path(__file__).resolve().parent.parent
OUT = R / "public" / "assets"
SRC = [R.parent / g / "public" / "assets" for g in ("alya-week", "alya-day", "alya-town", "dream-house")]
text = "".join(p.read_text(encoding="utf-8") for p in (R / "src").glob("*.ts*"))
keys = set(re.findall(r"['\"]((?:alya|teacher|food|fv|obj|lunch|friend|mia|story|family|act|class|kit|scene|cat|animal|grow|bg|u)/[a-z0-9-]+)['\"]", text))
keys |= {"bg/sinif-yatay", "bg/sinif-dikey"}
missing = 0
for k in sorted(keys):
    src = next((s / (k + ".webp") for s in SRC if (s / (k + ".webp")).exists()), None)
    if not src:
        print("MISSING", k)
        missing += 1
        continue
    (OUT / k).parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(src, OUT / (k + ".webp"))
print(len(keys) - missing, "pictures copied")
