"""Painted counter menus and yellow strip lettering, Oura building.

Only signs and illustrated printed matter. Stools, jugs, bicycle, racks,
cabinet trim and the individual ticket keys are modelled in oura.py.
"""

from math import sin, cos, pi
from random import Random
from PIL import Image, ImageDraw
import artwork as art
from artwork import card, text, line, rect, frame, circle

yellow = "#ffc835"
brown = "#37211c"
scarlet = "#be3524"
cream = "#ffefd1"


def fascia():
    # Pen widths vary along a stroke. Draw the narrow diagonal band and the
    # west return from the same original lettering rather than squeezing type.
    card("curry", 520, 154, yellow)
    p = Image.new("RGB", (1560, 462), yellow)
    d = ImageDraw.Draw(p)

    def stroke(points):
        for (x, y, r), (a, b, s) in zip(points, points[1:]):
            for j in range(51):
                t = j / 50
                u, v, l = x + (a - x) * t, y + (b - y) * t, r + (s - r) * t
                d.ellipse([(u - l) * 3, (v - l) * 3, (u + l) * 3, (v + l) * 3], fill=brown)

    # カレー
    stroke([(72, 74, 1), (79, 75, 5), (120, 56, 6), (126, 60, 4), (119, 96, 5), (112, 110, 6), (101, 100, 1)])
    stroke([(106, 37, 1), (110, 43, 6), (104, 65, 6), (94, 86, 4), (72, 110, 1)])
    stroke([(159, 44, 1), (166, 51, 7), (160, 92, 6), (163, 101, 7), (176, 98, 4), (216, 66, 1)])
    stroke([(224, 78, 1), (231, 78, 5), (253, 74, 6), (263, 76, 2)])
    # の
    stroke(
        [
            (278, 98, 1),
            (307, 71, 5),
            (313, 61, 4),
            (303, 58, 4),
            (290, 65, 4),
            (280, 80, 5),
            (282, 91, 5),
            (289, 90, 4),
            (304, 72, 3),
        ]
    )
    stroke([(296, 61, 1), (312, 56, 4), (324, 61, 5), (330, 73, 5), (327, 85, 4), (310, 100, 1)])
    # 家
    stroke([(387, 24, 2), (390, 31, 8), (399, 31, 1)])
    stroke([(366, 46, 1), (352, 61, 5), (350, 58, 3)])
    stroke([(366, 46, 4), (402, 40, 4), (433, 36, 6), (418, 50, 1)])
    stroke([(370, 64, 3), (414, 56, 5), (419, 59, 1)])
    stroke([(393, 63, 4), (355, 84, 1)])
    stroke([(382, 70, 2), (395, 81, 6), (401, 97, 5), (398, 115, 6), (393, 126, 5), (380, 116, 1)])
    stroke([(387, 80, 4), (355, 102, 1)])
    stroke([(398, 91, 5), (356, 122, 1)])
    stroke([(425, 67, 5), (399, 85, 2)])
    stroke([(404, 84, 4), (430, 102, 6), (450, 105, 1)])
    art.a.paste(p.resize((520, 154), Image.Resampling.LANCZOS))
    frame(3, 4, brown)
    frame(11, 2, brown)


