"""Draw original Japanese type, menus, notices and packages for the street masters.
Use with system Python. The same Noto outlines and padding as the three studies.
Source photographs are not texture inputs.
"""

from pathlib import Path
import sys
import json
from math import sin, cos, pi, tau

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root.parent / "atelier"))
import artwork as art
from artwork import card, text, spine, circle, line, rect, frame, paper, gold, ink

art.out = root / "output"
art.out.mkdir(exist_ok=True)
sites = json.loads((root / "survey.json").read_text())
del sites["atlas"]
white = "#fffdf6"
red = "#c92a2a"
black = "#201e20"
blue = "#185185"
slate = "#1d2e3b"
green = "#087155"
straw = "#edc666"
pale = "#e8e5d9"


def label(key, message, bg, fg=white, w=416, h=100, f="b", size=0.64):
    card(key, w, h, bg)
    text(message, w / 2, h / 2, int(h * size), fg, f, int(w * 0.91))


def stack(key, message, bg=ink, fg=paper, w=112, h=504, f="sb"):
    card(key, w, h, bg)
    n = min(int(w * 0.81), int(h * 0.79 / len(message)))
    spine(message, w * 0.5, (h - n * 1.11 * (len(message) - 1)) * 0.5, n, fg, f)
    rect(0, 3, w, 5, fg)
    rect(0, h - 8, w, 5, fg)


def panel(key, rows, color=ink, title="INFORMATION", width=242, levels=None):
    h = 78 + 41 * len(rows)
    card(key, width, h, "#e4e0d8")
    rect(0, 0, width, 62, color)
    text(title, width / 2, 31, 24, white, "b", width - 12)
    for i, row in enumerate(rows):
        c = [slate, "#644c40", "#126374", ink, "#782120"][i % 5]
        y = 70 + i * 41
        rect(6, y, width - 12, 37, white)
        rect(6, y, 39, 37, c)
        text(levels[i] if levels else str(len(rows) - i) + "F", 25, y + 17, 19, white)
        text(row, width * 0.5 + 20, y + 17, 20, c, "b", width - 71)


def poster(key, title, subtitle, col=blue, bg=white, stamp="INFORMATION", theme="map"):
    # Four print stocks with locally drawn illustrations. All text and prices are decorative.
    card(key, 208, 290, bg)
    frame(5, 2, col)
    rect(5, 4, 196, 22, col)
    text(stamp, 104, 14, 13, bg, "b", 182)
    text(title, 104, 63, 35, col, "b", 184)
    if theme == "map":
        for i in range(3):
            rect(18 + i * 58, 106, 53, 44, "#cdcec8")
            rect(18 + i * 58, 162, 53, 38, "#e2deca")
        line(38, 207, 38, 156, 5, col)
        line(38, 156, 130, 156, 5, col)
        line(130, 158, 130, 122, 5, col)
        circle(130, 121, 12, red)
        circle(130, 121, 5, white)
        text("駅", 38, 187, 18, col)
    elif theme == "portrait":
        # Bent arms and an arc of motion, no likenesses or advertising portraits.
        circle(106, 120, 18, col)
        line(106, 144, 93, 190, 21, col)
        line(106, 150, 51, 135, 12, col)
        line(53, 139, 36, 157, 11, col)
        line(107, 148, 145, 132, 12, col)
        line(142, 136, 159, 102, 12, col)
        line(96, 187, 140, 221, 14, col)
        line(97, 187, 68, 224, 14, col)
        art.d.arc((27, 97, 169, 215), 10, 111, gold, width=7)
    elif theme == "meal":
        circle(103, 164, 65, ink)
        circle(103, 164, 58, white)
        circle(103, 164, 53, "#bc6238")
        for n in range(33):
            a = n * 2.4
            x, y = 103 + 7.2 * n**0.5 * cos(a), 164 + 7.2 * n**0.5 * sin(a)
            circle(x, y, 8, [paper, "#e3bf60", "#913e17", "#63a240"][n % 4])
        line(131, 171, 182, 102, 5, ink)
        line(128, 167, 162, 95, 5, ink)
    elif theme == "glass":
        for n in range(3):
            x = 45 + 60 * n
            rect(x - 19, 111 + 13 * n, 40, 96 - 13 * n, col)
            rect(x - 16, 116 + 13 * n, 34, 83 - 13 * n, "#dd922e")
            rect(x - 16, 116 + 13 * n, 34, 14, paper)
            rect(x - 10, 122 + 13 * n, 4, 68 - 13 * n, "#ecc86d")
    elif theme == "car":
        circle(104, 157, 59, col)
        text("P", 104, 154, 100, bg)
    else:
        for n in range(7):
            angle = 2 * pi * n / 7
            circle(105 + cos(angle) * 42, 158 + sin(angle) * 42, 20, [col, "#a1603d", "#f2cd84"][n % 3])
        circle(105, 158, 33, col)
    text(subtitle, 104, 253, 25, col, "b", 181)


def common():
    label("handle", "自 動", white, ink, 100, 51)
    label("auto", "◀　自 動　▶", slate, white, 178, 40)
    label("service", "関係者以外 立入禁止", white, red, 220, 50)
    label("exit", "非常口  ▶", "#008954", white, 148, 54)
    label("private", "通 用 口", slate, white, 135, 42)
    label("brace", "消火器", red, white, 94, 42)
    card("notice", 146, 190, "#fdf6de")
    text("お知らせ", 73, 23, 23, red)
    rect(12, 44, 122, 3, red)
    for i in range(7):
        rect(14, 61 + 12 * i, 116 - 12 * (i % 3), 4, "#7b7470")
    text("管理事務所", 95, 163, 12, ink)
    card("pad", 108, 153, "#353b40")
    rect(8, 8, 92, 38, "#171c21")
    rect(13, 13, 82, 28, "#95cace")
    for i in range(12):
        x, y = 9 + i % 3 * 31, 53 + i // 3 * 24
        rect(x, y, 28, 21, "#afb6b5" if i != 11 else "#d55b36")
        text("123456789*0#"[i], x + 14, y + 10, 16, ink)


