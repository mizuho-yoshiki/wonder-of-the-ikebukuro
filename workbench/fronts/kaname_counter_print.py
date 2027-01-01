"""Two narrow restaurants behind the police box. Original type & menu art."""

from math import cos, sin, tau
from random import Random
from printwork import art, common, label, ink, paper, white
from artwork import card, text, circle, line, rect, frame

scarlet, indigo, yellow, mustard, red, coal = (
    "#cc201c",
    "#154797",
    "#ffcf17",
    "#edbb60",
    "#b34026",
    "#1f2024",
)


def dish(x, y, r, kind):
    # The dishes only occur on the printed food posters, never in front of an empty seat.
    d = art.d
    d.ellipse((x - r, y - r * 0.83 + 3, x + r, y + r * 0.83 + 5), fill="#5e3021")
    for rr, c in [
        (r, white),
        (r * 0.955, "#d9d7cf"),
        (r * 0.922, white),
        (r * 0.86, "#ad5c25"),
        (r * 0.8, "#c57331"),
    ]:
        d.ellipse((x - rr, y - rr * 0.83, x + rr, y + rr * 0.83), fill=c)
    rng = Random(870 + kind)

    def point(rad=0.764):
        a = tau * rng.random()
        l = rad * rng.random() ** 0.5
        return x + l * r * cos(a), y + l * 0.823 * r * sin(a)

    for i in range(round(1.1 * r)):
        u, v = point()
        d.arc(
            (u - 0.092 * r, v - 0.04 * r, u + 0.092 * r, v + 0.045 * r),
            i * 31,
            266 + i * 31,
            fill=rng.choice(["#f8dc85", "#e9ab62", "#f3ca7b"]),
            width=max(1, int(0.018 * r)),
        )
    if kind in [0, 3, 4]:
        for j in range(2 + (kind == 4)):
            a = x + (j * 0.39 - 0.321) * r
            b = y + (0.13 - j * 0.055) * r
            for color, size in [
                ("#763717", 0.28),
                ("#da8e5c", 0.249),
                ("#ecb48b", 0.23),
                ("#bd7751", 0.188),
            ]:
                d.ellipse(
                    (a - size * r, b - 0.85 * size * r, a + size * r, b + 0.84 * size * r), fill=color
                )
            d.arc(
                (a - 0.16 * r, b - 0.11 * r, a + 0.159 * r, b + 0.12 * r),
                14,
                289,
                fill="#edcda1",
                width=max(1, int(0.048 * r)),
            )
    if kind == 4:
        for j in range(202):
            u, v = point(0.574)
            v -= 0.281 * r
            line(
                u,
                v,
                u + 0.14 * r * cos(j),
                v + 0.126 * r * sin(j),
                rng.choice([2, 3, 4]),
                rng.choice(["#fff8d7", "#ecdbaf", "#ddd8b7", "#ffd36a", "#bcc178", "#897139"]),
            )
    if kind in [0, 3]:
        circle(x - 0.45 * r, y - 0.28 * r, r * 0.2, white)
        circle(x - 0.456 * r, y - 0.278 * r, 0.122 * r, "#eda111")
    for i in range(18 + 36 * (kind == 1)):
        u, v = point(0.48)
        circle(
            u + 0.012 * r,
            v - 0.189 * r,
            r * rng.uniform(0.016, 0.061),
            rng.choice(["#689243", "#f3e0a7", "#b7c06a", "#3b7a37", "#fff4db"]),
        )


def order_card():
    card("choose", 210, 268, paper)
    rect(0, 0, 210, 32, red)
    text("ご注文はこちら", 105, 16, 18, white)
    for i, name in enumerate(["ラーメン", "味 玉", "チャーシュー", "ご は ん"]):
        y = 45 + i * 51
        dish(34, y + 18, 23, i)
        text(name, 130, y + 9, 17, coal)
        for j in range(2):
            rect(68, y + 24 + j * 6, 112 - i * 5 - j * 14, 2, red if j == 1 else "#625042")
    rect(0, 249, 210, 19, red)
    text("お 好 み を お 伝 え く だ さ い", 105, 258, 10, paper)


def face(x, y, w):
    rect(x, y, w, w, white)
    art.d.arc(
        (x + int(0.06 * w), y + int(0.13 * w), x + int(0.516 * w), y + int(0.55 * w)),
        0,
        360,
        fill=coal,
        width=max(int(0.064 * w), 1),
    )
    line(x + w * 0.535, y + w * 0.35, x + w * 0.893, y + w * 0.24, max(int(0.039 * w), 1), coal)
    line(x + w * 0.46, y + w * 0.405, x + w * 0.416, y + w * 0.57, max(1, int(0.044 * w)), coal)
    art.d.arc(
        (x + 0.092 * w, y + 0.15 * w, x + 0.91 * w, y + 0.865 * w),
        34,
        146,
        fill=scarlet,
        width=max(1, int(0.126 * w)),
    )