def plate(x, y, r, kind, rand):
    # Each dish has a pale rim, dark roux, short-grain rice and a distinct
    # topping silhouette. Divide the cutlet before laying it on the rice.
    def oval(u, v, w, h, c):
        art.d.ellipse((x + (u - w) * r, y + (v - h) * r, x + (u + w) * r, y + (v + h) * r), fill=c)

    oval(0, 0.06, 1, 0.797, "#98602c")
    oval(0, 0, 1, 0.778, "#fffbec")
    oval(-0.014, -0.016, 0.902, 0.702, "#d7b78a")
    oval(0, -0.027, 0.86, 0.679, "#fbf4d9")
    oval(-0.26, 0.03, 0.685, 0.656, "#6c2b18")
    for i in range(159):
        a = rand.uniform(0, 2 * pi)
        t = rand.random() ** 0.5
        oval(
            -0.26 + t * 0.649 * cos(a),
            0.023 + t * 0.616 * sin(a),
            0.032,
            0.023,
            rand.choice(["#70361d", "#773b1e", "#87452a", "#572318"]),
        )
    for i in range(82):
        u = rand.uniform(0.04, 0.748)
        v = rand.uniform(-0.61, 0.54)
        if (u / 0.79) ** 2 + (v / 0.67) ** 2 < 0.92:
            oval(u, v, 0.043, 0.02, rand.choice(["#faf9e7", "#fffcf5", "#efdeb2", "#f1d6aa"]))

    def crumb(u, v, w, h, a, shade="#d18a39"):
        def p(X, Y):
            return x + r * (u + w * X * cos(a) - h * Y * sin(a)), y + r * (
                v + w * X * sin(a) + h * Y * cos(a)
            )

        edges = [
            p(U, V)
            for U, V in [
                (-0.67, -1),
                (0.6, -1),
                (1, -0.75),
                (1, 0.66),
                (0.71, 1),
                (-0.71, 1),
                (-1, 0.63),
                (-1, -0.66),
            ]
        ]
        art.d.polygon([(a, b + 0.052 * r) for a, b in edges], fill="#682910")
        art.d.polygon(edges, fill=shade, outline="#8b441e")
        for i in range(round(w * h * r * 9)):
            U, V = rand.uniform(-0.79, 0.79), rand.uniform(-0.86, 0.86)
            circle(*p(U, V), max(0.45, r * 0.014), rand.choice(["#efb556", "#ab5919", "#cf7322", "#e79f40"]))

    def sausage(u, v, a):
        for w, c in [(0.107, "#651b10"), (0.084, "#b83f1c"), (0.037, "#ea7231")]:
            offset = 0.022 if w < 0.04 else 0
            for j in range(15):
                k = (j - 7) * 0.047
                oval(u + sin(a) * k - 0.55 * k * k + offset, v + cos(a) * k, w, w, c)

    if kind in (0, 1):
        for i in range(5):
            crumb(
                0.337 - i * 0.075 - 0.045 * (i == 0),
                -0.489 + 0.218 * i,
                0.32 - i * 0.019 - 0.045 * (i == 0),
                0.105,
                0.37,
                "#d8893e" if kind == 0 else "#bb652b",
            )
    elif kind == 2:
        crumb(0.181, -0.321, 0.241, 0.223, 0.1)
        sausage(0.294, 0.206, -0.3)
        crumb(0.562, -0.02, 0.095, 0.402, 0.283)
    elif kind == 3:
        for u in (0.07, 0.304, 0.531):
            sausage(u, 0.047, 0.346)
    elif kind == 4:
        for i in range(2):
            crumb(0.228, 0.312 - i * 0.601, 0.389, 0.208, -0.3)
            line(
                x + 0.32 * r,
                y + (0.296 - 0.601 * i) * r,
                x + 0.756 * r,
                y + (0.098 - 0.601 * i) * r,
                2,
                "#e2b280",
            )
    else:
        crumb(0.253, 0.01, 0.351, 0.338, -0.545)
    for j in range(7):
        oval(
            rand.uniform(-0.45, -0.14),
            rand.uniform(-0.58, -0.45),
            0.043,
            0.031,
            rand.choice(["#d36728", "#bf3020", "#ac201d"]),
        )


