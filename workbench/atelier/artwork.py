"""Original painted matter for the three West Ikebukuro studies.
No photographic inputs. Raster faces share one padded, mip-safe sheet per shop.
Run in system Python with Pillow, numpy and fonttools before launching Blender.
"""

import json
from tempfile import TemporaryDirectory
from functools import lru_cache
from pathlib import Path
import os
from math import pi, sin, cos
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen

out = Path(__file__).resolve().parent / "output"
out.mkdir(exist_ok=True)
fonts = Path(os.environ.get("ATELIER_FONTS", "/usr/share/fonts/opentype/noto"))
rng = np.random.default_rng(1562)
paper, ink, vermilion, gold = "#fff1cf", "#24201f", "#b13021", "#deab60"


def path(face):
    return str(
        fonts
        / (
            "Noto"
            + ("Serif" if "s" in face else "Sans")
            + "CJK-"
            + ("Bold" if "b" in face else "Regular")
            + ".ttc"
        )
    )


@lru_cache(128)
def font(face, size):
    return ImageFont.truetype(path(face), size, index=0)


def card(name, w, h, c):
    global a, d, W, H
    W, H = w, h
    a = Image.new("RGB", (w, h), c)
    d = ImageDraw.Draw(a)
    images[name] = a


def text(line, x, y, h, c=ink, f="b", width=None):
    face = font(f, h)
    l, t, r, b = face.getbbox(line)
    if width and r - l > width:
        mask = Image.new("L", (r - l, b - t))
        ImageDraw.Draw(mask).text((-l, -t), line, 255, font=face)
        mask = mask.resize((width, b - t), Image.Resampling.LANCZOS)
        a.paste(
            c,
            (
                round(x - width / 2),
                round(y - (b - t) / 2),
                round(x - width / 2) + width,
                round(y - (b - t) / 2) + b - t,
            ),
            mask,
        )
    else:
        d.text((round(x - (l + r) / 2), round(y - (b + t) / 2)), line, c, font=face)


def spine(t, x, y, h, c=ink, f="sb"):
    for j, k in enumerate(t):
        text(k, x, y + h * 1.11 * j, h, c, f)


def circle(x, y, r, c):
    d.ellipse((x - r, y - r, x + r, y + r), fill=c)


def rect(x, y, w, h, c):
    d.rectangle((x, y, x + w - 1, y + h - 1), fill=c)


def line(x, y, u, v, w, c):
    d.line((x, y, u, v), c, w)


def frame(t, w, c):
    d.rectangle((t, t, W - 1 - t, H - 1 - t), outline=c, width=w)


def badge(x, y, r, c, t, bg=paper):
    circle(x, y, r, c)
    circle(x, y, r - 3, bg)
    circle(x, y, r - 6, c)
    text(t, x, y, int(r * 1.2), bg, "sb", int(1.45 * r))


def _fill_gaps(shelf, width):
    """Fit tall blades beside shorter prints, including each 6px bleed."""
    placed = {}
    occupied = []
    for key, (_, _, w, h) in shelf.items():
        # Every possible leftmost placement touches a right edge or x=0.
        # Settle on the highest intersecting top. Break ties to the left.
        candidates = {0, *(r for _, r, _ in occupied)}
        y, x = min(
            (max((b for l, r, b in occupied if x < r and x + w + 12 > l), default=0), x)
            for x in candidates
            if x + w + 12 <= width
        )
        placed[key] = (x + 6, y + 6, w, h)
        occupied.append((x, x + w + 12, y + h + 12))
    return placed, max(b for _, _, b in occupied)


