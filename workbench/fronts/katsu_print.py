"""Lettering, menu illustrations and shop-specific labels for Nishi-Ikebukuro 1-19-1.

The two restaurants share a corner, not a menu. No photo pixels, current
campaigns, phone numbers or real-estate listings are in the texture sheet.
"""

from math import cos, pi, sin
from random import Random
import artwork as art
from artwork import card, circle, frame, line, rect, text, spine

ink, charcoal, orange, paper = "#241e20", "#3b3230", "#ec7010", "#fffaf1"
wine, red, clay, indigo = "#682427", "#bc162a", "#9d4732", "#213854"


def bowl(x, y, r, sauce=False):
    # A glazed rim, shredded cabbage, crust, sauce and chives, at two scales.
    rng = Random(402 + x + y)
    circle(x + 2, y + 3, r + 2, "#402020")
    circle(x, y, r + 2, "#ee9f61")
    circle(x, y, r, red)
    circle(x, y, r * 0.91, paper)
    circle(x, y, r * 0.81, "#834322" if sauce else "#fae3b4")
    for i in range(46):
        a = rng.uniform(3, 6)
        u, v = x + cos(a) * r * rng.uniform(0.51, 0.81), y + sin(a) * r * 0.68
        line(
            u,
            v,
            u + r * 0.12,
            v + r * 0.16,
            max(1, int(r * 0.029)),
            rng.choice(["#c1cd74", "#fbeca3", "#efede1"]),
        )
    for j in range(5):
        u = x + r * (j - 2) * 0.255
        v = y + r * (0.13 - j * 0.057)
        h = r * (0.59 - 0.051 * abs(j - 2))
        line(u - h * 0.06, v - h, u + h * 0.15, v + h, int(r * 0.274), "#792e18")
        line(u - h * 0.07, v - h, u + h * 0.13, v + h * 0.87, int(r * 0.211), "#cf6f22")
        for i in range(int(0.67 * r)):
            t = rng.uniform(-0.94, 0.82)
            circle(
                u + h * 0.12 * t + rng.uniform(-0.085, 0.069) * r,
                v + h * t,
                r * 0.032,
                rng.choice(["#f4bc48", "#f8d37a", "#b75114"]),
            )
    for j in range(9):
        u, v = x + rng.uniform(-0.26, 0.26) * r, y + rng.uniform(-0.26, 0.22) * r
        line(
            u,
            v,
            u + r * 0.15,
            v - r * 0.081,
            max(1, int(r * 0.036)),
            rng.choice(["#345d29", "#7b953d", "#628338"]),
        )


