"""Original shop typography. Match the proportions of the avenue photograph.
All notices and screen designs are drawn here, without imported adverts.
"""

from artwork import card, circle, frame, line, rect, text, spine

cream, ink, paper = "#efeade", "#302e34", "#fffefa"
claret, red, blue = "#ae174c", "#d80f29", "#007bab"
bronze, moss, navy = "#755542", "#288e85", "#1f365c"


def screens():
    for i, (colour, wallpaper, heading) in enumerate(
        [
            ("#396c8e", "#69becc", "エントリー"),
            ("#ab654b", "#f8be87", "スタンダード"),
            ("#2f5861", "#80ad91", "プレミアム"),
        ]
    ):
        key = str(i)
        card("display" + key, 54, 112, colour)
        for j in range(4):
            circle(48, 53 + j * 6, 35 - j * 6, [wallpaper, colour][j % 2])
        for j in range(4):
            circle(8 + j * 12, 96, 4, [paper, "#28b49b", "#3191db", "#ef9256"][j])
        text("9:41", 27, 22, 13, paper)
        rect(16, 108, 22, 2, paper)
        card("auOffer" + key, 108, 84, paper)
        rect(2, 2, 104, 21, navy)
        text(heading, 54, 12, 13, paper)
        text(["32,800", "69,800", "118,800"][i] + " 円", 54, 42, 21, ink, "b", 100)
        rect(6, 60, 96, 2, ink)
        text("機種代金（税込）", 54, 72, 11, ink)
        card("case" + key, 70, 124, "#f2ede8")
        text(["CASE", "GLASS", "USB-C"][i], 35, 24, 14, ink)
        rect(19, 6, 32, 3, ink)
        if i == 2:
            for r in [24, 19, 14]:
                circle(35, 72, r, bronze)
                circle(35, 72, r - 3, cream)
            rect(42, 38, 7, 31, bronze)
        else:
            rect(13, 35, 44, 70, wallpaper)
            rect(16, 38, 18 + i * 20, 21 + i * 43, cream)
            if not i:
                circle(23, 44, 4, ink)
                circle(23, 53, 4, ink)
        rect(5, 111, 60, 9, colour)
    card("desk", 166, 104, cream)
    rect(0, 0, 166, 19, navy)
    text("お申込みの流れ", 83, 9, 12, paper)
    for i in range(4):
        rect(7, 27 + 18 * i, 34, 15, moss)
        rect(43, 27 + 18 * i, 116, 15, paper)
        text(str(i + 1), 23, 34 + 18 * i, 11, paper)
        text(["ご本人様の確認", "プランの選択", "お手続き", "大切なご案内"][i], 101, 34 + 18 * i, 11, ink)
    card("call", 108, 139, "#18435a")
    text("来店受付", 54, 22, 20, paper)
    for i, msg in enumerate(["予約済みの方", "予約のない方"]):
        rect(7, 43 + i * 44, 94, 39, [paper, "#f6d87d"][i])
        text(msg, 54, 62 + 44 * i, 13, navy)


def promo(key, colour, accent, title, note, reverse=False):
    bg, fg = (colour, paper) if reverse else (paper, colour)
    card(key, 138, 202, bg)
    frame(3, 2, fg)
    rect(5, 6, 128, 25, fg)
    text("SHOP  NEWS", 69, 18, 14, bg)
    text(title, 69, 57, 29, fg, "b", 120)
    circle(66, 115, 42, accent)
    if key in ("promo1", "promo5"):
        for x, y, r in [(43, 113, 12), (96, 110, 14), (70, 132, 9)]:
            circle(x, y, r, fg)
            rect(x - r, y + r + 4, r * 2, 18, fg)
        line(32, 91, 103, 91, 3, fg)
    elif key == "promo4":
        text("？", 69, 117, 73, fg, "b")
    else:
        for i in range(2):
            x, y = 36 + 29 * i, 79 + 13 * i
            rect(x, y, 36, 63, ink)
            rect(x + 2, y + 3, 32, 56, [fg, bg][i])
            circle(x + 18, y + 32, 12, accent)
            circle(x + 18, y + 2, 1, ink)
            rect(x + 12, y + 54, 12, 1, accent)
    text(note, 69, 176, 22, fg, "b", 120)


