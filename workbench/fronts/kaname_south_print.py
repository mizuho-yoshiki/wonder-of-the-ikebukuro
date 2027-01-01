"""Original point-of-sale artwork for the two sides of Rikkyo-dori.

Run with system Python, optionally naming the shops to rebuild. Small signs
are typeset here. The fixtures, bags, rack contents and lettering have depth
in the Blender masters. No pictures or extracts of printed matter are inputs.
"""

import sys
from math import cos, sin, tau
from printwork import art, label, white, ink, red, paper, blue, black, common, stack
from artwork import card, text, rect, line, circle, frame, spine


def satchel(x, y, size, c):
    """Tiny diagram for fittings and colour choice cards."""

    def shape(a, b, w, h, r, col):
        art.d.rounded_rectangle(
            (x + a * size, y + b * size, x + (a + w) * size, y + (b + h) * size), r * size, col
        )

    shape(-0.25, -0.58, 0.48, 0.32, 0.12, ink)
    shape(-0.19, -0.53, 0.36, 0.22, 0.09, white)
    shape(-0.41, -0.41, 0.8, 0.93, 0.09, "#4a3130")
    shape(-0.38, -0.39, 0.73, 0.73, 0.08, c)
    shape(-0.03, 0.22, 0.08, 0.25, 0.02, "#ddb16c")
    line(x - size * 0.31, y - size * 0.28, x + size * 0.28, y - size * 0.28, 1, white)


def kandaya():
    ruby, navy, sun = "#be3725", "#214065", "#ffe44a"
    colors = ["#a12336", "#ed4184", "#e9945c", "#a45132", "#6756a8", "#329490", "#247cc7", navy]
    label("identity", "◇　株式会社 神田屋鞄製作所", "#676f79", white, 302, 39, "r")
    card("blade", 124, 398, "#fffffa")
    frame(4, 2, navy)
    spine("㈱神田屋鞄製作所", 76, 29, 33, navy)
    spine("池袋ランドセル館", 34, 64, 19, navy)
    text("◇", 62, 342, 33, navy)
    text("KANDAYA", 62, 374, 20, navy, "b", 98)
    card("commuter", 151, 340, white)
    satchel(74, 54, 48, ruby)
    text("KANDAYA", 75, 98, 25, ruby, "b", 132)
    text("ランドセル", 75, 121, 16, ruby)
    line(18, 173, 133, 173, 2, "#d4d9e2")
    text("カルちゃん", 75, 205, 20, blue)
    text("ランドセル", 75, 229, 17, blue)
    text("池袋ランドセル館", 75, 307, 14, navy)
    # Pale sky storefront panel with an independent scene of a schoolyard.
    card("school", 215, 338, "#bce6ff")
    for i in range(14):
        rect(0, i * 20, 215, 20, "#%02x%02x%02x" % (98 + 12 * i, 187 + 5 * i, 240 + i))
    for x, y in [(10, 142), (111, 184), (194, 129)]:
        for j in range(6):
            circle(x + 13 * j, y - 7 * (j % 3), 11 + 3 * j, white)
    text("わたしの色で、いってきます。", 107, 22, 13, navy, "b", 195)
    text("神田屋ランドセル", 107, 54, 26, navy, "b", 191)
    text("KANDAYA", 107, 78, 16, navy)
    rect(0, 268, 215, 70, "#96bb52")
    rect(0, 208, 181, 63, "#ebd099")
    rect(0, 204, 187, 6, "#bb7848")
    for i in range(12):
        for j in range(3):
            rect(3 + 15 * i, 215 + 20 * j, 10, 13, "#54778c")
            rect(4 + 15 * i, 216 + 20 * j, 7, 7, "#a2d7f4")
    for i in range(7):
        x = i * 39 - 4
        rect(x - 3, 248, 6, 33, "#895633")
        circle(x, 244, 18, "#469756")
        circle(x - 6, 236, 10, "#8eba64")
    art.d.polygon([(0, 338), (75, 271), (102, 271), (214, 338)], "#e4c887")
    satchel(156, 295, 52, ruby)
    satchel(57, 296, 42, navy)
    label("cart", "カルちゃん", sun, navy, 173, 46)
    card("sample", 184, 161, sun)
    text("KANDAYA", 92, 25, 18, red, "b", 158)
    text("カルちゃん", 92, 70, 32, navy, "b", 165)
    text("ランドセル", 92, 104, 19, navy)
    text("神田屋鞄製作所", 92, 137, 13, navy, "r")
    card("bespoke", 309, 154, white)
    frame(4, 2, "#959196")
    text("神田屋のオーダーメイド", 154, 36, 15, ink)
    text("ORDER MADE", 154, 77, 33, navy, "s", 285)
    text("好きな色とパーツを選ぼう", 154, 121, 17, ruby, "r")
    card("range", 264, 134, white)
    text("ランドセルの色見本", 132, 17, 20, navy)
    for i, c in enumerate(colors):
        x, y = 37 + i % 4 * 63, 50 + i // 4 * 46
        satchel(x, y, 36, c)
        rect(x + 21, y - 12, 7, 25, c)
    card("tag", 129, 70, "#653641")
    rect(4, 5, 121, 60, white)
    text("オーダーメイド", 64, 19, 13, ink)
    for i in range(3):
        rect(22, 35 + i * 8, 81 - (i % 2) * 15, 3, "#97949d")
    card("stand", 160, 216, "#192433")
    text("池袋ランドセル館", 80, 22, 17, sun)
    text("KANDAYA", 80, 49, 25, white)
    for i in range(3):
        satchel(37 + 44 * i, 88 + (i % 2) * 10, 41, colors[i * 3])
    text("営業時間", 80, 141, 16, white)
    text("10:00 〜 18:00", 80, 168, 19, sun)
    text("火曜休館・祝日営業", 80, 199, 12, white)
    label("hall", "一  平  ビ  ル", "#deddd4", "#26262b", 360, 71, "b", 0.69)
    label("directory", "little × nene　　6F", white, ink, 246, 65, "s")
    label("koffice", "神田屋鞄製作所", white, navy, 248, 72)
    label("first", "池袋ランドセル館　　1F", white, blue, 251, 62)
    label("salon", "little × nene", "#f3ebed", "#392a35", 198, 47, "s")
    label("pub", "鶴 亀 八 番", "#241a16", "#dda55b", 340, 92, "sb")
    card("crest", 167, 161, "#a96121")
    pts = [(83 + 75 * cos(i * tau / 6), 80 + 75 * sin(i * tau / 6)) for i in range(6)]
    art.d.polygon(pts, fill="#603418", outline="#ffe7a1", width=6)
    text("鶴 亀", 83, 59, 41, "#ffe5a6", "sb")
    text("八 番", 83, 103, 41, "#ffe5a6", "sb")
    for i, c in enumerate((red, "#277056")):
        card("barrel" + str(i), 170, 161, "#dfc590")
        for k in range(0, 169, 6):
            line(k, 0, k + 1, 161, 2, "#ceb17c")
        frame(9, 4, c)
        frame(17, 2, c)
        text("日本酒", 85, 36, 22, c, "sb")
        text(("鶴亀", "八番")[i], 85, 87, 60, black, "sb", 121)
        text("池　袋", 85, 127, 19, c)
    card("tavern", 160, 263, "#d3aa62")
    frame(4, 3, "#624425")
    text("お品書き", 80, 32, 28, black, "sb")
    for i, s in enumerate(("鉄板出し巻き", "こだわり一品", "お造り", "生ビール", "日本酒")):
        spine(s, 133 - i * 26, 67, 21, black if i else red)
    text("鶴亀八番", 80, 238, 22, red, "sb")
    art.sheet("kandaya", 1024, lossless=True, compact=True)


