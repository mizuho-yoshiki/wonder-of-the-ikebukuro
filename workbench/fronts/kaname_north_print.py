"""Original printed matter for the four northern fronts on Kaname-dori.

Run with system Python before exporting the named model. Shop-specific
alphabets are separate from the common front sheet and from other shops.
"""

from math import cos, sin, tau
import sys
from printwork import art, label, common, stack, panel, poster, white, ink, paper
from artwork import card, text, rect, circle, line, frame, spine


def strix():
    # Reuse unchanged hotel plates without touching the common type file.
    from junction_print import draw

    draw("strix", label, stack, panel, poster)
    claret, ivory = "#78253b", "#f6ecdc"
    card("hotel", 102, 1220, claret)
    rect(0, 0, 102, 108, ivory)
    for i in range(3):
        art.d.ellipse((18 + i * 7, 24 + i * 8, 93 - i * 5, 80 - i * 5), outline="#655446", width=2)
    spine("ホテルストリックス東京", 51, 160, 63, ivory, "s")
    for i, s in enumerate("Hotel Strix"):
        text(s, 51, 968 + 22 * i, 22, ivory, "s")
    # Match hierarchy and paper colour. Dates and body text are not copied.
    card("closed", 272, 356, "#ede8df")
    text("臨時休業のお知らせ", 136, 53, 24, "#302923", "sb", 242)
    for i, s in enumerate(
        [
            "ホテルストリックス東京をご利用",
            "いただき、ありがとうございます。",
            "当館は現在、休業しております。",
            "ご理解のほどお願い申し上げます。",
        ]
    ):
        text(s, 136, 115 + i * 22, 13, "#584d45", "s", 232)
    rect(41, 210, 190, 1, "#a99a90")
    text("ホテルストリックス東京", 136, 264, 15, "#4b433d", "s")
    text("Hotel Strix tokyo", 136, 296, 15, "#645246", "s")
    card("jade", 254, 329, "#697374")
    for i in range(6):
        line(0, 5 + i * 64, 254, (i + 1) * 61 - 97, 3, "#798480")
    for x in [28, 75, 176, 214]:
        line(x + 66, 0, x - 138, 329, 3, "#758080")
    art.d.arc((143, 96, 188, 143), 240, 440, fill=ivory, width=3)
    art.d.arc((87, 91, 157, 149), 285, 606, fill=ivory, width=3)
    art.d.arc((55, 132, 127, 187), -10, 174, fill=ivory, width=4)
    art.d.ellipse((55, 134, 129, 144), outline=ivory, width=3)
    art.d.arc((117, 149, 148, 169), -88, 92, fill=ivory, width=4)
    line(40, 188, 151, 188, 3, ivory)
    text("cafe", 128, 66, 19, ivory, "s")
    text("Jade Garden", 127, 225, 41, ivory, "sb", 233)
    text("珈琲と軽食", 127, 267, 18, ivory, "s")
    label("jadeBand", "コーヒーおかわり自由", "#484745", ivory, 382, 60, "sb", 0.54)
    card("latte", 172, 312, "#d99f39")
    text("cafe", 86, 34, 31, ink, "s")
    text("Jade Garden", 86, 66, 20, ink, "s", 160)
    art.d.ellipse((23, 124, 163, 218), fill="#af7442")
    art.d.ellipse((19, 117, 159, 211), fill=ivory)
    art.d.ellipse((47, 108, 128, 191), fill="#ddd2b9")
    art.d.ellipse((49, 101, 125, 173), fill=white)
    art.d.ellipse((56, 106, 118, 167), fill="#4b2514")
    art.d.ellipse((59, 111, 113, 159), fill="#774325")
    art.d.arc((116, 120, 146, 150), 270, 447, fill=white, width=8)
    text("珈琲・軽食", 86, 253, 24, ink, "s")
    label("garage", "P   駐車場", "#1c3039", white, 208, 64)
    label("bay", "入庫の際はご注意ください", "#512428", ivory, 304, 50, "b", 0.5)
    label("jadeDoor", "Jade Garden", "#392419", ivory, 290, 52, "s", 0.62)
    label("dining", "コーヒーと軽食", "#282622", white, 262, 45, "s")
    label("turn", "←", "#4d5369", white, 80, 80, size=0.72)
    label("p", "P   ←", "#4d5369", white, 115, 79)
    label("hotelDoor", "Hotel Strix tokyo", "#80796f", ivory, 466, 66, "s", 0.67)
    art.letters([("s", "Hotel SrixkydGaDn")], filename="type-strix.json")


