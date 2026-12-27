import type { WebGLRenderer } from 'three'
import type { World } from './world'
import { FrameStats, sceneStorage } from './frameStats.ts'

const ms = (n: number) => n.toFixed(1)
const count = (n: number) => n.toLocaleString('ja-JP')

export function performanceView(w: World, renderer: WebGLRenderer, enabled: boolean) {
  const stats = new FrameStats()
  const panel = document.getElementById('meter')!
  const fps = document.getElementById('meterFps')!
  const frame = document.getElementById('meterTime')!
  const city = document.getElementById('meterCity')!
  const graph = document.getElementById('meterChart')!
  const canvas = renderer.domElement
  let lastPaint = -Infinity,
    lastCensus = -Infinity,
    lastBuilt = -1,
    lastFreed = -1,
    memory = 0
  let history: number[] = []
  let comparison = ''
  let result = ''
  // Accumulate all render passes (including the reflected street on wet
  // ground and any shadow refresh). The loop resets once before drawing.
  renderer.info.autoReset = false
  const reset = () => {
    stats.clear()
    history = []
    result = ''
    lastPaint = -Infinity
    lastBuilt = lastFreed = -1
    fps.textContent = '計測中'
    frame.textContent = city.textContent = ''
    graph.setAttribute('d', '')
  }
  reset()
  panel.hidden = !enabled
  document.addEventListener('visibilitychange', () => stats.pause())

  function update(now: number, paused: boolean, subject = '') {
    if (!enabled) return
    if (comparison !== subject) {
      comparison = subject
      reset()
    }
    if (paused || document.hidden) {
      stats.pause()
      return
    }
    stats.sample(now, renderer.info.render.triangles, renderer.info.render.calls)
    if (now - lastPaint < 500) return
    const report = stats.summary()
    if (!report) return
    lastPaint = now
    const d = w.detail.stats()
    // The counts and buffer size must describe the same residency window.
    // A wardrobe change can also replace buffers without moving the camera.
    if (lastBuilt !== d.built || lastFreed !== d.freed || now - lastCensus >= 2000) {
      lastCensus = now
      memory = sceneStorage(w.scene).bytes / 1048576
      lastBuilt = d.built
      lastFreed = d.freed
    }
    const { count: n, triangles, calls, median, p95 } = report
    fps.textContent = ms(report.fps) + ' fps'
    frame.textContent = '中央値 ' + ms(median) + '  ／  95% ' + ms(p95) + ' ms'
    city.textContent = '街区 ' + d.active + ' / ' + d.cells + '　形状 ' + memory.toFixed(1) + ' MiB'
    history.push(Math.min(1, report.fps / 60))
    if (history.length > 24) history.shift()
    graph.setAttribute(
      'd',
      history
        .map(
          (v, i) =>
            'M' + (94 - (history.length - 1 - i) * 4) + ' 24v-' + Math.max(1, Math.round(v * 23)),
        )
        .join(' '),
    )
    result = [
      'Wonder of the Ikebukuro v' +
        __GAME_VERSION__ +
        '　' +
        (w.mobile ? '軽量モデル' : '通常モデル'),
      ...(comparison ? [comparison] : []),
      '画面 ' +
        innerWidth +
        '×' +
        innerHeight +
        '　描画 ' +
        canvas.width +
        '×' +
        canvas.height +
        ' px',
      '直近 ' + n + ' フレーム　' + fps.textContent,
      '間隔の中央値 ' +
        ms(median) +
        ' ms　95パーセンタイル ' +
        ms(p95) +
        ' ms　最長 ' +
        ms(report.slowest) +
        ' ms',
      '平均 ' + count(triangles) + ' 三角形　' + count(calls) + ' 描画／フレーム',
      '詳細街区 ' + d.active + '/' + d.cells + '　詳細層 ' + d.loaded + '/' + d.total,
      '累計読込 ' + d.built + ' 層　解放 ' + d.freed + ' 層',
      '形状バッファー ' +
        memory.toFixed(1) +
        ' MiB　登録テクスチャ ' +
        renderer.info.memory.textures +
        ' 枚',
    ].join('\n')
  }

  return {
    get enabled() {
      return enabled
    },
    update,
    reset,
    get menu() {
      return `<section class="climate" id="performance">
        <h3>街の描画を計測</h3>
        <p>歩きながら描画速度と読み込んだ街区を確認できます。数値はこの画面内だけで集計します。</p>
        ${enabled ? '<pre id="meterReport">' + (result || '歩き始めると集計します') + '</pre>' : ''}
        <div class="clockSettings dayScenes">
          <button id="meterToggle" aria-pressed="${enabled}">${enabled ? '計測を終了' : '計測を開始'}</button>
          ${enabled ? '<button id="meterReset">数値をリセット</button>' : ''}
        </div>
        ${enabled && result ? '<button class="line" id="meterCopy">結果をコピー</button>' : ''}
        ${enabled ? '<p>直近最大120フレーム。反射を含みます。95%は遅い場面の目安です。形状の容量は頂点・索引・表情差分と、繰り返し配置の行列・色の合計です。画像と端末全体のメモリは含みません。</p>' : ''}
      </section>`
    },
    bind(close: () => void) {
      const change = (on: boolean) => {
        enabled = on
        panel.hidden = !enabled
        reset()
        close()
      }
      document.getElementById('meterToggle')!.onclick = () => change(!enabled)
      const copy = document.getElementById('meterCopy')
      if (copy)
        copy.onclick = async () => {
          try {
            await navigator.clipboard.writeText(result)
            copy.textContent = '結果をコピーしました'
          } catch {
            const range = document.createRange()
            range.selectNodeContents(document.getElementById('meterReport')!)
            const selection = getSelection()
            selection?.removeAllRanges()
            selection?.addRange(range)
            copy.textContent = '選択した結果をコピーしてください'
          }
        }
      const restart = document.getElementById('meterReset')
      if (restart) restart.onclick = () => change(true)
    },
  }
}