def donuts():
    berry, cream, walnut = "#c5828b", "#ffdb93", "#733e26"
    label("store", "Mister Donut", "#9f2136", white, 460, 91)
    label("case", "D O N U T S     /     D A I L Y   F R E S H", "#533524", "#f0d3a3", 384, 46)
    label("tray", "トレー・トングをお取りください", white, "#602f21", 292, 38)
    label("number", "お会計　　→", "#49322d", white, 204, 67)
    card("morning", 313, 175, "#932d28")
    line(11, 9, 301, 9, 2, paper)
    text("BREAKFAST", 88, 41, 21, paper)
    text("モーニング", 85, 79, 23, white, "sb")
    text("COFFEE  +  DONUT", 88, 131, 13, paper)
    for j in range(2):
        x, y = 213 + j * 28, 88 - j * 14
        circle(x, y + 3, 46, "#612216")
        circle(x, y, 46, "#fac97c" if j else "#52211a")
        circle(x, y, 17, "#82281c")
    line(11, 165, 301, 165, 2, paper)
    label("iam", "I . T O W E R", pale, ink, 382, 63)
    panel(
        "floors",
        ["オフィス", "デンタル", "美容室", "カフェ", "食事処", "居酒屋", "洋食", "客席", "Mister Donut"],
        title="I . T O W E R",
    )
    card("round", 256, 256, "#b12135")
    circle(128, 128, 121, white)
    circle(128, 128, 116, "#b12135")
    text("mister", 127, 92, 53, white, "b", 186)
    text("Donut", 126, 147, 55, white, "b", 194)
    text("Coffee  &  Tea", 128, 196, 16, paper)
    for i, (title, slogan, bg, coat) in enumerate(
        [
            ("いちごの季節", "苺のごほうびフェア", "#98213b", berry),
            ("ショコラ", "とろけるひとくち", "#46302c", walnut),
            ("珈 琲 時 間", "おかわりサービス", "#225e55", cream),
        ]
    ):
        card("promo" + str(i), 274, 411, bg)
        text("LIMITED     •     COFFEE & SWEETS", 137, 36, 13, paper)
        text(title, 137, 94, 46, white, "sb", 246)
        circle(136, 221, 100, paper)
        circle(136, 221, 92, white)
        for j in range(8):
            x = 136 + 51 * cos(j * pi / 4)
            y = 219 + 51 * sin(j * pi / 4)
            circle(x, y + 6, 28, "#b97132")
            circle(x, y, 28, coat)
            for r in range(4):
                u = x + cos(2.39 * r + j) * 17
                v = y + sin(2.39 * r + j) * 17
                line(u, v, u + 4, v + 3, 4, [cream, white, berry][r % 3])
        if i == 2:
            # Coffee cup and saucer with a thin ceramic rim.
            circle(137, 219, 81, "#cab38e")
            circle(137, 217, 81, "#ebded0")
            circle(207, 225, 21, "#fff8e9")
            circle(207, 225, 12, "#e2d2ba")
            circle(137, 217, 64, "#fdf9ef")
            circle(137, 217, 55, "#884720")
            circle(137, 217, 52, "#562913")
            circle(137, 217, 48, "#432110")
            for j in range(12):
                circle(137 + 51 * cos(j * 0.06 - 0.88), 217 + 51 * sin(j * 0.06 - 0.88), j % 3 + 1, "#c28953")
        text(slogan, 137, 354, 24, paper, "b", 234)
        line(76, 383, 198, 383, 1, paper)
    for i, t in enumerate(
        [
            "シュガー",
            "ストロベリー",
            "ダブルチョコ",
            "フレンチ",
            "ハニー",
            "ホワイト",
            "シナモン",
            "チョコリング",
        ]
    ):
        card("cake" + str(i), 114, 53, white)
        text(t, 57, 15, 15, ink, "b", 109)
        text("¥" + str([160, 180, 180, 170][i % 4]), 54, 36, 19, red)
    card("coffee", 424, 189, slate)
    text("Coffee    /    Tea    /    Juice", 212, 24, 22, white)
    for i, s in enumerate(["ブレンドコーヒー", "カフェオレ", "ホットティー", "オレンジジュース"]):
        y = 58 + 32 * i
        rect(12, y - 16, 400, 1, "#9a9681")
        text(s, 113, y, 18, white)
        text("S     " + str(320 + i * 20) + "     M     " + str(380 + i * 20), 314, y, 16, paper)