def draw(label):
    fascia()
    card("strip", 192, 53, yellow)
    rect(0, 48, 192, 2, brown)
    rect(0, 51, 192, 1, brown)
    rand = Random(19)
    card("menu", 252, 374, "#ffda60")
    rect(0, 0, 252, 39, brown)
    text("おすすめメニュー", 103, 21, 22, "#ffe28d", "sb", 180)
    art.d.polygon(
        [(197, 16), (211, 16), (229, 21), (233, 21), (244, 10), (229, 30), (211, 31)], fill="#ffd16f"
    )
    rect(125, 39, 2, 135, brown)
    rect(0, 174, 252, 2, brown)
    for j, s in enumerate(("カツカレー", "チキンカツカレー")):
        x = 63 + 126 * j
        rect(x - 55, 45, 108, 16, cream)
        text(("サクッと香ばしい", "ジューシーな")[j], x, 53, 12, brown, "b", 105)
        text(("ロースカツ", "チキンカツ")[j], x, 74, 20, scarlet)
        plate(x, 121, 43, j, rand)
        text(s, x, 165, 14, brown, "b", 105)
    text("欲ばりな一皿", 60, 197, 18, scarlet)
    text("スティック・ウインナー", 63, 218, 11, brown)
    text("コロッケ", 60, 231, 11, brown)
    text("盛り合わせカレー", 66, 251, 16, brown, "b", 119)
    plate(186, 219, 50, 2, rand)
    rect(0, 263, 252, 2, brown)
    for i, t in enumerate(("ウインナー", "スティック", "コロッケ")):
        u = 42 + i * 84
        if i:
            rect(u - 43, 264, 2, 74, brown)
        text(t, u, 277, 14, scarlet)
        plate(u, 311, 34, 3 + i, rand)
    rect(0, 339, 252, 35, "#46271e")
    text("カレーの家", 60, 356, 19, "#ffdf77", "sb")
    text("11:00～22:00", 182, 356, 18, "#ffdf77")
    # Show the dry spice blend on the separate square poster.
    card("spice", 189, 253, "#f6d994")
    text("スパイスをブレンド", 57, 25, 11, brown)
    rect(116, 11, 66, 29, "#b92f19")
    text("自家製", 148, 25, 17, cream)
    text("オーブンで焼き上げた", 94, 61, 16, brown)
    text("自家製ルー", 94, 95, 29, brown, "sb")
    art.d.polygon([(0, 187), (78, 121), (188, 154), (189, 204), (0, 250)], fill="#685322")
    for i in range(2400):
        u = rand.uniform(-2, 190)
        top = 124 + abs(u - 78) * 0.587 + rand.choice([-2, 1, 0])
        v = rand.uniform(top, 244 - u * 0.213)
        circle(
            u,
            v,
            rand.uniform(0.61, 2.29),
            rand.choice(["#55381b", "#765122", "#ac7834", "#342514", "#d6a658"]),
        )
    line(0, 246, 189, 206, 6, "#93867a")
    line(0, 244, 189, 204, 3, "#f4f1e3")
    card("clock", 96, 96, cream)
    for i in range(12):
        a = i * pi / 6
        line(48 + 40 * cos(a), 48 + 40 * sin(a), 48 + 34 * cos(a), 48 + 34 * sin(a), 3, brown)
    line(48, 48, 40, 32, 4, brown)
    line(48, 48, 76, 44, 2, brown)
    card("leaflet", 96, 134, cream)
    rect(0, 0, 96, 30, scarlet)
    text("お知らせ", 49, 15, 17, cream)
    for j in range(7):
        rect(9, 44 + 11 * j, 62 + j * 3, 4, brown if j % 3 else "#977263")
    label("mj", "麻  雀", "#203c77", "#91aacf", 229, 82, "sb")
    label("mf", "３階", "#233a70", "#e3eeff", 91, 88)
    label("take", "テイクアウト  できます", "#fbf5ee", brown, 227, 48)
    label("hours", "営業時間 11–22時", cream, brown, 211, 46)
    label("vend", "食 券", yellow, brown, 94, 35)
    label("open", "営 業 中", cream, brown, 119, 52, "b")
    label("closed", "本日終了", brown, cream, 119, 52)
    label("mjentry", "階 段", brown, "#e8d9be", 110, 49)
    card("side", 150, 69, "#ffd668")
    frame(3, 2, brown)
    text("サイドメニュー", 75, 16, 13, brown)
    text("生卵　ゆで卵　サラダ", 75, 37, 11, brown)
    text("カツ　コロッケ　チーズ", 75, 53, 11, brown)
    card("original", 234, 362, "#981d24")
    rect(12, 20, 210, 236, cream)
    for j in range(4):
        for i in range(8):
            u = 21 + i * 25
            v = 27 + j * 58
            rect(u, v, 16, 40, rand.choice(["#b74731", "#b87d21", "#215689", "#5e852f", "#297895"]))
            rect(u + 2, v + 9, 13, 13, cream)
            rect(u - 4, v + 43, 25, 12, "#f7c983")
    rect(40, 297, 142, 40, "#441e1a")
