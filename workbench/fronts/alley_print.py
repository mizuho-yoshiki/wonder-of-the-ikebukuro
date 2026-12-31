"""Small-format original signs for four particularly narrow frontages.
Reconstruct the hierarchy and colours in the street references. Avoid inventing
specific offers, phone numbers, opening dates or descriptions of individuals.
"""

from math import cos, sin, tau
from artwork import card, text, circle, line, rect, frame, paper, ink

chalk = "#fffbee"
scarlet = "#be2e21"
blue = "#123a58"
rose = "#992139"
amber = "#eac57b"
gold = "#ffc748"
grape = "#482633"
black = "#171719"


def dish(x, y, r, mode):
    circle(x, y, r + 2, "#562c24")
    circle(x, y, r, "#fcf2d2")
    circle(x, y, r - 2, "#ceb284")
    if mode == 0:
        circle(x, y, r - 3, "#915231")
        for i in range(6):
            a = i * tau / 6
            u = x + 0.44 * r * cos(a)
            v = y + 0.46 * r * sin(a)
            circle(u, v, r * 0.318, "#d98459")
            line(u - r * 0.14, v + r * 0.17, u + r * 0.14, v - r * 0.2, 2, "#f4cd9b")
        circle(x, y, r * 0.26, "#668744")
    else:
        for j in (-1, 0, 1):
            v = y + 0.41 * r * j
            if mode == 1:
                line(x - r * 0.7, v, x + r * 0.84, v - 3, 2, "#805332")
            for i in range(4):
                u = x + r * (i - 1.5) * 0.304
                circle(u, v - i, r * 0.184, ["#b55532", "#e29d55", "#d87839", "#e6974d"][i])
        if mode == 2:
            circle(x + r * 0.37, y - 0.31 * r, 0.24 * r, "#9ba947")


def skewers():
    # A low, very wide board. Two groups of skewers with their own names,
    # charred edges and sauce streaks fill it without stretching the wall menu.
    import artwork as art

    card("pavement", 344, 228, "#281817")
    frame(3, 2, "#b68a5f")

    def stick(x, y, angle, which):
        def p(u, v):
            return x + v * sin(angle) + u * cos(angle), y + v * cos(angle) - u * sin(angle)

        line(*p(0, -11), *p(0, 108), 3, "#ddae66")
        for j in range(5):
            v = 20 * j
            fill = ["#9c4729", "#cf8148", "#eca765", "#b9532c", "#994124"][(j * which + which) % 5]
            for u, r, tone in [(0, 11, "#632b1d"), (-1, 9, fill), (-4, 3, "#edbf7e")]:
                circle(*p(u, v + sin(j * 2)), r, tone)
            line(*p(-8, v - 3), *p(4, v + 1), 2, "#793320")
            circle(*p(5, v + 4), 2, "#411b13")

    art.d.ellipse((3, 13, 205, 194), fill="#64392a", outline="#af7956", width=3)
    for j in range(6):
        stick(33 + j * 29, 47 + 12 * cos(j * 2.9), 0.4 - 0.15 * j, j + 1)
    for j in range(7):
        x = 28 + 4 * j
        line(x, 144 - j % 3, x - 12, 166 - j, 4, ["#659346", "#8a9d53"][j % 2])
    for i, msg in enumerate(["やきとん", "串盛り", "大 王"]):
        text(msg, 265, 34 + 47 * i, 32 if i == 0 else 38, amber if i == 1 else chalk, "sb", 142)
    rect(196, 154, 136, 29, scarlet)
    text("自慢の串焼き", 264, 168, 19, chalk, "b")
    text("かしら    レバー    はつ    たん", 171, 204, 20, paper, "sb", 312)