def kaneko():
    green = "#225547"
    gold = "#eab86f"
    plum = "#9f3841"
    cream = "#fff0cf"
    kelly = "#35764a"
    label("awn", "金 子 園", "#deaf4a", "#38281f", 240, 60, "sb", 0.58)
    label("tea", "茶", "#74402f", "#fff4df", 132, 135, "s", 0.76)
    label("building", "金子園ビル", "#5c493b", cream, 286, 66, "s", 0.57)
    label("register", "お 会 計", "#faf2da", green, 150, 58, "s", 0.52)
    label("favour", "お茶のおくりもの", cream, green, 254, 58, "sb", 0.61)
    label("name", "金 子 園", "#64382b", gold, 343, 88, "sb", 0.75)
    label("curtain", "お　茶", "#448256", "#fcf8ee", 196, 96, "s", 0.59)
    label("seal", "茶", "#a72828", cream, 55, 57, "s", 0.72)
    card("teaBlade", 146, 758, "#f7f1e0")
    frame(4, 4, green)
    frame(12, 2, green)
    for x0 in [66, 83]:
        art.d.polygon(
            [(x0, 80), (x0 - 43 if x0 < 73 else x0 + 43, 43), (x0 - 42 if x0 < 73 else x0 + 42, 32)],
            fill=green,
        )
        line(x0, 80, x0 + 3, 32, 2, green)
    spine("金子園", 73, 149, 102, green, "sb")
    rect(19, 456, 108, 4, green)
    spine("日本茶", 44, 500, 42, green, "s")
    spine("海苔", 101, 502, 43, green, "s")
    rect(0, 621, 146, 137, "#c96839")
    text("銘茶", 73, 666, 36, white, "s")
    text("のり", 73, 710, 34, white, "s")
    card("clinic", 506, 132, "#dbf0f7")
    for i in range(3):
        x = -16 + i * 17
        art.d.polygon([(x, 78), (x + 32, 18), (x + 58, 58)], fill=["#88cbc8", "#ecb3bb", "#94a4bf"][i])
    text("はなふさ皮膚科", 266, 53, 54, "#413947", "s", 397)
    rect(24, 86, 461, 2, "#6990a8")
    text("Hanafusa Dermatology Clinic", 239, 106, 23, "#55748d", "s", 346)
    label("clinic2", "池袋院", "#aacab8", white, 158, 62)
    card("doctor", 199, 318, "#f7f6ef")
    for x, y in [(11, 16), (188, 296)]:
        for j in range(6):
            dx, dy = 29 * cos(tau * j / 6), 29 * sin(tau * j / 6)
            art.d.ellipse((x + dx - 14, y + dy - 11, x + dx + 14, y + dy + 11), outline="#daa7ba", width=2)
    text("はなふさ皮膚科", 99, 72, 24, "#473544", "s", 166)
    text("池袋院", 99, 97, 18, ink, "s")
    rect(33, 123, 129, 2, "#ad939a")
    for i, t in enumerate(("皮 膚 科", "美容皮膚科", "形成外科")):
        text(t, 99, 145 + i * 22, 13, ink, "s")
    rect(33, 211, 129, 2, "#ad939a")
    text("階段・エレベーター", 99, 237, 14, ink, "s")
    text("２ F", 99, 273, 29, ink, "s")
    label("lobby", "エレベーター　→", "#835B4E", white, 232, 52, size=0.47)
    label("guide", "金 子 園 ビ ル", "#454f6b", white, 183, 59, "s", 0.48)
    label("floor", "２", "#28262d", "#e9aa5a", 42, 58)
    label("way", "階段", "#616657", white, 80, 56)
    label("door", "２Ｆ", "#59473a", paper, 84, 62, "s")
    for i, (top, shade) in enumerate([("お茶", green), ("銘茶", kelly), ("のり", green)]):
        card("flag" + str(i), 106, 204, "#29864b")
        rect(0, 0, 106, 95, "#f8f3e5")
        circle(53, 53, 30, shade)
        text("茶" if i < 2 else "海", 53, 53, 37, white, "s")
        text(top, 53, 135, 41, cream, "sb", 98)
        text("金子園", 53, 178, 21, white, "s")
    for i, (word, colour) in enumerate(
        [
            ("玉露", "#0b5537"),
            ("煎茶", "#668a3a"),
            ("新茶", "#b7bf53"),
            ("深蒸し", "#386853"),
            ("玄米茶", "#b68947"),
            ("ほうじ茶", "#9c6448"),
            ("抹茶", "#27553e"),
            ("芽茶", "#5d7835"),
            ("焼海苔", "#253733"),
            ("一番摘み", "#1c3a36"),
            ("のり", "#223541"),
            ("茎茶", "#80a35f"),
        ]
    ):
        card("bag" + str(i), 74, 125, colour)
        for j in range(4):
            dy = 94 + j * 8
            art.d.arc((j * 13 - 28, dy - 14, 95, dy + 16), 180, 348, fill="#ddd18e", width=2)
        rect(21, 12, 33, 90, "#f2ead9")
        spine(word, 37, 26, 17 if len(word) > 3 else 21, green, "s")
        rect(52, 82, 11, 16, "#b53631")
        rect(8, 108, 59, 2, gold)
        text("金子園", 37, 117, 9, cream, "sb")
        card("ticket" + str(i), 94, 54, "#fcf4da")
        frame(3, 1, "#c8ab74")
        text(word, 47, 17, 18, ink, "s", 80)
        rect(14, 30, 66, 2, plum)
        text("おすすめ" if i % 2 else "金子園", 47, 40, 12, plum, "s")
    for i, t in enumerate(["お茶", "焼海苔", "贈答品"]):
        card("pack" + str(i), 152, 69, ["#e1dbad", "#3a655b", "#7b4644"][i])
        for j in range(7):
            art.d.arc((-13 + j * 21, 40, 39 + j * 21, 83), 183, 348, fill=gold, width=2)
        rect(19, 13, 114, 38, cream)
        text(t, 76, 33, 24, green, "sb")
        rect(123, 44, 8, 13, "#bc3030")
    art.letters([("sb", "金子園")], filename="type-kaneko.json")


