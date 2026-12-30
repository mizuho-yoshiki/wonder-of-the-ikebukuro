"""Own illustrations and lettering for the five crossings. No photographed textures."""

from math import sin, cos, pi

import artwork as art
from artwork import card, text, spine, circle, line, rect, frame, paper, ink

white, red, black, blue, slate, green, straw, pale = (
    "#fffef7",
    "#c92a2a",
    "#201e20",
    "#185185",
    "#1d2e3b",
    "#087155",
    "#edc666",
    "#e8e5d9",
)


def draw(name, label, stack, panel, poster):
    if name == "westpark":
        pine = "#08534d"
        label("sales", "Sale   Sale", "#d52828", white, 331, 72, size=0.84)
        label("decal", "S A L E", "#d93434", white, 190, 51, size=0.82)
        label("bootid", "WIDE    /    25.5", "#e5dfcb", ink, 121, 48, size=0.39)
        label("bootprice", "税込  23,100円", paper, ink, 156, 56, size=0.49)
        label("ready", "いらっしゃいませ", "#15262d", "#a2dfa8", 180, 65, size=0.38)
        stack("peak", "好日山荘", pine, white, 85, 355)
        # The shop name is centred above the doors, with a much
        # finer, uninterrupted line of English on each side.
        card("hike", 760, 43, "#026548")
        for y in (0, 41):
            rect(0, y, 760, 2, "#abbbaf")
        text("好日山荘", 412, 21, 31, white, "b", 115)
        text(
            "OUTDOOR · MOUNTAIN CLIMBING · TREKKING · OUTDOOR · MOUNTAIN CLIMBING",
            175,
            22,
            15,
            white,
            "b",
            330,
        )
        text("OUTDOOR · MOUNTAIN CLIMBING", 617, 22, 17, white, "b", 248)
        label("estate", "三菱ＵＦＪ不動産販売", "#bc2530", white, 482, 73, size=0.6)
        label("summit", "CLIMBING   /   OUTDOOR", pine, white, 278, 45)
        label("cut", "Sale", red, white, 196, 98, size=0.78)
        card("way", 270, 125, "#f2f2ed")
        text("池 袋 駅", 138, 33, 31, ink, "b", 129)
        text("Ikebukuro Sta.", 135, 64, 19, ink, "b", 167)
        for i in range(6):
            x = 44 + 36 * i
            circle(x, 97, 14, ["#43704e", "#245a84", "#865c3d", "#99775e", "#b19f5a", "#845643"][i])
            circle(x, 97, 9, "#f8f8ed")
        label("block", "IKEBUKURO  WEST  PARK", "#96673f", "#ffefcf", 277, 62, size=0.44)
        card("tenant", 235, 158, "#fdfbfa")
        rect(10, 9, 212, 51, "#f6f0e6")
        text("フロアガイド", 116, 33, 22, ink, "b", 211)
        for i, (name, tone) in enumerate([("好日山荘", pine), ("不動産販売", red), ("OFFICE", ink)]):
            rect(21, 70 + 27 * i, 193, 23, tone)
            text(str(i + 1) + "F    " + name, 113, 83 + 27 * i, 17, white, "b", 168)
        card("rail", 172, 181, "#11344a")
        rect(0, 0, 172, 118, "#048caa")
        for i in range(80):
            a = i * pi / 40
            x = 54 + 31 * cos(a)
            y = 59 + 30 * sin(a)
            line(x, y, x + 5, y + 2, 8, white)
            line(172 - x, y, 167 - x, y + 2, 8, white)
        line(54, 87, 87, 33, 9, white)
        line(87, 33, 117, 87, 9, white)
        rect(50, 65, 59, 37, "#048caa")
        text("池 袋 駅  1b", 85, 151, 25, white, "b", 144)
        card("listing", 244, 332, white)
        rect(0, 0, 244, 46, "#ad2427")
        text("住まいの情報", 119, 23, 23, white, "b", 207)
        for i in range(4):
            for j in range(2):
                x = 8 + j * 119
                y = 53 + i * 68
                rect(x, y, 111, 59, "#e2e7d6" if (j + i) % 2 else "#e4d6c0")
                rect(x + 4, y + 4, 43, 41, "#746a5a")
                rect(x + 6, y + 6, 39, 37, "#f8ecd1")
                line(x + 22, y + 5, x + 22, y + 31, 2, ink)
                line(x + 5, y + 30, x + 46, y + 30, 2, ink)
                for k in range(4):
                    rect(x + 53, y + 5 + 8 * k, 48 - (8 if k == 2 else k), 3, "#867675")
                rect(x + 58, y + 42, 37, 6, "#bb392a")
        card("alpine", 168, 267, "#86c5d7")
        circle(122, 44, 22, "#f1e6c8")
        for x in range(168):
            h = 76 + abs(x - 67) * 0.7 + 5 * sin(x * 0.22)
            line(x, h, x, 225, 2, "#e7f2eb")
            line(x, h + abs(x - 67) * 0.45 + 19, x, 247, 2, "#53767b")
            line(x, 170 + 15 * sin(x * 0.08), x, 252, 2, "#244c4c")
        text("TREKKING", 84, 23, 23, white, "b", 151)
        rect(0, 210, 168, 57, pine)
        text("山へ、行こう。", 85, 235, 20, white, "b", 156)

        card("trail", 139, 278, "#3e5943")
        text("好日山荘", 69, 30, 26, white, "b", 122)
        text("登山・アウトドア 専門店", 69, 54, 12, white, "b", 124)
        text("営業時間", 69, 93, 11, white, "b", 122)
        text("11:00 ~ 20:00", 69, 110, 15, white, "b", 125)

        # Original mountain panorama for the trolley. The sky fades
        # into the typography, then separates three forest ridges.
        def mix(a, b, t):
            return tuple(round(q + (r - q) * max(0, min(1, t))) for q, r in zip(a, b))

        for y in range(123, 215):
            blue = mix((65, 138, 191), (240, 246, 247), (y - 155) / 53)
            line(0, y, 138, y, 1, mix((62, 89, 67), blue, (y - 123) / 30))
        for x in range(139):
            wave = 2.4 * sin(0.22 * x) + 1.1 * sin(1.55 * x)
            high = 190 + 0.132 * x + wave - 4 * sin(x * 0.091)
            mid = 212 + sin(x * 0.036 - 1.175) * 12 + wave
            low = 235 + sin(x * 0.052 - 0.512) * 13 + wave * 0.44
            line(x, high, x, 256, 1, "#638c9f")
            line(x, mid, x, 277, 1, "#345861")
            line(x, low, x, 277, 1, "#244435")
            rim = 211 + 0.47 * x + 5 * sin(0.1 * x) + wave
            for y in range(max(205, int(min(rim, low))), 278):
                detail = sin(x * 17.51 + y * 23.6 + 2 * sin(0.33 * y)) * 0.113
                hill = sin(x * 0.18 + y * 0.085) * 0.162 + sin(x * 0.07 - y * 0.065) * 0.15
                shadow = 0.58 if y >= rim else 0.289
                art.a.putpixel((x, y), mix((20, 47, 36), (145, 164, 76), shadow + hill + detail))
        return
    if name == "civic":
        card("revenue", 644, 122, "#dfdfda")
        for i in (-1, 0, 1):
            for k in range(31):
                t = k / 30
                line(
                    72 + i * 35 * (1 - t),
                    42 + 47 * t,
                    72 + (i * 35 + 7) * (1 - t),
                    42 + 47 * t,
                    4,
                    "#25715c",
                )
        text("豊島都税事務所", 362, 62, 65, "#363737", "b", 500)
        stack("address", "東京都豊島合同庁舎", "#c1c1bc", "#343539", 61, 517)
        label("inward", "入口", "#8f4242", white, 105, 90)
        label("notice", "お知らせ", "#266b50", white, 172, 50)
        for k, colour in enumerate(("#307951", "#426180", "#a9483f", "#ad852f")):
            card("notice" + str(k), 134, 173, "#ebe7de")
            rect(4, 6, 126, 30, colour)
            text(["ご案内", "窓口案内", "お知らせ", "お願い"][k], 68, 21, 17, white, "b")
            for j in range(6):
                rect(11, 46 + j * 7, 80 + 7 * ((27 - j) % 5), 3, "#636266")
            circle(38, 115, 19, colour)
            for j in range(4):
                rect(64, 99 + j * 7, 41 + 6 * (j % 4), 3, "#786e5e")
            line(13, 146, 122, 146, 2, colour)
            text("豊島都税事務所", 66, 157, 10, colour, "b")
        panel("desk", ["都税事務所", "総合案内", "都税の窓口", "事務室"], "#34433d", "ご案内", 242)
        return
    if name == "stone":
        card("omoi", 424, 366, "#171619")
        text("想い", 208, 109, 149, white, "sb", 328)
        rect(0, 205, 424, 38, "#59585a")
        for i in range(1046):
            rect((i * 41) % 424, 205 + (i * 23) % 38, 1, 1, ("#686c71", "#444651")[i % 2])
        text("お客様の想いを形に。想いを伝える石づくり。", 212, 225, 17, white, "s", 405)
        text("創 業 明 治 ３８ 年", 212, 274, 16, white, "b")
        line(98, 290, 326, 290, 1, white)
        text("須藤石材", 212, 325, 48, white, "b")
        stack("consult", "お墓の無料相談いつでも承ります", blue, white, 64, 632, "b")
        stack("stoneType", "霊園 墓石", "#efdd41", slate, 64, 218, "b")
        card("ad", 300, 160, "#e4d587")
        text("霊園・墓石の", 147, 32, 24, slate, "b")
        text("須藤石材", 150, 84, 49, slate, "b")
        text("池 袋 営 業 所", 150, 137, 22, slate, "b")
        label("business", "ご案内", slate, white, 160, 66)
        for j in range(4):
            paper_tone = [white, "#ede7d8", "#e1e9ef", "#dbdcbf"][j]
            card("fly" + str(j), 108, 148, paper_tone)
            text(["公園墓地", "都立霊園", "ご案内", "墓石の栞"][j], 54, 21, 18, slate, "sb", 99)
            rect(7, 44, 94, 52, "#8dbecf")
            for i in range(14):
                circle(
                    8 + 7 * i,
                    84 - 10 * sin(j * 2 + i * 0.59),
                    9 + i % 4,
                    ["#586f28", "#527f58", "#9fbd73"][i % 3],
                )
            rect(7, 86, 94, 15, "#b9cf91")
            for k in range(3):
                line(9, 112 + k * 9, 95 - k * 8, 112 + k * 9, 2, "#636764")
        for k in range(3):
            card("park" + str(k), 178, 102, "#84b5d4")
            rect(0, 45, 178, 57, "#a3b469")
            for j in range(39):
                circle(
                    j * 5,
                    44 - 9 * sin(k + j * 0.31),
                    5 + j % 11,
                    ["#94a53b", "#abbd7a", "#69883f", "#306046"][j % 4],
                )
            art.d.polygon([(31, 101), (98, 55), (117, 55), (75, 101)], fill="#e1decc")
            rect(0, 84, 178, 18, "#315337")
            text(["東京都", "埼玉県", "神奈川県"][k], 89, 93, 13, white, "b")
    if name == "strix":
        stack("hotel", "ホテルストリックス東京", "#a22b31", white, 76, 916, "s")
        label("turn", "←", "#474b61", white, 80, 80, size=0.67)
        card("stationery", 136, 176, "#e6e3da")
        rect(6, 7, 124, 162, "#c8c5bd")
        rect(9, 10, 118, 155, "#edeae2")
        text("Hotel Strix", 68, 47, 21, slate, "s", 115)
        text("tokyo", 68, 66, 15, slate, "s")
        rect(34, 85, 68, 2, "#b2a889")
        text("ホテルストリックス", 68, 108, 12, slate, "s", 113)
        text("東 京", 68, 130, 15, slate, "s")
        card("caution", 76, 76, "#38635d")
        art.d.polygon([(38, 5), (71, 64), (5, 64)], fill=white)
        text("!", 38, 46, 32, ink)
        for i, name in enumerate(["珈琲", "サンドイッチ", "デザート"]):
            label("model" + str(i), name, paper, slate, 122, 51, "s", 0.45)
        card("hotelDoor", 358, 90, "#383534")
        text("Hotel Strix tokyo", 179, 40, 38, "#f2e9d3", "s", 338)
        label("hotelRed", "Hotel Strix tokyo", "#901623", white, 390, 104, "s", 0.38)
        card("dining", 340, 148, "#282622")
        text("Jade Garden", 170, 42, 38, "#f9efd9", "s", 311)
        text("コーヒーと軽食", 170, 108, 27, white, "s", 308)
        label("p", "P", slate, white, 68, 68)
    if name == "tower":
        from tower_print import draw as tower

        tower(label)
    if name == "center":
        from center_print import draw as center

        center(label, stack, panel, poster)
    if name == "sumitomo":
        jade = "#004831"
        lime = "#b9cf2a"
        label("tower", "住友不動産 池袋西口ビル", "#c3bfb5", white, 682, 106, "", 0.53)
        label("suffix", "SUMITOMO FUDOSAN IKEBUKURO NISHIGUCHI BLDG.", "#c3bfb5", "#413c38", 616, 29)
        label("head", "三井住友銀行", jade, white, 412, 72)
        label("bank", "三井住友銀行　池袋支店", white, jade, 441, 64)
        for key, w, h, title in [("smbc", 234, 426, "SMBC"), ("blade", 167, 702, None)]:
            card(key, w, h, jade if title else white)
            if not title:
                rect(0, 0, w, 150, jade)
                rect(0, 148, w, 9, lime)
                spine("三井住友銀行", w / 2, 203, 66, jade, "b")
                text("ATM", w / 2, 676, 32, jade)
            else:
                text(title, w / 2, 242, 72, white, "s", w - 24)
                text("三井住友銀行", w / 2, 302, 31, white)
                rect(0, h - 45, w, 45, lime)
            for i in range(3):
                x = w * (0.23 + i * 0.186)
                y = (131 if title else 83) - w * 0.101 * i
                art.d.polygon(
                    [
                        (x, y),
                        (x + w * 0.164, y - w * 0.093),
                        (x + w * 0.164, y + w * 0.15),
                        (x, y + w * 0.25),
                    ],
                    fill=lime,
                )
        panel(
            "tenant",
            ["OFFICE", "受付", "OFFICE", "三井住友銀行", "三井住友銀行", "三井住友銀行"],
            "#565453",
            "住友不動産池袋西口ビル",
            304,
            ["7-10", "6", "4-5", "3", "2", "1"],
        )
        poster("bankCard", "お金の相談", "暮らしの窓口", jade, white, "LIFE DESIGN")
        poster("bankCard2", "資産づくり", "未来への一歩", "#226351", "#edefce", "SMBC")
        label("cash", "ATM", jade, white, 174, 59)
        label("desk", "ご相談窓口", white, jade, 223, 52)
        poster("leaflet", "口座開設", "ご案内", jade, white, "SMBC")
        card("atmPanel", 248, 152, "#e5eeea")
        rect(0, 0, 248, 32, jade)
        text("お取引をお選びください", 124, 16, 16, white)
        for i, title in enumerate(["お引き出し", "お預け入れ", "残高照会", "お振り込み"]):
            x, y = 8 + (i % 2) * 120, 41 + (i // 2) * 52
            rect(x, y, 110, 45, white)
            rect(x, y, 6, 45, lime)
            text(title, x + 58, y + 21, 17, jade)

    if name == "wics":
        navy, jade, tomato, cream = "#12588c", "#026951", "#d22a31", "#fffce9"
        yellow = "#ffda15"
        card("seims", 653, 137, white)
        rect(9, 9, 121, 122, tomato)
        text("薬", 70, 66, 106, white)
        text("セイムス", 390, 63, 95, jade, "b", 442)
        text("SEIMS", 376, 122, 21, navy)
        label("academy", "日建学院", white, "#1e5ea7", 561, 123, "", 0.84)
        card("brand", 293, 120, navy)
        art.d.rounded_rectangle((3, 4, 289, 116), radius=46, fill=white)
        art.d.rounded_rectangle((149, 9, 283, 111), radius=38, fill=tomato)
        rect(149, 9, 39, 103, tomato)
        text("SEI", 84, 60, 80, navy, "b", 129)
        text("MS", 219, 60, 80, white, "b", 121)
        label("medicine", "薬", tomato, white, 133, 135, "b", 0.83)
        label("pharmacy", "処 方 せ ん 受 付", yellow, tomato, 538, 87)
        label("seminar", "早稲田アカデミー", "#1b416a", "#efede6", 382, 65)
        label("clinic", "美容外科　美容皮膚科", "#f4ece0", "#7e243e", 316, 52)
        card("pillar", 225, 610, "#eceae8")
        frame(3, 3, white)
        rect(20, 23, 186, 65, navy)
        text("SEIMS", 112, 53, 54, white)
        rect(60, 101, 105, 123, tomato)
        text("薬", 112, 160, 91, white)
        text("セイムス", 112, 255, 46, jade)
        rect(5, 304, 215, 69, "#ffce11")
        text("処方せん受付", 112, 337, 34, tomato)
        rect(5, 377, 215, 228, "#383637")
        text("24H", 57, 431, 42, white, "b", 84)
        text("OPEN", 57, 477, 34, white, "b", 84)
        rect(109, 410, 2, 90, "#aba89c")
        text("1F  売場", 165, 428, 23, white, "b", 87)
        text("2F  調剤", 165, 476, 23, white, "b", 87)
        text("池袋西口店", 112, 570, 29, white)
        card("multi", 110, 794, white)
        for j, (t, bg) in enumerate(
            [("日建学院", navy), ("クリニック", "#315381"), ("事務所", slate), ("セイムス", jade)]
        ):
            rect(4, j * 173 + 3, 102, 167, bg)
            spine(t, 55, 21 + j * 173, 28, white, "b")
        text("薬", 55, 747, 76, tomato)
        label("tax", "TAX FREE   免税", tomato, white, 375, 76)
        for item in ("auto", "exit", "notice", "brace", "private", "handle"):
            art.images.pop(item)
        card("duty", 104, 405, tomato)
        text("TAX", 52, 35, 38, white)
        text("FREE", 52, 72, 35, white)
        spine("免税", 52, 155, 81, yellow)
        rect(0, 312, 104, 93, white)
        text("SEIMS", 52, 349, 31, navy, "b", 102)
        text("JAPAN", 52, 380, 23, red)
        card("treatment", 123, 420, "#fff148")
        circle(62, 49, 41, white)
        text("土日", 62, 49, 35, navy)
        spine("処方せん受付", 62, 112, 47, tomato)
        for j, (t, t2) in enumerate(
            [("ポイント", "20倍"), ("本日お得", "税抜"), ("今が買い時", "特価"), ("期間限定", "30%")]
        ):
            card("event" + str(j), 228, 141, [tomato, yellow, tomato, cream][j])
            frame(4, 2, red if j % 2 else yellow)
            text(t, 114, 33, 35, ink if j % 2 else white, "b", 201)
            text(t2, 114, 91, 65, red if j % 2 else yellow)
        for j, t in enumerate(["168", "298", "198", "598", "99", "398", "980", "128"]):
            card("yen" + str(j), 96, 58, white if j % 3 else "#ffe974")
            rect(0, 0, 96, 12, tomato if j % 3 else navy)
            text("特 別 提 供 品", 48, 6, 10, white)
            text(t, 40, 33, 37, tomato)
            text("円", 84, 42, 13, tomato)
        for j, (b, title) in enumerate(
            zip(
                [
                    "#195c97",
                    "#71a794",
                    "#b72143",
                    "#48438c",
                    "#dd704d",
                    "#38a6c5",
                    "#928150",
                    "#63463b",
                    "#5c9733",
                    "#ab5986",
                ],
                ["UV", "MINT", "美肌", "EYE", "C 100", "WASH", "HONEY", "CARE", "緑茶", "花"],
            )
        ):
            card("pack" + str(j), 77, 130, b)
            rect(4, 5, 69, 24, white)
            text("Daily", 39, 16, 18, b, "s")
            circle(39, 64, 28, cream)
            text(title, 39, 62, 24, b, "b", 58)
            for k in range(3):
                line(13, 101 + 7 * k, 58 + 4 * k, 101 + 7 * k, 2, cream)
        # Thin cards printed in the shop. Four small signs repeat across
        # multiple tiers. Prices are illustrative and change in real life.
        for j, title in enumerate(("まとめ買い", "お買得", "限定価格", "今週のおすすめ")):
            card("point" + str(j), 159, 103, [white, "#ffe34a", "#ffedf2", "#cefbff"][j])
            rect(0, 0, 159, 29, ["#d32626", "#ec5130", "#dc1861", "#243a8d"][j])
            text(title, 79, 14, 21, white, "b", 155)
            text(["2点", "本体", "税抜", "会員"][j], 25, 57, 18, ink, "b", 43)
            text(str([598, 178, 398, 980][j]), 95, 59, 54, "#bf1823", "b", 95)
            text("円", 149, 69, 16, ink)
            line(6, 84, 153, 84, 2, "#d6352d")
            text("※表示は一例です", 79, 93, 12, ink)
        card("consult", 153, 224, "#119e99")
        circle(76, 39, 29, white)
        text("薬", 76, 38, 40, jade)
        text("処方せん", 76, 94, 31, white, "b", 142)
        text("受付", 76, 136, 44, yellow)
        rect(0, 169, 153, 55, white)
        text("調剤薬局", 76, 185, 21, jade)
        text("こちら  ↑", 76, 208, 19, ink)
        card("bulk", 201, 108, "#fff9df")
        text("ビタミン C", 100, 27, 28, tomato)
        text("毎日の健康習慣", 100, 64, 19, ink)
        rect(0, 86, 201, 22, "#ef933a")
        for j in range(7):
            text("C", 15 + 28 * j, 96, 18, white)
        label("teke", "てけてけ", cream, ink, 377, 105, "sb", 0.83)
        card("beer", 160, 291, cream)
        text("生ビール", 80, 28, 31, ink, "sb")
        text("180", 80, 92, 73, tomato)
        text("ハイボール", 80, 157, 25, ink)
        text("99", 80, 204, 59, tomato)
        rect(0, 250, 160, 41, ink)
        text("てけてけ", 80, 270, 29, cream, "sb")
        stack("restaurant", "てけてけ", cream, ink, 102, 365)
        panel(
            "wics",
            ["OFFICE", "テストセンター", "OFFICE", "クリニック", "学習塾", "セイムス", "てけてけ"],
            slate,
            "WICS",
            281,
            ["8-9", "7", "6", "4-5", "3", "1-2", "B1"],
        )
        label("pay", "会計　/　CHECKOUT", white, navy, 382, 74)
        label("garage", "P    駐車場", ink, white, 215, 69)

    if name == "sugiyama":
        for item in ("exit", "notice", "private", "brace"):
            art.images.pop(item)
        crimson = "#b32125"
        coffee = "#1a2437"
        card("ex", 189, 194, "#143798")
        text("EXCELSIOR", 95, 83, 28, white, "b", 165)
        text("CAFFÉ", 95, 116, 26, white)
        # Small rotating price strips, no actual photos in the GLB.
        for i, title in enumerate(["チーズケーキ", "チョコレート", "りんごのタルト", "ミルクブレッド"]):
            card("piece" + str(i), 142, 64, "#fff8df")
            text(title, 71, 15, 18, coffee, "b", 131)
            line(9, 29, 133, 29, 1, ink)
            text("CAFFÉ", 31, 45, 13, ink, "sb")
            text(("¥510", "¥540", "¥490", "¥330")[i], 101, 45, 22, crimson)
        card("house", 156, 118, "#f6f4e7")
        text("C A F F É", 78, 13, 19, coffee, "sb")
        for i, k in enumerate(["LATTE", "MOCHA", "TEA", "BLEND"]):
            text(k, 45, 36 + 21 * i, 15, ink, "b", 77)
            text(["480", "510", "410", "390"][i], 126, 36 + 21 * i, 16, crimson)
            line(7, 44 + 21 * i, 147, 44 + 21 * i, 1, "#c5c0ae")
        card("service", 108, 87, coffee)
        text("SELF", 54, 20, 21, white)
        text("SERVICE", 54, 44, 18, white)
        text("← お受取り", 54, 69, 14, white)
        card("woodBook", 105, 147, "#e0cda7")
        rect(3, 2, 99, 142, "#8b2417")
        text("新時代", 52, 46, 26, white)
        rect(17, 84, 70, 3, "#f6d634")
        text("お品書き", 52, 110, 18, white)
        card("sauce", 98, 59, "#ebdaa6")
        rect(3, 3, 92, 53, "#742317")
        text("特製", 49, 17, 22, white)
        text("ソース", 49, 41, 20, white)
        label("coldDrink", "お冷", paper, ink, 72, 42)
        label("coffee", "EXCELSIOR CAFFÉ", coffee, white, 420, 53)
        label("upper", "イタリア食堂 ミラネーゼ", ink, "#e59567", 455, 61, "sb")
        label("hair", "L U T E L L A", slate, white, 330, 52)
        label("cafe", "OPEN     /    06:45 – 22:00", coffee, white, 244, 47)
        card("picture", 113, 127, paper)
        for x, y, w, h, c in (
            (15, 13, 27, 77, "#efc053"),
            (47, 17, 48, 28, "#e77351"),
            (35, 49, 64, 63, "#32507c"),
        ):
            rect(x, y, w, h, c)
        for i in range(2):
            card("a" + str(i), 167, 282, "#f7f4ec")
            text(("EXCELSIOR", "MENU")[i], 83, 19, 21, ink, "b", 147)
            for j in range(3):
                x, y = 39 + (j + i) % 2 * 84, 65 + 74 * j
                if i and j != 1:
                    meal(x, y, 0.94)
                else:
                    circle(x, y, 31, "#c09767")
                    circle(x, y, 29, white)
                    rect(x, y - 5, 30, 10, "#cab38e")
                    circle(x, y, 23, "#714731")
                    circle(x, y, 20, "#c68251" if (j + i) % 2 else "#392218")
                    if (j + i) % 2:
                        for k in range(6):
                            circle(x + sin(k * 3.9) * 6, y - 11 + 4 * k, 7, "#ffe5ab")
                for k in range(4):
                    w = 42 + (11 * j + 13 * k) % 21
                    rect(10 + 76 * (x < 60), y - 15 + k * 8, w, 3, "#987151")
            line(9, 259, 151, 259, 1, ink)
            text("COFFEE   /   FOOD", 83, 270, 10, ink)
        card("den", 360, 590, white)
        rect(0, 0, 360, 68, crimson)
        text("揚げ皮発祥の店", 180, 33, 40, white, "b", 348)
        for i, k in enumerate(("伝串", "生中")):
            spine(k, 44, 134 + i * 251, 63, ink, "b")
            price = ("50", "190")[i]
            text(price, 211, 186 + i * 250, 229, ink, "b", 259)
            text(price, 207, 178 + i * 250, 229, red, "b", 259)
            text("円", 338, 282 + i * 246, 29, red)
        card("denName", 499, 232, white)
        text("日本一のパリモチ鶏皮串", 286, 30, 33, ink, "sb", 409)
        text("新時代", 281, 122, 128, ink, "sb", 433)
        spine("新橋", 39, 78, 46, ink, "sb")
        rect(151, 196, 243, 33, crimson)
        text("池袋西口店", 273, 211, 28, white)
        label("denCurtain", "揚げ皮串発祥の店", "#ead3af", "#933327", 432, 82, "sb", 0.72)
        card("strip", 274, 119, "#fff0d3")
        for j in range(6):
            x = 22 + j * 46
            rect(x - 19, 0, 39, 119, white)
            text("名物" if j % 3 != 1 else "名古屋", x, 11, 12, crimson, "sb", 39)
            spine("伝串", x, 17, 34, crimson, "sb")
            text("50円", x, 100, 19, crimson, "b", 40)
        label("denMeal", "伝串  ピラミッドチャレンジ", "#96422c", white, 506, 110, "sb")
        stack("vertical", "伝串五十円", white, crimson, 64, 294)
        card("denMenu", 121, 171, paper)
        for j in range(4):
            for i in range(3):
                x, y = i * 38 + 17, 23 + j * 41
                meal(x, y, 0.411)
                rect(x - 13, y + 13, 27, 4, red)
        label("beef", "ステーキライスとカレーの店", paper, black, 536, 72, "b", 0.79)
        label("eng", "JAPANESE STEAK BOWL & BEEF CURRY", ink, white, 411, 31)
        card("beefDish", 159, 185, "#f0ebd6")
        meal(79, 78, 2.14)
        text("ステーキライス", 78, 161, 21, black, "b", 154)
        card("curry", 204, 216, "#eee2d2")
        rect(0, 0, 204, 37, ink)
        text("ステーキライスとカレー", 102, 17, 18, white, "b", 198)
        for i in range(2):
            meal(48 + 106 * i, 79, 1.37)
            text(["ステーキライス", "ビーフカレー"][i], 48 + i * 106, 128, 12, ink, "b", 94)
            for j in range(3):
                rect(i * 104 + 12, 144 + j * 11, 55, 5, "#6c5040")
                rect(i * 104 + 75, 144 + j * 11, 14, 5, red)
                meal(i * 104 + 19 + 31 * j, 194, 0.42)
        card("salon", 490, 196, "#a4d6be")
        rect(8, 8, 474, 180, "#d7e9da")
        text("30余年の確かな実績", 125, 35, 22, red)
        text("筋肉にアプローチ", 285, 79, 38, slate)
        text("手技でほぐす", 280, 122, 36, slate)
        text("リフレッシュ　2F", 271, 173, 28, "#2c715a")


def meal(x, y, s):
    circle(x, y, 31 * s, "#ac9b7f")
    circle(x, y, 29 * s, white)
    circle(x, y, 23 * s, "#e3d0ae")
    for i in range(7):
        x0, y0 = x + s * (-16 + 5 * i), y + s * sin(i * 2.1) * 3
        line(x0 - 3 * s, y0 - 13 * s, x0 + 2 * s, y0 + 11 * s, max(2, int(6 * s)), "#7a3923")
        line(x0 - 2 * s, y0 - 11 * s, x0 + 1 * s, y0 + 10 * s, max(1, int(3 * s)), "#c57953")
    for i in range(6):
        circle(x + s * 13 * cos(i * 1.27), y + s * (14 + 4 * sin(i * 1.27)), s * 3, "#64822a")