def beef():
    # A red and white vertical barbecue menu, with marbled slices fanned
    # across a dark platter. Keep the lower cards legible at an oblique angle.
    import artwork as art

    card("menu", 202, 344, "#f7edda")
    frame(3, 3, "#ae2417")
    rect(7, 8, 188, 42, "#ac2214")
    text("焼肉定食", 102, 29, 36, chalk, "sb", 161)
    art.d.ellipse((8, 57, 194, 170), fill="#322721", outline="#675047", width=4)
    for j in range(6):
        a = 0.35 * (j - 2.5)

        def p(u, v):
            return 99 + v * sin(a) + u * cos(a), 153 - v * cos(a) + u * sin(a)

        art.d.polygon(
            [p(-9, 7), p(-12, 65), p(3, 83), p(16, 67), p(10, 8)],
            fill=["#c83528", "#962224", "#ab2d29"][j % 3],
            outline="#edab8c",
        )
        for i in range(6):
            line(*p(-7, 11 + 9 * i), *p(9, 24 + 9 * i), 1 + i % 2, "#f7be91")
    for i in range(8):
        circle(51 + 13 * i, 149 + 5 * sin(i * 3.89), 4, ["#436c23", "#aec758"][i % 2])
    for i, word in enumerate(["ホルモン盛り", "カルビ", "焼き肉ランチ"]):
        y = 195 + 46 * i
        rect(13, y - 18, 177, 39, "#48302b")
        if not i:
            for j in range(6):
                circle(37 + 12 * cos(j), y + 9 * sin(j), 6, ["#e5b488", "#bb6b38"][j % 2])
        else:
            for j in range(4):
                line(19 + j * 8, y + 7, 29 + j * 8, y - 9, 7, "#ce502d")
                line(18 + j * 8, y + 5, 26 + j * 8, y - 2, 1, paper)
        text(word, 124, y, 21, chalk, "sb", 119)
    text("炭火七輪　　縁", 101, 324, 20, scarlet, "sb")


def smalls(meats):
    card("chalk", 142, 228, black)
    frame(3, 2, "#d7ac63")
    text("本日のおすすめ", 71, 21, 22, gold, "sb", 130)
    line(12, 38, 130, 38, 2, chalk)
    for i, title in enumerate(meats):
        text(title, 71, 59 + i * 27, 16, chalk if i % 3 else "#ffba7c", "sb", 116)
    text("お気軽にどうぞ", 71, 202, 17, "#90bb87", "b", 121)
    if meats[0] == "ホルモン":
        beef()
    elif meats[0] == "豚串盛合せ":
        skewers()
        card("menu", 197, 303, "#2c2726")
        text("串焼き", 99, 29, 39, gold, "sb", 164)
        for j, s in enumerate(meats):
            rect(16, 61 + 46 * j, 166, 38, ["#823126", "#583029"][j % 2])
            text(s, 99, 80 + 46 * j, 22, paper, "sb", 151)
    else:
        card("menu", 197, 303, "#241f20")
        frame(4, 2, amber)
        text("人気のひと皿", 98, 24, 24, amber, "sb", 174)
        for j in range(3):
            for i in range(2):
                x, y = 51 + i * 92, 74 + 82 * j
                dish(x, y, 29, (i + j) % 3)
                text(meats[(2 * j + i) % len(meats)], x, y + 38, 13, chalk, "b", 86)
    card("list", 136, 163, paper)
    frame(4, 1, scarlet)
    text("御 品 書", 69, 18, 22, scarlet, "sb")
    for j, title in enumerate(meats):
        text(title, 68, 45 + 23 * j, 16, ink, "b", 111)
        rect(14, 56 + 23 * j, 108, 1, "#af9071")
    for role, words in [("open", "営業中"), ("closed", "準備中")]:
        card(role, 70, 126, "#362619" if role == "open" else "#6f3022")
        for j, c in enumerate(words):
            text(c, 35, 24 + j * 39, 34, chalk, "sb")
    card("beer", 96, 145, scarlet)
    text("生", 26, 42, 35, chalk, "sb")
    text("ビール", 49, 120, 21, amber, "b")
    rect(55, 30, 28, 63, chalk)
    rect(57, 45, 23, 44, "#e09919")
    for x, y in [(73, 30), (62, 28), (68, 24)]:
        circle(x, y, 10, chalk)