def koban():
    # Slightly darker inner bevel under each pressed-glass square. The
    # actual recessed shoulder, divided light and joints are geometry.
    card("block", 52, 52, "#fdfdfa")
    for i, c in enumerate(("#ebede8", "#dbe2dc", "#dee6e0", "#e9ede8", "#f8faf8")):
        rect(i, i, 52 - i * 2, 52 - i * 2, c)
    for i in (7, 10, 37):
        line(i, 10, i, 43, 1, "#eff1ef")
    label("plate", "警視庁池袋警察署池袋二又交番", "#b5b1a8", "#302f2a", 626, 52, "b", 0.72)
    label("police", "POLICE", "#173862", white, 182, 55)
    card("aed", 100, 127, white)
    frame(1, 3, red)
    circle(35, 39, 23, red)
    circle(65, 39, 23, red)
    art.d.polygon([(12, 38), (88, 38), (50, 89)], red)
    art.d.polygon([(54, 20), (37, 51), (51, 51), (44, 75), (65, 40), (51, 40)], white)
    text("AED", 50, 104, 28, red)
    card("noticeboard", 356, 193, "#eee9db")
    text("池袋警察署からのお知らせ", 178, 18, 19, blue)
    for j, (msg, c) in enumerate([("交通安全", "#2f585d"), ("防犯", "#c34321"), ("交番だより", blue)]):
        x = 9 + 115 * j
        rect(x, 39, 108, 146, white)
        rect(x, 39, 108, 30, c)
        text(msg, x + 54, 55, 20, white, "b", 100)
        circle(x + 54, 106, 29, c)
        text(("止", "鍵", "i")[j], x + 54, 106, 35, white)
        for k in range(4):
            rect(x + 10, 145 + 10 * k, 87 - (k % 3) * 13, 4, ink)
    card("streetmap", 240, 272, "#eeeee2")
    text("池袋駅西口周辺", 120, 18, 20, blue)
    rect(5, 37, 230, 230, "#cdc7ba")
    for i in range(7):
        x = 15 + i * 35
        line(x, 42, x - 17, 265, 5, white)
        line(6, 100 + i * 24, 227, 74 + i * 24, 3, white)
    rect(96, 163, 47, 52, "#93bd97")
    rect(196, 52, 23, 198, "#787982")
    line(8, 73, 184, 127, 14, white)
    line(7, 118, 66, 91, 10, white)
    line(100, 39, 182, 264, 9, white)
    line(108, 103, 193, 96, 8, white)
    circle(65, 91, 8, red)
    text("現在地", 55, 67, 16, red)
    text("公園", 119, 190, 14, ink)
    spine("池袋駅", 207, 126, 18, white)
    # 48 courses of 57 mm porcelain. A full tile of bleed around the
    # UV island keeps high mip levels separate from the police plaque.
    card("porcelain", 512, 512, "#fafaf9")
    for j in range(-1, 49):
        for i in range(-1, 49):
            x, y = 16 + 10 * i, 16 + 10 * j
            rect(x, y, 10, 10, "#c0bfbc")
            rect(x + 1, y + 1, 9, 9, "#eeedeb")
            rect(x + 1, y + 1, 8, 8, "#ffffff")
            shade = 248 + ((i % 48 * 233 + j % 48 * 197) % 7)
            rect(x + 2, y + 2, 7, 7, (shade, shade, shade - 1))
    art.sheet("koban", 800, lossless=True)


