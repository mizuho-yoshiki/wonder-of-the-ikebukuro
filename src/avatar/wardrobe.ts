import type { Season } from '../calendar.ts'

// A navy suit or a canvas bag should be recognisable across the street and
// across seasons. Keep the palette stable for every route, including the bus.
export const editorId = 184
export const companion = 186
// Street pedestrians and the commuters at the crossing have phone poses.
export const checksPhone = (id: number) =>
  id === editorId || (id >= 35 && id <= 102) || (id >= 188 && id < 192)
const outer = [
  '#252734',
  '#30394d',
  '#e0d5c3',
  '#302e34',
  '#3d4c61',
  '#44504c',
  '#27252a',
  '#dcd8ce',
  '#855347',
  '#202530',
  '#b5a594',
  '#343d50',
]
const shirts = ['#c9d8e3', '#f3ebe2', '#eef0e9', '#3b5262', '#91a8b9', '#d1e2e0', '#2d303a']
const pants = [
  '#313440',
  '#30435b',
  '#3a3535',
  '#526a84',
  '#262b34',
  '#c1b7a8',
  '#454654',
  '#383436',
  '#475362',
]
export function clothes(id: number, season: Season) {
  const winter = season === 'winter',
    summer = season === 'summer'
  const uniform = id % 4 === 2
  const jacket = !summer && (season !== 'spring' || uniform || id % 3 !== 1)
  const colour =
    id === editorId
      ? summer
        ? '#f0ebd9'
        : '#e1c79e'
      : season === 'spring' && id % 5 === 3
        ? '#e6d7bf'
        : summer
          ? shirts[id % shirts.length]
          : uniform
            ? id % 8 === 2
              ? '#27364a'
              : '#33343d'
            : outer[(id * 7 + Math.floor(id / 9)) % outer.length]
  return {
    jacket,
    colour,
    weight: id === editorId || uniform ? 1 : winter ? 0.95 : summer ? 0.81 : 0.86,
    trousers:
      id === editorId
        ? '#273249'
        : season === 'spring' && id % 5 === 4
          ? '#7589a4'
          : uniform
            ? summer
              ? '#333a4c'
              : colour
            : pants[(id * 5 + Math.floor(id / 7)) % pants.length],
    scarf: winter && !uniform && id % 4 !== 3,
    bag: id === editorId || id % 4 === 1 || id === 16,
    pack: id === editorId || id % 12 === 5 || id === 16,
    // A winter coat has more volume than a shirt, even on the same rig.
    bulk: winter ? 1.072 : jacket ? 1.024 : 1,
    relaxed: !uniform && id % 3 === 0,
    sneakers: !uniform && (id % 3 === 0 || id % 5 === 1),
  }
}