def draw(name, label, stack, poster):
    if name == "milano":
        smalls(["鉄板焼き", "もんじゃ", "お好み焼き", "豚玉", "焼きそば"])
        card("banner", 592, 139, chalk)
        text("や き も ん", 241, 22, 27, black, "sb")
        text("酒場", 348, 22, 29, scarlet, "sb")
        for i, c in enumerate("やいちゃっ亭"):
            text(c, 65 + 91 * i, [77, 89, 74, 94, 86, 68][i], [97, 65, 86, 66, 69, 99][i], ink, "sb", 95)
        card("maru", 422, 159, "#fff3e0")
        line(0, 12, 422, 12, 4, grape)
        circle(234, 93, 60, scarlet)
        circle(233, 91, 57, chalk)
        rect(204, 51, 57, 81, ink)
        for j in range(2):
            text("大越"[j], 232, 73 + 38 * j, 33, chalk, "sb")
        text("大 衆 酒 場", 226, 21, 23, ink, "sb")
        for i, s in enumerate(["レモンサワー", "生ビール", "もつ煮込", "串焼き"]):
            x = [43, 99, 337, 387][i]
            for j, c in enumerate(s):
                text(c, x, 31 + 21 * j, 19, ink, "sb")
        text("2F", 301, 130, 28, black)
        label("malatang", "３F    老友記  麻辣湯", rose, chalk, 375, 79, "sb")
        label("bldg", "ミ ラ ノ ビ ル", ink, chalk, 211, 51)
        card("directory", 206, 217, "#372e2c")
        for i, (msg, c) in enumerate(
            [("２F 大越", chalk), ("３F 老友記", rose), ("４F 美容室", rose), ("５F・６F", chalk)]
        ):
            x, y = 3 + 101 * (i % 2), 110 - 107 * (i // 2)
            rect(x, y, 98, 103, c)
            fg = ink if c == chalk else chalk
            text(msg, x + 49, y + 29, 17, fg, "sb", 93)
            if i == 3:
                line(x + 4, y + 50, x + 92, y + 50, 2, ink)
                text("NEW VIET", x + 49, y + 73, 16, ink, "b", 91)
            elif i == 2:
                text("W", x + 49, y + 65, 55, ink, "sb")
            else:
                circle(x + 49, y + 65, 22, fg)
                text(["大越", "麻辣湯"][i], x + 49, y + 64, 16, c, "sb", 43)
        stack("perp", "大衆酒場 大越", chalk, ink, 77, 344)
        label("room", "老 友 記", scarlet, chalk, 116, 41, "sb")
    elif name == "daio":
        smalls(["豚串盛合せ", "煮込み", "串焼き", "焼き鳥", "ホルモン"])
        card("banner", 478, 224, chalk)
        for i, c in enumerate("やきとん"):
            text(c, 57 + 89 * i, 93 + (31 if i % 2 else -6), 118, black, "sb", 112)
        for i in range(3):
            circle(418 - i * 3, 117 + i * 2, 56 - i * 6, "#dc532c" if i < 2 else "#ffdbb2")
        for i, c in enumerate("大王"):
            text(c, 418, 66 + 81 * i, 75, ink, "sb")
        text("池袋店", 417, 203, 19, ink, "b")
        label("stripe", "やきとん   串焼き   煮込み", amber, ink, 306, 51, "sb")
        card("lightbox", 122, 332, ink)
        frame(3, 4, gold)
        text("串焼き", 62, 34, 35, chalk, "sb", 103)
        for j in range(3):
            dish(62, 96 + j * 83, 34, (j + 1) % 3)
        label("shop", "大 王", amber, scarlet, 109, 53, "sb")
        stack("leaf", "やきとん", ink, chalk, 59, 277, "sb")
    elif name == "en":
        smalls(["ホルモン", "焼き肉", "牛カルビ", "ランチ", "盛り合わせ"])
        card("banner", 535, 164, chalk)
        text("ホ ル モ ン", 188, 87, 81, ink, "sb", 332)
        circle(193, 81, 71, ink)
        circle(192, 81, 68, chalk)
        text("ルモ", 185, 85, 78, black, "sb", 133)
        text("焼 肉", 429, 39, 56, black, "sb")
        circle(438, 112, 47, "#d3402b")
        circle(438, 112, 39, amber)
        text("縁", 441, 113, 85, black, "sb")
        stack("mark", "縁", paper, scarlet, 141, 157)
        stack("bbq", "焼肉", paper, ink, 103, 151)
        label("charcoal", "七 輪 焼", scarlet, chalk, 213, 57, "sb")
    elif name == "natori":
        vermilion = "#c11e22"
        card("edge", 211, 518, vermilion)
        rect(15, 18, 42, 84, chalk)
        rect(18, 21, 36, 78, vermilion)
        for j, c in enumerate("立喰"):
            text(c, 36, 44 + j * 34, 32, chalk, "sb")
        for j, c in enumerate("中華そば"):
            text(c, 118, 93 + 118 * j, 85, chalk, "sb")
        for i, side in enumerate(["left", "right"]):
            card(side, 422, 268, vermilion)
            text("中華そば専門店", 308, 38, 24, chalk, "sb")
            text("新 橋 ニ ュ ー", 118, 111, 21, chalk, "sb")
            text("と も ち ん ラ ー メ ン", 213, 156, 43, chalk, "sb", 387)
            text("西池袋店", 340, 235, 24, chalk)
        card("lightbox", 91, 377, chalk)
        text("新橋ニュー", 45, 21, 16, vermilion, "sb", 86)
        for j, c in enumerate("ともちんラーメン"):
            text(c, 46, 47 + 41 * j, 33, ink, "sb")
        stack("cloth", "達磨製麺", chalk, black, 64, 197)
        # The street box and the projecting sign carry different copy.
        card("stand", 204, 302, chalk)
        for y in (26, 275):
            text("めし無料", 102, y, 38, black, "sb", 183)
        for j, col in enumerate(
            ["チャーシュー麺", "メンマ中華", "海苔中華", "わかめ中華", "月見中華", "中華そば"]
        ):
            x = 22 + j * 32
            for i, c in enumerate(col):
                text(c, x, 64 + i * 22, 22, black, "sb", 27)
            circle(x, 228, 8, scarlet)
            rect(x - 9, 242, 18, 4, scarlet)
        card("change", 109, 177, "#fffbf5")
        text("紙幣投入口", 53, 12, 13, black, "sb")
        rect(17, 26, 75, 18, "#16171b")
        text("両替", 55, 64, 39, black, "sb")
        for i in range(9):
            rect(2, 79 + 11 * i, 105, 11, f"#{255-i*2:02x}{233-i*8:02x}{171-i*18:02x}")
        text("1000 円", 53, 101, 16, black, "sb")
        rect(19, 134, 72, 20, scarlet)
        text("硬貨取出口", 55, 144, 13, chalk, "sb", 65)
        stack("open", "営業中", chalk, black, 52, 143)
        label("fare", "食 券", vermilion, chalk, 135, 46)
        label("bowl", "中華そば", paper, ink, 145, 42, "sb")
        label("arrow", "テ ィ ッ シ ュ は 下 に あ り ま す", chalk, black, 259, 34, "sb")
        card("lamp", 259, 146, chalk)
        text("中華そば専門店", 129, 26, 26, scarlet, "sb")
        text("新橋ニュー", 88, 78, 18, ink, "sb")
        text("ともちんラーメン", 131, 109, 31, ink, "sb", 234)
        card("choices", 196, 184, "#756866")
        for j, row in enumerate(
            [
                ("チャーシュー麺", "中華そば"),
                ("メンマ", "海苔", "わかめ", "月見"),
                ("焼豚", "生卵", "ねぎ", "大盛"),
                ("ビール", "追加", "", ""),
                ("", "", "", ""),
            ]
        ):
            for i, title in enumerate(row):
                x, y, w = (3 + i * 96, 3, 93) if j == 0 else (3 + 48 * i, 62 + (j - 1) * 30, 45)
                rect(x, y, w, 56 if not j else 27, ("#faf0e6" if title else "#b2aaa2"))
                if not j:
                    rect(x + 1, y + 2, w - 2, 6, "#ac5c51")
                if title:
                    text(title, x + w / 2, y + (27 if not j else 10), 17 if not j else 12, ink, "sb", w - 4)
