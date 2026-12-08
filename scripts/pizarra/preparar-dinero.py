#!/usr/bin/env python3
"""
Prepara las imágenes reales de las monedas y los billetes de «Pizarra y herramientas» (8-12-2026).

Descarga del Banco Central Europeo:
  - los billetes «specimen» a 72 ppp (serie Europa, con la firma de Lagarde; el de 500 €, de la primera serie) y
    guarda el anverso tal cual en WebP, sin cambiar su tamaño en píxeles ni quitar la palabra «SPECIMEN»
    (Decisión BCE/2013/10, reproducciones digitales: así se pueden usar sin pedir permiso);
  - la cara común de cada moneda, que recorta en círculo y deja con el fondo transparente (200 px).

Uso: python3 scripts/pizarra/preparar-dinero.py   (deja las imágenes en public/pizarra/dinero/)
Necesita Pillow y conexión con www.ecb.europa.eu.
"""

import glob
import io
import os
import tempfile
import urllib.request
import zipfile

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ECB = 'https://www.ecb.europa.eu'
DESTINO = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'pizarra', 'dinero')
MONEDAS = {
    1: 'common_1cent_800.jpg', 2: 'common_2cent_800.jpg', 5: 'common_5cent_800.jpg', 10: '10common.jpg',
    20: 'newcommon_20cent_800.jpg', 50: 'newcommon_50cent_800.jpg', 100: 'newcommon_1euro_800.jpg',
    200: 'newcommon_2euro_800.jpg',
}
LADO = 200


def bajar(url):
    with urllib.request.urlopen(url.replace(' ', '%20'), timeout=120) as r:
        return r.read()


def billetes(tmp):
    for serie in ('ES1', 'ES2'):
        zipfile.ZipFile(io.BytesIO(bajar(f'{ECB}/euro/shared/img/Banknotes {serie} Specimen 72dpi.zip'))).extractall(tmp)
    for e in (5, 10, 20, 50, 100, 200):
        f = glob.glob(f'{tmp}/*ES2*/*Lagarde Signature_jpg/ECB {e} Euro Specimen Front*')[0]
        Image.open(f).convert('RGB').save(f'{DESTINO}/billete-{e}.webp', quality=86, method=6)
    f = glob.glob(f'{tmp}/*ES1*/*_jpg/ECB 500 Euro Specimen Front.jpg')[0]
    Image.open(f).convert('RGB').save(f'{DESTINO}/billete-500.webp', quality=86, method=6)


def monedas():
    grande = LADO * 4
    for cent, nombre in MONEDAS.items():
        im = Image.open(io.BytesIO(bajar(f'{ECB}/euro/coins/common/shared/img/{nombre}'))).convert('RGB')
        im = im.crop(im.convert('L').point(lambda v: 255 if v < 235 else 0).getbbox())
        w, h = im.size
        s = max(w, h)
        cuadro = Image.new('RGB', (s, s), 'white')
        cuadro.paste(im, ((s - w) // 2, (s - h) // 2))
        big = cuadro.resize((grande, grande), Image.LANCZOS)
        disco = Image.new('L', (grande, grande), 0)
        ImageDraw.Draw(disco).ellipse((2, 2, grande - 3, grande - 3), fill=255)
        # El blanco del fondo solo se quita en el borde (las muescas de la de 20 c): dentro, los brillos del metal se quedan.
        sin_blanco = big.convert('L').point(lambda v: 0 if v > 242 else 255).filter(ImageFilter.MinFilter(3))
        k = int(grande * 0.05)
        dentro = Image.new('L', (grande, grande), 0)
        ImageDraw.Draw(dentro).ellipse((k, k, grande - k, grande - k), fill=255)
        alfa = ImageChops.multiply(disco, ImageChops.lighter(sin_blanco, dentro)).filter(ImageFilter.GaussianBlur(1.2))
        big.putalpha(alfa)
        big.resize((LADO, LADO), Image.LANCZOS).save(f'{DESTINO}/moneda-{cent}.webp', quality=88, method=6)


if __name__ == '__main__':
    os.makedirs(DESTINO, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        billetes(tmp)
    monedas()
    print('Listo:', sorted(os.listdir(DESTINO)))
