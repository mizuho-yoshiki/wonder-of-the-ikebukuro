"""Printed matter drawn for the second café. Source photos are never inputs."""

from math import cos, pi, sin
from random import Random
import numpy as np
from PIL import Image
import artwork as a
from artwork import card, circle, frame, line, rect, text

ivory = "#fff4da"
gilt = "#d9ad6b"
chalk = "#f6f3e7"
navy = "#19262f"
tea = "#32615b"
r = Random(715)


def menu(i):
    # Three adjoining slate-black panels, with little recipes and the
    # hand-drawn diagrams of a festival stall. Not present-day prices.
    card("menu" + str(i), 816, 216, "#192631")
    k = 0
    while k < 950:
        x, y = r.randint(2, 812), r.randint(1, 214)
        line(x, y, x + r.randint(1, 9), y - 1, 1, r.choice(["#2d3942", "#233643", "#121f27"]))
        k += 1
    frame(7, 1, "#8f9fa2")
    rows = [
        [
            ("ESPRESSO", "エスプレッソ"),
            ("CAFÉ LATTE", "カフェラテ"),
            ("MILK TEA", "ミルクティー"),
            ("ASIAN TEA", "アジアンティー"),
        ],
        [
            ("TOAST", "ベーコンエッグ"),
            ("SANDWICH", "たまごサンド"),
            ("HOT DOG", "ホットドッグ"),
            ("PANCAKE", "パンケーキ"),
        ],
        [
            ("DRAFT", "生ビール"),
            ("SOFT SERVE", "ソフトクリーム"),
            ("SODA", "シトラスソーダ"),
            ("NUTS", "量り売りナッツ"),
        ],
    ]
    for j, (title, jp) in enumerate(rows[i]):
        x = 102 + j * 203
        n = 4 * i + j
        text(title, x, 34, 23, ivory if j % 2 else chalk, "sb", 165)
        text(jp, x, 185, 15, "#cddce0", "b", 152)
        if j:
            for t in range(20, 194, 9):
                line(x - 103, t, x - 103, t + 2, 2, "#7f989f")
        a.d.ellipse((x - 61, 148, x + 55, 158), fill="#445967")
        if n in (0, 1):
            a.d.ellipse((x + 29, 95, x + 60, 130), outline=chalk, width=6)
            a.d.rounded_rectangle((x - 45, 91, x + 44, 149), radius=24, fill=ivory)
            for y, w, h, col in [(93, 45, 15, chalk), (93, 37, 12, "#873e24"), (93, 32, 10, "#c9824a")]:
                a.d.ellipse((x - w, y - h, x + w, y + h), fill=col)
            if n:
                for k in range(5):
                    a.d.ellipse((x - 18 + 3 * k, 86 + k * 3, x + 18 - k * 3, 92 + k * 3), fill=ivory)
            for b in [-15, 0, 15]:
                a.d.line([(x + b + 4 * sin(t * 0.24), 53 + t) for t in range(19)], fill=chalk, width=2)
        elif n in (2, 3, 8, 10):
            col, edge = {
                2: ("#d9996d", "#ffeece"),
                3: ("#cd6381", "#f5deb6"),
                8: ("#f2ae2e", ivory),
                10: ("#68bfa4", "#d3e884"),
            }[n]
            if n == 8:
                a.d.rounded_rectangle((x + 19, 88, x + 50, 137), radius=12, outline=ivory, width=5)
            else:
                line(x + 6, 92, x + 24, 49, 4, "#ef7967")
            a.d.polygon(
                [(x - 36, 72), (x + 36, 72), (x + 26, 151), (x - 26, 151)], fill=col, outline=chalk, width=3
            )
            for k in range(5):
                circle(x - 27 + k * 13, 74 - k % 2 * 3, 10, edge)
            if n == 10:
                circle(x - 25, 76, 21, ivory)
                circle(x - 25, 76, 17, "#e8c152")
            for k in range(10):
                circle(x + r.randint(-19, 19), r.randint(98, 142), r.randint(1, 4), edge)
            line(x - 25, 87, x - 19, 136, 3, ivory)
        elif n in (4, 5, 6, 7):
            a.d.ellipse((x - 77, 101, x + 77, 154), fill="#7199a7", outline=chalk, width=3)
            a.d.ellipse((x - 65, 104, x + 65, 147), outline=chalk, width=1)
            if n == 6:
                for j1, col in enumerate(["#da8644", "#74a84f", "#ab3728", "#ffba60"]):
                    line(x - 47, 110 + 8 * j1, x + 52, 80 + 8 * j1, 24 if j1 % 2 else 18, col)
                a.d.line(
                    [(x - 44 + k * 7, 119 - k * 2 + 4 * sin(2 * k)) for k in range(14)],
                    fill="#ffe45d",
                    width=4,
                )
            else:
                for q, col in enumerate(["#c77936", "#ffcd73", "#72a448", "#d85a42", "#efc08a", "#ffdd91"]):
                    if n == 7:
                        a.d.ellipse(
                            (x - 46, 102 - 8 * q, x + 46, 136 - 8 * q),
                            fill=col if q < 2 else "#efae57",
                            outline="#ffce79",
                            width=3,
                        )
                    else:
                        y = 105 - q * 7
                        a.d.polygon(
                            [(x - 46, y), (x + 18, y - 9), (x + 49, y + 13), (x - 23, y + 23)],
                            fill=col,
                            outline=ivory,
                        )
                if n == 4:
                    a.d.ellipse((x - 27, 72, x + 27, 89), fill=ivory)
                    circle(x + 4, 79, 9, "#e49028")
                if n == 7:
                    for dx, dy in [(-15, 68), (13, 69), (3, 57)]:
                        circle(x + dx, dy, 9, "#ce4343")
        elif n == 9:
            a.d.polygon([(x - 27, 96), (x + 28, 96), (x, 159)], fill="#ca803c", outline=ivory, width=2)
            for t in range(6):
                a.d.ellipse(
                    (x - 37 + t * 6, 86 - 8 * t, x + 35 - t * 4, 111 - 9 * t),
                    fill=ivory,
                    outline="#d2af86",
                    width=2,
                )
        else:
            for k in range(35):
                xx, yy = x + r.gauss(0, 21), 116 - r.random() * 29
                a.d.ellipse(
                    (xx - 7, yy - 10, xx + 7, yy + 6),
                    fill=r.choice(["#9f5232", "#e3a754", "#ffde94", "#853445"]),
                    outline=ivory,
                )
            a.d.pieslice((x - 54, 69, x + 54, 151), 0, 180, fill=tea, outline=ivory, width=3)
        # A continuous chalkboard across the counter, with hand-lettered
        # speech balloons, little route markings and unlike panel layouts.
        pen = Random(247 + n)
        edge = "#b8cbd4" if n % 3 else "#e7bb7b"
        if i == 1:
            # Wrap the title in a sketched callout, or a curved underline.
            if j in (0, 2):
                pts = []
                for k in range(39):
                    ang = k * pi / 19
                    r0 = 1 + 0.043 * cos(13 * ang) + pen.uniform(-0.01, 0.01)
                    pts.append((x + (58 + j * 7) * cos(ang) * r0, 34 + 20 * sin(ang) * r0))
                a.d.line(pts, fill=chalk, width=2)
                a.d.line([(x - 40, 49), (x - 55, 61), (x - 23, 52)], fill=chalk, width=2)
            else:
                a.d.line(
                    [(x - 70 + 5 * u, 50 - 3 * sin(pi * u / 30) + pen.uniform(-0.8, 0.8)) for u in range(29)],
                    fill=edge,
                    width=2,
                )
        for off in [-1, 1]:
            x0 = x + off * (75 if n not in (4, 5, 6, 7) else 81)
            if (n + off) % 3 == 0:
                # A drawn arrow from the name to the illustration.
                a.d.line(
                    [(x0 - off * 15, 54), (x0, 62), (x0 + off * 5, 75), (x0, 85), (x0 - off * 8, 91)],
                    fill=chalk,
                    width=2,
                )
                a.d.line([(x0 - off * 8, 80), (x0 - off * 8, 91), (x0 + off * 3, 91)], fill=chalk, width=2)
            else:
                for t in (-1, 0, 1):
                    line(x0, 96 + 9 * t, x0 + off * pen.randint(7, 14), 96 + 15 * t, pen.choice((2, 3)), edge)
            for sx, sy, sz in [(x0 + off * 6, pen.randint(32, 51), 5), (x0, pen.randint(160, 172), 4)]:
                for dx, dy in ((0, sz + 2), (sz, 0)):
                    line(sx - dx, sy - dy, sx + dx, sy + dy, 2, ivory)
        # Tilt only the illustration and header. Baseline Japanese names
        # remain readable on the low-resolution phone menu.
        tilt = [4, -2, 2, -4, 6, -4, 5, -6, -3, 5, -5, 3][n]
        region = (x - 94, 9, x + 94, 170)
        patch = a.a.crop(region)
        a.a.paste(patch.rotate(tilt, Image.Resampling.BICUBIC, fillcolor="#192631"), region)
    # Uneven sweeps of chalk and a small amount of missing pigment on
    # broad strokes. All graphics are original. No scan of the source menu.
    img = np.array(a.a).astype("float32")
    rng = np.random.default_rng(i)
    y, x = np.indices(img.shape[:2])
    weight = np.clip((img[..., 1] - 70) / 135, 0, 1)
    scuff = np.sin(x * 0.47 - y * 2.5 + np.sin(x * 0.065) * 1.7)
    noise = rng.normal(0, 0.034, weight.shape) + scuff * 0.044
    pigment = (0.78 + rng.uniform(-0.13, 0.13, weight.shape)) * (rng.random(weight.shape) < 0.049)
    factor = 1 + noise + weight * (0.044 - pigment)
    a.images["menu" + str(i)] = Image.fromarray(np.clip(img * factor[..., None], 0, 255).astype("uint8"))


