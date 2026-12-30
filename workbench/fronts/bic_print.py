"""Original print for Azalea Street. No photos or advertising crops in the GLB."""

import artwork as art
from artwork import card, text, rect, circle, line

paper = "#fffdf3"
red = "#cb1625"
night = "#13263b"
blue = "#08799d"
ink = "#252731"
gold = "#ffe36c"


def shop(label, poster, stack):
    card("house", 548, 59, paper)
    circle(72, 29, 20, red)
    text("B", 72, 26, 29, paper)
    text("ビックカメラ", 181, 28, 41, red, "b", 173)
    rect(293, 1, 2, 57, "#aeaca8")
    rect(320, 18, 34, 25, night)
    rect(329, 14, 16, 8, night)
    circle(337, 30, 10, paper)
    circle(337, 30, 6, night)
    text("ビックフォトスタジオ", 447, 18, 21, night, "b", 176)
    text("証 明 写 真 館　7F", 446, 43, 18, night, "b", 161)
    label("strap", "スマホストラップ", night, paper, 281, 41)
    label("arm", "スマホアーム", night, paper, 134, 42)
    label("try", "カラーを選んで お気に入りを見つけよう！", paper, ink, 323, 44)
    label("share", "シェア", blue, paper, 83, 38)
    label("side", "SUIT SELECT", paper, ink, 232, 43)
    label("fit", "FITTING  ROOM", night, paper, 183, 42)
    label("tailor", "NEW COLLECTION", night, paper, 190, 42)
    label("desk", "総 合 案 内　/　INFORMATION", red, paper, 285, 49)
    label("mobile", "スマートフォン", night, paper, 226, 51)
    label("goods", "スマホアクセサリー", red, paper, 225, 47)
    label("energy", "電 池 ・ 充 電 器", red, paper, 232, 47)
    label("fair", "新製品　体験コーナー", blue, paper, 236, 47)
    label("floor", "1F", paper, red, 58, 48)
    label("pass", "会員募集中", red, paper, 144, 45)
    # At street height the thick, differently coloured price panels matter
    # more than densely packed illegible text.
    for i, p in enumerate(["1,980", "3,480", "59,800", "98,800"]):
        card("tag" + str(i), 98, 51, paper)
        rect(0, 0, 98, 15, red if i % 2 else night)
        text("特別価格" if i % 2 else "税込価格", 49, 7, 11, paper)
        text(p, 41, 32, 23, red, "b", 72)
        text("円", 86, 35, 12, red)
    card("loop", 112, 148, paper)
    text("NECK STRAP", 55, 19, 14, blue, "b", 101)
    rect(4, 32, 104, 3, night)
    for j, colour in enumerate([blue, "#8476b9", "#d4a12c"]):
        art.d.arc((21 + j * 4, 39, 87 - j * 4, 106), -68, 249, fill=colour, width=4)
    rect(51, 97, 11, 13, ink)
    rect(3, 113, 106, 32, blue)
    text("2WAY タイプ", 56, 129, 14, paper)
    card("signboard", 101, 168, paper)
    rect(2, 2, 97, 34, red)
    text("相談受付中", 50, 18, 16, paper)
    for j, t in enumerate(["機種変更", "お乗りかえ", "格安SIM"]):
        rect(5, 42 + 41 * j, 91, 35, [night, blue, "#cc4826"][j])
        text(t, 50, 58 + 41 * j, 15, paper)
    for i, c in enumerate(["#c06750", "#3470a8", "#426d60"]):
        card("display" + str(i), 54, 112, night)
        rect(1, 2, 52, 108, c)
        for j in range(5):
            circle(34, 72, 18 - 3 * j, ["#ace0c5", gold, "#6aa9e0", "#789ab2", "#bd729e"][(i + j) % 5])
        text("12:10", 26, 28, 12, paper)
        rect(18, 104, 18, 2, paper)
        for j in range(4):
            rect(6 + j * 12, 87, 6, 6, paper)
    # A watch against an abstract radial burst. Do not reproduce a campaign portrait.
    from math import pi, cos, sin

    card("watch", 340, 318, "#efe7cf")
    for i in range(83):
        t = 2 * pi * i / 83
        r = 115 + (i * 31) % 104
        art.d.polygon(
            [
                (165, 114),
                (165 + r * cos(t), 114 + r * sin(t)),
                (165 + r * cos(t + 0.087), 114 + r * sin(t + 0.087)),
            ],
            fill=["#f5a238", "#d35624", "#edf1ed", "#f6c977", "#a34318"][i % 5],
        )
    rect(138, 0, 64, 261, "#636065")
    for j in range(12):
        rect(139, 12 + 21 * j, 62, 17, "#a2a0a1")
    for r, c in [(94, ink), (89, "#cdc4bd"), (81, "#696166"), (75, night)]:
        circle(170, 132, r, c)
    for j in range(12):
        t = j * pi / 6
        circle(170 + 67 * cos(t), 132 + 67 * sin(t), 4, paper)
    for x, y, c in [(129, 106, paper), (215, 81, gold), (176, 188, red)]:
        art.d.line((170, 132, x, y), fill=c, width=6)
    circle(170, 132, 8, paper)
    rect(0, 261, 340, 57, "#f7f5ef")
    text("SMART  WATCH   GT", 170, 289, 26, night, "b", 295)
    card("band", 421, 110, "#f1f1ed")
    for j in [0, 1]:
        x = 7 + j * 257
        rect(x, 6, 151, 98, "#dde1e6")
        art.d.polygon(
            [
                (x + 5, 87),
                (x + 58, 31),
                (x + 80, 57),
                (x + 132, 27),
                (x + 148, 38),
                (x + 148, 102),
                (x + 5, 102),
            ],
            fill="#8699b5",
        )
        art.d.polygon(
            [(x + 12, 95), (x + 43, 62), (x + 79, 81), (x + 143, 43), (x + 145, 101), (x + 12, 101)],
            fill="#4d7394",
        )
        circle(x + 44, 22, 11, "#fba267")
        rect(x + 70, 29, 68, 47, "#272737")
        rect(x + 73, 32, 62, 41, "#7878a5")
        rect(x + 19, 71, 115, 7, "#2c3747")
        rect(x + 34, 80, 46, 7, "#ce5132")
    for j, t in enumerate(["そろそろ、", "新しい音で", "始めよう。"]):
        text(t, 210, 32 + 21 * j, 16, night, "b", 88)