def grocery():
    label("band", "FamilyMart", white, "#146db1", 560, 98)
    label("mall", "タグリート池袋", "#703b32", "#dcc7a4", 360, 114, "s", 0.41)
    label("name", "池袋西口駅前店", white, ink, 236, 48)
    label("anytime", "24  HOURS", blue, white, 163, 51)
    for i, (jp, en) in enumerate(
        [
            ("おむすび", "R I C E"),
            ("お弁当", "D E L I"),
            ("乳飲料", "M I L K"),
            ("珈琲・紅茶", "C O F F E E"),
            ("お茶", "T E A"),
            ("清涼飲料", "D R I N K"),
        ]
    ):
        card("aisle" + str(i), 217, 54, "#f7f8ec")
        rect(0, 0, 217, 5, green)
        rect(0, 48, 217, 6, blue)
        text(jp, 59, 26, 22, blue, "b", 98)
        text(en, 161, 28, 14, slate, "b", 91)
    for j, t in enumerate(("今だけ増量", "おすすめ", "お買得", "新発売", "おむすび", "飲料フェア")):
        label(
            "clip" + str(j),
            t,
            [red, green, "#eaad29"][j % 3],
            white if j % 3 != 2 else black,
            142,
            63,
            "b",
            0.56,
        )
    label("hot", "揚げたて", "#b83419", paper, 192, 61)
    label("basket", "買い物かご", green, white, 174, 49)
    label("hall", "肉汁とっつぁん  2・3F", ink, paper, 433, 97, "sb")
    # The projecting strip is for the ground-floor tenant. A separate
    # sign on the upper floors points to the stairs around the corner.
    card("blade", 174, 440, "#e6e5dc")
    for y, c, h in ((188, "#00944e", 26), (253, "#0071ab", 13), (269, "#196993", 31), (301, "#b92824", 39)):
        rect(0, y, 174, h, c)
    text("FamilyMart", 87, 233, 26, "#0063ac", "b", 170)
    text("ATM　酒", 87, 285, 22, white)
    text("24 OPEN", 87, 320, 23, white)
    card("dining", 319, 289, "#f4f0e4")
    text("餃 子 酒 場", 159, 42, 43, black, "sb", 269)
    text("肉汁", 159, 122, 78, black, "sb")
    text("とっつぁん", 159, 198, 59, black, "sb", 280)
    rect(21, 239, 280, 38, red)
    text("入口　2・3F", 159, 258, 28, white)
    label("washoku", "餃 子 酒 場　 肉汁とっつぁん", "#292a29", "#e9e4da", 513, 75, "sb")
    stack("flag", "おむすび", "#c62121", white, 120, 466)
    stack("tavern", "とっつぁん", white, black, 163, 438)
    poster("milk", "牧場ミルク", "たっぷり、濃厚", blue, white, "FRESH   •   DAIRY", "glass")
    poster("rice", "新米です", "おむすび いろいろ", red, paper, "今週のおすすめ", "meal")
    poster("sweets", "新発売", "苺のデザート", "#aa2044", white, "FRESH  SWEETS", "ring")
    poster("food", "ランチ定食", "お昼のおすすめ", ink, paper, "お品書き", "meal")
    panel("lobby", ["肉汁とっつぁん", "餃子酒場", "FamilyMart"], title="TAGREET")
    for i, t in enumerate(
        [
            "お茶",
            "ほうじ茶",
            "天然水",
            "牛乳",
            "レモン",
            "深煎り",
            "りんご",
            "苺ミルク",
            "スープ",
            "カフェ",
            "茶房",
            "炭酸",
        ]
    ):
        col = [
            "#197447",
            "#905126",
            "#3885b8",
            "#313e7d",
            "#e7991c",
            "#303031",
            "#ce4322",
            "#d0658a",
            "#db6419",
            "#a58262",
            "#9ea72d",
            "#3f639b",
        ][i]
        card("item" + str(i), 86, 127, col if i % 3 else white)
        fg = white if i % 3 else col
        rect(0, 6, 86, 3, fg)
        rect(0, 113, 86, 6, fg)
        text("FINE", 43, 20, 11, fg)
        text(t, 43, 54, 23, fg, "sb", 81)
        bg = col if i % 3 else white
        if i in (3, 5, 9):
            for j in range(3):
                rect(7, 83 + j * 7, 72, 3, fg)
            rect(28, 73, 31, 37, bg)
            text("café", 43, 89, 14, fg)
        elif i in (1, 6, 8):
            for j in range(5):
                line(11 + 13 * j, 105, 21 + 13 * j, 75, 4, fg)
        else:
            circle(43, 86, 18, fg)
            circle(43, 86, 13, bg)
            circle(43, 86, 8, fg)
        label("price" + str(i), "¥ " + str(110 + i * 5), paper, ink, 86, 38)
    for i, t in enumerate(["紅 鮭", "梅", "昆 布", "ツナ"]):
        card("fill" + str(i), 72, 76, [red, "#b24762", green, "#cc8726"][i])
        text(t, 36, 31, 21, white)
        text("¥" + str(148 + (i % 2) * 20), 36, 58, 14, white)
    for i, s in enumerate(("塩", "海苔", "レモン", "チップス", "塩", "ココア")):
        col = ("#a73e22", "#264441", "#d0a23b", "#b83a24", "#22877d", "#453023")[i]
        card("snack" + str(i), 94, 134, col)
        for j in range(2):
            rect(0, 4 + j * 122, 94, 3, paper)
        text(s, 47, 39, 27, paper, "sb", 89)
        for j in range(4):
            circle(31 + 14 * (j % 3), 80 + 13 * (j // 2), 16, "#de8929")
            circle(31 + 14 * (j % 3), 77 + 13 * (j // 2), 15, "#ffdc85")
        text("P O T A T O" if i < 5 else "C O C O A", 47, 113, 11, paper)
    label("cafe", "HOT    /    ICE", slate, white, 142, 60)
    label("office", "電気室", white, slate, 128, 39)
    label("register", "こちらで お会計", "#186b9f", white, 244, 48)


def porter():
    for k, t, c in [("sour", "生レモン", gold), ("draft", "生ビール", red), ("pop", "ハイボール", ink)]:
        poster(k, t, "本日の一番", c, white if c != gold else black, "今夜の一杯", "glass")
    for i, t in enumerate(
        [
            "生ビール",
            "レモン酎",
            "ハイボール",
            "冷やしトマト",
            "牛カルビ",
            "焼き野菜",
            "おにぎり",
            "ごはん",
            "塩だれ",
            "もつ煮",
            "手羽先",
            "枝豆",
        ]
    ):
        card("slip" + str(i), 63, 262, ["#e2c99e", paper, "#f5e4bd"][i % 3])
        spine(t, 32, 30, 32, ink if i % 3 else "#b62222")
        text(str(280 + i * 20), 32, 228, 24, red, "b", 56)
    for i, t in enumerate(["清酒", "大吟醸", "特選", "麦焼酎", "柚子", "うめ"]):
        card("sake" + str(i), 70, 108, [paper, red, ink][i % 3])
        spine(t, 35, 21, 25, ink if i % 3 == 0 else paper)
        rect(5, 95, 60, 3, gold)


def subs():
    g = "#008841"
    y = "#ffc522"
    pine = "#153d2f"
    label("able", "エイブル", g, white, 404, 103, "b", 0.73)
    label("ableWest", "お部屋探しの窓口", g, white, 342, 64, "b", 0.59)
    label("realtor", "ハウスコム", "#1f81b3", white, 362, 66, "b")
    label("office", "松 長 ビ ル", slate, white, 254, 77, "s")
    card("health", 432, 88, "#d47b5e")
    rect(2, 2, 86, 83, "#f8e8d2")
    text("3F", 46, 43, 42, "#8d301d")
    text("健康堂整骨院", 264, 29, 27, "#592c1e")
    text("鍼灸 ・ マッサージ", 264, 63, 26, white)
    label("storey2", "WARHAMMER", "#181f20", white, 396, 92, "sb")
    label("loan", "ア コ ム", red, white, 372, 108)
    card("corner", 189, 136, "#0b943f")
    text("レイク", 95, 32, 41, white)
    rect(0, 68, 189, 68, red)
    text("アコム", 95, 99, 44, white)
    label("estate", "賃貸　物件情報", red, white, 247, 45, "b")
    panel(
        "floors",
        ["事務所", "ご案内", "健康堂整骨院", "ハウスコム", "SUBWAY"],
        title="松長ビル",
    )
    card("stairs", 74, 206, "#d98912")
    for j, ch in enumerate("マッサージ"):
        text(ch, 37, 18 + 27 * j, 21, white)
    text("3 F", 37, 181, 24, white)
    card("sub", 336, 86, pine)
    text("SUB", 71, 43, 65, y, "b", 131)
    text("WAY", 227, 43, 65, "#f3f3da", "b", 175)
    label("order", "ご 注 文 はこちら", g, white, 243, 51)
    label("subhour", "営業時間　8:30 − 21:00", pine, white, 329, 54, "b", 0.57)
    # Abstract floor plans, listings and station walk times. No contacts.
    card("rent", 289, 402, "#f0f4ed")
    for i in range(3):
        for j in range(5):
            x = 5 + 94 * i
            z = 3 + 79 * j
            c = [g, "#3e84b3", "#bf4539"][(i * 2 + j * j) % 3]
            rect(x, z, 91, 76, "#b3aaa2")
            rect(x + 1, z + 1, 89, 74, "#fdf8ec")
            rect(x, z, 91, 15, c)
            text(["1 K", "1 LDK", "1 R"][i], x + 46, z + 7, 13, white)
            rect(x + 6, z + 21, 30, 41, ink)
            rect(x + 8, z + 23, 26, 24, "#efc585")
            rect(x + 8, z + 49, 13, 11, "#96d1df")
            rect(x + 23, z + 49, 11, 11, "#d4d4be")
            for n in (0, 1, 2, 3):
                rect(x + 42, z + 21 + n * 5, 39 - (3 * n + i + 2 * j) % 16, 2, "#797b78")
            text("駅 " + str(i + 4 + j) + "分", x + 63, z + 48, 10, slate)
            text("%.1f万" % (7.6 + i * 0.8 + j * 0.3), x + 63, z + 63, 13, red)

    def tomato(x, z, r):
        circle(x, z, r, "#932c17")
        circle(x, z, r * 0.94, "#d94620")
        circle(x - 0.04 * r, z - 0.12 * r, 0.79 * r, "#e85826")
        circle(x - 0.28 * r, z - 0.6 * r, 0.134 * r, "#fac199")
        for i in range(5):
            a = i * tau / 5
            line(
                x,
                z - 0.42 * r,
                x + 0.427 * r * cos(a),
                z + 0.248 * r * sin(a) - 0.42 * r,
                max(2, int(r * 0.081)),
                "#46783b",
            )

    card("tomato", 409, 292, "#f9f3df")
    for x, z, r in [(310, 112, 75), (245, 164, 83), (148, 157, 77), (84, 211, 46)]:
        tomato(x, z, r)

    def sandwich(x, z, w, seed):
        for j, c in enumerate(
            (
                "#b57736",
                "#d79340",
                "#84542c",
                "#e8ab87",
                "#ebc83d",
                "#719f32",
                "#d04925",
                "#ebbe76",
                "#ffdc88",
            )
        ):
            t = z + 29 - j * 7
            for k in range(1 + (j in [3, 5, 6])):
                for i in range(20):
                    u = x + (i / 19 - 0.5) * w
                    v = t + sin(5 * i + seed) * 3 + 3 * k + j * 0.2
                    circle(u, v, 11 if j == 5 else 9, c)

    for i, (copy, color) in enumerate(
        (("野菜たっぷり", pine), ("サンド＋ドリンク", g), ("アボカドフェア", red))
    ):
        card("baguette" + str(i), 241, 340, color)
        text("S A N D W I C H", 120, 31, 18, white)
        text(copy, 120, 72, 28, y if i != 2 else white, "b", 219)
        sandwich(116, 146, 190, i)
        if i == 2:
            tomato(189, 191, 28)
        rect(12, 217, 217, 107, "#f9eed3")
        text(["ローストチキン", "ランチセット", "えびアボカド"][i], 120, 242, 22, pine)
        text("¥" + str(490 + 60 * i), 122, 286, 46, red)
    card("veg", 512, 99, "#e7e949")
    for i, (jp, en, c) in enumerate(
        [
            ("レタス", "LETTUCE", "#699034"),
            ("トマト", "TOMATO", "#cf4b27"),
            ("オニオン", "ONION", "#bc846f"),
            ("ピーマン", "PEPPERS", "#367329"),
            ("ピクルス", "PICKLES", "#7b8528"),
            ("オリーブ", "OLIVES", "#462f1f"),
        ]
    ):
        x = 3 + (i % 3) * 170
        z = 4 + (i // 3) * 46
        rect(x, z, 165, 44, white)
        circle(x + 23, z + 22, 15, c)
        text(jp, x + 94, z + 14, 17, pine)
        text(en, x + 94, z + 32, 12, ink)
    card("menu", 447, 228, white)
    rect(0, 0, 447, 43, pine)
    text("選べる サンドイッチ", 225, 21, 23, y)
    for i in range(3):
        sandwich(77 + 147 * i, 104, 103, i)
        text(["BLT", "クラブ", "ツナ"][i], 77 + 147 * i, 171, 21, pine)
        text("¥" + str(590 + i * 90), 77 + 147 * i, 201, 21, red)


def records():
    # Original jackets. Change the proportion of type, colour and imagery
    # as well as the palette to break repetition at street-view distances.
    catalog = (
        ("風景", "#d6e2dd", "#2a4652", "#459588"),
        ("GLASS", "#0e1c29", "#dcebe5", "#596ab6"),
        ("渋滞", "#f9e8a3", "#ad1b15", "#252025"),
        ("桜日記", "#544268", "#ffe1e8", "#cc89ad"),
        ("A SIDE", "#ddbb98", "#214d5e", "#ba5629"),
        ("山と街", "#25453c", "#fff1dc", "#8c9542"),
        ("SUNSET", "#d58355", "#371c2b", "#f2b749"),
        ("霞", "#362a44", "#f0ecd9", "#8772ad"),
        ("白い海", "#f1efe8", "#395562", "#80bfc0"),
        ("ACROSS", "#ebe0c9", "#412f28", "#c65533"),
        ("4 AM", "#0f161c", "#eea45e", "#825096"),
        ("星の森", "#2d494e", "#e2e8b3", "#98aaa0"),
        ("BRASS", "#431d14", "#eed5af", "#cd913c"),
        ("街角", "#efd4c1", "#373336", "#b56c59"),
        ("海鳴り", "#263046", "#dae8ee", "#52719b"),
        ("SOUTH", "#c94a3d", "#f6dd98", "#283a48"),
    )
    for i, (title, bg, fg, mid) in enumerate(catalog):
        card("disk" + str(8 + i), 98, 126, bg)
        k = i % 8
        if k == 0:
            for j in range(20):
                x = (i + j * 29) % 110
                r = 6 + (j * 19) % 11
                circle(x, 117 - j * 2 - int(9 * cos(j)), r, mid if j % 3 else fg)
            text(title, 48, 41, 28, fg, "s", 86)
        if k == 1:
            for j in range(9):
                x = 6 + j * 9
                line(x, 86, x + 17, 23 + 15 * sin(i + j * 0.58), 5, mid if j % 2 else fg)
            text(title, 46, 105, 19, fg, "b", 87)
        if k == 2:
            for j in range(4):
                text(title, 48, 20 + j * 26, 29, mid if (j + i // 8) % 3 else fg, "b", 88)
        if k == 3:
            for j in range(31):
                x, y = 2 + ((61 * j + i) % 81), 10 + ((j * j + 51 * j) % 95)
                circle(x, y, 3 + j % 6 if i == 3 else 1 + j % 3, mid if j % 3 else fg)
            rect(72, 6, 19, 90, bg)
            spine(title, 81, 12, 16, fg)
        if k == 4:
            for j in range(4):
                circle(30 + 13 * j, 52 + 3 * j, 22, mid if j % 2 else fg)
                circle(30 + 13 * j, 52 + 3 * j, 14, bg)
            text(title, 47, 100, 21, fg, "b", 84)
        if k == 5:
            for j in range(6):
                x, y = 41 * j % 98, 11 + j * 12
                art.d.polygon([(x - 51, 131), (x, y), (x + 53, 131)], fill=mid if j % 2 else fg)
            rect(7, 6, 83, 24, bg)
            text(title, 49, 17, 17, fg, "s", 80)
        if k == 6:
            circle(48, 52, 23, mid)
            for j in range(12):
                x = (i + j * 17) % 75
                line(x, 62 + 4 * j, x + 24, 62 + 4 * j, 2 + j % 2, fg if j % 2 else mid)
            text(title, 47, 15, 15, fg, "b", 85)
        if k == 7:
            for j in range(19):
                x = j * 5
                line(x, 87 - 37 * sin(0.31 * j + i), x, 85, 4, mid)
            text(title, 49, 45, 32, fg, "s", 88)
        text("WEST   /   STEREO    ·   " + str(102 + i), 48, 119, 6, fg, "b", 77)

    # A second set for the rear shelves: landscape horizons, screen-printed
    # discs, piano keys, and city grids. Type remains legible in a tight crop.
    titles = (
        "凪",
        "RIDGE",
        "鍵盤",
        "夜行線",
        "July",
        "雨粒",
        "ECHO",
        "東京湾",
        "近道",
        "坂の上",
        "BLUE",
        "深夜便",
        "旅路",
        "VELVET",
        "木漏れ日",
        "AIR",
    )
    for i, title in enumerate(titles):
        bg, fg, mid = [
            ("#1a5266", "#efeece", "#40ada4"),
            ("#c2332e", "#f4b044", "#282331"),
            ("#dfd9c3", "#172331", "#912040"),
            ("#192840", "#b1d9cb", "#d6a745"),
            ("#af8852", "#fff1ca", "#543721"),
            ("#7dd3bb", "#243f57", "#f5f1df"),
            ("#4a344b", "#ddab8f", "#e18977"),
            ("#e0a080", "#542e31", "#fff1cc"),
        ][(i + i // 4 * 3) % 8]
        card("disk" + str(i + 24), 98, 126, bg)
        k = (i + i // 8) % 4
        if k == 0:
            circle(44, 41, 26, mid)
            for u in range(20):
                y = 50 + u * 3
                rect(int(13 + 18 * sin(0.77 * u + i)), y, 77, 2, fg if u % 4 == 1 else bg)
            text(title, 49, 99, 22, fg, "b", 90)
        elif k == 1:
            for j in range(7):
                circle(41 + i % 6 * 4, 69, 44 - 6 * j, mid if j % 2 == 0 else bg)
            rect(0, 56, 98, 19, bg)
            text(title, 49, 63, 19, fg, "sb", 88)
        elif k == 2:
            for j in range(9):
                x = 5 + 10 * j
                z = int(31 + 20 * sin(i + j * 0.6))
                rect(x, z, 8, 60, fg)
                if j % 7 not in (0, 3):
                    rect(x + 5, z, 7, 31, bg)
                    rect(x + 7, z, 4, 30, mid)
            text(title, 48, 109, 20, fg, "b", 90)
        else:
            for j in range(12):
                x = 1 + 8 * j
                h = int(14 + 54 * abs(cos(i + j * 5)))
                rect(x, 109 - h, 7, h, mid)
                for t in range(h // 7):
                    if (i + t + j * 7) % 4:
                        rect(x + 2, 103 - 7 * t, 3, 3, fg)
            text(title, 50, 18, 18, fg, "sb", 86)
        text("IKEBUKURO   LP   " + str(203 + i), 50, 119, 6, fg, "b", 89)


def notoya():
    # Hand-drawn menu boards. Display food only on menu panels and packs.
    label("way", "お受け取り    PICK UP", "#584638", white, 344, 64)
    label("send", "ご注文    ORDER", "#40362e", white, 282, 64)
    label("kiosk", "こちらでご注文", "#36312d", white, 255, 59)
    label("guide", "Tourist   Information", "#eeeadd", "#2c4937", 273, 68)
    label("stairs", "2F   ↑      B1F   ↓", "#352d2b", white, 194, 54)
    label("notoya", "の と や ビ ル", "#423b31", white, 318, 79)
    label("upper", "英会話　　語学スクール", "#bd8727", white, 324, 58)
    panel(
        "offices",
        [
            "6F　　 事務室",
            "5F　　 SCHOOL",
            "4F　　 OFFICE",
            "3F　　 INFORMATION",
            "2F　　 客席",
            "1F　　 入口　",
        ],
        ink,
        "フロアのご案内",
        211,
    )
    card("24", 126, 206, "#302c29")
    text("24", 62, 81, 74, white)
    text("HOURS", 63, 144, 22, white)
    line(13, 173, 110, 173, 3, gold)
    card("seats", 170, 141, "#3f3a36")
    text("2F / B1F", 84, 33, 30, white)
    text("188", 56, 80, 43, white)
    text("SEATS", 129, 88, 18, white)
    rect(62, 109, 46, 25, white)
    text("↑", 85, 121, 22, ink)

    def burger(x, y, s, variant):
        def pill(a, w, h, c):
            art.d.rounded_rectangle(
                (x - w * s * 0.5, y + a * s, x + w * s * 0.5, y + (a + h) * s), radius=7 * s, fill=c
            )

        pill(9, 83, 17, "#bc601e")
        pill(12, 85, 11, "#ef9c43")
        pill(1, 89, 12, "#552917" if not variant else "#914224")
        pill(-3, 81, 6, "#ffb329")
        if variant:
            pill(-12, 87, 10, "#56231a")
        for j in range(7):
            circle(x + (-36 + 12 * j) * s, y - (6 + 6 * variant + 3 * (j % 2)) * s, 8 * s, "#7e9e33")
        pill(-16 - 6 * variant, 82, 8, "#ffde88")
        art.d.pieslice(
            (x - 43 * s, y - (39 + 6 * variant) * s, x + 43 * s, y + (9 - 6 * variant) * s),
            180,
            359,
            fill="#da7123",
        )
        for j in range(7):
            circle(x + (j - 3) * 9 * s, y - (24 + (j % 3) * 3 + 6 * variant) * s, 1.7 * s, "#fce393")

    for j in range(3):
        card("menu" + str(j), 429, 216, ("#fff8de", "#8a2d1c", "#fff6e5")[j])
        col = ink if j != 1 else white
        text(("バーガー", "おすすめセット", "ドリンク & サイド")[j], 214, 28, 31, col)
        line(16, 53, 412, 53, 2, col)
        for i in range(3):
            x = 77 + 138 * i
            if j < 2:
                burger(x, 115, 1.2, (i + j) % 2)
            elif i == 0:
                for a in range(11):
                    rect(x - 37 + 7 * a, 68 + 3 * (a % 4), 6, 56, gold)
                rect(x - 32, 107, 64, 49, "#ba2521")
            else:
                rect(x - 23, 83, 46, 74, "#edc09b" if i == 2 else "#ffffff")
                rect(x - 27, 78, 54, 5, "#49332a")
                rect(x - 19, 116, 37, 17, "#ebaa23")
            text(
                (
                    ("ハンバーガー", "ダブル", "てりやき"),
                    ("バリュー", "ポテトセット", "チーズ"),
                    ("ポテト", "ドリンク", "カフェラテ"),
                )[j][i],
                x,
                182,
                17,
                col,
                "b",
                122,
            )
    for j in range(2):
        card("ad" + str(j), 189, 261, ("#deac39", "#912c1c")[j])
        text(("お持ち帰り", "できたて。")[j], 94, 44, 31, white, "b", 163)
        burger(94, 144, 1.8, j)
        text(("TAKE OUT", "バーガーセット")[j], 94, 224, 18, white)
    card("select", 183, 307, white)
    rect(0, 0, 183, 42, "#413b30")
    text("メニュー", 91, 20, 20, paper)
    for j in range(6):
        burger(49 + 86 * (j % 2), 86 + 67 * (j // 2), 0.748, j % 2)
        rect(28 + 86 * (j % 2), 113 + 67 * (j // 2), 44, 3, "#baa892")
    rect(11, 267, 161, 33, "#edba32")
    text("お会計へ", 91, 283, 18, ink)


def signage(name):
    # A full rebuild and a one-shop rebuild must select the same sheet.
    # The hotel and the corner reuse older masters with additional faces.
    if name in ("strix", "kishino", "kaneko", "sato"):
        from kaname_north_print import render

        return render([name])
    if name in ("kandaya", "rikkyo", "koban", "ezawa", "campus"):
        import kaname_south_print

        return getattr(kaname_south_print, name)()
    if name in ("fukushin", "yajima"):
        import kaname_counter_print
        return getattr(kaname_counter_print, name)()
    if name in ("superhotel", "veloce"):
        from kaname_hotel_print import render

        return render([name])
    common()
    if name in ("westpark", "civic", "sumitomo", "wics", "stone", "sugiyama", "center", "tower"):
        from junction_print import draw

        draw(name, label, stack, panel, poster)
    if name == "katsu":
        from katsu_print import draw

        draw(label, stack, panel)
    if name == "goko":
        from goko_print import draw

        draw(label, stack, panel)
    if name == "bic":
        from bic_print import shop

        shop(label, poster, stack)
    if name == "notoya":
        notoya()
    if name == "donut":
        donuts()
    if name == "family":
        grocery()
    if name == "stretch":
        panel(
            "stack",
            [
                "クリニック",
                "クリニック",
                "サロン",
                "スクール",
                "OFFICE",
                "喫茶室ルノアール",
                "Dr.stretch",
                "ビアポンバー",
            ],
            title="LUMIÈRE",
            levels=["7F", "6F", "5F", "4F", "3F", "2F", "1F", "B1"],
        )
        label("floor", "2F  喫茶室ルノアール", "#f4f0e5", "#302625", 330, 51, "sb")
        stack("vertical", "ストレッチ専門店", "#1c1c21", white, 110, 638, "b")
        # Draw the game cups, board and pub lettering without copying a photograph.
        card("darts", 508, 270, "#e5e0d1")
        text("ビアポンバー", 249, 46, 69, "#373633", "b", 480)
        cx, cy = 473, 246
        for radius, col in [(121, black), (114, white), (111, black)]:
            circle(cx, cy, radius, col)
        for j in range(11, 20):
            for r, k in [(105, 0), (97, 1), (66, 0), (58, 1)]:
                c = [[red, "#36825e"], ["#2a2827", "#eed593"]][k][j % 2]
                art.d.pieslice((cx - r, cy - r, cx + r, cy + r), 18 * j - 4, 18 * j + 14, c)
        circle(cx, cy, 13, red)
        circle(cx, cy, 7, "#5f8f66")
        for row in range(3):
            for j in range(row + 1):
                x, y = 96 + (j - row / 2) * 59, 102 + row * 21
                art.d.polygon(
                    [(x - 31, y), (x + 30, y), (x + 21, y + 58), (x - 22, y + 58)],
                    fill="#ba2b31",
                    outline="#8c131a",
                )
                art.d.ellipse((x - 30, y - 6, x + 30, y + 7), fill=paper, outline=ink, width=2)
        circle(46, 101, 13, red)
        text("with", 293, 104, 29, ink)
        text("ダーツ", 301, 154, 47, ink)
        text("GROVE", 102, 236, 36, "#254137", "sb")
        text("B1F", 266, 231, 37, ink)
        card("upper", 431, 76, "#f2eee9")
        frame(1, 3, "#4c2925")
        art.d.ellipse((10, 10, 90, 66), outline="#4b2724", width=4)
        text("R", 50, 38, 27, "#4b2724", "sb")
        text("喫茶室", 145, 37, 31, "#43221a", "sb")
        text("ルノアール", 305, 40, 44, "#43221a", "sb")
        label("hall", "池 袋 ル ミ エ ー ル", white, slate, 480, 86, "s")
        poster("move", "肩まわり", "全身ストレッチ", white, slate, "MOVE  BETTER", "portrait")
        poster("run", "走り出そう", "からだ、軽く。", white, "#243e58", "STRETCH", "portrait")
        poster("trial", "初回体験", "ご案内はこちら", white, "#31584d", "TRIAL     /     40 min", "portrait")
        card("consult", 196, 284, "#ebe9df")
        rect(0, 0, 196, 56, black)
        text("Dr.stretch", 98, 27, 28, white, "b")
        text("受付のご案内", 98, 92, 24, black)
        for i, word in enumerate(("初めての方", "体験コース", "ご予約済みの方")):
            rect(17, 122 + i * 41, 162, 2, "#878c95")
            text(word, 99, 141 + i * 41, 16, "#222531")
        rect(17, 248, 162, 18, red)
    if name == "grill":
        porter()
        card("store", 590, 134, "#554a37")
        for j, t in enumerate("大衆焼肉"):
            x = [101, 201, 395, 487][j]
            text(t, x + 1, 67, 77, "#ffe19c", "sb", 92)
            text(t, x - 2, 66, 74, "#ce432e", "sb", 92)
        circle(296, 65, 38, "#edc981")
        circle(296, 65, 34, "#5b462e")
        text("焼", 296, 64, 48, "#f4d282", "sb")
        label("crate", "酒  類", paper, red, 94, 42)
        label("freezer", "冷凍保存  −18°C", white, ink, 149, 49)
        label("draftbeer", "生 樽", slate, paper, 96, 38)
        card("lantern", 146, 462, "#ffe5b4")
        spine("コグマヤ", 75, 53, 88, "#c1261d")
        spine("コグマヤ", 70, 52, 85, "#311b16")
        text("焼 肉", 75, 424, 42, black, "sb")
        card("board", 122, 420, white)
        text("大衆 焼肉", 52, 44, 20, black, "sb", 80)
        spine("コグマヤ", 51, 103, 49, black)
        spine("キャベツたれ納豆", 104, 52, 18, red)
        poster("garden", "焼肉", "おひとりでも", red, white, "おしながき", "meal")
        label("closed", "本日終了", ink, white, 179, 65)
    if name == "supper":
        from oura_print import draw

        draw(label)
    if name in ("lanes", "quick", "noodle"):
        from threshold_print import mizuki

        mizuki(name, label, stack, panel, poster)
    if name in ("steps", "hotel", "arcade", "lodge", "offices", "delivery"):
        from south_print import draw

        draw(name, label, stack, poster)
    if name in ("milano", "daio", "en", "natori"):
        from alley_print import draw

        draw(name, label, stack, poster)
    if name == "phone":
        from threshold_print import cotti

        cotti(label, poster)
    if name == "azalea":
        for panelname, c, word in [("entry_black", black, "ご案内"), ("entry_green", green, "入口")]:
            card(panelname, 99, 137, paper)
            rect(0, 0, 99, 73, c)
            text("↑", 49, 32, 42, white)
            text(word, 49, 91, 21, c)
            text("西１号館", 49, 116, 12, c)
        panel(
            "floors",
            ["試験会場", "事務所", "ご相談窓口", "貸会議室", "OFFICE", "受付", "事務室", "貸区画"],
            title="館 内 ご 案 内",
        )
        stack("name", "藤久ビル西１号館", "#732d31", "#dfcbb0", 101, 749, "sb")
        label("securities", "丸 三 証 券", red, white, 325, 107)
        label("annex", "藤久ビル別館", "#766f65", white, 265, 66, "sb")
        for j, (colour, price) in enumerate(
            [("#b19990", "34,800"), ("#226592", "59,800"), ("#386661", "128,000")]
        ):
            card("display" + str(j), 54, 112, colour)
            for k in range(4):
                circle(19, 75, 18 - 3 * k, [white, "#ff9516", colour, "#f5c25c"][k])
            text("14:07", 27, 24, 12, paper)
            rect(18, 106, 18, 2, paper)
            card("auOffer" + str(j), 104, 81, paper)
            rect(2, 2, 100, 21, "#e76814")
            text("機種代金", 52, 12, 14, white)
            text(price + " 円", 52, 40, 22, ink, "b", 100)
            rect(5, 59, 94, 2, slate)
            text("税込", 81, 70, 11, slate)
            card("auCase" + str(j), 76, 125, white)
            rect(7, 18, 62, 94, colour)
            rect(14, 25, 17, 24, white)
            rect(28, 6, 20, 3, slate)
            text("au +1", 43, 119, 10, ink)
            label("num" + str(j), str(j + 1), paper, slate, 45, 56, "b", 0.72)
        card("bundle", 183, 102, "#fff8f1")
        rect(0, 0, 183, 27, "#ed6724")
        text("au   スマートフォン", 91, 13, 15, white)
        for j, c in enumerate(["#ae8684", "#387082", "#906cb1", slate]):
            rect(17 + 41 * j, 36, 29, 56, c)
            circle(35 + 41 * j, 43, 4, ink)
        card("waitTime", 230, 134, "#192353")
        rect(5, 5, 220, 25, "#183784")
        text("受付番号のご案内", 115, 17, 17, white)
        for i in range(3):
            rect(6, 35 + i * 32, 117, 26, "#1b479c")
            rect(129, 35 + i * 32, 95, 26, "#415688")
            text("－", 64, 48 + 32 * i, 15, paper)
            text(str(i + 1) + "番窓口", 176, 48 + 32 * i, 17, paper)
        label("carrier", "au", "#f76314", white, 334, 149, "sb", 0.76)
        label("desk", "au    池袋西口駅前", "#e5510c", white, 296, 52)
        label("side", "au     |    UQ mobile", "#fbfaf7", "#d64313", 444, 72)
        label("cases", "au +1 collection", paper, ink, 384, 56, "sb")
        stack("icbc", "中国工商銀行", white, "#333239", 84, 508)
        panel(
            "annex_list",
            ["サービス窓口", "事務室", "事務室", "貸事務所", "中国工商銀行", "オフィス", "auショップ"],
            slate,
            "藤久ビル別館",
            226,
        )
        poster("try", "のりかえ", "お見積り受付中", "#e45118", paper, "MOBILE", "ring")
        poster("family", "家族割", "いつものスマホ", "#14629c", white, "DATA PLAN", "map")
        label("parking", "車高制限  2.1 m", ink, white, 202, 40)
        label("gallery", "スマートフォン     料金プラン    サポート", white, "#e45118", 483, 49)
        label("glass", "au", "#f1611e", white, 308, 92, "sb")
        poster("sign", "テスト会場", "８階へ ↑", slate, white, "INFORMATION")
    if name == "bank":
        from threshold_print import equinia

        equinia(label, stack, panel, poster)
    if name == "sandwich":
        subs()
    if name == "post":
        from threshold_print import shinko

        shinko(label, poster)
    if name == "print":
        label("goDown", "B1F  ↓", "#ab2017", "#ffce43", 108, 54, "sb")
        card("down", 92, 146, paper)
        text("地下１階", 46, 21, 19, "#b02129", "sb", 87)
        rect(9, 44, 74, 4, "#91321a")
        for i in range(4):
            rect(9, 58 + i * 11, 65 if i % 3 else 52, 3, "#856f67")
        text("↓", 46, 119, 36, "#af3928", "sb")
        label("downB", "地下のご案内", red, white, 134, 81)
        card("brand", 432, 119, white)
        art.d.polygon([(0, 0), (336, 0), (212, 119), (0, 119)], fill="#1c87b7")
        circle(366, 50, 33, blue)
        for j in range(5):
            rect(334, 40 + j * 5, 64, 2, white)
        text("kinko’s", 135, 48, 57, white)
        text("On Demand Solutions", 134, 92, 15, white)
        text("PRINT SERVICES", 364, 100, 11, slate)
        label("fri0", "毎週金曜日は", paper, red, 299, 48)
        label("fri1", "キンコーズの日", paper, red, 299, 48)
        label("desk", "セルフコピー機はこちら", slate, white, 316, 63)
        label("poster", "Aa あ   Aa  あ", blue, white, 236, 83)
        card("display", 134, 74, "#607C8B")
        rect(15, 8, 110, 57, paper)
        rect(15, 8, 110, 9, slate)
        rect(21, 23, 27, 33, blue)
        for z in [21, 29, 37, 44, 51]:
            rect(54, z, 52 - (z % 3) * 7, 2, "#8c8c8c")
        card("map", 208, 290, white)
        rect(6, 7, 196, 33, "#1E92B8")
        text("PAPER SAMPLE", 104, 23, 20, white)
        text("用紙見本", 104, 67, 31, slate)
        for i, color in enumerate(
            (
                "#5184B1",
                "#E7959D",
                "#DAC544",
                "#515564",
                "#7BA88F",
                "#EB593C",
                "#7F6092",
                "#E0903B",
                "#A7CEDC",
            )
        ):
            x, y = 18 + 60 * (i % 3), 99 + (i // 3) * 41
            rect(x, y, 51, 27, color)
            rect(x + 5, y + 31, 36, 3, slate)
        text("印刷見本は店内へ", 104, 246, 19, blue)
        rect(17, 272, 174, 4, slate)
        card("photo", 208, 290, paper)
        rect(1, 0, 206, 83, "#166494")
        text("セルフコピー", 104, 31, 28, white)
        text("SELF  SERVICE", 104, 60, 15, white)
        for j, tx in enumerate(("カラー", "白 黒", "大判出力")):
            y = 92 + 51 * j
            rect(8, y, 192, 47, white)
            text(tx, 58, y + 23, 21, (red, black, blue)[j])
            text(("A 3", "B 4", "A 1")[j], 157, y + 16, 23, ink)
            rect(133, y + 34, 46, 4, blue)
        text("ご相談は受付へ", 104, 267, 17, slate)
        label("west", "藤 久 ビ ル 西 ２ 号 館", slate, white, 423, 72)
        poster("open", "大判印刷", "ポスター出力", blue, white, "PRINT  /  COPY", "ring")
        card("sale", 208, 290, "#228bbf")
        text("DOCUMENTS", 104, 22, 20, white)
        text("製本", 104, 75, 51, white)
        for i, col in enumerate(("#D5EAF4", "#A9BD3A", "#EB774B", white)):
            x, y = 31 + i * 16, 122 + i * 9
            rect(x, y, 98, 74, col)
            rect(x, y, 9, 74, blue)
            rect(x + 21, y + 16, 56, 6, blue)
            rect(x + 21, y + 28, 49, 2, ink)
        text("ご注文は店内へ", 104, 253, 21, white)
        label("warning", "駐　　　 車　　　 禁　　　 止", "#34353a", paper, 477, 58)
        label("vehicles", "指 定 車 以 外 駐 車 禁 止", "#97948d", ink, 341, 45)
        for i in range(1, 4):
            card("desk" + str(i), 76, 108, white)
            rect(0, 0, 76, 41, blue)
            text(str(i), 38, 22, 26, white)
            text("受付", 38, 60, 16, ink)
            for j in range(3):
                line(10, 77 + 8 * j, 64, 77 + 8 * j, 2, blue)
        card("door", 46, 49, paper)
        art.d.polygon([(23, 3), (44, 42), (2, 42)], fill=blue)
        text("!", 23, 29, 21, white)
    if name == "passage":
        label("store", "お 持 ち 帰 り", "#136049", white, 488, 88, size=0.69)
        stack("flag", "お弁当", paper, ink)
        for j, t in enumerate(
            ("唐揚げ弁当", "焼き魚", "チキン南蛮", "牛めし", "幕の内", "のり弁", "生姜焼き", "日替わり")
        ):
            card("price" + str(j), 148, 62, paper)
            rect(0, 0, 148, 4, green)
            text(t, 74, 18, 21, ink)
            text("¥" + str([590, 650, 650, 620, 740, 470, 660, 630][j]), 74, 45, 23, red)
        label("order", "ご 注 文", green, paper, 225, 62)
        label("pickup", "お渡し口", red, white, 225, 62)
        label("register", "お会計", ink, paper, 149, 59)
        # The three specials follow the same menu and tray colours as the case.
        card("p0", 208, 290, "#bc3120")
        frame(6, 2, "#ffe5aa")
        text("揚げたて", 102, 27, 19, "#ffd494")
        text("唐揚げ", 105, 70, 48, white)
        circle(102, 165, 62, white)
        circle(102, 165, 56, "#deebde")
        for i in range(8):
            x = 104 + 37 * cos(i * pi / 4)
            y = 167 + 32 * sin(i * pi / 4)
            circle(x, y, 16, ("#91a339", "#679840")[i % 2])
        for x, y in [(72, 150), (104, 137), (128, 169), (92, 186), (102, 160)]:
            circle(x, y, 19, "#87421f")
            circle(x - 2, y - 4, 15, "#cb711d")
            for i in range(8):
                circle(x - 1 + 10 * cos(i * 2.49), y - 3 + 7 * sin(i * 2.49), 2, "#ffe38a")
        text("弁当  590円", 104, 251, 29, white)
        card("p1", 208, 290, paper)
        frame(5, 2, ink)
        text("彩り九品", 104, 29, 22, red)
        text("幕の内", 104, 69, 39, ink, "sb")
        rect(17, 103, 174, 115, ink)
        for n in range(9):
            x, y = 21 + 55 * (n % 3), 107 + 36 * (n // 3)
            rect(x, y, 53, 34, "#973c23")
            rect(
                x + 3,
                y + 3,
                47,
                28,
                ["#609336", white, "#ea9b4f", white, "#efa954", "#a7a648", "#bf712e", white, "#e6cd61"][n],
            )
            if n in (1, 3, 7):
                circle(x + 26, y + 17, 6, red)
            else:
                for k in range(3):
                    line(x + 10 + 11 * k, y + 9, x + 17 + 11 * k, y + 23, 3, paper)
        text("740円", 104, 251, 33, ink)
        card("p2", 208, 290, "#194d42")
        for j in range(7):
            rect(j * 32, 0, 15, 290, "#215649")
        text("お 昼 の", 103, 31, 23, "#ffe7ad")
        text("日替り", 103, 76, 41, white)
        rect(14, 108, 180, 102, paper)
        text("本日の弁当", 104, 132, 24, ink)
        text("630円", 104, 175, 42, red)
        text("数量限定", 104, 247, 26, white)
    if name == "media":
        label("store", "中古 CD・DVD", "#1e3371", "#ffcd23", 412, 87)
        stack("flag", "買 取", paper, red, 90, 300)
        stack("store2", "中古販売", blue, white)
        label("trade", "店頭買取", red, white)
        for j, t in enumerate(
            ("新 入 荷", "洋楽 ROCK", "JAZZ", "映画 DVD", "邦 楽", "特 価", "アニメ", "懐かしの歌")
        ):
            label(
                "crate" + str(j), t, ("#b92d24", slate, paper)[j % 3], ink if j % 3 == 2 else white, 157, 38
            )
        for j, t in enumerate(("¥100", "¥300", "¥500", "¥780", "¥980")):
            label("price" + str(j), t, paper, red, 78, 39)
        label("cash", "買い取りカウンター", blue, white, 326, 61)
        for i, t in enumerate(["TOKYO", "NEON", "眠らぬ街", "夜の駅", "旅", "JAZZ", "ROOM", "LOOP"]):
            card("disk" + str(i), 98, 126, ["#802732", slate, "#177570", paper][i % 4])
            fg = ink if i % 4 == 3 else paper
            if i in (1, 5):
                for j in range(12):
                    line(
                        8 + 7 * j,
                        86,
                        8 + 7 * j,
                        38 + int(19 * cos(j + i)),
                        4,
                        ("#efbc84", "#de5139", "#6eacb2")[j % 3],
                    )
            elif i in (2, 3, 4):
                circle(38 + i * 5, 41, 28, "#e4b05e")
                for j in range(14):
                    rect(j * 7, 41 + (11 * i + j * 13) % 40, 6, 49, "#293349")
                    rect(j * 7 + 2, 51 + (11 * i + j * 13) % 40, 2, 5, "#ffd689")
                rect(0, 91, 98, 36, ["#802732", slate, "#177570", paper][i % 4])
            elif i == 7:
                for j in range(7):
                    circle(47, 48, 43 - 5 * j, ["#195d67", "#e5dbab"][j % 2])
            else:
                art.d.polygon([(7, 96), (70, 12), (94, 92)], fill=["#df9c6c", "#60534c", "#2f4560"][i % 3])
                circle(42 + i * 4, 50, 21, "#e8ce9d" if i % 2 else "#28697e")
            text(t, 49, 105, 16, fg, "b", 88)
        records()
    if name == "parking":
        label("entrance", "Times", "#f6c326", ink, 338, 109, "b", 0.87)
        label("title", "タイムズエソラ池袋", "#f5c727", ink, 333, 45)
        card("park", 229, 363, black)
        text("Esola", 114, 48, 51, paper, "s")
        text("駐車場", 114, 117, 38, white)
        text("P", 114, 211, 135, gold)
        text("◀  ENTRY", 110, 320, 38, white)
        card("limit", 248, 77, white)
        rect(0, 0, 102, 77, "#f5d730")
        art.d.polygon([(16, 9), (87, 9), (51, 70)], fill="#a0251d")
        text("止", 51, 25, 23, white)
        rect(114, 4, 130, 26, "#161811")
        text("！ 注意", 178, 17, 22, "#f5d730")
        text("前方確認", 178, 50, 23, black)
        card("alarm", 523, 65, white)
        rect(0, 0, 76, 65, black)
        art.d.polygon([(17, 51), (37, 10), (58, 51)], fill="#f5d730")
        text("!", 37, 36, 24, black)
        rect(79, 25, 444, 17, red)
        text("入庫の際は　必ず係員の指示に従ってください", 296, 13, 17, black)
        text("機械作動中　立入禁止", 301, 34, 14, white)
        text("Esola　 /　 PARKING    慎重にお進みください", 302, 54, 14, black)
        label("safety", "非常停止", red, white, 112, 42)
        label("pay", "精算機", ink, white, 92, 49)
        poster("rule", "ご案内", "車両制限あり", blue, white, "PARKING", "car")
    art.sheet(
        name,
        (
            1024
            if name
            in (
                "bic",
                "goko",
                "katsu",
                "notoya",
                "westpark",
                "civic",
                "sumitomo",
                "wics",
                "stone",
                "strix",
                "sugiyama",
                "center",
                "tower",
                "family",
                "donut",
                "azalea",
                "arcade",
                "sandwich",
                "stretch",
                "print",
                "bank",
            )
            else 768
        ),
        lossless=True,
        compact=name == "tower",
    )


if __name__ == "__main__":
    art.surface()
    common_letters = [
        (
            "b",
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz 0123456789.・’/藤久ビル西号館大衆焼肉コグマヤ串焼き炭火中古新生銀行住友不動産西口三井支店取貸査宝品時財石切貴金貨セイムス薬Éこやし屋葉しゃぶ靴新時代成城石井-＆イタリア食堂ミラネーゼ須藤材株式会社買大吉三原堂ブランディア日高廣瀬広五光!柳寿司",
        ),
        ("sb", "池袋"),
    ]
    shops = sys.argv[1:] or sites
    # Override just the lettering used by the tower. Preserve the common
    # shop alphabet on disk throughout the export of the serif version.
    if "tower" in shops:
        art.letters([("sb", "ITtower")], filename="type-tower.json")
    if "katsu" in shops:
        art.letters([("sb", "かつや")], filename="type-katsu.json")
    art.letters(common_letters)
    for name in shops:
        if name not in sites:
            raise SystemExit(f"Unknown street master {name}")
        signage(name)