def sheet(name, width, *, lossless=False, quality=94, chroma=0, compact=False):
    # Shelf packing with replicated border pixels, never neighbouring price labels.
    xy = {}
    x = y = bottom = 0
    for key, img in sorted(images.items(), key=lambda item: -item[1].height):
        if x + img.width + 12 > width:
            x = 0
            y = bottom
        xy[key] = (x + 6, y + 6, img.width, img.height)
        bottom = max(bottom, y + img.height + 12)
        x += img.width + 12
    if compact and xy:
        dense, extent = _fill_gaps(xy, width)
        # Preserve the original UVs if the padded texture would be just as tall.
        if (extent + 31) // 32 < (bottom + 31) // 32:
            xy, bottom = dense, extent
    atlas = Image.new("RGB", (width, ((bottom + 31) // 32) * 32), ink)
    for key, (x, y, w, h) in xy.items():
        pixels = np.pad(np.asarray(images[key]), ((6, 6), (6, 6), (0, 0)), mode="edge")
        atlas.paste(Image.fromarray(pixels), (x - 6, y - 6))
    # Never truncate a plate shared with a cached build. Replace only the
    # current output path after both the image and UV table are complete.
    with TemporaryDirectory(dir=out) as folder:
        image = Path(folder) / (name + (".png" if lossless else ".jpg"))
        data = Path(folder) / (name + ".json")
        if lossless:
            atlas.save(image, optimize=True)
        else:
            atlas.save(image, quality=quality, subsampling=chroma, optimize=True)
        data.write_text(json.dumps(xy))
        # A pair of renames cannot be atomic as a unit. Retire the
        # previous UV table first. An interrupted write now fails closed
        # at the mandatory JSON read, never binding old UVs to new ink.
        prior = out / data.name
        if prior.exists():
            prior.replace(Path(folder) / "previous.uv")
        image.replace(out / image.name)
        data.replace(prior)
    print(name, atlas.size, len(xy))
    images.clear()


def surface():
    # Periodic ash veneer. Fine growth rings, wavy early wood and narrow open pores.
    n = 512

    def octave(x, y):
        q = rng.normal(0, 1, (y, x)).astype("float32")
        p = Image.fromarray(np.tile(q, (3, 3)))
        return np.array(p.resize((3 * n, 3 * n), Image.Resampling.BICUBIC).crop((n, n, n * 2, n * 2)))

    y, x = np.mgrid[0:n, 0:n]
    warp = octave(3, 4) * 1.7 + octave(8, 23) * 0.22
    v = (y + warp) * 2 * pi / n
    p = 200 + octave(5, 42) * 12 + octave(4, 148) * 9 + np.sin(37 * v + np.sin(v * 4) * 5) * 5
    p -= 25 * np.maximum(0, np.sin(33 * v + 3 * np.sin(8 * v))) ** 8
    p += rng.normal(0, 5, (n, n))
    p -= np.maximum(0, -octave(82, 450) - 1.26) * 45
    Image.fromarray(np.clip(p * 1.135, 78, 255).astype("uint8")).convert("RGB").save(
        out / "grain.jpg", quality=89
    )
    # Small cotton twill used on the café bench and canvas.
    v = np.zeros((256, 256, 3)) + np.array([219, 201, 168])
    for s in [v, v.transpose((1, 0, 2))]:
        for i in range(0, 256, 64):
            for u, w, m in [
                (0, 17, (0.36, 0.44, 0.54)),
                (20, 3, (0.49, 0.48, 0.49)),
                (32, 5, (0.73, 0.29, 0.21)),
                (50, 2, (0.6, 0.56, 0.58)),
            ]:
                s[i + u : i + u + w] *= m
    v += rng.normal(0, 10, (256, 256, 1))
    v[::2] *= 0.88
    v[:, ::3] *= 0.91
    Image.fromarray(np.clip(v, 0, 255).astype("uint8")).save(out / "twill.jpg", quality=92)


images = {}


def cafe(extra=None):
    spruce = "#153731"
    for i, (head, lines) in enumerate(
        [
            (
                "COFFEE",
                [
                    "ハンドドリップ　   520",
                    "カフェラテ　　　   560",
                    "エスプレッソ　　   390",
                    "アメリカーノ　　   480",
                ],
            ),
            (
                "PARK LUNCH",
                [
                    "グリルチキン　  1,280",
                    "キーマカレー　   1,100",
                    "本日のパスタ　  1,240",
                    "バゲットサンド     820",
                ],
            ),
            (
                "DESSERT",
                [
                    "ソフトクリーム   440",
                    "季節のタルト　   620",
                    "バスクチーズ　   640",
                    "ティーセット　   980",
                ],
            ),
        ]
    ):
        card("menu" + str(i), 640, 182, "#202222")
        text(head, 320, 27, 30, paper, "sb")
        for j, row in enumerate(lines):
            x, y = 158 + 320 * (j // 2), 80 + (j % 2) * 53
            text(row, x, y, 25, "#fffbec", "", 278)
            line(x - 136, y + 25, x + 136, y + 25, 1, "#7b736a")
        for j in (-1, 1):
            line(320 + 140 * j, 28, 320 + 295 * j, 28, 2, gold)
    card("board", 308, 474, paper)
    frame(8, 3, spruce)
    text("GLOBAL  RING", 154, 49, 31, spruce, "sb")
    text("C A F É", 154, 89, 24, spruce, "s")
    line(35, 118, 273, 118, 2, spruce)
    circle(154, 242, 116, "#bd8860")
    circle(154, 242, 108, "#ded5c0")
    circle(154, 242, 96, "#fffcf2")
    for i in range(100):
        x, y = rng.normal(size=2) * 31
        if x * x + y * y > 4700:
            continue
        circle(
            154 + x,
            242 + y,
            rng.integers(7, 18),
            ["#504922", "#9c9f48", "#c8852d", "#ecba6a", "#ac3823", "#d6bc69"][i % 6],
        )
    text("ランチプレート", 154, 397, 31, spruce)
    text("11:00  –  15:00     ¥ 1,280", 154, 441, 19, spruce)
    card("bar", 528, 82, "#1d2b2b")
    text("ORDER   ／   ご注文はこちら", 264, 41, 34, "#fff5d5", "b", 480)
    card("pass", 256, 66, spruce)
    text("TAKE  OUT", 128, 34, 31, paper)
    card("auto", 144, 48, "#233431")
    text("◀　自 動　▶", 72, 24, 20, "#fffceb", "b", 138)
    card("access", 128, 128, "#23404c")
    text("i", 64, 61, 114, paper, "sb")
    for i, col in enumerate(["#33515b", "#97412e", "#a9812e", "#296b74", "#425e3e", "#725e8f"]):
        card("program" + str(i), 136, 194, col)
        for j in range(7):
            d.ellipse(
                (-18 + 8 * j, 45 + 4 * j, 150 - 8 * j, 175 - 3 * j),
                outline=["#f9be57", "#f5c1a3", "#b1dbc1"][i % 3],
                width=2,
            )
        rect(14, 68, 108, 56, col)
        text(["JAZZ", "演劇祭", "OPEN", "MUSIC", "池袋の森", "舞台"][i], 68, 95, 27, paper, "sb", 104)
        text("TOKYO    ART    20" + str(20 + i), 68, 24, 12, paper, "b", 123)
        text("IKEBUKURO", 68, 173, 13, paper)
    card("screen", 512, 288, "#192637")
    for j in range(29):
        d.arc(
            (45 + 3 * j, 44 + 4 * j, 465 - 3 * j, 278),
            151,
            398,
            ["#559ab4", "#ebb472", "#427695"][j % 3],
            3,
        )
    text("池袋西口公園", 256, 88, 52, "#ffffff", "s")
    text("GLOBAL  RING", 256, 150, 33, paper)
    text("P A R K    I N F O R M A T I O N", 256, 233, 17, paper)
    card("till", 184, 124, "#253439")
    text("TOTAL      ¥ 1,040", 92, 24, 16, paper)
    for j in range(20):
        rect(8 + (j % 5) * 34, 48 + 18 * (j // 5), 30, 14, ["#7eaba4", "#b89959", "#dedacc"][j % 3])
    for i, t in enumerate(
        ["エチオピア", "ケニア", "ブレンド", "本日のケーキ", "ショコラ", "クロワッサン", "アイスラテ"]
    ):
        card("bean" + str(i), 136, 72, "#f6ece1")
        text(t, 68, 22, 20, spruce, "b", 126)
        text(["FRUITY", "DEEP", "RICH", "¥ 680", "¥ 540", "¥ 360", "¥ 560"][i], 68, 52, 16, "#875331")
    card("valance", 512, 54, "#fcf6e8")
    text("GLOBAL RING CAFÉ", 256, 27, 36, "#3d372f", "b", 485)
    card("info", 364, 68, "#222728")
    text("INFORMATION", 182, 33, 37, paper, "b")
    card("accessibility", 156, 74, "#a29e95")
    text("お手洗い", 78, 22, 21, "#2c2e31")
    text("RESTROOM", 78, 54, 15, "#2c2e31")
    card("service", 156, 74, "#43443f")
    text("関係者専用", 78, 21, 20, paper)
    text("STAFF ONLY", 78, 54, 16, paper)
    if extra:
        extra()
    sheet("cafe", 2048 if extra else 1536, quality=82 if extra else 94, chroma=1 if extra else 0)


def pub():
    navy = "#162a40"
    names = ["西", "口", "や"]
    for i, k in enumerate(names):
        card("cloth" + str(i), 286, 296, navy)
        text(k, 143, 145, 174, "#f6ebce", "sb")
        for y in [25, 267]:
            line(0, y, 286, y, 2, "#d1b579")
        if i == 2:
            rect(216, 201, 42, 54, vermilion)
            spine("酒場", 237, 217, 18, paper)
    card("front", 492, 255, "#351e14")
    frame(7, 2, "#bb8e57")
    text("大 衆 酒 場", 246, 87, 79, paper, "sb")
    text("炭 火 焼 き   ・   旬 の 肴", 246, 184, 32, gold, "s")
    card("seal", 224, 224, "#96281b")
    frame(6, 4, paper)
    text("酒", 111, 104, 158, paper, "sb")
    card("lamp", 112, 186, "#e3411c")
    for y in range(186):
        t = 1 - 0.27 * ((y - 93) / 93) ** 2 - 0.12 * (y % 11 == 0)
        line(0, y, 112, y, 1, (int(247 * t), int(76 * t), int(24 * t)))
    spine("酒場", 56, 51, 73, "#250f09")
    for i, k in enumerate(["生ビール", "炭火焼", "もつ煮込", "地酒"]):
        card("flag" + str(i), 184, 276, [vermilion, navy, "#82402e", "#27463d"][i])
        frame(6, 2, "#e3be84")
        frame(10, 1, "#e3be84")
        text("池 袋   西 口 や", 92, 33, 16, paper)
        if i == 0:
            circle(119, 104, 39, paper)
            circle(119, 104, 28, vermilion)
            rect(41, 72, 82, 119, paper)
            rect(47, 90, 70, 94, "#ffb812")
            for u in range(5):
                circle(51 + 15 * u, 73, 11, paper)
            text(k, 92, 229, 31, paper, "sb")
        else:
            h = 177 // len(k)
            spine(k, 92, 57 + h * 0.47, h, paper)
    for i, t in enumerate(
        [
            "牛すじ煮",
            "刺身三点",
            "塩つくね",
            "砂 肝",
            "ねぎま",
            "厚焼玉子",
            "鳥の唐揚",
            "炙り〆鯖",
            "冷 奴",
            "鶏皮ぽん酢",
            "出汁茶漬",
            "名物もつ煮",
            "焼きおにぎり",
            "ししとう",
            "揚げ茄子",
            "串盛り",
        ]
    ):
        bg = ["#ede4d1", "#fffced", "#f3dba8", "#f6ebd0", "#ecdebd", "#f3e8d1"][i % 6]
        card("strip" + str(i), 72, 282, bg)
        text("本日限定" if i % 4 == 0 else "おすすめ", 36, 16, 13, vermilion, "b")
        h = min(49, 173 // len(t))
        spine(t, 36, 52, h)
        text(
            str([580, 950, 250, 170, 210, 480, 680, 690, 340, 390, 540, 520, 260, 190, 480, 890][i]) + "円",
            36,
            251,
            22,
            vermilion,
            "b",
            64,
        )
    for i, (name, col) in enumerate(
        zip(
            ["山霞", "白雨", "千鳥", "西之瀧", "松雪", "青葉", "火乃花", "天月"],
            [navy, "#f2d49c", paper, "#eadad0", "#dfd2ad", "#156654", ink, "#f8f4d9"],
        )
    ):
        card("sake" + str(i), 86, 122, col)
        cc = ink if i in [1, 2, 3, 4, 7] else paper
        text("純 米 吟 醸", 43, 12, 10, cc)
        spine(name, 40, 40, 34 if len(name) == 2 else 27, cc)
        rect(64, 89, 14, 22, vermilion)
    for key, heading, lines in [
        (
            "stand",
            "本日の肴",
            [
                "本まぐろ 中トロ  880",
                "海老のかき揚げ   580",
                "秋刀魚の塩焼き   680",
                "ねぎま  塩・たれ   210",
                "生ビール　　　   550",
            ],
        ),
        (
            "wall",
            "お 飲 み 物",
            [
                "生ビール　　　   550",
                "生レモンサワー   480",
                "ハイボール　　   460",
                "梅酒ロック　　   470",
                "ウーロン茶　　   290",
            ],
        ),
    ]:
        card(key, 260, 378, "#202b26")
        frame(7, 2, gold)
        text(heading, 130, 44, 35, "#ffe397", "sb")
        line(26, 83, 234, 83, 1, paper)
        for j, t in enumerate(lines):
            text(t, 130, 120 + 52 * j, 24, paper, "s", 221)
        text("西 口 や", 130, 355, 16, "#fbb697")
    card("open", 164, 74, "#f5d7a5")
    frame(4, 2, "#572e20")
    text("営業中", 82, 28, 32, ink, "sb")
    text("O P E N", 82, 58, 14, vermilion)
    for k in range(3):
        card("order" + str(k), 78, 130, paper)
        text(str(3 + k) + " 卓", 38, 17, 15, vermilion)
        for j in range(k + 2):
            text(["●  焼鳥  2", "  刺身  1", "  飲物  2", "  ご飯  1"][j], 38, 40 + 22 * j, 13, ink)
            line(6, 50 + 22 * j, 72, 50 + 22 * j, 1, "#bba890")
    sheet("izakaya", 1536)


def drugstore():
    yellow, red, blue, slate = "#ffe31d", "#ca1526", "#113681", "#30373f"
    card("mark", 224, 224, yellow)
    text("マ", 110, 103, 174, "#17243e")
    card("wall", 896, 216, "#e4eeee")
    for j in range(16):
        x = j * 58
        col = ["#83d6dc", "#ffcc68", "#ea6b95", "#52628e", "#f4de67", "#66b7a6", "#fc945f", "#f5f0df"][j % 8]
        y = 110 + 72 * sin(j * 1.21)
        d.polygon([(x - 54, y + 68), (x + 20, y - 66), (x + 68, y - 66), (x - 5, y + 68)], fill=col)
    rect(485, 64, 310, 93, "#fffdf6")
    text("Beauty & Health", 640, 99, 35, slate, "sb")
    text("毎日に、新しい彩りを。", 640, 135, 19, slate)
    card("billboard", 768, 230, "#fcf3db")
    for j, col in enumerate(["#e6bd69", "#2c6e88"]):
        x = j * 557
        rect(x, 0, 211, 230, col)
        for k in range(50):
            u, v = rng.integers(0, 212), rng.integers(0, 230)
            d.ellipse((x + u, v, x + u + 8, v + 8), outline="#f7f5c8", width=1)
        rect(x + 65, 31, 82, 162, "#f5f2e4")
        rect(x + 65, 49, 82, 14, "#d3a845")
        text(["麦", "生"][j], x + 106, 110, 52, slate, "sb")
        text("TOKYO", x + 106, 161, 16, "#665436")
    text("琥 珀 の 時 間", 384, 89, 44, "#a4351b", "sb")
    text("T O K Y O   B R E W", 384, 151, 27, ink, "sb")
    for i, title in enumerate(["カウンセリング化粧品", "ポイントサービス"]):
        card("sale" + str(i), 688, 134, yellow)
        rect(10, 10, 104, 114, "#fffdeb")
        text("マ", 62, 60, 74, slate)
        text(title, 294, 47, 35, slate, "b", 330)
        text("会員様  ポイント", 295, 94, 25, slate)
        text("10", 537, 63, 102, ink)
        text("倍", 635, 76, 49, ink)
    for i, t in enumerate(
        ["医薬品", "免税", "日用品", "化粧品", "お会計", "ヘアケア", "2F  化粧品", "人気商品"]
    ):
        col = [red, "#bd1722", blue, "#9c3763", slate, blue, ink, red][i]
        card("pop" + str(i), 224, 142, col)
        frame(5, 3, "#fff8df")
        text(t, 112, 50, 40, "#ffffff", "b", 192)
        text(
            [
                "MEDICINE",
                "TAX FREE",
                "DAILY USE",
                "COSMETICS",
                "CASHIER",
                "HAIR CARE",
                "STAIRS   ↗",
                "PICK UP",
            ][i],
            112,
            104,
            23,
            yellow,
            "b",
            200,
        )
    for i, txt in enumerate(
        ["しっとり", "美白ケア", "元気習慣", "新発売", "ポイント", "特価品", "うるおい", "目もとに"]
    ):
        col = ["#236896", "#bd668c", "#244576", "#b3332b"][i % 4]
        card("poster" + str(i), 156, 234, "#fffcec")
        rect(0, 0, 156, 61, col)
        text(txt, 78, 30, 28, "#ffffff")
        circle(78, 128, 62, ["#bfdfec", "#fdd6d4", "#ffdf46", "#e8dda8"][i % 4])
        for j in range(2):
            u = j * 45 + 37
            v = 83 + 19 * j
            rect(u + 5, v, 25, 20, col)
            rect(u, v + 17, 36, 165 - v, "#fffffe")
            rect(u, v + 44, 36, 16, col)
            text("MK", u + 18, v + 30, 12, slate)
        text(["保湿美容液", "薬用化粧水", "大容量", "数量限定"][i % 4], 78, 208, 24, col)
    palette = [
        "#486d99",
        "#eea891",
        "#7fae9d",
        "#bccfd6",
        "#932e45",
        "#f6cc48",
        "#5571b0",
        "#f4b7ca",
        "#5c857a",
        "#804433",
        "#dfaf73",
        "#8559a1",
        "#b7e9e3",
        "#476691",
        "#e96b51",
        "#ffd4ae",
        "#d9422b",
        "#1f6554",
        "#443579",
        "#d67d58",
        "#3381ae",
        "#c73766",
        "#72a539",
        "#526b88",
    ]
    # The catalogue is fictional. Neighbouring facings of a single item
    # share its name, content, family and ticket; the next shelf has another range.
    series = [
        (
            "MOIST",
            "#eff7f9",
            ["化粧水", "乳液", "白肌水", "美容液", "導入液", "ミスト"],
            ["180ml", "140ml", "200ml", "50ml", "80ml", "150ml"],
        ),
        (
            "BOTANICA",
            "#e9ebdc",
            ["シャンプー", "コンディショナー", "泡洗顔", "ヘアミルク", "ハンドソープ", "毛先ケア"],
            ["400ml", "400ml", "180ml", "120ml", "240ml", "100ml"],
        ),
        (
            "VITA",
            "#fff5c9",
            ["ビタミン", "鉄分", "亜鉛", "葉酸", "カルシウム", "ルテイン"],
            ["60粒", "30粒", "60粒", "30粒", "60粒", "30粒"],
        ),
        (
            "CLEAR",
            "#ecf4fb",
            ["歯みがき", "ミント", "白い歯", "くちもと", "うがい", "歯周ケア"],
            ["120g", "130g", "90g", "110g", "150ml", "100g"],
        ),
        (
            "Lumière",
            "#fff4fa",
            ["UVカット", "保湿", "目もと", "ハンドケア", "ナイト", "リップ"],
            ["50g", "80g", "20g", "70g", "60g", "5g"],
        ),
        (
            "和くらし",
            "#fff2d5",
            ["のど飴", "生姜湯", "和漢茶", "入浴剤", "柚子湯", "薬草湯"],
            ["90g", "10包", "12包", "8包", "6包", "10包"],
        ),
    ]
    for n, (brand, pale, names, sizes) in enumerate(series):
        for i, (t, unit) in enumerate(zip(names, sizes)):
            j = n * 6 + i
            c = palette[(j * 7 + n * 3) % len(palette)]
            bright = (i + n) % 3 != 1
            fg = ink if bright else "#fffde9"
            card("sku" + str(j), 112, 158, pale if bright else c)
            if n in (1, 5):
                rect(0, 0, 112, 17, c)
                rect(0, 138, 112, 20, c)
                for k in range(5):
                    px, py = 10 + k * 22, 33 + 14 * sin(k * 2)
                    d.ellipse((px - 10, py - 7, px + 10, py + 5), fill=c if bright else pale)
                    line(px - 3, py + 10, px + 7, py - 2, 1, gold)
                text(brand, 56, 66, 15, fg, "sb", 100)
                text(t, 56, 95, 24, fg, "sb", 101)
                text(unit, 56, 124, 12, fg)
            elif n in (0, 4):
                frame(4, 1, "#c5ad73")
                text(brand, 56, 25, 16, fg, "sb", 95)
                line(27, 41, 85, 41, 2, "#c1aa6e")
                if i < 3:
                    spine(t, 56, 58, 18, fg)
                else:
                    text(t, 56, 71, 23, fg, "b", 100)
                d.polygon([(0, 118), (112, 92), (112, 130), (0, 147)], fill=c if bright else pale)
                text(["LIGHT", "RICH", "PURE"][i % 3], 56, 120, 13, "#fffefd" if bright else c)
                text(unit, 56, 141, 10, fg)
            else:
                circle(56, 68, 46, c if bright else "#fbda65")
                circle(56, 68, 41, pale)
                text(brand, 56, 14, 17, fg)
                text(t, 56, 64, 26, ink, "b", 98)
                text("EX" if i % 2 else "+", 56, 91, 22, c)
                rect(0, 112, 112, 28, c if bright else pale)
                text(unit, 56, 126, 17, ink)
                text("DAILY  /  " + str(i + 1), 56, 148, 11, fg)
            card("price" + str(j), 112, 51, "#fff9d7" if j % 3 else yellow)
            text(t + "  " + unit, 56, 10, 13, ink, "b", 105)
            val = [780, 540, 680, 280, 650, 198][n] + [0, 100, 200, 60, 400, 20][i]
            text("¥ " + format(val, ","), 56, 33, 24, red)
        # Folded cartons have a small ingredient panel and a fictional
        # barcode. Do not flatten this print onto the free space beside a box.
        card("side" + str(n), 70, 126, pale)
        text(brand,35,13,10,ink,"b",63)
        for line_no in range(10):
            line(6,26+line_no*5,59 if line_no%4 else 42,26+line_no*5,1,"#666660")
        rect(4,83,62,35,"#fffdf3")
        for x0 in range(7,63,3):
            line(x0,88,x0,110 if x0%2 else 114,1+((x0+n)%5==2),ink)
    card("receipt",160,80,slate)
    text("お会計",80,19,20,"#fffbd5","b",120)
    text("0  円",108,55,29,"#ecf9d5")
    card("basket",192,70,yellow)
    text("お買い物かご",96,24,24,ink,"b",177)
    text("SHOPPING BASKETS",96,51,12,ink,"b",164)
    sheet("drug", 1536)


class Outline(BasePen):
    """Flatten Noto outlines at authoring time. Material and bevel stay editable."""

    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.paths = []

    def _moveTo(self, p):
        self.paths.append([p])

    def _lineTo(self, p):
        self.paths[-1].append(p)

    def _curveToOne(self, a, b, c):
        x = self._getCurrentPoint()
        for j in range(1, 5):
            t = j / 4
            self._lineTo(
                tuple(
                    round(
                        x[k] * (1 - t) ** 3
                        + 3 * a[k] * t * (1 - t) ** 2
                        + 3 * b[k] * t * t * (1 - t)
                        + c[k] * t**3,
                        3,
                    )
                    for k in (0, 1)
                )
            )

    def _closePath(self):
        pts = self.paths[-1]
        if pts[-1] == pts[0]:
            pts.pop()


cafe_sign = "GLOBAL RING CAFÉ"


def channel_face(outlines):
    """High resolution coverage of the same paths extruded in Blender.
    The frame is padded on all sides for trilinear filtering at street scale.
    """
    from PIL import ImageChops

    width, height, padding, ss = 1536, 144, 16, 4
    size = ((width + 2 * padding) * ss, (height + 2 * padding) * ss)
    mask = Image.new("1", size)
    points = [y for k in cafe_sign for path in outlines[k][1] for x, y in path]
    sx = width / sum(outlines[k][0] for k in cafe_sign)
    sy = height / (max(points) - min(points))
    left = padding
    for k in cafe_sign:
        advance, paths = outlines[k]
        for path in paths:
            polygon = Image.new("1", size)
            coords = [
                (round(ss * (left + x * sx)), round(ss * (padding + (max(points) - y) * sy))) for x, y in path
            ]
            ImageDraw.Draw(polygon).polygon(coords, fill=1)
            mask = ImageChops.logical_xor(mask, polygon)
        left += advance * sx
    size = tuple(i // ss for i in size)
    face = Image.new("RGB", size, "white")
    face.putalpha(mask.convert("L").resize(size, Image.Resampling.BOX))
    face.save(out / "diffuser.png")
    (out / "diffuser.json").write_text(json.dumps([cafe_sign, size[0] / width, size[1] / height]))


def letters(lines=None, *, filename="type.json"):
    glyphData = {}
    for style, line in lines or [("sb", "西口や"), ("b", "マツモトキヨシmatsukiyo"), ("", cafe_sign)]:
        tt = TTFont(path(style), fontNumber=0)
        glyphs = tt.getGlyphSet()
        for k in sorted(set(line)):
            # One weight per code point within a single exported font sheet.
            if k in glyphData:
                raise ValueError(f"Repeated glyph {k!r} would override a previous typeface")
            key = tt.getBestCmap()[ord(k)]
            pen = Outline(glyphs)
            glyphs[key].draw(pen)
            glyphData[k] = (tt["hmtx"][key][0], pen.paths)
        tt.close()
    (out / filename).write_text(json.dumps(glyphData, ensure_ascii=False))
    if lines is None:
        channel_face(glyphData)


if __name__ == "__main__":
    surface()
    cafe()
    pub()
    drugstore()
    letters()