def curry_plate(x, y, r, variant=0):
    """Hand-drawn meal study, used at several sizes on the menu and kiosk."""
    from random import Random

    rng = Random(112 + variant)

    def oval(u, v, w, h, c):
        art.d.ellipse((x + (u - w) * r, y + (v - h) * r, x + (u + w) * r, y + (v + h) * r), fill=c)

    oval(0.016, 0.025, 1, 0.69, "#754120")
    oval(0, 0, 0.98, 0.665, "#e8dfd1")
    oval(0.01, 0.016, 0.928, 0.592, white)
    oval(0.032, 0.037, 0.843, 0.514, "#887866")
    oval(-0.231, -0.079, 0.633, 0.464, "#fff5d6")
    oval(0.105, 0.106, 0.721, 0.423, "#783516")
    for i in range(round(3 * r)):
        a = rng.random() * tau
        d = rng.random() ** 0.5
        c = rng.choice(("#8e421d", "#5e2d1b", "#aa5523", "#c06a39"))
        oval(0.105 + 0.68 * d * cos(a), 0.106 + 0.404 * d * sin(a), 0.015, 0.019, c)
        oval(
            -0.29 + 0.51 * d * cos(a),
            -0.104 + 0.399 * d * sin(a),
            0.025,
            0.01,
            rng.choice(("#f6e7c4", "#efe4d0", white)),
        )
    if variant % 3 != 1:
        for j in range(6):
            u, v = -0.44 + j * 0.177, -0.161 + j * 0.04
            scale = 1 - 0.078 * abs(2.5 - j)
            oval(u, v, 0.12, 0.304 * scale, "#9f4d1d")
            oval(u + 0.006, v - 0.016, 0.098, 0.287 * scale, "#f7b844")
            oval(u - 0.014, v - 0.022, 0.074, 0.245 * scale, "#d78623")
            for i in range(13):
                oval(
                    u + rng.uniform(-0.05, 0.061),
                    v + rng.uniform(-0.20, 0.21) * scale,
                    0.013,
                    0.025,
                    rng.choice(("#f7b844", "#a24c1a", "#ca7018")),
                )
    if variant % 2:
        oval(-0.342, -0.134, 0.342, 0.264, white)
        oval(-0.375, -0.158, 0.162, 0.135, "#efa21a")
        oval(-0.404, -0.194, 0.077, 0.029, "#ffe782")
    for i in range(7):
        oval(-0.669 + 0.055 * sin(i * 1.971), 0.199 + 0.036 * i, 0.06, 0.039, "#a12520")