def ink_letters(message, cx, cy, w, h, face="#221d22", rim="#fdf7ea"):
    """Individual tilted, outlined type for the backlit red panels."""
    from PIL import Image, ImageDraw

    step = w / len(message)
    for i, ch in enumerate(message):
        if ch == "ー":
            # Stroked sweeping bar, tapering toward the left.
            x = cx - w / 2 + step * (i + 0.5)
            for pad, c in [(5, rim), (0, face)]:
                art.d.polygon(
                    [
                        (x - step * 0.51 - pad, cy - 0.032 * h - pad),
                        (x + step * 0.317, cy - 0.151 * h - pad),
                        (x + step * 0.46 + pad, cy - 0.05 * h),
                        (x + step * 0.368, cy + 0.082 * h + pad),
                        (x - step * 0.488 - pad, cy + 0.142 * h + pad),
                    ],
                    fill=c,
                )
            continue
        layer = Image.new("RGBA", (336, 336))
        brushes = ImageDraw.Draw(layer)
        brushes.text(
            (168, 164), ch, font=art.font("sb", 258), anchor="mm", fill=face, stroke_fill=rim, stroke_width=16
        )
        brushes.text(
            (168, 164), ch, font=art.font("sb", 258), anchor="mm", fill=face, stroke_fill=face, stroke_width=5
        )
        layer = layer.transform(
            (336, 336),
            Image.Transform.AFFINE,
            (1, 0.08 + (i % 3) * 0.017, -21, 0, 1, 0),
            Image.Resampling.BICUBIC,
        )
        layer = layer.rotate((4, 1, -1, 5)[i % 4], resample=Image.Resampling.BICUBIC)
        layer = layer.crop(layer.getbbox())
        layer = layer.resize(
            (int(step * 1.007), int(h * (0.995 if i % 2 else 0.928))), Image.Resampling.LANCZOS
        )
        art.a.paste(layer, (int(cx - w / 2 + i * step), int(cy - layer.height / 2)), layer)


def lunch(x, y, r, i):
    """Curry bowl, rice or naan; all menu faces are original illustrations."""
    from random import Random

    stream = Random(i + 32)

    def oval(a, b, s, t, c):
        art.d.ellipse((x + (a - s) * r, y + (b - t) * r, x + (a + s) * r, y + (b + t) * r), fill=c)

    oval(0, 0.08, 0.994, 0.676, "#422d22")
    oval(0, 0, 0.983, 0.622, "#fff3cf")
    oval(0, 0, 0.881, 0.553, "#c0af9e")
    if i < 9:
        sauce = [
            "#a34924",
            "#b7531b",
            "#885230",
            "#745021",
            "#cb6b23",
            "#c06220",
            "#41602e",
            "#b4892d",
            "#77461c",
        ][i]
        oval(0, 0, 0.814, 0.502, sauce)
        for j in range(49):
            t = stream.random() * tau
            p = stream.random()
            colour = ("#e49839", "#eeb24d", "#9f5223", "#a7431d", "#c58035", "#81572b")[j % 6]
            if i == 6:
                colour = ("#7d963f", "#456923", "#5b792f")[j % 3]
            oval(0.771 * p * cos(t), 0.459 * p * sin(t), 0.08, 0.047, colour)
        for j in range(7):
            t = j * tau / 7
            p = stream.uniform(0.292, 0.719)
            oval(0.814 * p * cos(t), 0.421 * p * sin(t), 0.116, 0.09, "#7b451d")
            oval(
                0.814 * p * cos(t),
                0.421 * p * sin(t) - 0.043,
                0.109,
                0.089,
                "#da8841" if i != 6 else "#d5bd74",
            )
        art.d.arc(
            (x - r * 0.52, y - r * 0.39, x + r * 0.55, y + r * 0.308),
            127,
            328,
            fill="#ead8a8",
            width=max(1, round(r / 21)),
        )
        for j in range(6):
            oval(stream.uniform(-0.182, 0.238), stream.uniform(-0.137, 0.145), 0.065, 0.043, "#619037")
    else:
        oval(-0.21, 0.112, 0.56, 0.308, "#f7db94")
        art.d.polygon(
            [(x - 0.76 * r, y + 0.146 * r), (x + 0.372 * r, y - 0.34 * r), (x + 0.22 * r, y + 0.346 * r)],
            fill="#f2d78f",
        )
        for j in range(21):
            oval(
                stream.uniform(-0.674, 0.202),
                stream.uniform(-0.051, 0.266),
                0.063,
                0.032,
                "#b98650" if j % 3 == 0 else "#fff0bc",
            )
        for u, v, c in [(0.541, 0.116, "#be5225"), (0.211, -0.274, "#826120")]:
            oval(u, v, 0.291, 0.196, "#50321d")
            oval(u, v - 0.036, 0.279, 0.18, "#fff3db")
            oval(u, v - 0.036, 0.224, 0.152, c)
            oval(u, v - 0.036, 0.101, 0.047, "#f7c951")