def drinks():
    for i, (name, col, band) in enumerate(
        [
            ("PARK", "#70b8cf", "#1e4464"),
            ("YUZU", "#f2c658", "#a05530"),
            ("LAGER", "#eee0c6", "#315349"),
            ("APPLE", "#eaeebc", "#b43930"),
            ("WATER", "#d1e9ee", "#2b6d99"),
            ("MAPLE", "#f6e5d4", "#995a35"),
            ("VANILLA", "#fff2d2", "#713422"),
            ("LIME", "#c5e299", "#386349"),
        ]
    ):
        card("drink" + str(i), 144, 112, col)
        frame(4, 2, band)
        frame(8, 1, band)
        circle(72, 45, 29, band)
        circle(72, 45, 25, ivory)
        for j in (0, 1, 2):
            a.d.ellipse((50 + j * 4, 32 + j * 3, 94 - j * 4, 58 - j * 3), outline=band, width=2)
        text(name, 72, 86, 19, band, "sb", 108)
        for j in (28, 116):
            circle(j, 42, 7, band)
            circle(j, 42, 4, ivory)
    for i, (name, jp) in enumerate(
        [
            ("Cashew Nuts", "カシューナッツ"),
            ("Dried Fruits", "ドライフルーツ"),
            ("Banana Chips", "バナナチップ"),
            ("Almonds", "アーモンド"),
        ]
    ):
        card("nut" + str(i), 192, 192, "#2d1e20")
        for t in (6, 10):
            a.d.ellipse((t, t, 191 - t, 191 - t), outline="#d2b487", width=1)
        text("Select by Weight", 96, 46, 12, "#d7b48c", "s")
        text(name, 96, 85, 23, ivory, "sb", 161)
        line(40, 108, 152, 108, 1, gilt)
        text(jp, 96, 128, 15, ivory, "b", 148)
        text("G  R  C", 96, 153, 12, gilt, "s")
    card("how", 304, 422, "#fff0ce")
    frame(9, 2, "#634332")
    text("Customize It Yourself", 152, 46, 22, "#473125", "sb", 260)
    line(27, 78, 277, 78, 2, "#916541")
    text("ナッツの量り売り", 152, 110, 25, "#4a3021")
    text("お好みの量をお選びください", 152, 146, 15, "#654e38")
    text("HOW TO BUY", 152, 195, 22, tea, "sb")
    for j, (title, en) in enumerate(
        [
            ("カップを選ぶ", "Choose a cup"),
            ("ハンドルを回す", "Turn the handle"),
            ("レジで計量・会計", "Take it to the register"),
        ]
    ):
        y = 241 + j * 60
        circle(52, y, 20, tea)
        text("0" + str(j + 1), 52, y, 16, ivory)
        text(title, 167, y - 9, 19, "#39281f", "b", 171)
        text(en, 167, y + 14, 14, tea, "s")


