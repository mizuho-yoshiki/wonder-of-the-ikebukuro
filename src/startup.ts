// Ask for the context before starting Three. Its built-in diagnostic probe
// can obtain a valid default context after the preferred attributes fail,
// but the renderer constructor still throws instead of using that context.
export async function gameContext(canvas: HTMLCanvasElement, lite: boolean, onRetry: () => void) {
  const get = (options?: WebGLContextAttributes) => {
    try {
      const gl = canvas.getContext('webgl2', options)
      if (gl && !gl.isContextLost() && gl.getContextAttributes()) return gl
    } catch (error) {
      console.warn('WebGL 2 の初期化に失敗しました', error)
    }
    return null
  }
  if (!lite) {
    const context = get({ antialias: true, powerPreference: 'high-performance' })
    if (context) return { context, reduced: false }
    onRetry()
  }
  // A restarting GPU process can reject both immediate calls. Leave time
  // for recovery without creating extra canvases or reloading the page.
  const low: WebGLContextAttributes = { antialias: false, powerPreference: 'default', alpha: false }
  for (const [delay, options] of [[0, low], [400, undefined], [1200, low]] as const) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay))
    const context = get(options)
    if (context) return { context, reduced: true }
    if (!delay && lite) onRetry()
  }
  return null
}

export type BootStage = 'ui' | 'graphics' | 'map' | 'data' | 'scene'

export function bootProblem(stage: BootStage, chrome: boolean) {
  if (stage === 'graphics')
    return {
      title: '3D 描画を開始できませんでした',
      detail: chrome
        ? 'Chrome の「設定 → システム」でグラフィック アクセラレーションをオンにし、Chrome を再起動してください。オンの場合も再起動後にお試しください。'
        : 'ブラウザを再起動し、グラフィック アクセラレーションと WebGL 2 が利用できるかご確認ください。',
      code: 'WebGL 2',
    }
  if (stage === 'map')
    return {
      title: '地図データを読み込めませんでした',
      detail: '通信状態をご確認のうえ、もう一度お試しください。',
      code: 'MAP',
    }
  if (stage === 'data')
    return {
      title: '地図データの形式が正しくありません',
      detail: '再読み込み後も続く場合は、下の表示をお知らせください。',
      code: 'DATA',
    }
  return {
    title: '街を読み込めませんでした',
    detail: '再読み込み後も続く場合は、下の表示と起きた場所をお知らせください。',
    code: stage === 'ui' ? 'UI' : 'SCENE',
  }
}
