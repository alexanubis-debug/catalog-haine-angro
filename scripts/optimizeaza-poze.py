"""Creează variantele `detail` lipsă și micșorează pozele prea grele din listă (`card`, `small`).

La final, originalele mari PNG/JPG trec la WebP, la aceeași rezoluție; fișierul inițial rămâne
în istoricul Git. Rulează automat pe GitHub; manual: python3 scripts/optimizeaza-poze.py
"""
import io
import json
import math
import os
import re
from PIL import Image, ImageChops, ImageOps, ImageStat



def read_photo(path):
    """Poza întoarsă corect, pe fond alb dacă are transparență, și profilul ei de culoare."""
    image = ImageOps.exif_transpose(Image.open(path))
    profile = image.info.get('icc_profile')
    if image.has_transparency_data:
        image = image.convert('RGBA')
        image = Image.alpha_composite(Image.new('RGBA', image.size, 'white'), image)
    return image.convert('RGB'), {'icc_profile': profile} if profile else {}


def readable(path, seen={}):
    """O poză stricată este sărită, ca să nu le oprească pe celelalte."""
    if path not in seen:
        try:
            Image.open(path).load()
            seen[path] = True
        except Exception as error:
            seen[path] = False
            print(f'::warning::{path} nu poate fi citită: {error}')
    return seen[path]


MIN_BYTES = 150 * 1024
MAX_SIDE = 1600
text = open('catalog.json', encoding='utf-8').read()
done = {}
for product in json.loads(text)['products']:
    for source, media in (product.get('media') or {}).items():
        original = source.split('#')[0]
        if media.get('detail') != original or original in done:
            continue
        if not os.path.isfile(original) or os.path.getsize(original) < MIN_BYTES or not readable(original):
            continue
        target = 'assets/optimized/' + os.path.splitext(os.path.basename(original))[0] + '-detail.webp'
        image, options = read_photo(original)
        image.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
        image.save(target, 'WEBP', quality=80, method=6, **options)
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
            if size <= limit or not readable(path) or not readable(original):
                continue
            current = Image.open(path).convert('RGB')
            image, options = read_photo(original)
            image = image.resize(current.size, Image.LANCZOS)
            # O poză decupată sau retușată separat nu se înlocuiește cu originalul.
            if max(ImageStat.Stat(ImageChops.difference(current, image)).rms) > 12:
                continue
            data = io.BytesIO()
            image.save(data, 'WEBP', quality=75, method=6, **options)
            # Pragul de 10% face ca o poză deja micșorată să nu fie rescrisă la fiecare rulare.
            if data.tell() < size * 0.9:
                open(path, 'wb').write(data.getvalue())
                before, after = before + size, after + data.tell()
print(f'Poze din listă: {before // 1024} KB -> {after // 1024} KB')

# Originalele mari trec la WebP, la aceeași rezoluție.
ORIGINAL_LIMIT = 700 * 1024
MIN_PSNR = 38  # sub acest prag pierderea de culoare poate fi vizibilă


def quality(image, data):
    rms = max(ImageStat.Stat(ImageChops.difference(image, Image.open(data).convert('RGB'))).rms)
    return 20 * math.log10(255 / max(rms, .01))


def compress(original):
    """Întoarce noua cale sau None dacă poza trebuie să rămână cum este."""
    target = os.path.splitext(original)[0] + '.webp'
    if os.path.exists(target):
        return None
    source = Image.open(original)
    if source.has_transparency_data and source.convert('RGBA').getchannel('A').getextrema()[0] < 255:
        return None
    image, options = read_photo(original)
    data = io.BytesIO()
    image.save(data, 'WEBP', quality=92, method=5, **options)
    if quality(image, data) < MIN_PSNR:
        data = io.BytesIO()
        image.save(data, 'WEBP', lossless=True, method=4, **options)
    if data.tell() > os.path.getsize(original) * 0.8:
        return None
    with open(target, 'wb') as file:
        file.write(data.getvalue())
    return target


originals = {source.split('#')[0] for product in json.loads(text)['products'] for source in (product.get('media') or {})}
renamed = {}
for original in sorted(originals):
    if not original.lower().endswith(('.png', '.jpg', '.jpeg')) or not os.path.isfile(original) or os.path.getsize(original) <= ORIGINAL_LIMIT or not readable(original):
        continue
    try:
        target = compress(original)
    except Exception as error:  # o poză cu probleme nu le oprește pe celelalte
        print(f'{original}: rămâne neschimbată ({error})')
        continue
    if target:
        renamed[original] = target
        print(f'{original}: {os.path.getsize(original) // 1024} KB -> {os.path.getsize(target) // 1024} KB')
for original, target in renamed.items():
    text = re.sub('"' + re.escape(original) + '(?=["#])', lambda m: '"' + target, text)
if renamed:
    json.loads(text)
    # Întâi catalogul, apoi ștergerea: o întrerupere nu lasă produse fără poză.
    open('catalog.json', 'w', encoding='utf-8').write(text)
    for original in renamed:
        if '"' + original in text:
            raise SystemExit(f'{original} este încă folosită în catalog')
        os.remove(original)
print(f'{len(renamed)} originale comprimate')
