// Persist indices in their own slot, independent of chapter progress. Append
// styles at the end of a row so existing selections and purchase IDs stay valid.
type Option = { name: string; color?: string; cost: number }
const option = (name: string, color?: string, cost = 0): Option => ({ name, color, cost })
export const wardrobeItems = {
  face: [option('面影 一'), option('面影 二'), option('面影 三'), option('面影 四')],
  hair: [option('ナチュラル'), option('ショート'), option('センター分け'), option('外はねボブ')],
  dye: [
    option('黒茶', '#251e1d'),
    option('栗', '#784131'),
    option('胡桃', '#a88360'),
    option('藍墨', '#353c52'),
    option('白銀', '#bbb9b7', 400),
    option('葡萄', '#753949', 400),
  ],
  glasses: [
    option('なし'),
    option('黒縁', '#1d1d24'),
    option('金縁の丸眼鏡', '#e5bc71', 500),
    option('蒼のバイザー', '#3bdbe5', 750),
  ],
  accessory: [
    option('なし'),
    option('真珠の耳飾り', '#fff8df'),
    option('金のフープ', '#ffcb7c', 400),
    option('星の雫', '#88edff', 500),
  ],
  coat: [option('現代の探訪服'), option('江戸の羽織'), option('未来の防護服', undefined, 950)],
  fabric: [
    option('鉄紺', '#204259'),
    option('深緑', '#30644d'),
    option('煉瓦', '#964329'),
    option('墨', '#252733'),
    option('山吹', '#e3a543', 600),
    option('月白', '#cfdae1', 600),
  ],
  scarf: [
    option('朱', '#cd2927'),
    option('瑠璃', '#295597'),
    option('翡翠', '#41b49c'),
    option('薄桜', '#f8c0bc'),
    option('金茶', '#eda140', 400),
    option('雪', '#f8f6ee', 400),
  ],
  bag: [
    option('飴色の革', '#95542f'),
    option('黒革', '#30303b'),
    option('帆布', '#96a47b', 550),
    option('藍染', '#344671', 650),
  ],
  shoes: [
    option('革靴', '#996546'),
    option('黒の編み上げ', '#262531'),
    option('白の編み上げ', '#ddd9d3', 550),
    option('夜光ブーツ', '#293855', 700),
  ],
}
export type Category = keyof typeof wardrobeItems
export type Style = Record<Category, number>
export const categories = Object.keys(wardrobeItems) as Category[]
export const headings: Record<Category, string> = {
  face: '顔',
  hair: '髪型',
  dye: '髪色',
  glasses: '眼鏡',
  accessory: '耳飾り',
  coat: '衣装',
  fabric: '上着の色',
  scarf: '襟巻き',
  bag: '鞄',
  shoes: '靴',
}
export const initialStyle: Style = {
  face: 0,
  hair: 0,
  dye: 0,
  glasses: 0,
  accessory: 0,
  coat: 0,
  fabric: 2,
  scarf: 5,
  bag: 1,
  shoes: 0,
}
export function tint(style: Style, key: Category) {
  return wardrobeItems[key][style[key]].color!
}
