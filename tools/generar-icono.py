"""Genera build/icon.png y build/icon.ico (pixel art: sombrero de mago + llaves { }). python3 tools/generar-icono.py"""
from PIL import Image, ImageDraw
N = 32
im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
def R(c, x, y, w, h): d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)
# fondo: escudo redondeado morado con degradado
for y in range(N):
    t = y / N
    col = (int(70 - 30 * t), int(48 - 24 * t), int(150 - 60 * t), 255)
    R(col, 0, y, N, 1)
mask = Image.new('L', (N, N), 0); md = ImageDraw.Draw(mask); md.rounded_rectangle([0, 0, N - 1, N - 1], radius=6, fill=255)
im.putalpha(mask)
d = ImageDraw.Draw(im)
# borde dorado
for x in range(N):
    for y in range(N):
        if mask.getpixel((x, y)) and (x in (0, N - 1) or y in (0, N - 1) or not (mask.getpixel((x - 1, y)) and mask.getpixel((x + 1, y)) if 0 < x < N - 1 else 0) or not (mask.getpixel((x, y - 1)) and mask.getpixel((x, y + 1)) if 0 < y < N - 1 else 0)):
            im.putpixel((x, y), (255, 212, 59, 255))
d = ImageDraw.Draw(im)
# sombrero de mago
H, H2, B = (122, 78, 220, 255), (90, 56, 180, 255), (255, 212, 59, 255)
for i, w in enumerate([2, 4, 4, 6, 6, 8, 8, 10, 10, 12]):
    R(H if i % 3 else (150, 105, 240, 255), 16 - w // 2 - i // 4 + 1, 3 + i, w, 1)
R(H2, 17, 5, 3, 7)
R((255, 255, 255, 255), 15, 6, 1, 1); R(B, 15, 8, 2, 2)
R(H, 6, 13, 21, 3); R(H2, 6, 15, 21, 1); R(B, 9, 12, 14, 1)
# llaves de código
G = (255, 255, 255, 255)
for (x, s) in ((7, 1), (21, -1)):
    R(G, x + (2 if s > 0 else 0), 18, 3, 2); R(G, x + (1 if s > 0 else 1), 20, 2, 3)
    R(G, x + (0 if s > 0 else 2), 23, 2, 1); R(G, x + (1 if s > 0 else 1), 24, 2, 3); R(G, x + (2 if s > 0 else 0), 27, 3, 2)
R(B, 13, 20, 6, 2); R(B, 13, 24, 6, 2)  # barras
d.point((11, 17), fill=B)
big = im.resize((256, 256), Image.NEAREST)
big.save('build/icon.png')
big.save('build/icon.ico', sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