def food():
    card("kat", 130, 126, paper)
    frame(0, 8, orange)
    text("かつ", 65, 40, 53, ink, "sb", 106)
    text("や", 78, 85, 55, ink, "sb")
    rect(14, 70, 23, 42, indigo)
    spine("とん", 26, 82, 15, paper)
    card("take", 212, 318, wine)
    rect(0, 0, 212, 17, red)
    text("揚げたて", 104, 48, 39, "#ffd383", "sb", 190)
    text("ロースかつ丼", 109, 88, 28, paper, "sb", 191)
    bowl(102, 179, 73)
    rect(0, 259, 212, 59, paper)
    text("お持ち帰りできます", 102, 279, 19, red, "b", 190)
    text("かつや    池袋西口店", 104, 301, 14, ink)
    card("ticket", 134, 215, paper)
    rect(0, 0, 134, 29, orange)
    text("おすすめ", 67, 15, 18, paper)
    for j, name in enumerate(("カツ丼", "カツカレー", "とん汁定食")):
        bowl(35, 58 + j * 58, 24, j == 1)
        text(name, 98, 51 + 58 * j, 15, ink, "b", 62)
        text(("梅　竹　松", "ロースかつ", "各種セット")[j], 95, 74 + 58 * j, 11, red)
    card("times", 205, 76, ink)
    text("営業時間   7:00〜23:00", 103, 20, 20, paper, "b", 190)
    text("ラストオーダー   22:30", 103, 54, 17, paper)
    card("tori", 255, 83, "#781c2a")
    text("TORITETSU", 97, 31, 29, paper, "b", 167)
    text("焼き鳥   とり鉄", 98, 59, 16, "#ffc068")
    rect(195, 0, 60, 83, paper)
    text("B1", 225, 42, 31, ink)
    card("toriz", 142, 163, paper)
    text("とり鉄", 70, 57, 49, ink, "sb", 124)
    text("YAKITORI", 72, 99, 15, red, "b", 99)
    text("B1F　↘", 68, 137, 25, ink)
    circle(117, 41, 5, red)
    card("toriMenu", 162, 244, charcoal)
    text("お昼の定食", 79, 21, 23, "#ffdb86", "sb", 148)
    for i, dish in enumerate(["焼鳥丼", "唐揚げ", "親子丼", "つくね", "竜田揚", "鶏そぼろ"]):
        x, y = 42 + 78 * (i % 2), 68 + 66 * (i // 2)
        bowl(x, y, 21, i % 2)
        text(dish, x, y + 28, 13, paper, "sb")
    card("yakitori", 169, 119, wine)
    text("炭火串焼", 84, 19, 23, paper, "sb", 159)
    for i in range(3):
        u = 41 + 45 * i
        line(u - 23, 107, u + 21, 36, 3, "#e3ae7d")
        for j in range(4):
            circle(u - 6 + 7 * j, 79 - 12 * j, 10, "#ecac55" if j % 2 else "#904625")
            circle(u - 6 + 7 * j, 76 - 12 * j, 5, "#c37428")


def windows(label):
    # The board has a published size, but rotates ads. Use original artwork.
    card("screen", 384, 212, "#112947")
    for i in range(1, 19):
        a = i * pi * 0.11
        x, y = 286 + 67 * cos(a), 104 + 67 * sin(a)
        circle(x, y, 23, "#3699ab" if i % 2 else "#5a91b1")
        circle(x, y, 15, "#113657")
    circle(286, 104, 44, "#fdc37e")
    for i in range(17):
        h = 10 + (i * 113) % 39
        rect(224 + 8 * i, 161 - h, 6, h, "#15355b")
    text("池 袋", 116, 84, 52, paper, "sb", 144)
    text("西口で、会おう。", 113, 141, 22, paper, "b", 190)
    text("I K E B U K U R O", 113, 165, 10, "#93d7df")
    card("mini", 392, 104, "#e9e7e1")
    text("仲介手数料", 50, 29, 15, indigo)
    text("ミニミニ", 201, 41, 60, orange, "b", 190)
    text("敷金・礼金", 342, 29, 15, indigo)
    text("お部屋探し", 339, 63, 16, red)
    rect(0, 82, 392, 10, orange)
    rect(0, 93, 392, 9, indigo)
    label("minis", "minimini", "#ddd7cd", red, 374, 92)
    for j, (a, b, bg, fg) in enumerate(
        [
            ("６Ｆ", "DARTS", charcoal, "#ffc175"),
            ("５Ｆ", "SALON", "#efe5d2", charcoal),
            ("とり鉄", "Ｂ１Ｆ", ink, paper),
            ("ミニミニ", "２Ｆ", red, paper),
            ("お部屋探し", "ご案内", orange, paper),
            ("かつや", "１Ｆ", paper, ink),
        ]
    ):
        card(f"up{j}", 81, 97, bg)
        frame(4, 2, fg)
        text(a, 40, 30, 17, fg, "b", 72)
        text(b, 40, 66, 15, fg, "b", 64)
    card("stairnote", 133, 181, paper)
    frame(3, 2, wine)
    text("ご案内", 67, 22, 19, wine)
    for i, what in enumerate(["事務所", "ダーツ", "サロン", "クリニック", "オフィス", "ミニミニ", "かつや"]):
        rect(8, 38 + 20 * i, 24, 16, wine)
        text(str(7 - i) + "F", 20, 46 + 20 * i, 11, paper)
        text(what, 78, 46 + 20 * i, 12, ink, "b", 72)
        rect(34, 55 + 20 * i, 87, 1, "#a8a299")


def draw(label, stack, panel):
    food()
    windows(label)
    label("cloth", "かつや", "#664846", paper, 124, 36, "sb")
    label("brand", "かつや", "#824331", "#ffdf93", 165, 64, "sb")
    label("door", "◀　自動", "#424445", paper, 71, 24)
    label("inward", "自動　▶", "#424445", paper, 71, 24)
    label("house", "池袋西口店", "#ba2924", paper, 114, 31)
    label("check", "お会計", "#75442a", paper, 89, 47)
    label("label", "ソース", "#f1d668", red, 52, 32)
    label("special", "お持ち帰り", "#a23323", paper, 93, 24)
    label("stamp", "とり鉄", "#382424", paper, 117, 64, "sb")
    label("mark", "３９ビル", charcoal, paper, 134, 41)
    label("tan", "揚げたて", ink, "#fa9845", 102, 32, "sb")
    label("realty", "お部屋探し", orange, paper, 132, 46)
    stack("pork", "とんかつ", orange, paper, 55, 202, "b")
    stack("rice", "カツ丼", orange, paper, 55, 184, "b")
    stack("b1", "とり鉄 地下", paper, ink, 52, 267)
    stack("spit", "串焼き", paper, ink, 44, 173)
    stack("lunch", "昼定食", "#fff0be", wine, 44, 173)
    for j, (word, color) in enumerate(
        [
            ("緑茶", "#309054"),
            ("水", "#128db9"),
            ("珈琲", "#513929"),
            ("果汁", "#e64a20"),
            ("ソーダ", "#2b74af"),
        ]
    ):
        card("can" + str(j), 45, 70, color)
        rect(0, 7, 45, 4, paper)
        rect(0, 55, 45, 7, "#eec841")
        text(word, 22, 35, 18, paper, "b", 40)
    card("vend", 114, 64, paper)
    rect(1, 2, 112, 19, red)
    text("IC　対応", 58, 11, 12, paper)
    for i in range(3):
        rect(8 + i * 35, 32, 26, 14, ["#157388", orange, "#147048"][i])
        rect(8 + i * 35, 49, 27, 3, "#524843")
    label("iced", "つめた〜い", indigo, paper, 115, 24)
    card("pos", 110, 74, "#dce9ee")
    rect(4, 2, 102, 17, indigo)
    text("ご注文", 56, 10, 13, paper)
    for j in range(4):
        rect(6, 24 + 9 * j, 54 - 3 * j, 4, indigo)
        rect(84, 24 + 9 * j, 15, 4, red)
    rect(40, 60, 67, 11, "#37a578")
