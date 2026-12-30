"""Original lettering for the north facade of the West Exit Center building."""

from artwork import card, text, rect, frame, ink, circle, paper
import artwork as art


def draw(label, stack, panel, poster):
    white = "#fffef7"
    ruby = "#bc2931"
    gold = "#ffdd3a"
    amber = "#d57436"
    blue = "#132641"
    grey = "#514941"
    for k in ("notice", "exit", "brace", "private"):
        art.images.pop(k)
    card("roof", 809, 225, white)
    frame(5, 10, ruby)
    text("インターネット", 166, 71, 27, ruby)
    for dx, dy, c in [(3, 4, "#211b21"), (0, 0, ruby)]:
        text("カラオケ", 161 + dx, 134 + dy, 61, c, "b", 214)
        text("まねきねこ", 539 + dx, 111 + dy, 96, c, "b", 459)
    for x in (36, 285):
        circle(x, 131, 20, ink)
        circle(x, 131, 16, gold)
        rect(x - 16, 129, 32, 6, ruby)
    card("side", 183, 192, white)
    frame(3, 5, ruby)
    text("カラオケ", 92, 58, 40, ruby, "b", 155)
    text("まねきねこ", 92, 131, 35, ruby, "b", 160)
    for i, t in enumerate("カラオケまねきこ受付3F"):
        card("tile" + t, 73, 89, "#232323" if i >= 8 else "#ffffce")
        text(t, 35, 44, 63, white if i >= 8 else ruby, "b", 69)
    card("ball", 79, 91, "#fffdd5")
    circle(40, 44, 30, ink)
    circle(40, 44, 24, gold)
    rect(12, 41, 56, 7, ruby)
    stack("club", "コミック個室席", amber, ink, 99, 663)
    stack("bath", "シャワー完備", amber, ink, 96, 479)
    label("reception", "受付7F", ink, white, 153, 94)
    stack("hotpot", "しゃぶ葉", ruby, white, 104, 509)
    stack("books", "快活ＣＬＵＢ", "#263946", white, 86, 417)
    stack("voice", "カラオケ", ruby, white, 86, 414)
    stack("lunch", "大戸屋", blue, white, 99, 415)
    label("eat", "しゃぶしゃぶ　バイキング", ruby, white, 419, 63)
    label("lobby", "池袋西口センタービル", ink, white, 416, 71)
    panel(
        "tenants",
        ["快活CLUB", "OFFICE", "まねきねこ", "大戸屋", "REGAL SHOES", "しゃぶ葉"],
        blue,
        "池袋西口センタービル",
        246,
        ["6-8", "5", "3-4", "2", "1", "B1"],
    )
    card("ootoya", 251, 155, blue)
    frame(4, 2, white)
    text("大戸屋", 125, 54, 67, white, "sb")
    text("ごはん処", 125, 104, 21, white)
    text("O O T O Y A", 125, 132, 23, white)
    card("shabu", 125, 423, white)
    rect(0, 0, 125, 84, ruby)
    text("しゃぶしゃぶ", 62, 20, 18, white)
    text("バイキング", 62, 54, 23, white)
    for i, x in enumerate(("1,199", "1,599")):
        text(("平日ランチ", "ディナー")[i], 62, 110 + i * 119, 21, ink)
        text(x, 49, 151 + i * 119, 38, ruby, "b", 94)
        text("円", 109, 155 + i * 119, 17, ruby)
        rect(8, 191 + i * 119, 109, 2, amber)
    rect(0, 331, 125, 92, "#5d8d2e")
    text("平日ランチ", 62, 355, 19, white)
    text("時間無制限", 62, 394, 23, white)
    label("rim0", "S H A B", paper, grey, 87, 44)
    label("rim1", "U Y O", paper, grey, 87, 44)
    card("shabu-title", 243, 176, "#fff2e3")
    circle(121, 83, 75, "#0f683b")
    circle(121, 83, 70, white)
    text("しゃぶしゃぶ", 122, 66, 20, ruby)
    text("しゃぶ葉", 122, 101, 29, "#176140", "sb")
    card("down", 232, 96, grey)
    text("しゃぶ葉", 114, 26, 33, white, "sb")
    text("↘　地下一階　B1", 116, 69, 24, "#fff7a7")
    for key, flag, c in (
        ("red", "ランチ", ruby),
        ("green", "食べ放題", "#196d41"),
        ("white", "お知らせ", grey),
    ):
        card(key + "-menu", 99, 128, "#fff7ea")
        rect(0, 0, 99, 27, c)
        text(flag, 50, 14, 16, white)
        for j in range(3):
            y = 36 + 30 * j
            rect(7, y, 28, 24, "#e9c684" if j == 0 else "#a85032")
            for i in range(3):
                rect(40, y + 6 * i, 46 - (i + 2 * j) % 3 * 4, 4, grey if i else c)
            rect(68, y + 19, 18, 3, ruby)

    label("regal", "REGAL", "#72252d", white, 224, 69, "s", 0.57)
    label("yen", "税込 28,600円", paper, ink, 162, 53, size=0.51)
    label("sole", "REGAL SHOES", paper, ink, 328, 50, "sb")
    label("heat", "加熱式たばこ", "#127547", white, 248, 84)
    label("smoke", "専用喫煙所", "#147942", white, 248, 74)
    stack("room", "専用喫煙所", "#0c813b", white, 74, 336)
    label("only", "加熱式専用", white, "#0f784a", 156, 50)
    label("purchase", "Reuseshop KOYASHIYA", blue, white, 307, 48, "", 0.61)
    stack("badge", "買取専門店", blue, white, 79, 369, "b")
    for i, (k, b) in enumerate(
        zip("◇こやし屋買", ("#efe5ce", "#bf2233", "#1c8937", "#233e99", "#eeb425", blue))
    ):
        if i == 5:
            stack("fold5", "高価買取", blue, white, 52, 127)
        else:
            label("fold" + str(i), k, b, ink if i in (0, 4) else white, 57, 126, "sb", 0.49)
    card("screen", 323, 141, "#dbe1e6")
    rect(0, 0, 323, 33, blue)
    text("お品物をお持ちください", 161, 16, 18, white)
    for j, k in enumerate(("時計", "宝石", "バッグ", "切手", "金貨")):
        circle(36 + j * 62, 71, 29, "#cec6a6")
        text(k, 36 + j * 62, 69, 17, blue)
    text("ご相談・査定無料", 162, 122, 21, blue)
    label("list", "お気軽にお越しください", blue, white, 306, 52)
    card("board", 149, 299, white)
    rect(0, 0, 149, 27, blue)
    text("買取専門店", 75, 13, 19, white)
    text("高価買取", 74, 49, 29, ruby, "b", 145)
    for i, product in enumerate(("バッグ", "時計", "宝石", "金貨", "切手", "着物", "カメラ", "楽器", "お酒")):
        x, y = 28 + i % 3 * 47, 91 + i // 3 * 62
        rect(x - 21, y - 23, 43, 56, "#ffefb5" if i % 2 else "#f0e1cf")
        if i in (1, 2, 3, 6):
            circle(x, y - 5, 14, gold if i < 4 else grey)
            circle(x, y - 5, 9, white if i == 1 else "#965130" if i == 3 else "#305465")
        else:
            rect(x - 14, y - 17, 28, 24, [blue, ruby, grey][i % 3])
            rect(x - 6, y - 16, 3, 20, "#cb9577")
        text(product, x, y + 20, 12, ink)
    rect(2, 258, 145, 39, ruby)
    text("査定無料", 74, 277, 24, white)
