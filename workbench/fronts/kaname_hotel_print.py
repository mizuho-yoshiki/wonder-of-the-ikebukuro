"""New artwork for the hotel, the adjoining metro landing and the coffee shop.
No photograph or map tiles are used in the models. Run with system Python.
"""

import sys
from math import sin
from printwork import art, common, label, paper, ink, slate, white, gold
from artwork import card, text, rect, circle, line, frame


def hotel():
    blue, pale = "#334792", "#f6fafb"
    card("station", 814, 69, pale)
    rect(751, 0, 63, 69, blue)
    for x in [762, 801]:
        for s in [-1, 1]:
            line(x + 5, 8 if x == 762 else 30, x + 5 + s * 5, 17, 2, white)
        line(x + 5, 8, x + 5, 31, 2, white)
    rect(767, 34, 32, 29, pale)
    rect(769, 36, 28, 25, blue)
    for x in (776, 783, 790):
        circle(x, 41, 2, white)
        rect(x - 2, 45, 4, 11, white)
    # Railway pictogram with front lamps, carriage window and rails.
    x = 312
    rect(x, 8, 49, 53, ink)
    art.d.rounded_rectangle((x + 10, 13, x + 38, 49), radius=5, fill=pale)
    rect(x + 13, 19, 23, 16, ink)
    for i in [0, 1]:
        circle(x + 16 + i * 16, 41, 2, ink)
        line(x + 16 + i * 16, 47, x + 10 + i * 28, 55, 3, pale)
    text("池袋駅", 419, 21, 29, ink)
    text("Ikebukuro Sta.", 456, 50, 23, ink, "sb", 163)
    card("subway", 231, 276, "#fafaf8")
    art.d.rounded_rectangle((10, 10, 220, 151), radius=9, fill="#00a4ca")
    # Two curved strokes. The blue opening remains clear at oblique angles.
    for side in (-1, 1):
        points = []
        for control in [
            [(58, 114), (91, 17), (2, 51), (-14, 98)],
            [(-14, 98), (-22, 124), (8, 132), (16, 105)],
        ]:
            for j in range(33):
                t = j / 32
                weights = ((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t**3)
                u, v = [sum(p[i] * q for p, q in zip(control, weights)) for i in (0, 1)]
                points.append((115 + side * u, v))
        art.d.line(points, white, 14, joint="curve")
    for x, k, n, c in [(36, "F", "09", "#945539"), (87, "M", "25", "#da3533"), (138, "Y", "09", "#be9b5b")]:
        circle(x, 181, 22, c)
        circle(x, 181, 17, white)
        text(k, x, 174, 12, ink, "sb")
        text(n, x, 188, 14, ink, "sb")
    rect(174, 161, 43, 41, "#243246")
    text("C1b", 195, 181, 19, white, "sb")
    text("池 袋 駅", 115, 224, 35, ink)
    text("Ikebukuro Sta.", 115, 257, 22, ink, "sb")
    card("routes", 271, 407, "#f0f0ed")
    circle(35, 35, 32, "#124177")
    text("C1b", 35, 34, 22, white, "sb")
    for i, (k, col) in enumerate(zip("FYM", ["#985334", "#d19d3e", "#d94135"])):
        circle(86 + 32 * i, 23, 13, col)
        circle(86 + 32 * i, 23, 9, paper)
        text(k, 86 + 32 * i, 23, 10, ink)
    text("池袋駅", 211, 24, 18)
    text("駅構内ご案内", 157, 51, 13)
    # Deliberately schematic station diagram. Font sizes follow the case in the photograph.
    for y in [79, 91, 105, 125, 163, 182, 208, 221]:
        line(85, y, 249, y - 12, 5, "#dadee1")
    for i, c in enumerate(["#c59254", "#e5b34d", "#414969", "#607a4f", "#afac9c"]):
        y = 79 + i * 29
        line(52, y + 10, 166, y, 4, c)
        line(166, y, 199, 172, 3, c)
        line(199, 172, 252, 174, 3, c)
        rect(36, y + 7, 16, 9, c)
        rect(176 + i * 8, y - 6, 4, 18, "#abb5b3")
    for i, s in enumerate(["副都心線", "有楽町線", "丸ノ内線", "東武東上線 ・ JR線"]):
        y = 248 + 29 * i
        rect(26, y, 19, 18, ["#985334", "#d19d3e", "#d94135", "#449476"][i])
        text(s, 137, y + 9, 16, ink, "s", 175)
    rect(0, 366, 271, 41, slate)
    text("東京メトロ　池袋駅", 135, 386, 19, white)
    card("bath", 152, 152, "#17171b")
    for i, k in enumerate("天然温泉"):
        text(k, 39 + 74 * (i % 2), 35 + 76 * (i // 2), 50, paper)
    line(76, 0, 76, 152, 2, white)
    line(0, 76, 152, 76, 2, white)
    frame(2, 2, white)
    card("blade", 111, 781, pale)
    for i, ch in enumerate("SUPERHOTEL"):
        text(ch, 55, 59 + i * 73, 68, "#34353b" if i < 5 else "#f79c12", "b")
    frame(2, 4, ink)
    label("entrance", "SUPER HOTEL", "#463525", "#fff5e2", 292, 50, size=0.63)
    label("lift", "フロント   ↑   FRONT DESK", "#544531", paper, 242, 41, size=0.48)
    label("lower", "B1   改札階", blue, white, 143, 61, size=0.45)
    label("down", "▼   エレベーター", "#f3eee0", slate, 203, 44, size=0.49)
    label("led", "B 1    ▼", "#1f2232", "#ecdcc5", 92, 36)
    label("up", "1 F 　地上", slate, paper, 163, 50)
    # Keep the name neutral. The turn is visible at the intermediate
    # landing but the lettering above it is not legible in the photos.
    label("tube", "池袋駅　   Ikebukuro Sta.", "#f0ebd8", ink, 370, 50, size=0.55)
    # Chamfered white glazed brick, four by eight, including a guard
    # band. The half-tile offset repeats at each even course.
    card("metro", 160, 160, "#b3b1a9")
    for j in range(-1, 9):
        for i in range(-1, 5):
            x, y = 16 + 32 * i - 16 * (j % 2), 16 + 16 * j
            rect(x, y, 31, 15, "#ebeae7")
            rect(x, y, 30, 14, "#ffffff")
            g = 247 + ((13 * (i % 4) + 5 * (j % 8)) % 8)
            rect(x + 1, y + 1, 29, 13, (g, g, min(g + 1, 255)))


def cafe():
    burgundy, cream, coffee = "#841426", "#fff6d8", "#4b302b"
    label("jre", "JRE池袋二丁目ビル", "#c5c4c0", "#3e3935", 416, 56, size=0.62)
    label("elevator", "1   ○  2 ・3 ・4 ・5 ・6 ・7 ・8 ・9", ink, paper, 281, 42, size=0.42)
    label("awning", "CAFFÈ VELOCE", burgundy, white, 352, 52, size=0.65)
    label("door", "6:45    ─    22:30", coffee, white, 240, 48, size=0.57)
    label("return", "食器返却口     RETURN", coffee, paper, 262, 46, size=0.43)
    label("order", "ご注文　ORDER", burgundy, paper, 201, 44, size=0.48)
    label("tag", "焼きたてパン", paper, ink, 144, 42, size=0.57)
    label("bin", "可燃ごみ", slate, white, 90, 31, size=0.67)
    label("exitbag", "お持ち帰りできます", cream, burgundy, 211, 48, size=0.48)
    card("medallion", 160, 160, burgundy)
    circle(80, 80, 76, cream)
    circle(80, 80, 73, burgundy)
    for i in (-1, 1):
        for j in range(6):
            line(80 + i * 20, 53 + 5 * j, 80 + i * (51 - 4 * j), 35 + 9 * j, 4, cream)
    art.d.arc((63, 34, 98, 71), 205, 345, fill=cream, width=4)
    art.d.polygon([(58, 52), (102, 52), (91, 84), (69, 84)], fill=cream)
    text("CAFFÈ", 80, 99, 13, paper)
    text("VELOCE", 80, 117, 17, cream)

    def cup(x, y, r, c):
        art.d.ellipse((x - r, y - r // 4, x + r, y + r // 2), fill="#d6c4a5")
        art.d.ellipse((x - r * 0.94, y - r * 0.25, x + r * 0.94, y + r * 0.41), fill=white)
        art.d.arc(
            (x + r * 0.38, y - r * 0.66, x + r * 0.85, y + r * 0.09),
            270,
            88,
            fill=c,
            width=max(2, int(0.093 * r)),
        )
        art.d.polygon(
            [
                (x - r * 0.63, y - r * 0.61),
                (x + r * 0.63, y - r * 0.61),
                (x + r * 0.4, y + r * 0.04),
                (x - r * 0.4, y + r * 0.04),
            ],
            fill=c,
        )
        for a, col in [(0.63, c), (0.54, "#784128"), (0.49, "#ac7846")]:
            art.d.ellipse(
                (x - r * a, y - r * (0.63 + a * 0.34), x + r * a, y - r * (0.63 - a * 0.34)), fill=col
            )
        for j in range(5):
            art.d.arc(
                (x - r * 0.34 + j * 2, y - 0.74 * r, x + r * 0.34 - j * 2, y - r * 0.54),
                12,
                174,
                fill=white,
                width=2,
            )

    for i, (title, col, fg) in enumerate(
        [
            ("ブレンドコーヒー", coffee, cream),
            ("カフェラテ", "#ca6d32", cream),
            ("焼きたてドッグ", cream, burgundy),
        ]
    ):
        card("menu" + str(i), 184, 262, col)
        text("CAFFÈ VELOCE", 92, 25, 15, fg, "b")
        line(30, 41, 154, 41, 1, fg)
        text(title, 92, 75, 21, fg, "b", 172)
        if i == 2:
            for j in range(2):
                y = 123 + j * 36
                art.d.rounded_rectangle((18, y, 166, y + 34), radius=21, fill="#dc9a4b")
                art.d.rounded_rectangle((15, y + 4, 169, y + 21), radius=12, fill="#98462a")
                art.d.line([(m, y + 13 + 5 * sin(m * 0.2)) for m in range(28, 163)], fill="#f1cb44", width=4)
        else:
            cup(92, 167, 73, white if i == 1 else "#ab2032")
        text(["BLEND", "CAFFÈ LATTE", "HOT DOG"][i], 92, 210, 17, fg, "sb")
        text("店内 ・ お持ち帰り", 92, 239, 12, fg)
    card("counter", 436, 145, "#f9eedc")
    for i, s in enumerate(["コーヒー", "紅茶とラテ", "サンドイッチ", "スイーツ"]):
        x = 55 + i * 108
        cup(x, 78, 40, burgundy if i == 0 else white)
        text(s, x, 18, 13, coffee)
        for j in range(5):
            rect(x - 37, 86 + 10 * j, 43 + (19 * j) % 11, 4, coffee)
            rect(x + 23, 86 + 10 * j, 14, 4, burgundy)


def render(names):
    jobs = {"superhotel": hotel, "veloce": cafe}
    for name in names or jobs:
        common()
        jobs[name]()
        art.sheet(name, 1024, lossless=True, compact=True)


if __name__ == "__main__":
    render(sys.argv[1:])
