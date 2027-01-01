"""Original scaled lettering, floor guide, cabinet tickets and grocery packaging."""

import artwork as art
from PIL import ImageFilter
from artwork import card, text, line, rect, frame, circle

paper, honey, white, ink, red = "#eee5cc", "#c69855", "#fffbec", "#262429", "#742728"


def draw(label):
    # Three small architectural studies above the upholstered return.
    for i in range(3):
        card("print" + str(i), 159, 119, paper)
        frame(2, 3, ink)
        rect(21, 18, 117, 83, ("#75665A", "#5A6258", "#563C34")[i])
        for j in range(8):
            x = 23 + j * 14
            h = 13 + (7 * j + 19 * i) % 31
            rect(x, 98 - h, 13, h, ("#50504E", "#8D8477", "#997B61")[j % 3])
            if j % 3 == 1:
                rect(x + 3, 102 - h, 4, 6, "#DBC18D")
        circle(41 + i * 34, 41, 9, honey)
        for j in range(4):
            line(23, 48 + j * 3, 136, 26 + j * 5, 1, ink)

    for i, (title, cost) in enumerate(
        [
            ("彩り野菜のサラダ", "¥ 539"),
            ("海老と豆のマリネ", "¥ 647"),
            ("チキンと十穀米", "¥ 755"),
            ("フルーツのゼリー", "¥ 399"),
        ]
    ):
        card("deli" + str(i), 136, 53, white)
        rect(0, 0, 12, 53, red)
        text(title, 75, 14, 14, ink, "b", 108)
        text(cost, 75, 38, 22, red, "sb", 99)
    # In-game ray projection uses 100 px/m, 4 m across and 2.24 m high.
    # Neutral at the middle so a Blender still shows the satin metal.
    card("mirror-letters", 400, 224, "#888888")
    text("IT tower", 200, 68, 81, "#ffffff", "sb", 336)
    text("TOKYO", 320, 20, 19, "#ffffff", "sb", 82)
    text("SHOP ＆ CAFE", 200, 163, 37, "#ffffff", "b", 312)
    art.images["mirror-letters"] = art.images["mirror-letters"].filter(ImageFilter.GaussianBlur(2.88))
    for i, (item, n) in enumerate([("セレクション", "1,980"), ("イタリア", "1,590"), ("フランス", "2,280")]):
        card("tid" + str(i), 121, 78, paper)
        rect(0, 0, 121, 23, red)
        text(item, 60, 11, 16, white)
        text(n, 59, 49, 27, ink, "b")
    label("office", "IT tower", "#d7d7d4", "#242a32", 538, 146, "sb", 0.82)
    label("brand", "IT tower   TOKYO", "#3e4044", white, 404, 79, "sb", 0.69)
    label("call", "SHOP  ＆  CAFE", ink, white, 364, 69, "sb")
    label("seijo", "SUPERMARKET", "#996443", white, 438, 73, "sb", 0.70)
    label("fresh", "DELI    •    LUNCH    •    SWEETS", red, white, 492, 73, "sb", 0.62)
    label("meals", "お惣菜     •     お弁当", "#4a2c22", paper, 332, 96, "sb", 0.48)
    label("bread", "THE CITY BAKERY", ink, white, 408, 69, "b", 0.76)
    label("bakery", "THE CITY BAKERY     IKEBUKURO", "#352721", white, 492, 73, "b", 0.64)
    slate = "#272b34"
    label("exits", "IT tower      2F — 8F    ↑", slate, white, 316, 47, "sb")
    label("warning", "足もとにご注意ください", "#f1b64c", ink, 217, 37)
    # Suspended guide beside the office lift. The three interchange
    # symbols sit above the directions to the lift and escalators.
    card("transit", 63, 413, "#e9ebed")
    rect(0, 0, 63, 202, "#272d33")
    rect(2, 1, 59, 42, "#077FAA")
    text("M", 31, 23, 36, white, "b", 51)
    for y, c, k, n in [(70, "#a25231", "F", "09"), (122, "#ce2e31", "M", "25"), (174, "#bd9b5d", "Y", "09")]:
        circle(31, y, 25, c)
        circle(31, y, 18, white)
        text(k, 31, y - 7, 14, ink, "sb")
        text(n, 31, y + 7, 14, ink, "sb")
    for y, icon, arrow in [(239, "EV", "←"), (341, "↗", "→")]:
        rect(5, y - 27, 53, 53, "#172126")
        text(icon, 31, y, 31, white, "sb", 47)
        text(arrow, 31, y + 50, 43, "#1d2025", "sb", 49)
    # The pale panel behind the B1 comb plates. Use the confirmed
    # destination and interchange symbols, omit unreadable small print.
    card("down", 145, 77, "#fff9eb")
    rect(4, 5, 28, 29, "#2b2d2a")
    text("↘", 18, 19, 20, white, "sb")
    text("B1F　池袋駅", 87, 14, 16, ink, "sb", 94)
    text("Ikebukuro Sta.", 85, 30, 10, slate, "sb", 91)
    rect(3, 41, 138, 2, "#c6beb0")
    for j, tone in enumerate(("#a25231", "#ce2e31", "#bd9b5d")):
        x = 21 + j * 44
        circle(x, 59, 12, tone)
        circle(x, 59, 7, white)
        text("FMY"[j], x, 59, 10, ink, "sb")
    card("park", 534, 39, "#32383d")
    text("Ⓟ   ▼ IN", 63, 20, 26, white, "b", 101)
    text("高さ制限", 204, 20, 16, white, "b", 69)
    text("3.20m", 292, 20, 27, white, "b", 114)
    text("OUT  ▲", 426, 20, 25, white, "b", 101)
    circle(495, 19, 14, white)
    rect(484, 16, 22, 6, "#32383d")
    label("entrance", "北側エントランス   NORTH", slate, white, 288, 39, "sb", 0.52)
    card("parkpanel", 103, 331, "#262930")
    text("P", 37, 43, 64, white, "sb")
    # Small accessible-bay symbol, including the open wheel.
    art.d.arc((61, 43, 81, 63), 16, 248, white, 3)
    circle(70, 35, 3, white)
    for x, y, w, h in [
        (70, 39, 71, 50),
        (70, 44, 79, 44),
        (71, 50, 82, 50),
        (82, 50, 86, 59),
        (86, 59, 89, 58),
    ]:
        line(x, y, w, h, 3, white)
    for j, (t, v, c) in enumerate(
        [("普通車", "空", "#83d564"), ("ハイルーフ", "空", "#7de068"), ("荷捌き", "閉", "#de4941")]
    ):
        y = 114 + j * 56
        text(t, 27, y, 14, white, "sb", 46)
        rect(52, y - 24, 46, 48, "#1b2122")
        text(v, 74, y, 32, c, "b")
    for y, t, h in [(269, "普通車", "1.55m"), (288, "ハイルーフ", "2.05m"), (307, "荷捌き", "3.20m")]:
        text(t, 28, y, 10, white, "sb", 43)
        text(h, 72, y, 13, white, "b", 48)
    label("charge", "駐車場　→　", slate, white, 158, 61)
    card("spine", 98, 796, "#133465")
    for j, c in enumerate("CITY BAKERY"):
        text(c, 49, 74 + j * 64, 59, white, "b", 59)
    card("floor", 333, 506, "#f2eee7")
    text("IT tower", 72, 27, 37, ink, "sb", 126)
    text("TOKYO", 113, 10, 12, ink, "sb")
    text("FLOOR GUIDE", 254, 33, 24, ink, "s", 136)
    line(15, 51, 318, 51, 2, ink)
    for i, name in enumerate(
        [
            "シェアラウンジ",
            "レストラン",
            "ビックカメラ",
            "ビックカメラ",
            "スターバックス",
            "成城石井",
            "THE CITY BAKERY",
            "ドラッグストア",
        ]
    ):
        y = 58 + 54 * i
        text(["8F", "5F", "4F", "3F", "2F", "1F", "1F", "B1"][i], 34, y + 27, 24, ink, "sb", 39)
        text(name, 115, y + 26, 19, red if i in (2, 3, 5) else ink, "b", 103)
        line(15, y + 53, 164, y + 53, 1, "#8a7d70")
    for y in (68, 282):
        rect(186, y, 132, 194, "#ddd8cb")
        for n, b in enumerate(
            [
                (9, 17, 38, 114),
                (49, 16, 35, 48),
                (86, 16, 37, 48),
                (58, 73, 65, 58),
                (65, 133, 58, 41),
                (9, 141, 42, 31),
            ]
        ):
            x, z, w, h = b
            rect(186 + x, y + z, w, h, ["#d38e86", "#d6c382", "#94bea4", "#918887"][n % 4])
            text(str(101 + n), 186 + x + w / 2, y + z + h / 2, 13, ink)
    for i, (t, e, sub) in enumerate(
        [
            ("クロワッサン", "CROISSANT", "Butter    /    Salt"),
            ("チョコレート", "COOKIE", "Dark chocolate"),
            ("カンパーニュ", "BREAD", "Rye    /    Wheat"),
            ("サンドイッチ", "SANDWICH", "Deli    /    Take out"),
            ("季節のタルト", "TART", "Berries    /    Cream"),
        ]
    ):
        card("tag" + str(i), 159, 113, paper)
        frame(3, 2, ink)
        text(e, 80, 20, 17, ink, "b", 126)
        text(t, 80, 52, 17, ink, "b", 142)
        text(sub, 80, 85, 12, ink, "sb", 131)
    for i, c in enumerate(("#e8e0ba", "#712628", "#395138", "#cac5aa")):
        card("bottle" + str(i), 115, 155, c)
        frame(4, 3, honey)
        circle(57, 49, 22, honey)
        text("S", 57, 48, 26, ink, "sb")
        text("SEIJO", 57, 96, 21, white if i in (1, 2) else ink, "sb", 94)
        text("TOKYO", 57, 121, 13, white if i in (1, 2) else ink, "s")
    card("menu", 410, 296, "#211b19")
    text("THE CITY BAKERY", 205, 44, 39, white)
    for i, words in enumerate(
        (
            "COFFEE         ESPRESSO         LATTE",
            "TEA               HOT CHOCOLATE",
            "BREAD               BUTTER       DELI",
            "SEASONAL             TAKE OUT",
        )
    ):
        text(words, 205, 98 + i * 49, 23, paper, "sb", 354)
        line(20, 119 + i * 49, 390, 119 + i * 49, 1, honey)
    card("signage", 262, 409, red)
    frame(7, 2, honey)
    text("成城石井", 131, 73, 53, paper, "sb", 218)
    text("SEIJO ISHII", 131, 117, 23, white)
    line(28, 162, 234, 162, 1, honey)
    text("自家製", 131, 231, 32, white)
    text("デリ・スイーツ", 131, 294, 31, paper, "b", 216)
    text("SELECTION", 131, 368, 21, honey)