def counter_signs():
    card("pass", 256, 66, "#16171b")
    text("SOFT SERVE", 128, 34, 30, ivory, "sb")
    card("access", 128, 128, "#fff1d8")
    text("i", 64, 62, 108, navy, "sb")
    # A seasonal counter card, deliberately no price or current offer.
    card("smallCone", 116, 176, "#c2e1eb")
    circle(57, 76, 47, "#99c9de")
    a.d.polygon([(31, 83), (85, 83), (58, 133)], fill="#d4984a", outline=navy, width=1)
    for j in range(7):
        a.d.ellipse(
            (23 + 4 * j, 65 - j * 7, 93 - 5 * j, 92 - j * 8), fill="#fffdef", outline="#e0c49a", width=2
        )
    text("SOFT SERVE", 58, 150, 16, navy, "b", 108)
    # An original illustrated version of the photographed sandwich board.
    card("board", 336, 492, "#fffdf8")
    rect(0, 0, 63, 492, "#211c1d")
    a.d.polygon(
        [
            (0, 0),
            (63, 0),
            (52, 67),
            (41, 110),
            (39, 249),
            (56, 456),
            (62, 492),
            (0, 492),
            (0, 453),
            (28, 321),
            (33, 118),
            (26, 66),
        ],
        fill="#ddad64",
    )
    for j in range(3):
        line(14 + j * 15, 0, 31 + j * 3, 111, 3, "#fceab8")
        line(34 + j * 3, 344, 14 + j * 15, 492, 2, "#ffe9bf")
    rect(0, 70, 63, 122, "#312729")
    for i, t in enumerate(["ハムと", "チーズ", "HAM &", "CHEESE"]):
        text(t, 31, 91 + 25 * i, 16, ivory, "b", 59)
    text("PREMIUM TAKASUI SANDWICH", 198, 22, 19, navy, "b", 244)
    for j in range(2):
        x = 135 + 127 * j
        rect(x - 59, 43, 118, 102, "#e4ded1")
        a.d.ellipse((x - 56, 69, x + 55, 137), fill="#283740")
        for i in (0, 1):
            u = x + i * 40 - 23
            for k, c in enumerate(
                [
                    "#d59c50",
                    "#f5eacb",
                    "#f6c647" if j else "#407125",
                    "#ffda5a" if j else "#723b29",
                    "#f9e8c9",
                ]
            ):
                y = 64 + 6 * k + 4 * i
                a.d.polygon(
                    [(u - 26, y + 27), (u - 5, y), (u + 32, y + 9), (u + 6, y + 36)],
                    fill=c,
                    outline="#b69c71",
                )
            for t in range(11):
                circle(
                    u + r.randint(-15, 5),
                    y + 4 + r.randrange(18, 30),
                    2,
                    r.choice(["#f2bc48", "#f6de84"] if j else ["#799035", "#49782d"]),
                )
        text(["ローストビーフ", "たっぷりたまご"][j], x, 156, 12, navy, "b", 104)
    text("BOUQUET TORTILLA", 198, 188, 17, navy, "b", 235)
    rect(77, 208, 244, 96, "#e6e8e1")
    for j in range(3):
        x = 119 + j * 80
        a.d.polygon(
            [(x - 25, 234), (x + 26, 236), (x + 6, 298), (x - 4, 298)], fill="#fff7e7", outline="#9d8564"
        )
        for t in range(32):
            circle(
                x + r.randint(-18, 18),
                r.randint(221, 239),
                r.randint(3, 8),
                r.choice(["#d88d52", tea, "#96aa3e", "#f6d79d"]),
            )
    text("SALAD  ＆  DOLCE", 198, 321, 17, navy)
    for j in range(3):
        x = 113 + j * 83
        rect(x - 35, 342, 73, 71, "#e5e0d6")
        circle(x, 378, 31, "#224456")
        if j == 0:
            for t in range(41):
                circle(
                    x + r.randint(-16, 16),
                    r.randint(360, 397),
                    5,
                    r.choice(["#fb9c65", "#539151", "#a8c367", ivory]),
                )
        elif j == 1:
            circle(x, 378, 22, "#bd7842")
            circle(x, 375, 20, "#794229")
        else:
            a.a.paste(a.images["smallCone"].resize((43, 66), Image.Resampling.LANCZOS), (x - 22, 343))
    line(77, 430, 318, 430, 2, tea)
    text("GLOBAL RING CAFÉ", 198, 452, 19, navy, "sb", 226)
    text("IKEBUKURO WEST GATE PARK", 198, 474, 12, tea, "b")