def ramen(x, y, r, n):
    """Cut-paper bowl, nori, chāshū, spinach and eggs."""
    from random import Random

    stream = Random(23 + n)

    def oval(a, b, s, t, c):
        art.d.ellipse((x + (a - s) * r, y + (b - t) * r, x + (a + s) * r, y + (b + t) * r), fill=c)

    oval(0, 0.146, 0.976, 0.701, "#40251e")
    oval(0, 0.059, 0.976, 0.665, "#8fa09b")
    oval(0, 0, 1, 0.62, "#f7ecde")
    oval(0, 0, 0.898, 0.557, "#b9875b")
    oval(0, 0.02, 0.86, 0.508, "#DDA464")
    for i in range(18):
        a = stream.uniform(-0.418, 0.406)
        b = stream.uniform(-0.166, 0.239)
        art.d.arc(
            (x + (a - 0.303) * r, y + (b - 0.1) * r, x + (a + 0.271) * r, y + (b + 0.166) * r),
            53,
            321,
            fill=["#efc378", "#f3d17b", "#f6d393"][i % 3],
            width=max(1, round(r * 0.021)),
        )
    for j in range(3):
        t = j * 0.326 - 0.6
        art.d.polygon(
            [
                (x + (t - 0.023) * r, y - 0.168 * r),
                (x + (t - 0.189) * r, y - 0.849 * r),
                (x + (t + 0.169) * r, y - 0.971 * r),
                (x + (t + 0.298) * r, y - 0.218 * r),
            ],
            fill=["#22302b", "#364038", "#192923"][j],
        )
        for k in range(3):
            a = t + k * 0.069
            line(x + (a - 0.108) * r, y - 0.787 * r, x + (a + 0.027) * r, y - 0.29 * r, 1, "#485248")
    for j in range(2 + n):
        a, b = 0.517 - 0.197 * j, -0.237 + 0.102 * j
        oval(a, b, 0.295, 0.174, "#974322")
        oval(a, b - 0.028, 0.26, 0.16, "#f0c399")
        oval(a, b - 0.046, 0.202, 0.114, "#c1846a")
        oval(a, b - 0.056, 0.133, 0.069, "#e6ab82")
    for j in range(21):
        oval(
            stream.uniform(-0.651, -0.153),
            stream.uniform(-0.202, 0.123),
            0.093,
            0.054,
            ["#354e2f", "#4e723f", "#698750"][j % 3],
        )
    for a, b in [(-0.224, 0.195), (0.371, 0.279)][: n + 1]:
        oval(a, b, 0.212, 0.144, "#fbf0d4")
        oval(a + 0.007, b - 0.023, 0.126, 0.085, "#e98a18")
    for j in range(12):
        oval(stream.uniform(-0.176, 0.113), stream.uniform(-0.256, -0.022), 0.041, 0.031, "#dddf98")


def india_flag(x, y, r=25):
    for j, c in enumerate(["#e49035", white, "#22844a"]):
        rect(x - r, y - r * 0.79 + j * r * 0.52, 2 * r, r * 0.53, c)
    circle(x, y, 0.216 * r, "#224475")
    circle(x, y, 0.136 * r, white)
    for i in range(6):
        line(x, y, x + 0.147 * r * sin(tau * i / 6), y + 0.147 * r * cos(tau * i / 6), 1, "#233a71")


