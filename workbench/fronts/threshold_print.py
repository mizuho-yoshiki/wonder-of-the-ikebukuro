"""Hand-laid signs for the edges of the western walk. No cutouts from photographs."""

from math import sin, cos, tau
from artwork import card, text, line, rect, circle, frame, gold, paper, ink

snow = "#fffdf6"
brass = "#be9861"
navy = "#232545"
wine = "#672226"
red = "#bb271e"


def crown(x, y, s, c):
    path = [
        (-0.47, 0.32),
        (-0.47, -0.29),
        (0.01, 0.19),
        (0.46, -0.29),
        (0.46, 0.32),
        (-0.47, 0.32),
        (0, -0.39),
        (0.46, 0.32),
    ]
    for a, b in zip(path, path[1:]):
        line(x + a[0] * s, y + a[1] * s, x + b[0] * s, y + b[1] * s, 4, c)
    for u, v in path[1:4] + [(0, -0.39)]:
        circle(x + u * s, y + v * s, 4, c)


def mizuki(name, label, stack, panel, poster):
    if name == "quick":
        card("mark", 100, 86, navy)
        crown(50, 45, 83, snow)
        card("buy", 237, 215, snow)
        text("ブランド品", 118, 57, 36, navy, "b", 212)
        text("買取", 118, 129, 76, navy)
        text("B R A N D E A R", 118, 191, 13, navy)
        card("window", 302, 204, navy)
        frame(7, 2, brass)
        text("バッグ・時計・ジュエリー", 151, 43, 20, snow)
        text("店 頭 買 取", 151, 101, 45, snow)
        line(31, 142, 271, 142, 1, brass)
        text("査定のご相談はこちら", 151, 170, 17, snow)
        # White contour pictograms painted on the blue corner return.
        card("goods", 164, 306, navy)
        for i in range(3):
            for j in range(2):
                x, y = 43 + 76 * j, 50 + 96 * i
                k = (i * 2 + j) % 3
                if k == 0:
                    for t in (-1, 1):
                        line(x + 10 * t, y + 31, x + 10 * t, y - 30, 2, paper)
                    circle(x, y, 17, paper)
                    circle(x, y, 14, navy)
                    line(x, y, x - 7, y - 4, 2, paper)
                    line(x, y, x + 6, y - 10, 1, paper)
                elif k == 1:
                    circle(x, y - 10, 15, paper)
                    circle(x, y - 10, 13, navy)
                    rect(x - 25, y - 9, 50, 31, paper)
                    rect(x - 22, y - 6, 44, 25, navy)
                    line(x - 22, y, x + 22, y, 2, paper)
                    circle(x, y, 3, paper)
                else:
                    circle(x, y + 6, 16, paper)
                    circle(x, y + 6, 14, navy)
                    for a, b in [((-12, -20), (12, -20)), ((-12, -20), (0, -8)), ((12, -20), (0, -8))]:
                        line(x + a[0], y + a[1], x + b[0], y + b[1], 2, paper)
        label("inside", "ブランディア", "#5c5a60", snow, 261, 72)
        label("hours", "10:00 — 19:00", navy, paper, 120, 24)
        stack("side", "駅前", "#23668b", snow, 72, 154)
    elif name == "noodle":
        card("seal", 194, 162, "#e6dbbf")
        circle(97, 62, 42, ink)
        for j in range(3):
            theta = tau * (j / 3 - 0.25)
            circle(97 + 21 * cos(theta), 62 + 21 * sin(theta), 14, paper)
        text("池 袋　三 原 堂", 96, 128, 22, ink, "sb")
        card("sweets", 156, 236, paper)
        frame(5, 1, brass)
        text("季 節 の", 78, 36, 17, wine, "sb")
        text("和菓子", 78, 79, 29, ink, "sb")
        for x, y, c in [(54, 158, "#d89197"), (97, 145, "#839361"), (81, 177, "#875137")]:
            for j in range(5):
                circle(x + 12 * cos(j * tau / 5), y + 12 * sin(j * tau / 5), 11, c)
            circle(x, y, 6, gold)
        text("三　原　堂", 78, 218, 12, wine)
        for i, t in enumerate(["最 中", "羊 か ん", "季節菓子", "塩 煎 餅", "どら焼き"]):
            label("flavour" + str(i), t, "#f1e8d5", ink, 86, 30, "sb", 0.59)
        stack("sweetflag", "季節の和菓子", paper, wine, 87, 529, "sb")
        label("box", "池 袋 三 原 堂", "#dbc599", wine, 108, 36, "sb")
    elif name == "lanes":
        card("soup", 800, 138, "#fff4d7")
        text("濃厚とんこつ", 196, 77, 63, ink, "sb", 372)
        text("ラーメン", 544, 71, 93, red, "sb", 319)
        text("壱角堂", 744, 102, 24, ink, "sb", 93)
        label("logo", "壱角堂", "#22201e", snow, 178, 78, "sb")
        label("day", "昼から飲める店", "#eda92a", ink, 432, 72, "sb")
        label("gates", "丸 角", ink, paper, 87, 58, "sb")
        stack("slim", "炊き物屋", paper, ink, 77, 302)
        label("bar", "炊き物屋 こばりさん", "#e2ddd1", ink, 411, 76, "sb")
        stack("favourite", "お好きでしょ。", "#ffc836", "#883811", 38, 163)
        label("hall", "酒蕎麦　てっぺん", "#40332a", paper, 297, 81, "sb")
        for i, t in enumerate(["とんこつ", "替え玉", "黒マー油"]):
            card("meal" + str(i), 156, 216, ["#88211b", "#24221e", "#99341b"][i])
            text(t, 78, 36, 29, paper, "sb", 143)
            circle(78, 126, 64, "#191a17")
            circle(78, 126, 59, "#f9eace" if i < 2 else "#918053")
            for j in range(11):
                a = 1 + j * 0.38
                circle(82 + 34 * cos(a), 123 + 31 * sin(a), 11, "#f8d896")
                circle(82 + 34 * cos(a), 123 + 31 * sin(a), 9, "#d0a660")
            for u, v in [(52, 102), (77, 91), (101, 94)]:
                circle(u, v, 19, "#873d24")
                circle(u, v, 15, "#bf8157")
            circle(101, 146, 23, paper)
            circle(101, 146, 13, "#df841b")
            for j in range(14):
                circle(69 + 14 * cos(4 * j), 129 + 10 * sin(3 * j), 4, "#658247")
            text("壱　角　堂", 78, 203, 14, paper, "sb")
        label("light", "替玉", snow, ink, 65, 42, "sb")