def fukushin():
    common()
    order_card()
    card("fuku", 577, 142, indigo)
    face(19, 25, 91)
    text("ラーメン", 205, 51, 26, "#fbefaf")
    text("定　食", 205, 91, 25, "#fbefaf")
    text("福しん", 418, 71, 89, white, "b", 274)
    card("flag", 114, 388, indigo)
    face(31, 13, 52)
    text("ラーメン", 57, 91, 17, "#f7dfa0")
    text("定　食", 57, 116, 17, "#f7dfa0")
    for j, c in enumerate("福しん"):
        text(c, 57, 171 + j * 82, 79, white)
    card("menu", 177, 256, indigo)
    text("野菜たっぷり", 88, 22, 20, yellow)
    dish(88, 119, 91, 1)
    text("タンメン", 87, 219, 35, white)
    card("meals", 388, 87, "#fffcf3")
    for j, c in enumerate(["手もみラーメン", "野菜タンメン", "チャーハン", "味噌ラーメン", "ギョウザ"]):
        u = 40 + 77 * j
        dish(u, 31, 29, j % 4)
        text(c, u, 68, 10, coal, "b", 67)
        if j:
            rect(u - 38, 2, 1, 82, mustard)
    label("name", "福しん", white, indigo, 147, 44)
    label("bag", "お持ち帰りできます", scarlet, white, 220, 43)
    label("stairs", "入口はウラ側", white, coal, 145, 34)
    label("thailand", "タイ古式マッサージ", ink, paper, 234, 45)
    label("lobby", "2F", white, indigo, 71, 70)
    art.sheet("fukushin", 1024, lossless=True, compact=True)


def wine(key, w, h):
    card(key, w, h, "#3c2927")
    u = w * 0.5
    text("enoteca", u, h * 0.32, int(h * 0.168), white)
    text("Laura", u, h * 0.647, int(h * 0.396), white, "s", int(w * 0.87))
    d = art.d
    v = h * 0.159
    d.arc((u - h * 0.084, v - h * 0.09, u + h * 0.084, v + h * 0.078), -9, 189, fill=white, width=3)
    line(u, v + h * 0.078, u, v + h * 0.109, 2, paper)
    line(u - h * 0.053, v + h * 0.109, u + h * 0.053, v + h * 0.109, 2, paper)
    for side in [-1, 1]:
        circle(u + side * h * 0.028, v - h * 0.02, h * 0.033, paper)


def yajima():
    common()
    # The yellow noodle shop sells by portion size. Preserve the same
    # paper size as the neighbouring shop, with its own lettering and art.
    card("choose", 210, 268, yellow)
    rect(0, 0, 210, 35, coal)
    text("麺の量をお選びください", 105, 17, 17, white)
    for j, size in enumerate(["ミニ", "小", "大"]):
        y = 67 + j * 60
        dish(38, y, 24 + 4 * j, 4)
        text(size + "ラーメン", 137, y - 11, 20, ink, "b", 126)
        text("麺 " + str(125 * (j + 1)) + " g", 136, y + 13, 21, scarlet)
        rect(7, y + 29, 196, 1, ink)
    rect(0, 227, 210, 41, scarlet)
    text("先に食券をお求めください", 105, 248, 16, white)
    wine("wine", 168, 153)
    label("side", "入口は立教通り側", "#412f31", white, 246, 50)
    label("yajima", "矢 島 ビ ル", "#463436", paper, 274, 52)
    card("ramen", 634, 91, yellow)
    text("ラーメン", 164, 45, 69, scarlet, "b", 270)
    text("豚 山", 409, 45, 78, ink, "b", 197)
    text("池袋西口店", 565, 62, 22, ink, "b", 115)
    card("board", 159, 233, yellow)
    for y, c in enumerate("ラーメン"):
        text(c, 113, 37 + y * 52, 55, scarlet)
    for y, c in enumerate("豚山"):
        text(c, 48, 103 + y * 68, 64, coal)
    card("poster", 267, 307, yellow)
    rect(5, 5, 257, 242, "#b4763b")
    dish(134, 127, 135, 4)
    rect(11, 219, 244, 30, coal)
    text("小ラーメン", 132, 233, 24, white)
    for j, aa in enumerate(["ニンニク入れますか？", "野菜 ・ アブラ ・ カラメ"]):
        text(aa, 134, 265 + j * 22, 18, ink)
    card("back", 226, 376, "#412d2c")
    text("矢 島 ビ ル", 113, 28, 21, white)
    text("2F", 38, 87, 23, white)
    text("enoteca", 136, 106, 20, white)
    text("Laura", 121, 151, 57, white, "s")
    rect(8, 193, 210, 171, yellow)
    text("ラーメン", 113, 223, 35, scarlet)
    text("豚山", 113, 284, 72, ink)
    text("入口は大通り側", 113, 341, 20, scarlet)
    label("open", "営業中", coal, paper, 102, 46)
    label("button", "食 券", red, white, 126, 48)
    card("topping", 221, 151, yellow)
    rect(4, 4, 213, 29, coal)
    text("ニンニク入れますか？", 110, 18, 19, white)
    options = [
        ("ニンニク", "抜き　少し　ニンニク"),
        ("ヤサイ", "少なめ　標準　マシマシ"),
        ("背アブラ", "標準　アブラ　マシマシ"),
        ("濃　さ", "標準　カラメ　カラカラ"),
    ]
    for j, (b, choices) in enumerate(options):
        y = 49 + j * 27
        rect(7, y - 10, 74, 22, scarlet)
        text(b, 44, y, 15, white)
        text(choices, 146, y, 13, coal, "b", 119)
    art.sheet("yajima", 1024, lossless=True, compact=True)


if __name__ == "__main__":
    fukushin()
    yajima()
