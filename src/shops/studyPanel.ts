import { inCafeStudy, versionOf, type mountStudies } from './study.ts'
import { cafePoints, studyPoint, studyPoints } from './studyViews.ts'
import type { RetailView } from './retailViews.ts'

type Control = ReturnType<typeof mountStudies>

// This panel is a lens over a live walk. Only selecting a different point
// teleports. Changing finish or pixel ratio never calls visitShop().
export function studyPanel(
  control: Control,
  visit: (stop: RetailView) => void,
  changed: () => void,
  toggleQuality: () => void,
  leave: () => void,
) {
  const panel = document.getElementById('atelier')!
  const angles = panel.querySelector('select')!
  const buttons = panel.querySelectorAll<HTMLButtonElement>('[data-model]')
  const status = panel.querySelector('output')!
  const quality = panel.querySelector<HTMLButtonElement>('#atelierQuality')!
  let point: ReturnType<typeof studyPoint>
  let current = ''
  let pair: boolean | undefined
  function populate() {
    const compare = inCafeStudy(control.mode)
    if (pair === compare) return
    pair = compare
    angles.replaceChildren()
    panel.setAttribute('aria-label', pair ? 'カフェの店内比較' : '3店舗の新旧比較')
    document.getElementById('cafePair')!.hidden = !pair
    document.getElementById('shopTrio')!.hidden = pair
    for (const row of pair ? [cafePoints] : studyPoints) {
      const group = document.createElement('optgroup')
      group.label = row[0].stop.title
      for (const { stop, label } of row) group.append(new Option(label, stop.id))
      angles.append(group)
    }
  }
  populate()
  angles.onchange = () => {
    const p = studyPoint(angles.value, control.mode)
    if (p) visit(p.stop)
    angles.blur()
  }
  panel.querySelector('button[data-home]')!.addEventListener('click', () => {
    if (point) visit(point.stop)
  })
  panel.querySelector('button[data-leave]')!.addEventListener('click', leave)
  quality.onclick = toggleQuality
  for (const b of buttons)
    b.onclick = () => {
      const next = versionOf(b.dataset.model ?? null)
      if (!next) return
      control.select(next)
      changed()
      refresh()
    }
  function refresh() {
    if (!point || panel.hidden) return
    const mode = control.mode
    const base = control.stores.get(point.name)
    const record = mode === 'counter' ? control.counter : base
    const other = mode === 'counter' ? base : control.counter
    const shown =
      pair && other?.gallery?.scene.visible ? (mode === 'counter' ? '現行版' : '改善版') : '遠景'
    const state = mode === 'old' ? 'old' : record?.status
    const label =
      state === 'old'
        ? '旧版'
        : state === 'fallback'
          ? '取得失敗・' + (pair ? shown : '旧版') + 'を表示中'
          : state === 'loading'
            ? '読込中・' + (pair ? shown : '旧版') + 'を表示中'
            : state === 'outside' || !record?.gallery?.scene.visible
              ? pair
                ? '遠景を表示中'
                : '遠景・旧版を表示中'
              : ''
    const key = mode + label
    if (current === key) return
    current = key
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.model === mode))
    status.hidden = !label || state === 'old'
    status.textContent = state === 'fallback' ? label + '（選択で再試行）' : label
  }
  return {
    refresh,
    get report() {
      if (!point) return ''
      const model = pair
        ? control.mode === 'counter'
          ? '改善版'
          : '現行版'
        : control.mode === 'old'
          ? '旧版'
          : control.mode === 'form'
            ? '新形状'
            : '仕上げ'
      return (
        point.stop.title +
        '　' +
        point.label +
        '　' +
        model +
        (status.hidden ? '' : '　' + status.textContent)
      )
    },
    get point() {
      return point
    },
    present(stop: RetailView | undefined, lite: boolean) {
      populate()
      point = studyPoint(stop?.id, control.mode)
      panel.hidden = !point
      if (!point) return
      angles.value = point.stop.id
      quality.title = lite ? '解像度 68%（押すと標準に戻す）' : '解像度 100%（押すと軽量にする）'
      quality.textContent = lite ? '軽量' : '標準'
      quality.setAttribute(
        'aria-label',
        lite ? '軽量画質・標準に切り替える' : '標準画質・軽量に切り替える',
      )
      refresh()
    },
    move(step: number) {
      if (!point) return
      if (pair)
        return visit(cafePoints[(point.index + step + cafePoints.length) % cafePoints.length].stop)
      const row = studyPoints[(point.shop + step + studyPoints.length) % studyPoints.length]
      visit(row[point.index].stop)
    },
  }
}