def equinia(label, stack, panel, poster):
    blue, green, black = "#12417a", "#086246", "#292a29"
    label("sbi", "SBI   SBI新生銀行", "#223653", snow, 505, 112)
    label("ecc", "ECC 外語学院", red, snow, 267, 63)
    label("sbiBox", "SBI 新生銀行", blue, snow, 268, 66)
    label("sash", "SBI 新生銀行", snow, blue, 219, 38)
    label("seven", "セブン銀行 ATM", snow, green, 167, 45)
    label("cash", "セブン銀行 ATM", snow, green, 124, 37)
    label("guide", "↑  窓口  2階", blue, snow, 169, 55)
    card("atmPanel", 140, 82, "#e8f5ef")
    text("お取引を選択", 70, 11, 11, green)
    for i, name in enumerate(("お引出し", "お預入れ", "残高照会", "お振込み")):
        x, y = 8 + 64 * (i % 2), 21 + 29 * (i // 2)
        rect(x, y, 59, 22, green)
        text(name, x + 29, y + 11, 10, snow)
    card("sbiForm", 181, 200, blue)
    text("SBI", 90, 43, 52, snow)
    text("新生銀行", 90, 92, 26, snow)
    line(23, 120, 158, 120, 2, "#91acd2")
    text("池袋フィナンシャルセンター", 90, 141, 11, snow)
    text("窓口  平日  9:00 ～ 17:00", 90, 168, 11, snow)
    card("cafeMark", 158, 158, green)
    circle(79, 79, 70, snow)
    circle(79, 79, 67, green)
    # Circular window medallion. Use coffee and the name rather than borrowing the logo.
    for j in range(9):
        a = -1.36 + j * 0.34
        text("STARBUCKS"[j], 79 + 53 * sin(a), 79 - 53 * cos(a), 13, snow)
    text("★", 79, 62, 22, snow)
    text("COFFEE", 79, 91, 25, snow, "b", 113)
    for i, c in enumerate(("#d6a04a", "#8d5c5a", "#549796")):
        card("bag" + str(i), 66, 92, c)
        circle(33, 33, 17, green)
        text("★", 33, 33, 19, snow)
        text(["BLONDE", "HOUSE", "ITALIAN"][i], 33, 67, 11, snow)
    card("blend", 300, 166, "#815139")
    text("Roast Spectrum", 150, 38, 30, paper, "s")
    line(35, 87, 265, 87, 2, brass)
    for i in range(7):
        circle(
            39 + i * 37,
            87,
            9 + i % 2,
            ["#e5c691", "#ddbc87", "#cb9656", "#bc7750", "#995427", "#6c3b1c", "#362315"][i],
        )
        line(35 + i * 37, 101, 35 + i * 37, 110, 1, paper)
    for i, k in enumerate(("LIGHT", "MEDIUM", "DARK")):
        text(k, 45 + 105 * i, 127, 13, paper)
    card("ad", 191, 248, "#ad2838")
    text("COFFEE", 96, 34, 28, snow)
    for i in range(3):
        x = 44 + 47 * i
        r = 27 if i == 1 else 20
        for j in range(68):
            w = r * (1 - j / 338)
            rect(x - w, 109 + j, w * 2, 2, ["#f0be9b", "#fce6c2", "#6a3427"][i])
        for j in range(4):
            circle(x, 106 - 7 * j, r - 4 * j, snow)
        circle(x, 140, 11, green)
    text("Seasonal Latte", 96, 211, 20, snow, "s")
    label("pickup", "PICK UP", black, snow, 148, 39)
    card("cafeMenu", 260, 171, black)
    text("ESPRESSO   /   COFFEE", 130, 22, 15, snow)
    for j, (t, p) in enumerate(
        [("Latte", 510), ("Coffee", 420), ("Cappuccino", 510), ("Tea", 490), ("Mocha", 570)]
    ):
        text(t, 66, 53 + 23 * j, 14, snow, "s")
        text("¥" + str(p), 200, 53 + 23 * j, 14, paper, "s")
        line(22, 65 + 23 * j, 238, 65 + 23 * j, 1, "#74736b")
    label("taka", "北前そば  ◉ 高田屋", "#203346", snow, 465, 99, "sb")
    for s in range(2):
        card("hemp" + str(s), 120, 184, "#e4d6b9")
        for i in range(0, 120, 4):
            line(i, 0, i, 183, 1, "#e0d0b4")
        x = 120 - s * 120
        circle(x, 81, 67, ink)
        circle(x, 81, 60, "#e4d6b9")
        for j in range(3):
            circle(x + 34 * sin(j * tau / 3), 81 - 34 * cos(j * tau / 3), 19, ink)
        if s:
            text("高田屋", 79, 165, 18, ink, "sb")
    label("soba", "北前そば 高田屋", "#ead6b4", "#342826", 289, 61, "sb")
    card("entrySeal", 94, 454, "#ffedc2")
    for x in range(1, 94, 3):
        line(x, 0, x, 453, 1, "#f2d9a4")
    circle(47, 187, 41, ink)
    circle(47, 187, 38, "#fff3d1")
    for j in range(3):
        circle(47 + 20 * sin(j * tau / 3), 187 - 20 * cos(j * tau / 3), 11, ink)
    text("高田屋", 47, 245, 25, ink, "sb", 89)
    text("北前そば", 47, 271, 15, ink, "sb", 87)
    card("sobaMenu", 154, 245, "#f4e8ca")
    text("お品書き", 77, 22, 24, ink, "sb")
    for i in range(8):
        x, y = 34 + 85 * (i % 2), 53 + (i // 2) * 47
        rect(x - 29, y - 15, 58, 33, "#442b22")
        for t in (-1, 1):
            circle(x + t * 12, y, 11, "#bda697")
            circle(x + t * 12, y, 9, ["#6f4936", "#bb7544", "#eed0a1"][int(i + t) % 3])
            line(x + t * 12 - 6, y + 3, x + t * 12 + 5, y - 4, 3, "#63935d")
        text(["御膳", "天丼", "ごま蕎麦", "鶏つくね"][i // 2], x, y + 25, 10, ink)
    for i, tag in enumerate(("ごまそば", "天丼セット", "季節の御膳")):
        label("tag" + str(i), tag, snow, ink, 89, 24, "sb")
    label("label", "高 田 屋", "#f5edd1", ink, 56, 79, "sb")
    label("serviceStaff", "STAFF  ONLY", "#573927", paper, 101, 24, "sb")
    # A small series of graphic prints on the rear wall. They do not carry
    # promotional prices or imply a specific present-day coffee origin.
    for k, key in enumerate(("COFFEE", "ROAST", "BREW")):
        card("hill" + str(k), 96, 126, ("#cd9b5e", "#828264", "#a86b4a")[k])
        circle([38, 56, 41][k], 41, 18, paper)
        for j, color in enumerate(("#97673d", "#715038", "#49362d", "#282c24")):
            for a in range(35):
                y = 52 + 10 * j + 12 * sin(k * 2 + a * 0.146 + 2.133 * j) + 2 * sin(0.49 * a + k)
                rect(3 * a, y, 3, 126 - y, color)
        text(key, 48, 102, 12, snow, "sb")

    label("equi", "E Q U I N I A", "#3f4242", snow, 317, 60)
    panel(
        "floors",
        ["医療フロア", "クリニック", "語学", "オフィス", "SBI 新生銀行", "カフェ", "北前そば 高田屋"],
        title="EQUINIA  IKEBUKURO",
    )


def shinko(label, poster):
    label("two", "2 F", "#322d24", snow, 65, 39, "sb")
    # Solid circular sockets in a six-sided shop seal.
    blue = "#10389d"

    def stamp(x, y, r, t, b):
        for i in range(1, round(r)):
            a = i / r
            if a > 0.866:
                break
            half = int(r - 0.57735 * i)
            for j in [1, -1]:
                line(x - half, y + j * i, x + half, y + j * i, 2, t)
        circle(x, y, round(r * 0.264), b)

    card("upper", 224, 313, blue)
    stamp(112, 66, 57, snow, blue)
    text("買取", 112, 151, 63, snow, "b", 191)
    text("大吉", 112, 214, 64, snow, "b", 191)
    text("D A I K I C H I", 112, 262, 21, snow, "b", 186)
    rect(0, 282, 224, 31, snow)
    text("当 ビ ル １Ｆ", 112, 297, 23, ink)
    card("type", 213, 143, snow)
    stamp(106, 71, 69, blue, snow)
    card("name", 211, 115, "#f6f4ed")
    stamp(106, 24, 21, blue, snow)
    text("買取", 52, 68, 39, ink)
    text("大吉", 153, 67, 42, blue)
    text("KAITORI   DAIKICHI", 106, 101, 14, ink)
    label("latin", "KAITORI  DAIKICHI", snow, ink, 397, 47)
    card("wrap", 268, 341, blue)
    text("大切なお品を", 134, 26, 27, snow)
    text("親身に査定", 134, 63, 27, snow)
    for i, (s, t) in enumerate([("バッグ", 1), ("宝石", 2), ("時計", 3), ("貴金属", 4)]):
        x, y = 71 + 130 * (i % 2), 118 + 109 * (i // 2)
        if t == 1:
            circle(x, y - 7, 19, snow)
            circle(x, y - 7, 13, blue)
            rect(x - 33, y - 6, 66, 39, snow)
            rect(x - 28, y, 56, 29, blue)
            rect(x - 4, y - 7, 8, 12, snow)
        elif t == 2:
            pts = [(-29, -6), (-17, -19), (17, -19), (29, -6), (0, 29), (-29, -6), (29, -6)]
            for a, b in zip(pts, pts[1:]):
                line(x + a[0], y + a[1], x + b[0], y + b[1], 4, snow)
            for k in [-1, 1]:
                line(x + k * 11, y - 7, x, y + 29, 3, snow)
        elif t == 3:
            rect(x - 13, y - 31, 26, 62, snow)
            circle(x, y, 24, snow)
            circle(x, y, 19, blue)
            line(x, y - 12, x, y, 3, snow)
            line(x, y, x + 12, y + 6, 3, snow)
        else:
            for a in [-9, 10]:
                circle(x + a, y + 6, 19, snow)
                circle(x + a, y + 6, 15, blue)
                circle(x + a, y - 16, 8, snow)
        text(s, x, y + 53, 19, snow)
    rect(0, 309, 268, 32, snow)
    text("お見積り無料", 134, 325, 21, blue)
    card("list", 192, 267, snow)
    text("お買取り品目", 96, 14, 19, blue)
    for j in range(9):
        y = 30 + j * 23
        rect(10, y, 39, 19, blue)
        text(["時計", "指輪", "靴", "洋酒", "宝石", "財布", "硬貨", "金券", "古銭"][j], 29, y + 10, 12, snow)
        for i in range(6):
            c = [gold, navy, red, ink, brass][(3 * i + j * 2) % 5]
            x = 61 + 22 * i
            if (j + i) % 2:
                circle(x, y + 9, 8, c)
                circle(x, y + 9, 4, snow)
            else:
                rect(x - 8, y + 4, 15, 11, c)
                line(x - 6, y + 7, x + 3, y + 7, 2, snow)
    rect(0, 247, 192, 20, blue)
    text("買取大吉　池袋西口店", 96, 257, 14, snow)
    card("fruit", 114, 289, "#ed6c08")
    for i, title in enumerate(["NATURAL", "FRESH", "HEALTHY"]):
        text(title, 57, 60 + 23 * i, 18, snow)
    for r, c in [(87, snow), (82, "#fbad22"), (74, "#ffefba"), (68, "#f89f25")]:
        circle(106, 226, r, c)
    for i in range(12):
        a = i * tau / 12
        line(106, 226, 106 + 67 * cos(a), 226 + 67 * sin(a), 2, snow)
    label("tenant", "新光ビル", ink, snow, 183, 55)
    poster("gold", "金・貴金属", "お気軽にご相談ください", ink, snow, "ASSESSMENT", "ring")


def cotti(label, poster):
    # Draw typography and coffee imagery in the shop's own palette.
    # The football display uses numbers and stripes, no portrait or team mark.
    import artwork as art

    cherry = "#c21d32"
    char = "#202126"
    card("disk", 132, 132, cherry)
    circle(65, 38, 17, snow)
    circle(65, 38, 12, cherry)
    circle(67, 42, 10, snow)
    circle(67, 42, 6, cherry)
    text("COTTI", 65, 76, 27, snow)
    text("C O F F E E", 65, 99, 11, snow)
    label("channel", "COTTI COFFEE", char, snow, 411, 58)
    card("play", 148, 481, char)
    for j in range(3):
        y = 31 + 151 * j
        x = [68, 89, 62][j]
        for i in range(-2, 3):
            rect(x - 62 + i * 21 + 42, y, 21, 127, ["#85b3cd", "#f5efe7"][i % 2])
        art.d.polygon([(x - 20, y), (x + 20, y), (x, y + 11)], fill=char)
        text("10", x - 8, y + 59, 55, char)
        circle(x - 6, y + 109, 17, snow)
        circle(x - 6, y + 109, 8, char)
        for i in range(5):
            a = tau * i / 5
            line(x - 6, y + 109, x - 6 + 15 * cos(a), y + 109 + 15 * sin(a), 2, char)
    text("COTTI COFFEE", 74, 469, 12, snow)
    card("upper", 358, 64, char)
    text("サッカーアルゼンチン代表", 181, 18, 24, snow, "b", 332)
    text("グローバルスポンサー", 181, 47, 23, snow, "b", 302)
    label("pickup", "お受け取り口", snow, char, 161, 44)
    for i, bg in enumerate(["#d7e6e1", "#efbe98", snow]):
        card("promo" + str(i), 156, 210, bg)
        text(["アイスラテ", "季節のおすすめ", "COFFEE"][i], 78, 31, 22, cherry, "b", 144)
        for k in (1, 0):
            x, y = 52 + 45 * k, 170 - 19 * k
            art.d.polygon(
                [(x - 28, y - 89), (x + 28, y - 89), (x + 22, y), (x - 22, y)], fill="#fef4da", outline=ink
            )
            for j in range(71):
                w = 20 + int(j * 0.069)
                c = (
                    ["#935341", "#d28844", "#724339"][(k + i) % 3]
                    if j > 42 - 17 * k
                    else ["#ffeaaa", "#e8c39e", "#c39783"][i]
                )
                rect(x - w, y - 9 - j, 2 * w, 2, c)
            rect(x - 32, y - 89, 64, 7, snow)
            circle(x, y - 43, 13, cherry)
            text("COTTI", x, y - 43, 7, snow)
        text("C O T T I   C O F F E E", 78, 193, 10, char)
    card("menu", 327, 128, "#f6f4ed")
    rect(0, 0, 327, 21, cherry)
    for i, s in enumerate(["COFFEE", "LATTE", "TEA"]):
        x = 54 + i * 108
        text(s, x, 10, 13, snow)
        for j in range(5):
            rect(x - 45, 29 + 20 * j, 38 + (i + j) % 3 * 10, 4, ink)
            rect(x - 45, 35 + 20 * j, 23 + (j % 2) * 20, 2, "#c29c7a")
            text(str(290 + 10 * (i + j)), x + 35, 33 + 20 * j, 9, ink)
    card("display", 88, 62, char)
    rect(5, 6, 54, 50, snow)
    for y in range(6):
        rect(8, 11 + y * 7, 41 - (y % 2) * 13, 3, navy)
    rect(65, 41, 17, 15, cherry)
    label("strip", "C O F F E E", cherry, snow, 87, 21)
