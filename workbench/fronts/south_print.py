"""Typeset public-facing signs from the north and south ends of the existing walk.
The artwork is drawn here. No photo is baked into a window, label or façade.
"""

from math import sin, cos, tau
from artwork import card, text, line, rect, circle, frame, paper, ink

green = "#3e9269"
wine = "#5d2722"
buff = "#e9d7b4"
chalk = "#fffaf0"


def menu_sample(x, y, j, i):
    # Distinct compositions for each tenant. No photographed menu is copied.
    from alley_print import dish
    import artwork as art

    red = "#b6361e"
    garnish = "#74924d"
    if j == 0:
        # sashimi, grilled whole fish, chilled tofu
        rect(x - 25, y - 21, 50, 42, "#241f1a")
        if i == 0:
            circle(x + 1, y, 17, "#3e6337")
            for b in [-1, 0, 1]:
                for k in range(4):
                    xx = x - 13 + k * 8
                    yy = y + 10 * b
                    line(xx - 2, yy + 2, xx + 3, yy - 3, 7, ["#cb5a4c", "#fdedc7", "#e38c60"][b + 1])
                    line(xx - 1, yy + 2, xx + 2, yy - 1, 1, "#ffc89f")
        elif i == 1:
            line(x - 18, y + 7, x + 15, y - 5, 13, "#b78145")
            for k in range(4):
                line(x - 10 + k * 7, y + 1 - k * 2, x - 5 + k * 7, y + 7 - k * 2, 2, "#68442f")
            art.d.polygon([(x + 13, y - 4), (x + 20, y - 16), (x + 23, y - 2)], "#eab263")
            circle(x - 13, y - 10, 5, "#ffc742")
        else:
            rect(x - 13, y - 14, 26, 30, "#c5ba9e")
            rect(x - 13, y - 14, 26, 22, chalk)
            for k in range(13):
                circle(x + 6 * sin(k * 9), y - 2 + 4 * cos(k * 2), 2, garnish if k % 3 else "#b67947")
    elif j == 1 or (j == 2 and i == 0):
        dish(x, y, 22, i if j == 1 else 1)
        if j == 2:
            line(x - 16, y + 16, x + 14, y - 16, 2, "#bb5735")
            circle(x + 13, y + 11, 5, "#ffdf72")
    elif j == 2:
        if i == 1:
            # omelette
            rect(x - 25, y - 19, 50, 38, "#49352d")
            for a in range(5):
                line(x - 17 + 8 * a, y + 10, x - 12 + 8 * a, y - 11, 7, "#f4bc49")
                line(x - 15 + 8 * a, y + 8, x - 10 + 8 * a, y - 11, 2, "#ffe492")
            circle(x + 17, y + 11, 5, chalk)
        else:
            circle(x, y, 23, "#36322c")
            circle(x, y, 20, "#ffd783")
            for k in range(11):
                circle(x + 13 * sin(k * 3.9), y + 13 * cos(k * 3.9), 5, garnish if k % 2 else "#ab4823")
            circle(x, y, 9, chalk)
            circle(x - 1, y, 6, "#ff9928")
    else:
        # red stew, pajeon, assorted vegetables
        circle(x, y, 24, "#302822")
        circle(x, y, 20, [red, "#d3973b", "#f5cd8a"][i])
        if i == 0:
            for k in range(9):
                circle(x + 12 * cos(k * 3), y + 12 * sin(k * 3), 4, ["#ffe3a0", garnish, "#fe812d"][k % 3])
            rect(x - 5, y - 5, 9, 8, chalk)
        elif i == 1:
            for k in range(6):
                line(x - 12 + k * 4, y - 13, x - 8 + k * 4, y + 13, 2, garnish)
            for d in (-1, 1):
                line(x - 14, y - 14 * d, x + 14, y + 14 * d, 2, "#764225")
        else:
            for k in range(6):
                a = tau * k / 6
                circle(
                    x + 12 * cos(a),
                    y + 12 * sin(a),
                    6,
                    [red, "#634222", garnish, "#ffa52a", buff, "#aac257"][k],
                )
            circle(x, y, 6, "#ffec8c")