def sato():
    wine, red, orange = "#9e2630", "#d42831", "#e16133"
    green, saffron = "#255e48", "#f8c044"
    cream, dark = "#ffe5bb", "#2a201c"
    card("india", 772, 218, "#B63F45")
    rect(0, 0, 772, 71, "#b53338")
    rect(0, 74, 772, 69, "#26634c")
    rect(0, 146, 772, 77, "#a52e42")
    text("INDIAN·RESTAURANT", 386, 38, 62, cream, "s", 749)
    text("GREAT·INDIA", 386, 109, 74, "#fff2cc", "s", 584)
    text("INDIAN·CURRY·HOUSE", 329, 181, 61, "#ffead7", "s", 643)
    for u in (52, 717):
        rect(u - 39, 78, 78, 61, "#e6e0cb")
    text("お持ち帰り", 52, 108, 22, ink, "sb", 74)
    india_flag(717, 91, 14)
    text("TAKE OUT", 717, 113, 15, ink, "sb")
    text("OK", 717, 130, 15, wine, "sb")
    lunch(687, 181, 29, 2)
    lunch(741, 181, 24, 9)
    card("indiaBlade", 170, 503, "#f6f0e4")
    text("Great", 85, 42, 51, ink, "s", 157)
    text("India", 85, 96, 51, ink, "s", 157)
    india_flag(85, 174, 74)
    text("INDIAN", 85, 258, 33, ink, "sb")
    text("CURRY·HOUSE", 85, 298, 31, ink, "sb", 159)
    rect(0, 321, 170, 63, wine)
    lunch(45, 353, 33, 1)
    lunch(124, 353, 33, 9)
    rect(0, 384, 170, 119, green)
    text("TAKE OUT", 85, 418, 32, white, "s", 153)
    text("OK!", 85, 465, 42, white, "sb")
    card("takeaway", 299, 267, "#A6232A")
    india_flag(150, 31, 31)
    text("お持ち帰りできます", 149, 88, 39, "#ffe36b", "b", 285)
    for i, s in enumerate(["TAKE", "OUT", "OK"]):
        text(s, 211, 138 + i * 46, 43, cream, "sb")
    for x, y, i in [(70, 153, 9), (46, 215, 3), (98, 215, 6)]:
        lunch(x, y, 39 if i == 9 else 27, i)
    card("best", 247, 227, wine)
    india_flag(123, 34, 34)
    text("インド料理", 123, 77, 25, white, "b")
    text("Great India", 123, 115, 39, white, "sb", 231)
    rect(0, 151, 247, 13, orange)
    rect(0, 164, 247, 12, white)
    rect(0, 176, 247, 12, green)
    text("BEST INDIAN FOODS", 123, 208, 24, cream, "s", 238)
    dishes = [
        "チキンカレー",
        "バターチキン",
        "マトンカレー",
        "キーマカレー",
        "海老カレー",
        "野菜カレー",
        "ほうれん草",
        "豆カレー",
        "ナスカレー",
        "２種のカレー",
        "ナン",
        "カレーセット",
    ]
    for i in range(2):
        card("curry" + str(i), 319, 616, "#fbeecf")
        frame(3, 4, wine)
        text("Great", 62, 33, 29, "#853429", "sb")
        india_flag(153, 32, 27)
        text("India", 240, 33, 29, "#853429", "sb")
        text("グレート・インディア", 160, 73, 22, ink, "sb")
        text(["LUNCH MENU", "DINNER MENU"][i], 159, 100, 19, wine, "sb")
        for j in range(12):
            u, v = 57 + (j % 3) * 102, 158 + (j // 3) * 108
            rect(u - 49, v - 39, 98, 77, "#362B24")
            lunch(u, v, 46, (j + 3 * i) % 12)
            rect(u - 49, v + 39, 98, 29, "#ffdc3b")
            text(dishes[(j + 3 * i) % 12], u, v + 52, 16, ink, "sb", 90)
        text("TAKE OUT OK", 160, 580, 38, wine, "sb", 281)
    card("flatMenu", 308, 222, "#fff2b7")
    frame(3, 2, wine)
    text("グレート・インディア", 111, 24, 18, wine, "sb")
    for i in range(7):
        text(dishes[i], 82, 54 + 21 * i, 13, ink, "s")
        rect(17, 63 + i * 21, 128, 1, "#b69c71")
        text(dishes[(i + 4) % 12], 191, 54 + 21 * i, 11, ink, "s")
    for i in range(3):
        lunch(264, 52 + 57 * i, 32, [2, 6, 9][i])
    label("take", "お持ち帰り", wine, white, 139, 41)
    label("indiaClock", "お食事とお持ち帰り", cream, wine, 218, 45, "sb", 0.49)
    label("orders", "TAKE OUT OK", green, white, 151, 44, "sb")
    label("offer", "ランチセット", saffron, ink, 182, 41, "sb")
    label("take2", "Great India", wine, white, 231, 59, "sb")
    label("utility", "ガス", cream, ink, 69, 45)
    card("ramenGround", 41, 39, "#e31d31")
    card("split", 564, 159, "#e31d31")
    ink_letters("横浜家系", 282, 78, 546, 134)
    card("ramen", 514, 159, "#e31d31")
    ink_letters("ラーメン", 257, 76, 495, 132)
    card("lantern", 224, 556, "#fff3da")
    spine("横浜家系ラーメン", 64, 46, 54, "#962334", "sb")
    spine("池袋商店", 156, 122, 61, dark, "sb")
    card("hour", 144, 397, "#ecd3a0")
    frame(6, 3, "#672f20")
    spine("横浜家系", 63, 53, 50, "#B82425", "sb")
    spine("ラーメン", 113, 41, 23, ink, "sb")
    text("池袋商店", 72, 264, 28, dark, "sb")
    text("営業時間", 72, 307, 19, dark, "sb")
    text("11:00〜3:00", 72, 341, 20, dark, "b")
    text("年中無休", 72, 369, 17, "#9a2527", "sb")
    card("toppings", 318, 172, "#fff7e7")
    text("お好みでお作りします", 159, 22, 21, ink, "sb")
    for i, (t, a, b, c) in enumerate(
        [
            ("味の濃さ", "薄め", "普通", "濃いめ"),
            ("油の量", "少なめ", "普通", "多め"),
            ("麺の硬さ", "柔らか", "普通", "硬め"),
        ]
    ):
        u = i * 103 + 54
        art.d.rounded_rectangle((u - 45, 40, u + 45, 69), radius=14, fill=wine)
        text(t, u, 53, 17, white)
        for j, s in enumerate((a, b, c)):
            spine(s, u + (j - 1) * 29, 90, 19, ink, "sb")
    card("rice", 209, 143, "#fff2d8")
    text("ライス", 104, 29, 31, dark, "sb")
    text("おかわり", 104, 69, 28, wine, "sb")
    text("大歓迎", 104, 114, 29, wine, "sb")
    for i in (0, 1):
        card("food" + str(i), 232, 340, ink if i == 0 else "#e29029")
        frame(2, 7, "#c5412d" if i == 0 else "#4d2417")
        text(["横浜家系", "池袋商店"][i], 116, 36, 35, white, "sb")
        text(["ラーメン", "特製ラーメン"][i], 116, 78, 32, saffron if i == 0 else ink, "b")
        ramen(116, 176, 101, i + 1)
        text("豚骨醤油", 116, 293, 30, white, "sb")
        text("池袋商店", 116, 320, 19, cream, "sb")
    card("bowls", 223, 431, "#fcefdd")
    frame(4, 4, wine)
    text("池袋商店", 111, 25, 27, wine, "sb")
    for j in range(6):
        u = 57 + 108 * (j % 2)
        v = 100 + (j // 2) * 118
        rect(u - 51, v - 51, 103, 94, "#402722")
        ramen(u, v, 46, j % 3)
        text(["ラーメン", "ねぎ", "特製", "麺増し", "海苔", "味玉"][j], u, v + 52, 16, ink, "sb")
    text("トッピング", 111, 410, 20, wine, "sb")
    card("revival", 225, 218, "#c63721")
    for i in range(12):
        t = i * tau / 12
        art.d.polygon(
            [
                (112, 109),
                (112 + 190 * cos(t), 109 + 190 * sin(t)),
                (112 + 190 * cos(t + 0.23), 109 + 190 * sin(t + 0.23)),
            ],
            fill="#db642e",
        )
    spine("完まく", 112, 40, 55, ink, "sb")
    spine("スープを飲み干す", 195, 29, 19, white, "s")
    spine("一杯入魂", 33, 48, 31, cream, "sb")
    label("ticketing", "食券をお求めください", wine, white, 214, 42, size=0.42)
    label("water", "お冷・お水", "#243444", white, 119, 43)
    label("spice", "お好みでどうぞ", cream, ink, 135, 48, "s", 0.49)
    label("bar", "横浜家系ラーメン　池袋商店", red, white, 406, 53, "sb", 0.51)
    label("last", "ねぎ増し", wine, cream, 111, 41)
    label("lamp", "Ｐ", ink, cream, 52, 51)
    label("seitai", "整体・骨盤", orange, white, 360, 93, "b", 0.68)
    card("karada", 580, 112, orange)
    text("KA·RA·DA", 223, 55, 84, white, "b", 411)
    text("カラダファクトリー", 495, 28, 18, white, "b", 139)
    text("factory", 499, 71, 39, white, "b", 143)
    card("coupon", 204, 142, "#fff6df")
    text("初回限定", 102, 30, 27, ink, "b")
    text("3,980円", 102, 90, 57, orange, "b", 168)
    card("clinicTimes", 256, 169, "#373633")
    for j in range(13):
        rect(0, 6 + j * 13, 256, 2, "#575650")
    for j, s in enumerate(("営業時間", "平日   10:30〜20:00", "土日祝  9:30〜19:00")):
        text(s, 129, 34 + j * 47, 23, "#c49857", "b", 231)
    card("stretch", 156, 512, "#FCF0DA")
    spine("カラダファクトリー", 81, 38, 39, "#b34730", "b")
    rect(0, 403, 156, 108, orange)
    text("整体", 78, 433, 29, white, "b")
    text("骨盤", 78, 477, 29, white, "b")
    art.letters([("sb", "池袋商店")], filename="type-sato.json")


def kishino():
    from PIL import Image

    deep, blue, orange = "#253358", "#315CA3", "#E67837"
    red, coral, cloud = "#b82339", "#d53145", "#ece9de"
    mint, teal = "#a9e3cf", "#227f89"
    # Stationery facade, vertical dealer box and window notices.
    art.card("latin", 328, 91, "#f2bf39")
    text("TAKEYA", 164, 45, 76, "#1b355b", "b", 316)
    a = art.a.transpose(Image.Transpose.ROTATE_270)
    art.images.pop("latin")
    card("takeya", 139, 675, "#f2bf39")
    art.a.paste(a, (22, 10))
    rect(8, 344, 123, 4, deep)
    spine("事務機のタケヤ", 69, 373, 39, deep, "b")
    frame(3, 3, "#836b37")
    label("dealer", "事務機の タケヤ", "#ea783c", "#382f39", 583, 84, "b", 0.73)
    label("news", "文具・事務用品", "#f28d45", "#663926", 312, 62, "b", 0.59)
    label("list", "ファイル・バインダー", white, blue, 275, 54, "b", 0.47)
    label("stamp", "印　認印", white, "#ad2938", 181, 67, "sb", 0.63)
    label("red", "文 具", red, white, 103, 61, "b", 0.67)
    label("letters", "レターセット", "#4c6a81", white, 229, 42, "sb", 0.59)
    label("under", "お会計", white, deep, 139, 56)
    label("station", "池袋岸野ビル", "#564c42", "#eee5ca", 271, 60, "s", 0.49)
    label("canon", "Canon", red, white, 182, 45, "sb", 0.773)
    label("inkjet", "インク", "#2d4367", white, 116, 42)
    label("caseA", "筆 記 具", white, ink, 144, 47, "sb", 0.61)
    label("caseB", "事務用品", white, ink, 145, 46, "sb", 0.61)
    label("caseC", "ノート・メモ", white, ink, 151, 44, "sb", 0.56)
    label("news2", "カード・一筆箋", white, deep, 208, 46, "sb", 0.56)
    label("hours", "営業時間　9:30〜18:00", white, ink, 269, 55, size=0.5)
    card("pay", 138, 84, white)
    text("We Accept", 69, 18, 18, deep, "b")
    for k, c in enumerate([deep, red, blue, orange, teal, coral]):
        u, v = 27 + (k % 3) * 41, 43 + (k // 3) * 24
        rect(u - 18, v - 9, 36, 17, c)
        rect(u - 11, v - 2, 22, 4, white)
    card("office", 129, 221, "#ae4a2c")
    frame(5, 2, "#ffdf96")
    text("事務用品", 64, 33, 21, white, "sb")
    spine("印鑑", 64, 91, 64, "#fff6da", "sb")
    text("タケヤ", 64, 199, 18, white)
    # Each stationery item has its own face, reused at several scales.
    colors = ["#d8635b", "#daa25b", "#90ad81", "#3b8398", "#576c9d", "#bea1ac"]
    for j, c in enumerate(colors):
        card("card" + str(j), 101, 141, ["#f7efcf", "#fceacc", "#f9f2e6"][j % 3])
        frame(5, 2, c)
        rect(13, 17, 75, 73, ["#eacdac", "#e0dcc6", "#c5dde3", "#c0d5d8", "#cbdbbd", "#f0d3c2"][j])
        # Paper sun, distant hills and a grove of trees.
        circle(58 if j % 2 else 41, 42, 17, c)
        for k in range(4):
            base = 84 - k * 5
            u = 14 + k * 18
            art.d.polygon([(u - 3, 88), (u + 6, base - 19), (u + 21, 88)], fill=colors[(j + k) % 6])
        text(["便箋", "一筆箋", "メモ", "ノート", "手帳", "封筒"][j], 50, 105, 16, c, "sb")
        text("TAKEYA", 50, 123, 9, deep, "s")
        card("note" + str(j), 88, 116, c)
        frame(4, 2, white)
        rect(16, 17, 55, 42, cloud)
        text("NOTE", 44, 29, 16, c)
        for i in range(2):
            rect(24, 43 + i * 6, 40, 2, c)
        rect(10, 85, 68, 2, cloud)
        text("B5", 43, 99, 13, white)
        card("sticker" + str(j), 59, 98, "#faeddd")
        rect(0, 3, 59, 14, c)
        for i in range(12):
            u, v = 13 + (i % 3) * 17, 32 + (i // 3) * 17
            circle(u, v, 6, colors[(i + j) % 6])
            circle(u + 1, v, 3, white)
    card("stamps", 148, 201, ink)
    for i in range(70):
        u, v = 15 + (i % 7) * 19, 14 + (i // 7) * 19
        circle(u, v, 7, "#edded6")
        line(u - 3, v - 2, u + 3, v + 2, 2, "#624939")
        line(u - 3, v + 2, u + 3, v - 2, 2, "#624939")
    # Communications shop. Only descriptive words and original drawing.
    card("docomoBlade", 597, 111, "#F1F0E9")
    rect(410, 0, 197, 111, red)
    text("docomo", 205, 61, 100, red, "b", 371)
    text("NTT", 77, 16, 16, red, "b")
    art.images["docomoBlade"] = art.a.transpose(Image.Transpose.ROTATE_270)
    label("ntt", "NTT", white, red, 92, 42, size=0.66)
    card("shop", 264, 151, red)
    text("ドコモショップ", 132, 62, 31, white, "b", 251)
    text("池袋西口店", 132, 109, 26, white, "b")
    label("carrier", "docomo", white, red, 313, 89, "b", 0.86)
    label("line", "ドコモショップ 池袋西口店", red, white, 428, 68, "b", 0.49)
    label("carrierHours", "10:00 〜 19:00", white, red, 181, 54, "b", 0.5)
    label("arrive", "受付", white, red, 101, 51, "b", 0.61)
    label("guide", "ご来店の方へ", white, red, 186, 48, "b", 0.52)
    label("detail", "スマホのお手続き", red, white, 234, 49, "b", 0.52)
    label("accessory", "アクセサリー", white, ink, 211, 44, "b", 0.57)
    label("smart", "スマートフォン", red, white, 196, 38, "b", 0.56)
    label("tablet", "タブレット", ink, white, 162, 37, "b", 0.61)
    label("entrance", "入口", red, white, 79, 46, "b", 0.57)
    card("pole", 90, 441, "#fcf1ef")
    for i in range(5):
        x, y = 12 + i * 16, 34 + 7 * (i % 2)
        circle(x, y, 8, colors[i])
    spine("ふるさと納税", 44, 106, 44, red, "sb")
    text("docomo", 45, 409, 16, red, "b")
    for j in range(3):
        card("display" + str(j), 94, 192, [deep, red, teal][j])
        circle(62, 103, 50, [blue, coral, mint][j])
        circle(38, 55, 34, [teal, orange, "#6375a4"][j])
        for i in range(9):
            u, v = 19 + (i % 3) * 28, 111 + (i // 3) * 25
            art.d.rounded_rectangle((u - 8, v - 8, u + 8, v + 8), radius=5, fill=colors[(i + j) % 6])
            circle(u, v, 4, white)
        text("10 10", 45, 48, 23, white)
        rect(12, 17, 13, 3, white)
        rect(75, 17, 8, 3, white)
        rect(31, 183, 32, 2, white)
    for j, c in enumerate([teal, coral, blue]):
        card("launch" + str(j), 203, 330, ["#d5ebe6", "#f2d8c7", "#dde4ed"][j])
        text(["irumo", "スマホ体験", "スマホ教室"][j], 101, 38, 33, c, "b", 181)
        text(["ご相談受付中", "店頭展示中", "ご予約受付中"][j], 101, 68, 16, ink)
        for k in range(2):
            x = 70 + k * 58
            y = 158 + 16 * k
            art.d.rounded_rectangle((x - 37, y - 71, x + 37, y + 71), radius=13, fill="#463d44")
            art.d.rounded_rectangle(
                (x - 32, y - 66, x + 32, y + 66), radius=9, fill=[blue, c, mint][(j + k) % 3]
            )
            circle(x, y + 3, 24, colors[j + k])
            circle(x, y - 58, 3, ink)
            rect(x - 14, y + 56, 28, 3, white)
        rect(0, 267, 203, 63, c)
        text("docomo", 101, 298, 29, white)
        card("wrap" + str(j), 77, 123, white)
        rect(0, 0, 77, 20, c)
        text(["CASE", "CABLE", "GLASS"][j], 39, 10, 12, white)
        art.d.rounded_rectangle((16, 28, 61, 102), radius=7, fill=[deep, "#c5bca5", teal][j])
        art.d.rounded_rectangle((21, 35, 54, 95), radius=4, fill=["#d1bdcf", "#d7c9bb", "#c7e7da"][j])
        circle(26, 39, 5, ink)
        rect(9, 110, 59, 3, c)
    for i, s in enumerate(["ご来店のお客様へ", "来店予約"]):
        card("reservation" + str(i), 204, 304, white)
        frame(4, 3, red if i else blue)
        text(s, 102, 37, 23, blue if i else red, "b", 181)
        for j, w in enumerate(["お手続きのご案内", "スマホの購入", "プランのご相談", "修理の受付"]):
            y = 79 + j * 39
            rect(19, y - 13, 166, 29, ["#d9e0ec", "#f2ddcf"][(i + j) % 2])
            text(w, 103, y, 16, ink)
        text("10:00 〜 19:00", 102, 238, 19, ink)
        rect(12, 259, 180, 36, red)
        text("池袋西口店", 103, 276, 18, white)
    for i in range(4):
        card("floor" + str(i), 114, 114, "#fbf7ee")
        rect(3, 3, 108, 108, ["#d2bfb2", "#c68c75", "#c8b498", "#bbaba2"][i])
        art.d.pieslice((-51, 3, 57, 111), 270, 450, fill="#e6dfce")
        art.d.pieslice((-50, 6, 54, 108), 270, 450, fill="#b9a79b")
        art.d.pieslice((57, 3, 165, 111), 90, 270, fill="#f3ecdd")
        art.d.pieslice((60, 6, 164, 108), 90, 270, fill=colors[(i + 1) % 6] if i == 0 else "#cebeab")
    art.letters([("b", "事務機のタケヤNTdocm")], filename="type-kishino.json")


def render(names):
    shops = {"strix": strix, "kishino": kishino, "sato": sato, "kaneko": kaneko}
    for k in names or shops:
        common()
        shops[k]()
        art.sheet(k, 1024, lossless=True, compact=True)


if __name__ == "__main__":
    render(sys.argv[1:])