def ezawa():
    emerald, shade, lime = "#005438", "#063c2c", "#16733f"
    saffron, ochre = "#ffd658", "#a3571e"

    def sun(x, y, r):
        # Draw the open ring and its dry brush ends as short, tapered strokes.
        circle(x, y, 0.401 * r, "#d11e1f")
        for i in range(6):
            a1 = 0.56 * tau - 0.033 * i
            a2 = 1.415 * tau - 0.016 * i
            rad = (0.566 + 0.084 * i) * r
            pts = []
            for j in range(70):
                a = a1 + (a2 - a1) * j / 69
                q = rad + sin(i * 2 + a * 3) * 0.023 * r
                pts.append((x + q * cos(a), y + q * sin(a)))
            art.d.line(pts, white, max(1, round(0.094 * r)))

    card("hinoya", 617, 178, emerald)
    sun(82, 92, 70)
    for i, c in enumerate("乃屋カレー"):
        text(c, 188 + i * 91, (97, 82, 71, 69, 65)[i], (80, 102, 99, 80, 68)[i], white, "sb")
    text("西池袋", 524, 135, 37, white, "b")
    card("hinoyaBlade", 194, 211, emerald)
    sun(43, 87, 35)
    text("乃屋", 126, 87, 48, white, "sb")
    text("カレー", 102, 145, 43, white, "sb", 165)
    card("door", 252, 122, "#1c2422")
    sun(58, 63, 51)
    text("乃屋", 172, 66, 67, white, "sb")
    card("copy", 198, 235, emerald)
    for i, s in enumerate(("始まり甘く", "後より辛い", "余韻残りし", "カレールウ")):
        spine(s.replace("ー", "｜"), 165 - i * 43, 29 + i * 10, 31, white)
    label("ezawa", "江 沢 ビ ル", "#8e4d38", white, 296, 65, "b", 0.6)
    card("win", 223, 81, shade)
    frame(3, 2, "#cfb382")
    text("神田カレーグランプリ", 111, 20, 17, saffron)
    text("優 勝 店", 110, 52, 31, saffron, "sb")
    card("bell", 176, 336, emerald)
    rect(6, 8, 164, 156, "#ffdaa7")
    curry_plate(88, 89, 78)
    text("名物カツカレー", 88, 31, 20, red, "sb", 161)
    circle(57, 200, 26, "#e54025")
    text("名物", 57, 200, 19, white)
    text("日乃屋", 89, 254, 32, white, "sb")
    text("カレー", 89, 295, 31, saffron, "sb")
    card("award", 189, 206, "#f5ce45")
    text("カツカレー", 94, 25, 28, black, "sb", 168)
    curry_plate(93, 104, 86)
    text("手仕込み", 96, 176, 24, "#912119", "sb")
    card("menu", 247, 315, "#eeb164")
    frame(3, 2, shade)
    rect(8, 9, 231, 36, emerald)
    sun(24, 28, 14)
    text("乃屋カレー  MENU", 137, 26, 21, white)
    for i, s in enumerate(
        ("名物カツ", "メンチカツ", "日乃屋カレー", "チーズ", "エビフライ", "唐揚げ", "牛すじ", "野菜", "温玉")
    ):
        y = 51 + i * 28
        rect(11, y, 224, 24, (red, "#b64016", "#d77318")[i % 3])
        curry_plate(36, y + 12, 19, i)
        text(s, 92, y + 12, 15, white, "b", 82)
        text("カレー", 156, y + 12, 13, paper)
        text("大盛", 209, y + 12, 12, saffron)
    card("poster", 198, 301, "#ffface")
    rect(4, 4, 190, 31, emerald)
    text("日乃屋カレー", 99, 21, 21, white, "sb")
    curry_plate(102, 91, 83, 2)
    text("名物カツカレー", 99, 149, 18, "#94292a", "sb")
    for j, t in enumerate(("温玉", "チーズ", "唐揚げ", "牛すじ", "野菜", "メンチ")):
        u, v = 35 + (j % 3) * 64, 193 + (j // 3) * 63
        curry_plate(u, v, 30, j + 1)
        text(t, u, v + 26, 13, ink)
    stack("flag", "日乃屋カレー".replace("ー", "｜"), emerald, white, 92, 328)
    stack("open", "営業中", shade, white, 69, 219)
    label("opend", "OPEN", ink, white, 99, 56)
    card("screen", 206, 132, "#edeae4")
    for i in range(4):
        curry_plate(53 + (i % 2) * 97, 34 + (i // 2) * 63, 48, i)
    for i, t in enumerate(("店内", "お持ち帰り")):
        rect(26 + i * 79, 45, 75, 39, "#9b1f1b")
        text(t, 63 + i * 79, 64, 18, white, "b", 69)
    card("cash", 244, 85, "#e6dcc0")
    for i, t in enumerate(("硬貨", "紙幣", "おつり")):
        rect(9 + i * 80, 9, 66, 66, "#c4c1ac")
        text(t, 42 + i * 80, 25, 14, ink)
        for j in range(2):
            rect(20 + i * 80, 45 + j * 9, 41 - j * 9, 4, ink)
    card("board", 165, 216, "#232628")
    frame(3, 6, "#85442a")
    rect(11, 12, 143, 104, "#ecd7aa")
    curry_plate(84, 59, 68, 1)
    text("カレー", 83, 141, 29, white, "sb")
    text("営業中", 82, 185, 26, saffron)
    label("counter", "カレーのお供に", paper, ink, 170, 38)
    art.sheet("ezawa", 1024, lossless=True, compact=True)


def drinks():
    # The cans are modelled. Only the small front panels and price strips
    # share the shop's original atlas.
    for i, (name, c) in enumerate(
        (("珈琲", "#50352c"), ("紅茶", red), ("緑茶", "#426426"), ("水", "#174c6d"), ("レモン", "#c4871a"))
    ):
        label("can" + str(i), name, c, white, 76, 74, "b", 0.31)
    label("vendor", "KIRIN", "#eceee9", red, 194, 53)
    label("refresh", "つめた〜い", "#174c6d", white, 119, 28)


def izumi_tenants(key):
    card(key, 204, 311, "#a09f96")
    for i, (name, bg, col) in enumerate(
        (
            ("不動産部", "#528244", white),
            ("5F", white, ink),
            ("Cisha", white, ink),
            ("Come true", white, "#936d48"),
            ("ALOHA", "#dcd25c", "#254f33"),
            ("EMILIE", white, ink),
            ("RUDOLPH", black, white),
            ("BAR ACE", "#311c15", paper),
            ("はち八", white, red),
            ("1F", white, ink),
        )
    ):
        x = 3 + 100 * (i % 2)
        y = 4 + 61 * (i // 2)
        rect(x, y, 97, 59, bg)
        text(name, x + 48, y + 27, 19, col, "sb", 87)
        if i not in (1, 9):
            text(str(5 - i // 2) + "F", x + 47, y + 46, 12, col)


def rikkyo():
    silver, clay, grey = "#eceee9", "#d6b584", "#625c53"
    navy, orange, cyan = "#174c6d", "#bf4b18", "#98d1e1"
    plum, grass = "#2d243d", "#426426"
    common()
    # The current white facade has a single, airy sign at roof level.
    card("life", 612, 151, "#f9faf6")
    for i in range(17):
        a = i / 17 * tau
        x, y = 92 + 63 * cos(a), 76 + 58 * sin(a)
        circle(x, y, 4 + i % 3, ("#555983", "#8299c1", "#adafcc")[i % 3])
        if i % 2 == 1:
            circle(x - 11, y + 6, 2, "#a8bbcf")
    text("L i f e   S u p p o r t", 359, 76, 43, "#555366", "s", 403)
    card("lifeHall", 263, 147, silver)
    text("Life Support", 131, 33, 26, grey, "s")
    text("ライフサポートクリニック", 131, 74, 17, ink, "r", 241)
    line(21, 94, 241, 94, 2, "#b6b8b4")
    text("武蔵屋ビル　1〜5階", 132, 119, 17, navy, "r")
    label("lifeDesk", "Life Support", "#e5d3b7", "#6f625a", 233, 41, "s", 0.72)
    label("musashi", "武 蔵 屋 ビ ル", silver, grey, 231, 56, "b", 0.53)
    card("vegas", 304, 147, white)
    text("AMUSEMENT BAR", 152, 17, 18, "#63233e")
    circle(151, 83, 52, "#a62421")
    circle(151, 83, 44, black)
    for j in range(3):
        x = 123 + 27 * j
        rect(x - 12, 51, 24, 44, white)
        text("A", x, 68, 18, red if j == 1 else black, "sb")
        circle(x, 85, 4, red if j == 1 else black)
    rect(67, 92, 170, 35, "#9a3c21")
    text("池袋 VEGAS", 151, 109, 24, "#ffdf79", "b")
    card("vegasBar", 168, 271, "#f2d775")
    text("池袋ベガス", 84, 28, 26, ink)
    text("AMUSEMENT", 84, 60, 17, "#6a2c28")
    for k in range(4):
        u = 29 + 35 * k
        rect(u - 15, 88, 30, 51, white)
        text("A", u, 101, 15, ink)
        text(("♦", "♠", "♥", "♣")[k], u, 124, 22, red if k % 2 == 0 else ink)
    text("BAR", 84, 177, 29, ink)
    text("Ｂ１Ｆ", 83, 228, 31, "#83242a")
    # Restaurant plaques are independently drawn. The recessed menu stand
    # has two discrete inserts so it reads from both the road and the stair.
    card("aitori", 367, 165, "#deb67e")
    text("炭 火 焼 鳥", 184, 36, 28, black, "sb")
    text("逢 鳥", 184, 103, 75, "#211918", "sb")
    rect(295, 116, 19, 24, "#a1402a")
    text("酒", 304, 127, 13, white)
    for i in range(2):
        for j in range(4):
            x, y = (4 + j * 2, 59 + 6 * j) if not i else (349 + j * 2, 20 + 4 * j)
            line(x, y, x + 19, y + 38, 2, ink)
    card("aiWhite", 133, 173, "#fff5df")
    spine("炭火", 98, 50, 39, black, "sb")
    spine("焼鳥", 39, 83, 39, black, "sb")
    for key, bg, fg in (("ai", white, ink), ("aiBox", "#18212b", "#cff9ff")):
        card(key, 160, 160, bg)
        art.d.arc((16, 15, 152, 150), 77, 218, fg, 5)
        art.d.arc((22, 10, 150, 143), 59, 199, fg, 2)
        text("逢", 89, 47, 56, fg, "sb")
        text("鳥", 93, 111, 53, fg, "sb")
        spine("炭火焼鳥", 133, 41, 16, fg)
        text("池袋", 46, 80, 14, fg, "sb")
    stack("purple", "逢鳥", plum, white, 51, 117)
    card("yakitori", 211, 292, "#f1e9d3")
    frame(4, 2, grey)
    text("炭火焼鳥　逢鳥", 105, 25, 23, ink, "sb")
    rect(13, 47, 185, 101, "#30201b")
    for j in range(3):
        y = 64 + 31 * j
        line(17, y + 4, 192, y - 4, 2, clay)
        for i in range(5):
            x = 84 + i * 21
            c = ("#a45027", "#678341", "#d68438")[(i + j) % 3]
            art.d.rounded_rectangle((x - 8, y - 12, x + 11, y + 8), 5, c)
            rect(x - 4, y - 7, 12, 3, "#713216")
            rect(x - 5, y - 3, 12, 2, "#edac57")
    for j, s in enumerate(("もも", "つくね", "ねぎま", "ささみ", "かわ", "砂肝")):
        spine(s, 181 - j * 31, 175, 18, ink)
    text("おしながき", 105, 261, 20, red, "sb")
    card("dental", 338, 91, white)
    rect(0, 0, 338, 10, grass)
    rect(0, 81, 338, 10, grass)
    circle(39, 44, 21, grass)
    circle(51, 37, 15, "#6f9636")
    text("イワサキ歯科", 198, 46, 35, grass, "b", 256)
    card("dentBlade", 127, 523, white)
    circle(56, 41, 22, grass)
    circle(77, 37, 17, "#87a655")
    spine("イワサキ歯科", 65, 109, 47, grass)
    text("３Ｆ", 63, 425, 21, ink)
    rect(0, 463, 127, 60, grass)
    text("Iwasaki", 64, 493, 22, white)
    card("sato", 256, 127, white)
    text("さとうメンタル", 128, 42, 30, orange)
    text("クリニック池袋", 128, 87, 29, orange)
    stack("satoBlade", "さとうメンタル", red, white, 79, 257)
    # Pale blue folded lightbox and second-hand height marker. A separate
    # unlit raised office name runs across the white ceramic fascia.
    card("bunko", 165, 501, cyan)
    spine("文庫ボックス", 109, 52, 54, "#7e271b")
    spine("文庫ボックス", 106, 48, 54, "#e03221")
    text("1F", 32, 212, 19, navy)
    spine("大地屋書店", 34, 251, 32, navy)
    card("bunkoThin", 57, 395, cyan)
    spine("文庫専門店", 28, 51, 35, red)
    spine("大地屋書店", 28, 268, 23, navy)
    card("bookblade", 174, 248, "#f4faf6")
    text("文庫ボックス", 87, 28, 22, navy)
    text("本", 84, 100, 103, "#c2291f", "sb")
    line(34, 195, 118, 195, 16, black)
    line(34, 195, 77, 165, 14, black)
    line(34, 195, 77, 226, 14, black)
    label("ohchiya", "大 地 屋 ビ ル", "#e3e1d7", "#5e5b57", 313, 57, "b", 0.74)
    label("bunkoTop", "文庫ボックス", "#f7fff9", "#178b91", 299, 72, "b", 0.72)
    label("jacket", "新 刊 ご 案 内", "#f5f1de", "#856330", 225, 53, "s", 0.60)
    label("fair", "文庫　新刊", white, red, 113, 36)
    # Original book covers in the four-level launch rack. No cover scans.
    for i, (name, bg, c) in enumerate(
        (
            ("雪どけ", navy, white),
            ("西口の夕方", "#f6c574", black),
            ("栞の間に", "#916177", white),
            ("ひと駅先", "#80cdd4", black),
            ("空の地図", "#e2e5dd", navy),
            ("池袋散歩", "#f0e4cd", red),
            ("坂をゆく", "#5c7056", white),
            ("木立と月", "#414253", paper),
        )
    ):
        card("title" + str(i), 68, 101, bg)
        rect(4, 3, 2, 96, c)
        circle(23, 70, 15, c)
        circle(18, 65, 11, bg)
        line(13, 72, 39, 63, 3, c)
        spine(name, 48, 19, 13, c)
        rect(2, 87, 64, 11, c)
        text("文 庫", 35, 92, 8, bg)
    card("event", 177, 219, "#eedfc4")
    frame(5, 3, white)
    for j in range(6):
        x, y = 12 + (j % 2) * 79, 14 + (j // 2) * 65
        c = (grass, navy, red, orange, "#424a47", blue)[j]
        rect(x, y, 74, 60, white)
        text(("案内", "読書会", "お知らせ", "文学", "新刊", "教室")[j], x + 37, y + 13, 13, c)
        for i in range(3):
            rect(x + 7, y + 25 + 9 * i, 56 - 5 * i, 4, c)
    # Street menu and small opal cube at the takoyaki take-out counter.
    card("hachi", 132, 144, "#fff4cf")
    for y in (42, 102):
        circle(66, y, 34, "#a71816")
        circle(66, y, 25, "#fff3dd")
    spine("はち八", 66, 33, 38, ink)
    rect(97, 5, 24, 54, blue)
    rect(13, 79, 24, 54, blue)
    spine("たこ焼", 109, 15, 15, white)
    spine("明石焼", 25, 89, 15, white)
    label("hachiThin", "ー たこ焼・明石焼・鉄板焼 ー", "#c3b9ac", "#37231a", 277, 38, "sb", 0.61)
    card("hachiBlade", 154, 155, "#1c1c23")
    text("た こ 焼", 77, 26, 26, white, "sb")
    text("明 石 焼", 77, 56, 26, white, "sb")
    text("焼そば・鉄板焼", 77, 85, 16, white)
    text("専 門 店", 77, 110, 21, white)
    text("HACHI HACHI", 77, 138, 15, "#f45b48")
    label("izumi", "泉 ビ ル", "#252c41", white, 147, 47, "s", 0.58)
    card("izumiHigh", 107, 682, "#a6a498")
    for i, (name, bg, col) in enumerate(
        (
            ("不動産部", grass, white),
            ("Come true", "#e5e4d9", grey),
            ("Cisha", white, black),
            ("ALOHA", "#dcb73c", "#284d25"),
            ("EMILIE", navy, white),
            ("RUDOLPH", black, white),
            ("BAR ACE", "#311c15", paper),
        )
    ):
        y = 5 + 96 * i
        rect(4, y, 99, 92, bg)
        text(name, 53, y + 44, 21, col, "sb", 91)
        text(("5F", "4F", "4F", "3F", "3F", "2F", "2F")[i], 49, y + 74, 14, col)
    card("izumiRed", 124, 105, "#b52c21")
    text("呑 処", 62, 21, 24, white, "sb")
    circle(62, 68, 28, ink)
    text("酒", 62, 68, 30, red, "sb")
    # Two awning windows carry independent graphics. Each is split by
    # a real mullion in the model.
    card("rudolph", 194, 215, "#201d20")
    c = "#66584b"
    for k in (-1, 1):
        line(97, 192, 97 + k * 8, 149, 3, c)
        line(97 + k * 8, 149, 97 + k * 63, 114, 3, c)
        line(97 + k * 63, 114, 97 + k * 77, 53, 3, c)
        line(97 + k * 43, 125, 97 + k * 54, 66, 2, c)
        line(97 + k * 57, 118, 97 + k * 45, 96, 2, c)
        line(97 + k * 52, 117, 97 + k * 84, 91, 2, c)
    text("BAR", 146, 27, 18, white, "r")
    spine("RUDOLPH", 146, 56, 19, white, "r")
    card("aloha", 193, 217, "#feeb8a")
    for i in range(72):
        t = min(1, i / 49)
        rect(
            0,
            3 * i,
            193,
            3,
            "#%02x%02x%02x" % (255 - round(119 * t), 221 - round(11 * t), 110 + round(49 * t)),
        )
    for x in (48, 145):
        circle(x, 94, 36, "#ce8228")
        circle(x, 94, 32, "#fff4b4")
        text("ALOHA", x, 85, 14, "#4b4823")
        text("WHISKY", x, 101, 13, "#4b4823")
        line(x - 28, 115, x + 28, 115, 3, "#36846c")
    label("ace", "BAR ACE", "#3d2b24", white, 149, 56, "sb", 0.61)
    izumi_tenants("izumiLobby")
    card("tako", 203, 113, "#f3e4c6")
    text("TAKE OUT MENU", 101, 18, 17, "#70201d", "sb")
    for i, t in enumerate(("たこ焼", "明石焼", "焼そば", "いか焼", "豚平焼")):
        r = 173 - i * 36
        rect(r - 16, 38, 32, 71, "#cfb794")
        rect(r - 15, 39, 30, 69, "#fff6dd")
        spine(t, r, 52, 17, black)
    card("griddle", 186, 245, "#1f1817")
    text("はち八", 93, 23, 23, "#f9d994", "sb")
    for j, t in enumerate(("たこ焼", "明石焼", "ソース", "ねぎ焼")):
        u, v = 49 + j % 2 * 87, 76 + j // 2 * 98
        circle(u, v, 39, "#d2c29c")
        circle(u, v, 34, "#612b1d")
        for k in range(6):
            x = u - 19 + (k % 3) * 19
            y = v - 9 + k // 3 * 19
            circle(x, y, 11, "#bc6428")
            circle(x - 1, y - 2, 10, ("#f2b55e", "#9d4122")[(j + k // 2) % 2])
            rect(x - 6, y - 5, 5, 2, "#ffe1a6")
            rect(x + 2, y + 2, 4, 3, grass)
            line(x - 12, y + 6, x + 12, y - 8, 2, "#ffeab8")
        text(t, u, v + 49, 14, white, "sb")
    card("osaka", 113, 221, "#9a673a")
    spine("たこ焼の生地", 94, 36, 15, red, "sb")
    for q, t in enumerate(("出汁をたっぷり", "ふんわりと焼いた", "熱々のたこ焼", "本場大阪の味")):
        spine(t, 69 - 18 * q, 29, 15, ink, "sb")
    drinks()
    art.sheet("rikkyo", 1024, lossless=True, compact=True)


def campus():
    from random import Random

    seed = Random(32911)
    drinks()
    cream, rust, navy = "#f8efdd", "#943524", "#193856"
    common()
    # A flowering tree now occupies the fascia that used to carry the large
    # Hinata lettering. Draw branches recursively and keep the name on the
    # smaller red-edged blade visible from the bookstore side.
    card("tree", 485, 234, "#fff8ee")
    colours = ("#822f30", "#904539", "#773839", "#72342f", "#a76357", "#834244")

    def bough(x, y, r, a, depth):
        dx, dy = cos(a) * r, sin(a) * r
        line(x, y, x + dx, y + dy, max(1, round(r * 0.17)), "#612b23")
        if depth == 0:
            for i in range(13):
                u = x + dx + seed.uniform(-9, 9)
                v = y + dy + seed.uniform(-7, 7)
                if (u - 237) ** 2 * 0.245 + (v - 103) ** 2 < 9410:
                    circle(u, v, seed.uniform(2, 5), seed.choice(colours))
        else:
            for i in (-1, 0, 1):
                bough(x + dx, y + dy, r * 0.687, a + i * 0.551 + seed.uniform(-0.15, 0.15), depth - 1)

    for i in (-3, -2, -1, 0, 1, 2, 3):
        bough(237, 201, 73, -tau * 0.25 + i * 0.417, 4)
    for j in range(827):
        t = seed.random() * tau
        d = seed.random() ** 0.5
        x, y = 236 + 203 * cos(t) * d, 102 + 90 * sin(t) * d
        if 35 < x < 432 and y > 12:
            circle(x, y, seed.uniform(1.25, 4.6), seed.choice(colours))
    # Ground line, wind-borne petals and a small name tile.
    art.d.ellipse((163, 212, 315, 278), "#858A42", outline="#453625", width=2)
    for j in range(38):
        x = seed.randrange(171, 301)
        line(x, 223, x + 3, 218, 1, "#505629")
    for j in range(67):
        x, y = seed.uniform(2, 483), seed.uniform(3, 222)
        if (x - 236) ** 2 * 0.217 + (y - 108) ** 2 > 9270:
            circle(x, y, seed.uniform(0.8, 2.2), seed.choice(("#e4aaa5", "#dcbbc5", "#efc7b3")))
    rect(441, 145, 32, 77, ink)
    rect(443, 147, 28, 73, white)
    spine("ひなた", 457, 161, 19, ink, "sb")
    line(235, 194, 235, 223, 19, "#733b32")
    line(225, 216, 202, 221, 4, "#733b32")
    line(246, 216, 261, 222, 4, "#733b32")
    card("hinata", 155, 311, white)
    frame(5, 2, ink)
    text("やきとん", 77, 36, 26, red, "sb", 133)
    spine("ひなた", 72, 91, 69, ink, "sb")
    rect(109, 258, 25, 27, red)
    text("酒", 121, 271, 16, white)
    card("gyu", 172, 195, white)
    frame(3, 6, ink)
    text("炭 火 焼 肉", 86, 31, 26, black, "sb")
    rect(21, 59, 130, 112, black)
    text("牛角", 86, 111, 59, white, "sb")
    label("first", "ファーストビル", cream, ink, 231, 59, "b", 0.51)
    label("ume", "梅 本 ビ ル", "#e1e0d8", black, 236, 69, "sb", 0.56)
    # The broad, matt-white awning reads westward into the narrowing
    # street. The oval green plaque above it is raised metal in the master.
    label("salon", "EYELASH   EYEBROW", "#ece8df", black, 188, 49, "b", 0.54)
    label("consult", "東京学舎", "#3f779c", white, 176, 56, "sb", 0.54)
    card("study", 147, 363, "#f7f3e8")
    text("当ビル 3F", 73, 25, 22, red, "b")
    text("不動産", 73, 59, 33, red, "b")
    text("東京工芸不動産", 73, 93, 16, ink, "sb")
    rect(43, 110, 61, 203, "#2064a5")
    spine("有料自習室", 74, 133, 34, white, "b")
    spine("年中無休", 118, 134, 15, red)
    text("東京学舎", 73, 337, 23, red)
    label("glotech", "G L O T E C H", "#117154", white, 242, 63, "s", 0.56)
    stack("office", "茜設計", "#374242", white, 138, 347, "r")
    label("hallsign", "IZUMI Bldg", "#282b57", white, 204, 65, "s", 0.56)
    izumi_tenants("directoryIzumi")
    card("emilie", 164, 217, "#f0efe3")
    rect(22, 44, 120, 128, "#2a3152")
    text("L O U N G E", 82, 59, 14, paper, "r", 106)
    text("E M I L I E", 82, 83, 23, white, "r", 117)
    text("20        16", 82, 157, 16, white, "s")
    card("upperList", 141, 248, white)
    for i in range(2):
        for j in range(2):
            x, y = 6 + 65 * i, 5 + 62 * j
            rect(x, y, 60, 57, "#533427")
            for k in range(4):
                u = x + 11 + 19 * (k % 2)
                v = y + 14 + 20 * (k // 2)
                circle(u, v, 9, "#d9c395")
                circle(u, v, 7, ("#91482d", "#dda46e")[i])
    text("4 F", 109, 152, 17, ink)
    text("Cisha", 67, 178, 39, black, "sb")
    text("FOOD & DRINK", 70, 218, 15, ink, "s", 117)
    card("yakiniku", 176, 181, "#231e1b")
    text("牛角", 88, 87, 72, white, "sb", 141)
    text("Gyu-Kaku", 87, 154, 17, paper, "s")
    label("doortag", "引　PULL", "#574c3d", white, 90, 37, "b", 0.46)
    card("pair", 266, 151, "#ebd9b8")
    frame(3, 2, "#482416")
    rect(137, 16, 115, 46, "#be482a")
    rect(13, 15, 112, 12, ink)
    text("本日のおすすめ", 69, 46, 13, ink, "sb")
    text("炭 火 焼 肉", 194, 39, 19, white, "sb")
    for i in range(9):
        y = 63 + 8 * i
        if i != 3:
            rect(21, y, 97 - (17 * i) % 31, 2, "#90674f")
        rect(148, y + 4, 93 - (13 * i) % 29, 2, "#996043")
    line(133, 3, 133, 148, 2, "#ab916b")
    card("gyukaku", 306, 104, "#fff0cc")
    frame(3, 4, black)
    rect(13, 15, 76, 74, ink)
    text("牛角", 51, 49, 31, white, "sb", 65)
    text("炭火焼肉酒家", 196, 33, 26, ink, "sb", 183)
    text("Gyu-Kaku", 194, 70, 29, ink, "s")
    # Brass-framed blue tower with individual tenants and an extra
    # miniature six-space directory at the foot of the name boards.
    card("directory", 167, 793, "#1163a2")
    for i, (item, tag, bg, c) in enumerate(
        (
            ("GLOTECH", "グローテック", "#087659", white),
            ("有料自習室", "東京学舎", white, "#2667aa"),
            ("ひなた", "やきとん", cream, ink),
            ("牛角", "炭火焼肉酒家", white, ink),
            ("麻雀", "アミューズ", "#ed6c19", "#253359"),
        )
    ):
        v = 3 + 130 * i
        rect(33, v, 132, 126, bg)
        if i == 3:
            rect(50, v + 9, 99, 79, black)
            rect(57, v + 17, 85, 64, bg)
        if i == 2:
            text(tag, 88, v + 29, 19, red, "sb")
            text(item, 99, v + 72, 38, black, "sb", 118)
        else:
            text(item, 99, v + 46, 39 if i > 1 else 21, c, "sb", 120)
            text(tag, 99, v + 105, 16, c, "b", 119)
        text(("4F", "3F", "2F", "1F", "B1")[i], 17, v + 66, 13, white)
    text("ファーストビル", 84, 670, 15, white, "b", 133)
    for i, (label_text, bg, fg) in enumerate(
        (
            ("東京学舎", white, rust),
            ("GLOTECH", "#0a7956", white),
            ("茜設計", "#535451", white),
            ("牛角", white, ink),
            ("アミューズ", "#e1661d", white),
            ("ひなた", cream, red),
        )
    ):
        x = 6 + 53 * (i % 3)
        y = 690 + 49 * (i // 3)
        rect(x, y, 49, 45, bg)
        text(label_text, x + 25, y + 22, 13, fg, "sb", 47)
    for name, w, h in (("stairs", 191, 264), ("mahjong", 128, 323)):
        card(name, w, h, "#e9681d" if name == "stairs" else "#3d3d49")
        art.d.polygon([(0, h * 0.4), (w * 0.45, h * 0.5), (0, h * 0.82)], "#27375f")
        rect(4, 5, w - 8, 43, "#e46619")
        text("アミューズ", w * 0.5, 27, 21, white, "b", w - 10)
        if name == "stairs":
            text("Mahjong", w * 0.5, 78, 26, white, "sb", 166)
            text("麻 雀", w * 0.5, 141, 71, "#29315a", "b", w - 14)
            text("麻 雀", w * 0.5, 141, 61, white, "b", w - 28)
            text("Ｂ１Ｆ", w * 0.5, 219, 28, white, "sb")
        else:
            spine("麻雀", w * 0.5, 102, 81, "#101c3c", "b")
            spine("麻雀", w * 0.5, 102, 73, white, "b")
            text("B1F", w * 0.5, 277, 27, white, "b")
    # Original stair mural of braziers, skewers, sake cups and a pig.
    card("mural", 421, 329, "#f8f2e3")
    warm = "#b85f2f"

    def sake(x, y):
        art.d.polygon(
            [(x - 13, y - 12), (x + 13, y - 12), (x + 9, y + 12), (x - 9, y + 12)], warm, outline=ink
        )
        art.d.line([(x + 13, y - 8), (x + 21, y - 6), (x + 21, y + 4), (x + 10, y + 9)], ink, 2)
        line(x - 4, y - 4, x - 4, y + 8, 2, white)
        for k in range(4):
            circle(x - 10 + k * 7, y - 11, 5, white)

    def skewer(x, y):
        for u in range(3):
            line(x + u * 7 - 19, y + 23, x + u * 7 + 7, y - 21, 2, ink)
            for i in range(3):
                circle(x + u * 7 - 6 + i * 5, y + 2 - i * 8, 5, (rust, warm)[(u + i) % 2])

    def pan(x, y):
        art.d.polygon(
            [(x - 19, y - 4), (x + 19, y - 4), (x + 13, y + 11), (x - 13, y + 11)], warm, outline=ink
        )
        art.d.ellipse((x - 20, y - 10, x + 20, y + 3), white, outline=ink, width=2)
        for j in range(7):
            circle(x + 13 * cos(j), y - 3 + 5 * sin(j), 3, ("#6b8337", warm)[j % 2])
        for j in (-1, 0, 1):
            line(x + 7 * j, y - 13, x + 7 * j + 3, y - 23, 1, ink)

    def pig(x, y):
        art.d.ellipse((x - 16, y - 10, x + 14, y + 11), warm, outline=ink)
        circle(x + 9, y - 3, 10, warm)
        art.d.polygon([(x + 6, y - 11), (x + 7, y - 16), (x + 11, y - 10)], ink)
        circle(x + 13, y - 5, 1, ink)
        rect(x + 15, y - 3, 8, 5, warm)
        for i in (-9, 9):
            line(x + i, y + 8, x + i, y + 15, 2, ink)
        art.d.arc((x - 23, y - 12, x - 15, y - 6), 12, 310, ink, 1)

    for i, draw in enumerate((pan, pig, sake, skewer, pan, sake, skewer, pig)):
        draw(31 + 49 * i, 34 + (i % 3) * 8)
    for i, draw in enumerate((sake, pan, pig, skewer, pan, sake)):
        draw(154 + 45 * i, 109 + (i % 2) * 23)
    text("やきとん", 56, 91, 17, ink, "sb")
    text("ひなた", 66, 119, 30, black, "sb")
    for j, t in enumerate(("香ばしい串をひとつ", "ゆっくり煮込んだ一皿", "あたたかな酒の席")):
        text(t, 89, 160 + 18 * j, 11, ink, "r", 154)
    for i, draw in enumerate((skewer, sake, pan, pig, pan, skewer)):
        draw(39 + 49 * i, 248 - i * 6)
    for i in range(29):
        circle(seed.randint(12, 407), seed.randint(11, 286), 1.5, "#c3784b")
    card("drinkmenu", 205, 282, "#203126")
    frame(2, 4, "#a5714b")
    text("ひなた", 102, 36, 33, white, "sb")
    for j, t in enumerate(("やきとん", "串 焼 き", "煮 込 み", "ハイボール", "ビール")):
        text(t, 95, 83 + j * 38, 21, cream if j % 2 == 0 else "#e1c178", "sb")
        circle(26, 83 + j * 38, 4, white)
        line(39, 103 + j * 38, 176, 103 + j * 38, 1, "#aba696")
    card("board", 185, 277, "#381e19")
    frame(5, 3, cream)
    text("焼肉", 92, 30, 31, cream, "sb")
    text("食べ放題", 92, 64, 30, cream, "sb")
    for j in range(4):
        x, y = 52 + 80 * (j % 2), 116 + (j // 2) * 70
        circle(x, y, 34, "#1c1816")
        circle(x, y, 29, "#d0bc95")
        for i in range(5):
            u, v = x - 22 + i * 9, y - (i % 2) * 6
            art.d.rounded_rectangle((u, v - 14, u + 9, v + 18), 4, ("#de8270", "#a03c2c")[j % 2])
            line(u, v - 4, u + 7, v - 9, 2, "#ffe4bc")
    text("Gyu-Kaku", 92, 245, 19, white)
    card("skewers", 168, 255, cream)
    frame(3, 2, "#9e7846")
    text("やきとん", 84, 26, 21, red, "sb")
    for j, t in enumerate(("かしら", "たん", "はらみ", "つくね", "しろ")):
        spine(t, 141 - 27 * j, 66, 20, ink, "sb")
        line(151 - j * 27, 137, 151 - j * 27, 189, 2, rust)
        for i in range(3):
            rect(146 - j * 27, 142 + i * 12, 12, 10, "#ad542a" if i % 2 else "#71311b")
    text("ひなた", 84, 221, 23, ink, "sb")
    art.sheet("campus", 1024, lossless=True, compact=True)
    art.letters([("b", "茜設計")], filename="campus-type.json")


if __name__ == "__main__":
    jobs = {fn.__name__: fn for fn in (kandaya, koban, ezawa, rikkyo, campus)}
    for name in sys.argv[1:] or jobs:
        jobs[name]()