def draw(name, label, stack, poster):
    if name == "steps":
        card("type", 474, 91, "#874b39")
        # The running bond is interrupted by dark vertical joints under the awning.
        for j in range(7):
            y = 13 * j
            line(0, y, 474, y, 1, "#b89883")
            for i in range(16):
                x = (j % 2) * 16 + 32 * i
                line(x, y, x, y + 13, 2, "#b79580")
        for x, y, c in [(273, 53, "#482322"), (270, 48, "#e3d0b3")]:
            text("S h i n a n o y a", x, y, 43, c, "s", 365)
        for x in [43, 58]:
            circle(x, 45, 29, buff)
            circle(x, 45, 26, "#874b39")
        text("S", 46, 43, 41, buff, "s")
        label("canvas", "Shinanoya", "#f4e5ca", wine, 296, 49, "s")
        label("salon", "S a l o n     d e    b e a u t é", green, chalk, 258, 72, "s")
        stack("blade", "信 濃 屋", wine, paper, 65, 180)
        card("wall", 83, 186, paper)
        text("2F", 42, 26, 17, wine)
        line(9, 47, 74, 47, 1, wine)
        text("3F", 42, 78, 17, green)
        line(9, 99, 74, 99, 1, green)
        text("4F", 42, 132, 17, ink)
        card("red", 120, 71, "#af1e18")
        text("S", 59, 29, 33, buff, "s")
        text("Shinanoya", 59, 56, 17, buff, "s")
        for i, (bg, c) in enumerate([(paper, wine), (wine, buff), ("#ede5b6", ink), ("#243532", buff)]):
            card("neck" + str(i), 33, 42, bg)
            frame(1, 1, c)
            text(["赤", "S", "白", "M"][i], 16, 15, 13, c, "s")
            line(7, 28, 25, 28, 1, c)
            line(10, 33, 23, 33, 1, c)
        label("shelf", "W I N E     /     S P I R I T S", wine, chalk, 216, 37, "s")
        label("cork", "W H I S K Y", buff, ink, 100, 27, "s")
        label("sale", "おすすめ", chalk, wine, 101, 39)
    elif name == "hotel":
        label("hall", "E N T R A N C E", "#282623", buff, 280, 64, "s")
        label("rear", "通 用 口", "#473e3a", chalk, 121, 55)
        card("brass", 166, 212, "#bca680")
        frame(6, 2, wine)
        text("1 F", 83, 42, 24, wine, "s")
        line(15, 73, 151, 73, 1, wine)
        text("受 付", 83, 109, 26, wine)
        text("R E C E P T I O N", 83, 155, 15, wine, "s")
        label("push", "呼 出", ink, chalk, 48, 28)
        card("lift", 52, 80, "#242421")
        text("１", 26, 37, 40, "#fff8c5")
    elif name == "lodge":
        label("hid", "hotel hisoca", "#8d816c", chalk, 423, 62, "s")
        label("hisoca", "i k e b u k u r o", "#554d40", chalk, 266, 73, "s")
        card("totem", 88, 125, "#343436")
        text("h i", 44, 29, 27, chalk, "s")
        text("so", 44, 61, 28, chalk, "s")
        text("ca", 44, 93, 28, chalk, "s")
    elif name == "arcade":
        # Yoro no Taki Ikebukuro Building, 1–10–15. Each board has its own
        # frame or fabric. The public notices and dishes below are drawings.
        red = "#ad1a26"
        navy = "#111728"

        def blossom(x, y, r, c, bg):
            circle(x, y, r, c)
            circle(x, y, r * 0.91, bg)
            for j in range(8):
                a = j * tau / 8
                for i in range(6):
                    t = (i + 1) * r * 0.103
                    circle(x + t * cos(a), y + t * sin(a), (t * 0.34 + r * 0.027), c)
            circle(x, y, 0.16 * r, bg)
            circle(x, y, 0.095 * r, c)

        card("noren", 643, 114, navy)
        blossom(56, 56, 49, chalk, navy)
        text("一軒め酒場", 350, 55, 92, chalk, "sb", 468)
        rect(604, 29, 23, 51, red)
        text("酒", 615, 42, 19, chalk)
        text("肴", 615, 65, 19, chalk)
        label("cloth", "おやじが喜ぶこだわりの酒と肴だけの店", navy, buff, 640, 52, "sb", 0.75)
        card("motto", 296, 179, "#e6d8c1")
        from artwork import spine

        for j, t in enumerate(["おやじが", "喜ぶ", "こだわりの", "酒と肴", "だけの店"]):
            spine(t, 261 - j * 56, 22, 30 if len(t) > 4 else 36, ink, "sb")
        card("identity", 176, 231, "#25242a")
        frame(3, 2, chalk)
        blossom(88, 81, 66, chalk, "#25242a")
        text("一軒め酒場", 88, 172, 29, chalk, "sb", 149)
        text("営業時間", 88, 196, 12, buff)
        text("8:00 ～ 24:00", 88, 211, 14, chalk)
        card("kan", 193, 57, red)
        text("韓激", 96, 30, 40, chalk)
        card("yoro", 262, 57, chalk)
        for y, r in [(20, 8), (34, 12)]:
            circle(22, y, r, red)
        text("養 老 乃 瀧", 151, 23, 31, ink, "sb", 191)
        text("創業昭和十三年", 153, 47, 10, red)
        card("ikken", 246, 57, chalk)
        blossom(26, 29, 23, ink, chalk)
        text("一軒め酒場", 146, 29, 36, ink, "sb", 179)
        label("fish", "だんまや水産", "#267bbb", chalk, 215, 57, "sb")
        card("prices", 311, 164, chalk)
        for i, dish in enumerate(
            "串揚げ 煮込み 唐揚げ ポテサラ 冷奴 餃子 枝豆 漬物 ハイボール 生ビール".split()
        ):
            xx = 292 - 30 * i
            spine(dish, xx, 17, 16, ink, "sb")
            text(str([150, 270, 320, 230, 160, 260, 220, 230, 250, 450][i]), xx, 130, 13, red)
            line(xx - 13, 8, xx - 13, 149, 1, "#d8cabb")
        rect(1, 154, 308, 8, navy)
        card("list", 112, 117, "#ead8b8")
        frame(4, 1, red)
        text("お品書き", 56, 18, 17, ink, "sb")
        for i in range(4):
            line(13, 39 + 18 * i, 93 - i * 7, 39 + 18 * i, 5, ink if i != 2 else red)
        card("tower", 261, 296, "#191813")
        text("養老乃瀧池袋ビル", 130, 19, 18, chalk)
        for j, (t, c) in enumerate(
            zip(["だんまや水産", "一軒め酒場", "養老乃瀧", "韓激"], ["#3180aa", "#434035", "#8b5e34", red])
        ):
            x = 36 + 62 * j
            rect(x - 28, 42, 55, 39, c)
            text(t, x, 52, 10, chalk, "b", 52)
            text(["B1F", "1F", "2F", "3F"][j], x, 69, 13, chalk)
            for i in range(3):
                y = 118 + i * 65
                rect(x - 28, y - 30, 56, 60, ["#a58152", "#bd9c6a", "#935734", "#df7f29"][(j + i) % 4])
                menu_sample(x, y, j, i)
        label("seal", "寿", red, chalk, 64, 64, "sb")
        label("paper", "こだわりの逸品", buff, red, 247, 49, "sb")
        for a, (key, title, names) in enumerate(
            [
                ("slate", "おすすめ", ["もつ煮", "串焼き", "揚げたて"]),
                ("daily", "本日の逸品", ["刺身盛り", "焼き魚", "冷奴"]),
            ]
        ):
            card(key, 163, 230, ("#fffaf0", "#f5d5b5")[a])
            rect(7, 8, 149, 34, red if a == 0 else navy)
            text(title, 81, 25, 21, chalk, "sb")
            for i, name in enumerate(names):
                y = 74 + i * 60
                menu_sample(45 if not a else 116, y, 1 - a, i)
                x = 114 if not a else 45
                text(name, x, y - 6, 15, ink, "sb")
                line(x - 31, y + 11, x + 31, y + 11, 3, red)
        card("grill", 149, 211, "#9d2c21")
        frame(4, 1, "#f3c788")
        text("韓激", 74, 26, 26, chalk, "sb")
        menu_sample(42, 78, 3, 0)
        menu_sample(105, 78, 3, 1)
        text("韓国料理", 74, 123, 20, buff, "sb")
        text("３Ｆ", 74, 162, 38, chalk, "sb")
        line(20, 191, 129, 191, 2, "#ffcb8e")
    elif name == "offices":
        stack("banner", "山形牛一頭買い", "#943c23", buff, 131, 553)
        stack("hallmark", "牛兵衛 草庵", chalk, ink, 151, 422)
        label("name", "牛 兵 衛", chalk, ink, 296, 71, "sb")
        label("under", "焼肉茶房", ink, chalk, 212, 66, "sb")
        label("lobby", "日 髙 ビ ル", "#3f3b38", chalk, 199, 54)
        # The street window is covered, not an open kitchen.
        card("red", 428, 202, "#deb589")
        for x in range(18, 434, 19):
            line(x, 0, x, 201, 1, "#dba779")
        for j in range(4):
            for i in range(3):
                x, y = 37 + 65 * j, 47 + i * 55 - j * 15
                circle(x, y, 33, "#742f24")
                circle(x - 4, y, 27, "#b74732")
                for k in range(4):
                    a = (k - 2) * 11
                    line(x + a - 7, y - 19, x + a + 5, y + 16, 3, "#eeb08c")
        text("山 形 牛", 341, 117, 35, wine, "sb")
        text("一 頭 買 い", 341, 161, 23, ink, "sb")
        card("menu", 110, 174, "#322422")
        for j in range(4):
            for i in range(2):
                x = 29 + 51 * i
                y = 21 + 42 * j
                circle(x, y, 19, "#fcda9d")
                for h in range(3):
                    line(x - 7 + h * 7, y - 9, x - 10 + h * 7, y + 8, 5, "#a8462f")
    elif name == "delivery":
        label("title", "CAFFÈ   ITALIAN   TOMATO", chalk, "#60251d", 560, 74, "s")
        label("shade", "ITALIAN TOMATO", "#9b2520", chalk, 230, 37, "s")
        card("pomodoro", 108, 108, "#a12821")
        circle(54, 60, 33, chalk)
        circle(52, 59, 29, "#b32a20")
        for i in range(5):
            a = tau * i / 5
            line(53, 32, 53 + 20 * cos(a), 32 + 11 * sin(a), 5, chalk)
        label("eat", "大 戸 屋", "#132b4d", chalk, 244, 87, "sb")
        label("bass", "BASS ON TOP", ink, "#fefdf2", 244, 66)
        label("iso", "i s o", ink, chalk, 121, 59, "s")
        label("sign", "ごはん処", chalk, "#132b4d", 174, 53)
        stack("vertical", "大戸屋", "#193152", chalk, 81, 249)
        label("pick", "PICK UP", wine, chalk, 135, 45)
        label("cake", "CAKE", wine, buff, 116, 32, "s")
        poster("pasta", "トマトパスタ", "香りを楽しむ季節のひと皿", wine, buff, "PASTA", "meal")
        poster("sweet", "苺のケーキ", "コーヒーとご一緒に", wine, paper, "SWEETS", "cake")