def tenant_windows(label, stack):
    card("spa", 324, 110, "#55adb2")
    for x in [35, 289]:
        for y in [29, 81]:
            rect(x - 29, y - 21, 58, 42, "#e4c5b7")
            for i in range(-2, 3):
                line(x - 20, y + i, x, y - 6 + i, 2, paper)
                line(x + 20, y + i, x, y - 6 + i, 2, paper)
            circle(x, y - 4, 8, bronze)
            line(x - 22, y - 3, x, y - 12, 3, ink)
            line(x + 22, y - 3, x, y - 12, 3, ink)
    text("まつげエクステ", 162, 20, 16, paper)
    text("Very Lash", 162, 54, 32, paper, "sb", 162)
    text("ＥＹＥＬＡＳＨ", 162, 92, 14, paper)
    card("train", 184, 97, navy)
    text("ＩＭＯＮ", 92, 40, 34, paper)
    text("ＭＯＤＥＬＳ", 92, 78, 16, paper)
    for i, ch in enumerate("鉄道模型"):
        label("rail" + str(i), ch, navy, paper, 89, 103, "sb", 0.62)
    card("ad", 294, 91, "#e1dfd6")
    for i in range(4):
        x = i * 74
        rect(x, 0, 72, 91, "#45746f" if i < 2 else "#598897")
        text("自衛官募"[i], x + 36, 45, 61, paper)
    label("ad2", "自 衛 官 募 集", "#e6e4db", "#953c39", 270, 76)
    label("recruit", "集", "#588495", "#ffdd55", 84, 91)
    card("dental", 292, 101, "#be4834")
    spine("よしの", 31, 21, 22, paper)
    for i, t in enumerate(["矯", "正", "歯", "科"]):
        x = 88 + i * 57
        text(t, x, 39, 54, paper)
        text(t, x, 39, 47, ["#2278bb", "#226bb4", "#c8492f", navy][i])
    rect(60, 71, 223, 24, paper)
    text("よしの矯正歯科", 170, 83, 17, red)
    for i, name in enumerate(("フィットネス", "ボクシング")):
        card("boxing" + str(i), 343, 78, "#627683")
        for c, dy in [(navy, 4), (paper, 0)]:
            text(name, 170, 36 + dy, 65, c, "b", 324)
    stack("sushi", "柳寿司", "#fcf8f3", ink, 90, 276)
    stack("eyelash", "まつげサロン", "#faf8f4", moss, 83, 352, "b")
    stack("clinic", "よしの矯正歯科", "#f8f5ec", red, 76, 372, "b")
    stack("models", "鉄道模型", "#f6f7f4", navy, 79, 333)
    stack("gym", "ボクシング", navy, paper, 78, 329, "b")
    label("noren", "柳　寿　司", "#ede5d3", ink, 258, 96, "sb", 0.61)
    stack("japan", "募集案内所", "#366655", paper, 78, 309, "b")


def draw(label, stack, panel):
    # One repeat of the ceramic mosaic. Upright trims and parapet are modelled.
    card("tile", 224, 224, "#393538")
    for j in range(28):
        y = j * 8
        rect(0, y, 224, 1, "#4e4846")
        for i in range(14):
            x = i * 16 + (8 if j % 2 else 0)
            rect(x, y, 1, 8, "#504943")
        for x in (18, 190):
            rect(x + 8 * (j % 2), y, 8, 8, "#e3dfd7")
    screens()
    tenant_windows(label, stack)
    panel(
        "guide",
        [
            "鉄道模型 ＩＭＯＮ",
            "募集案内所",
            "BOXING CLUB",
            "よしの矯正・柳寿司",
            "柳寿司・サロン",
            "携帯ショップ",
            "BLACK BOOM",
        ],
        "#513f3e",
        "五光ビル",
        238,
        ["6F", "5F", "4F", "3F", "2F", "1F", "B1"],
    )
    label("black", "BLACK BOOM", "#635550", "#f6e6d7", 344, 76, "b")
    label("down", "▼    Ｂ１Ｆ", "#392a2d", "#eccb93", 135, 49)
    label("floor", "← エレベーター", "#383638", paper, 192, 51)
    label("au", "au", "#ec520c", paper, 178, 104, "b", 0.8)
    label("ym", "Y! mobile", red, paper, 286, 83)
    label("uq", "UQ mobile", paper, claret, 276, 88)
    label("accessory", "アクセサリー", "#364251", paper, 212, 49)
    label("time", "営業時間   10:00－19:00", ink, paper, 246, 44)
    label("sample", "展示品", paper, ink, 76, 36)
    label("number", "１", paper, ink, 47, 56)
    label("number2", "２", paper, ink, 47, 56)
    card("flag", 90, 324, "#372e3e")
    spine("当日受付も", 47, 39, 31, paper)
    text("ＯＫ!", 45, 229, 34, "#ffcf41", "b", 83)
    rect(8, 267, 74, 48, claret)
    text("ご相談", 45, 289, 20, paper)
    for i, (title, lower) in enumerate(
        [
            ("機種変更", "下取り受付"),
            ("家族割", "みんなでおトク"),
            ("乗り換え", "ご相談会"),
            ("新登場", "体験できます"),
            ("相談受付", "予約優先"),
            ("登録受付中", "スマホ教室"),
        ]
    ):
        colour = (blue, claret, claret, red, red, red)[i]
        promo("promo" + str(i), colour, ["#e7b745", "#60b6c0", "#efc95c"][i % 3], title, lower, i in [1, 3])
