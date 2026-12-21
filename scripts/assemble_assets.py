#!/usr/bin/env python3
"""Собирает бинарные иконки из base64-кусков в `_assets/`.

Исходник маскота (webp 512x512) разбит на текстовые куски `piece_XXX.b64`,
чтобы вести его в git без бинарных файлов. Скрипт склеивает куски, сверяет
контрольную сумму и генерирует:

- public/mascot.png
- public/icon-512.png
- public/apple-touch-icon.png
- app/favicon.ico

Если `_assets/` пуст (иконки уже лежат в репозитории) — ничего не делает.
Используется в CI, см. `.github/workflows/deploy-pages.yml`.
"""
import base64
import glob
import hashlib
import sys
from io import BytesIO

from PIL import Image

# sha256 исходного webp после склейки всех кусков
SHA256_WEBP = "9af1d6f33ec7dab9a484666acfc1ea78e9222aad715be50a9487fcc708ad1f2f"


def main() -> int:
    parts = sorted(glob.glob("_assets/piece_*.b64"))
    if not parts:
        print("_assets/piece_*.b64 не найдены — пропускаю")
        return 0

    combined = "".join(open(p, encoding="utf-8").read() for p in parts)
    data = base64.b64decode(combined.replace("\n", "").strip())
    digest = hashlib.sha256(data).hexdigest()
    if digest != SHA256_WEBP:
        print(f"контрольная сумма не совпала: {digest}", file=sys.stderr)
        return 1

    img = Image.open(BytesIO(data))
    img.load()
    img.save("public/mascot.png", format="PNG")
    img.save("public/icon-512.png", format="PNG")
    img.resize((180, 180), Image.LANCZOS).save(
        "public/apple-touch-icon.png", format="PNG"
    )
    img.resize((48, 48), Image.LANCZOS).convert("RGBA").save(
        "app/favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)]
    )
    print(f"иконки сгенерированы: {img.size} {img.mode}, кусков: {len(parts)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
