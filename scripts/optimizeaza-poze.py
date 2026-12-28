"""Creează variantele `detail` lipsă și micșorează pozele prea grele din listă (`card`, `small`).

Originalele nu se modifică. Rulează automat pe GitHub; manual: python3 scripts/optimizeaza-poze.py
"""
import io
import json
import os
import re
from PIL import Image, ImageChops, ImageOps, ImageStat

MIN_BYTES = 150 * 1024
MAX_SIDE = 1600
text = open('catalog.json', encoding='utf-8').read()
done = {}
for product in json.loads(text)['products']:
    for source, media in (product.get('media') or {}).items():
        original = source.split('#')[0]
        if media.get('detail') != original or original in done:
            continue
        if not os.path.isfile(original) or os.path.getsize(original) < MIN_BYTES:
            continue
        target = 'assets/optimized/' + os.path.splitext(os.path.basename(original))[0] + '-detail.webp'
        image = ImageOps.exif_transpose(Image.open(original))
        profile = image.info.get('icc_profile')
        image = image.convert('RGB')
        image.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
        image.save(target, 'WEBP', quality=80, method=6, **({'icc_profile': profile} if profile else {}))
        if os.path.getsize(target) >= os.path.getsize(original) * 0.8:
            os.remove(target)
            continue
        done[original] = target
        print(f'{original}: {os.path.getsize(original) // 1024} KB -> {os.path.getsize(target) // 1024} KB')
for original, target in done.items():
    # Se schimbă numai câmpul detail, ca restul fișierului să rămână neatins.
    text = re.sub(r'("detail":\s*)' + re.escape(json.dumps(original, ensure_ascii=False)), lambda m: m[1] + json.dumps(target, ensure_ascii=False), text)
if done:
    json.loads(text)
    open('catalog.json', 'w', encoding='utf-8').write(text)
print(f'{len(done)} poze optimizate')

# Pozele din listă peste limită se refac din original, la aceleași dimensiuni.
LIST_LIMITS = {'card': 60 * 1024, 'small': 25 * 1024}
checked, before, after = set(), 0, 0
for product in json.loads(text)['products']:
    for source, media in (product.get('media') or {}).items():
        original = source.split('#')[0]
        for kind, limit in LIST_LIMITS.items():
            path = media.get(kind) or ''
            if path in checked or not path.startswith('assets/optimized/') or not os.path.isfile(path) or not os.path.isfile(original):
                continue
            checked.add(path)
            size = os.path.getsize(path)
            if size <= limit:
                continue
            current = Image.open(path).convert('RGB')
            image = ImageOps.exif_transpose(Image.open(original))
            profile = image.info.get('icc_profile')
            image = image.convert('RGB').resize(current.size, Image.LANCZOS)
            # O poză decupată sau retușată separat nu se înlocuiește cu originalul.
            if max(ImageStat.Stat(ImageChops.difference(current, image)).rms) > 12:
                continue
            data = io.BytesIO()
            image.save(data, 'WEBP', quality=75, method=6, **({'icc_profile': profile} if profile else {}))
            # Pragul de 10% face ca o poză deja micșorată să nu fie rescrisă la fiecare rulare.
            if data.tell() < size * 0.9:
                open(path, 'wb').write(data.getvalue())
                before, after = before + size, after + data.tell()
print(f'Poze din listă: {before // 1024} KB -> {after // 1024} KB')
