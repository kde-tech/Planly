# Генерирует иконки Planly (без внешних зависимостей, кроме Pillow).
# Цвет: «진주빛 배경 + 골드» — жемчужный градиент сверху вниз, золотые блоки.
# Имена файлов с суффиксом -gold: при смене цвета меняем суффикс, иначе браузеры и
# домашние экраны продолжают показывать старую картинку из своего кэша.
from PIL import Image, ImageDraw

def hexc(h, a=255):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)

BG_TOP = hexc('#F4F2EC'); BG_BOT = hexc('#E0DCD2')   # фон: вертикальный градиент
GOLD = hexc('#B8924A')                               # блоки 1 и 2
GOLD2 = hexc('#D2BB86')                              # шкала и блок 3 (вспомогательные)
TAG = 'gold'
S = 1024

def gradient():
    g = Image.new('RGBA', (1, S))
    for y in range(S):
        f = y / (S - 1)
        g.putpixel((0, y), tuple(round(BG_TOP[i] + (BG_BOT[i] - BG_TOP[i]) * f) for i in range(4)))
    return g.resize((S, S))

def draw(size, pad_ratio=0.0, rounded=True):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    mask = Image.new('L', (S, S), 0); md = ImageDraw.Draw(mask)
    if rounded: md.rounded_rectangle([0, 0, S-1, S-1], radius=int(S*0.2237), fill=255)
    else: md.rectangle([0, 0, S-1, S-1], fill=255)
    im.paste(gradient(), (0, 0), mask)
    d = ImageDraw.Draw(im, 'RGBA')
    k = 1.0 - pad_ratio*2
    def R(x, y, w, h, c, r):
        x = S*(pad_ratio+x*k); y = S*(pad_ratio+y*k); w = S*w*k; h = S*h*k; r = S*r*k
        d.rounded_rectangle([x, y, x+w, y+h], radius=r, fill=c)
    R(0.255, 0.235, 0.022, 0.53, GOLD2, 0.011)     # временная шкала
    R(0.355, 0.255, 0.40, 0.145, GOLD, 0.052)      # блок 1
    R(0.355, 0.445, 0.29, 0.115, GOLD, 0.042)      # блок 2
    R(0.355, 0.605, 0.36, 0.16, GOLD2, 0.052)      # блок 3
    return im.resize((size, size), Image.LANCZOS)

if __name__ == '__main__':
    for s in (192, 512, 1024):
        draw(s, rounded=True).save('icons/icon-%s-%d.png' % (TAG, s))
    # apple-touch-icon: сплошной квадрат без прозрачности — маску iOS накладывает сам
    draw(180, rounded=False).convert('RGB').save('icons/icon-%s-180.png' % TAG)
    draw(512, pad_ratio=0.11, rounded=False).save('icons/icon-%s-maskable-512.png' % TAG)
    print('icons ready')