def graphics():
    for i in range(3):
        menu(i)
    for i in range(3, 7):
        a.images.pop("bean" + str(i))
    drinks()
    counter_signs()
    for key, word in [("pickup", "PICK UP"), ("orderhere", "ORDER")]:
        card(key, 372, 98, navy)
        frame(4, 2, "#637475")
        text(word, 186, 49, 60, chalk, "b", 291)
    card("pos", 224, 156, navy)
    text("GLOBAL RING", 112, 42, 25, ivory, "sb")
    text("C A F É", 112, 76, 19, gilt, "s")
    line(38, 101, 186, 101, 1, gilt)
    text("いらっしゃいませ", 112, 126, 17, chalk)
    card("pay", 120, 162, "#1e373b")
    text("タッチ決済", 60, 28, 16, chalk)
    for j in range(3):
        a.d.arc((31 - 10 * j, 55 - 9 * j, 66 + 10 * j, 98 + 9 * j), -55, 55, fill=chalk, width=4)
    text("IC  /  CARD", 60, 133, 16, ivory)
    card("qr", 150, 210, "#fff7e7")
    text("GLOBAL RING", 75, 27, 16, navy, "sb")
    text("C A F É", 75, 50, 13, tea, "s")
    circle(75, 112, 38, tea)
    for n in range(3):
        a.d.ellipse((43 + n * 5, 94 + n * 4, 107 - n * 5, 130 - n * 4), outline=ivory, width=2)
    text("ご注文はこちら", 75, 176, 16, navy)
    card("machine", 198, 230, "#233233")
    text("C O F F E E", 99, 29, 17, ivory, "sb")
    for j in range(6):
        x = 38 + 61 * (j % 3)
        y = 75 + 73 * (j // 3)
        a.d.rounded_rectangle((x - 25, y - 25, x + 25, y + 30), radius=7, fill="#40585b")
        a.d.arc((x - 3, y - 4, x + 18, y + 7), -100, 100, fill=ivory, width=3)
        a.d.pieslice((x - 13, y - 14, x + 13, y + 12), 0, 180, fill=ivory)
        line(x - 13, y + 12, x + 13, y + 12, 2, ivory)
        rect(x - 14, y + 20, 27, 2, gilt)
    card("oven", 180, 64, "#0e1717")
    text("180 °C", 90, 32, 40, "#f89b47")
    card("tare", 152, 64, "#152021")
    text("0.0   g", 76, 31, 31, "#c4db91")
    card("map", 198, 268, "#eae1bf")
    text("池袋西口 散策マップ", 99, 24, 16, navy, "b", 178)
    for i in range(8):
        for j in range(5):
            rect(11 + 36 * j, 44 + 26 * i, 31, 21, r.choice(["#e5c598", "#d1a982", "#ba9779", "#e2ccaa"]))
    line(137, 43, 137, 252, 11, "#607278")
    line(10, 158, 139, 172, 7, "#faf5d3")
    rect(55, 148, 39, 39, "#648f65")
    circle(75, 167, 10, ivory)
    text("P", 75, 167, 12, tea)
    card("tour", 268, 220, "#f6f3ee")
    rect(3, 3, 262, 24, "#211f20")
    text("i", 134, 15, 22, ivory, "b")
    rect(1, 33, 266, 141, "#291e14")
    rect(9, 38, 250, 126, "#4698be")
    rect(9, 105, 250, 59, "#1b4976")
    for j in range(68):
        x = r.randrange(10, 243)
        y = r.randrange(109, 161)
        line(x, y, x + r.randrange(4, 16), y, 1, "#56a3bf")
    for j in range(8):
        circle(19 + j * 12, 102 - r.randrange(2, 11), 12, "#2f4832" if j % 2 else "#476c4c")
    circle(201, 57, 12, ivory)
    text("TOKYO", 133, 83, 28, ivory, "sb", 130)
    rect(0, 186, 99, 34, "#b13225")
    text("東京観光案内", 48, 202, 14, ivory, "b")
    text("INFORMATION", 181, 202, 15, navy, "b")
    card("infoDesk", 76, 110, "#195480")
    circle(38, 34, 28, ivory)
    circle(38, 34, 25, "#195480")
    text("i", 38, 34, 44, ivory, "sb")
    text("東京観光案内", 38, 80, 12, ivory, "b", 74)
    text("Information", 38, 96, 10, ivory, "b", 74)
    for i in range(6):
        card(
            "guide" + str(i), 124, 222, ["#323e77", "#db453c", "#207386", "#ecab48", "#467459", "#a84779"][i]
        )
        text(["TOKYO", "としま", "池袋", "豊島区", "PARK", "ART"][i], 62, 33, 27, ivory, "b", 111)
        line(11, 60, 113, 60, 2, ivory)
        if i in (0, 2):
            for j in range(16):
                x = 9 + 7 * j
                rect(x, 184 - r.randrange(17, 83), 6, 100, "#253953")
            circle(94, 91, 19, ivory)
        elif i == 1:
            for j in range(13):
                x, y = r.randrange(12, 115), r.randrange(86, 162)
                for k in range(5):
                    circle(x + 9 * cos(k * 1.257), y + 9 * sin(k * 1.257), 6, "#f4d6d2")
                circle(x, y, 5, gilt)
        elif i == 4:
            for x in (20, 54, 99):
                rect(x, 107, 6, 79, "#4e351e")
                for k in range(7):
                    circle(
                        x + 19 * cos(2.4 * k),
                        106 + 22 * sin(2.4 * k),
                        18,
                        ["#226241", "#83b844", "#497532"][k % 3],
                    )
            a.d.ellipse((4, 127, 119, 159), outline=ivory, width=6)
        elif i == 3:
            a.d.polygon([(14, 170), (64, 71), (114, 170)], fill="#2d5365")
            for k in range(7):
                line(19 + k * 6, 166 - k * 12, 109 - k * 6, 166 - k * 12, 2, ivory)
        else:
            for k in range(7):
                a.d.arc(
                    (16 + k * 4, 73 + k * 5, 103 - k * 4, 169 - k * 5),
                    20 + 35 * k,
                    320 + 35 * k,
                    fill=ivory,
                    width=3,
                )
        rect(0, 183, 124, 39, "#fcf6ed")
        text(
            ["CITY GUIDE", "イベント", "まち歩き", "劇場案内", "西口公園", "美術館"][i],
            62,
            202,
            15,
            navy,
            "b",
            110,
        )
    # Keep the type at the checkout and nut labels sharp. The smaller
    # leaflets, neck labels and far wall use fewer texels on the same sheet.
    for name, img in list(a.images.items()):
        if name.startswith(("program", "guide", "drink", "bean", "qr", "map")) or name == "screen":
            a.images[name] = img.resize(
                (round(img.width * 0.82), round(img.height * 0.82)), Image.Resampling.LANCZOS
            )


def cloth():
    # Blue windowpane plaid; damp out the fine weave as it enters the mip chain.
    n = 256
    weave = np.zeros((n, n, 3)) + [71, 151, 194]
    for axis in [weave, weave.transpose((1, 0, 2))]:
        for i in range(0, n, 64):
            axis[i : i + 17] *= (0.29, 0.31, 0.52)
            axis[i + 20 : i + 22] = [141, 203, 220]
            axis[i + 24 : i + 29] *= (0.49, 0.56, 0.73)
            axis[i + 44 : i + 48] *= (0.25, 0.26, 0.37)
            axis[i + 52 : i + 54] = [129, 183, 194]
    weave += np.random.default_rng(26).normal(0, 6, (n, n, 1))
    weave[::2] *= 0.88
    weave[:, ::2] *= 0.94
    Image.fromarray(np.clip(weave, 0, 255).astype("uint8")).save(a.out / "twill.jpg", quality=90, optimize=True)
    # A fine, pale veneer for the bookshelves. Keep the old model's textures untouched.
    with Image.open(a.out / "grain.jpg") as src:
        veneer = np.asarray(src, dtype=float) * 0.65 + 84.0
    Image.fromarray(np.clip(veneer, 0, 255).astype("uint8")).save(a.out / "grain.jpg", quality=86, optimize=True)


if __name__ == "__main__":
    a.out = a.out / "counter"
    a.out.mkdir(parents=True, exist_ok=True)
    a.surface()
    cloth()
    a.cafe(graphics)
    a.letters()
