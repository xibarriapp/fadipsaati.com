#!/usr/bin/env python3
"""Share images (Open Graph) for link previews: 1200x630 JPG per page type and Project.

Dev-only helper (needs Python 3 + Pillow); the site build itself stays zero-dependency.
Run after adding or changing a Project's images:  python3 scripts/og-images.py
Writes public/og/<slug>.jpg, public/og/site.jpg (Home, Projects, Contact) and public/og/about.jpg.
"""
import json
import os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public')
OUT = os.path.join(PUB, 'og')
SIZE = (1200, 630)


def focus(f):
    x, y = (float(v.strip('%')) / 100 for v in (f or '50% 50%').split())
    return (x, y)


def save(src, name, centering=(0.5, 0.5)):
    im = Image.open(os.path.join(PUB, src.lstrip('/'))).convert('RGB')
    ImageOps.fit(im, SIZE, Image.LANCZOS, centering=centering).save(
        os.path.join(OUT, name), 'JPEG', quality=82, optimize=False, progressive=True)


def landscape(src):
    w, h = Image.open(os.path.join(PUB, src.lstrip('/'))).size
    return w >= h


def main():
    d = json.load(open(os.path.join(ROOT, 'content', 'site.json')))
    os.makedirs(OUT, exist_ok=True)
    save('/img/personal-branding-fadi-pierre-saati/gallery-01.webp', 'site.jpg')
    save(d['portrait'], 'about.jpg', (0.5, 0.3))
    for p in d['projects']:
        if p.get('hero'):
            save(p['hero'], f"{p['slug']}.jpg", focus(p.get('heroFocus')))
            continue
        first = next((b['src'] for b in p['blocks'] if b['kind'] == 'img' and landscape(b['src'])), None)
        if first:
            save(first, f"{p['slug']}.jpg")
        else:
            save(p['cover'], f"{p['slug']}.jpg", focus(p.get('focus')))
    print('OG images in', OUT)


if __name__ == '__main__':
    main()
