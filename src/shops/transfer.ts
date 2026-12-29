export type Progress = (bodyWithoutStream?: boolean) => void

export class AssetError extends Error {
  readonly status: number
  constructor(asset: string, status: number) {
    super(asset + ' HTTP ' + status)
    this.status = status
  }
}

// A missing immutable URL is unlikely to recover immediately. Still allow
// recovery from stale CDN errors. A transient timeout keeps the normal ramp.
export function retrySeconds(error: unknown, initial: number, failures: number) {
  if (error instanceof AssetError && error.status >= 400 && error.status < 500 && error.status !== 408)
    return 90
  return Math.min(90, initial * 2 ** Math.min(5, failures))
}

// Track idle time rather than penalising a slow but active mobile connection.
// Consume each chunk exactly once. Preserve the WebP type for the Blob URL.
export function tracked(response: Response, progress?: Progress) {
  if (!progress) return response
  if (!response.body?.getReader || typeof ReadableStream === 'undefined') {
    progress(true)
    return response
  }
  progress()
  // Older WebKit has a readable body but lacks TransformStream. Pull
  // directly to support it too and keep back-pressure on the download.
  const reader = response.body.getReader()
  let cancelled = false
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await reader.read()
        if (cancelled) return
        if (done) {
          reader.releaseLock()
          controller.close()
        } else {
          if (value.byteLength) progress()
          controller.enqueue(value)
        }
      } catch (error) {
        if (!cancelled) {
          reader.releaseLock()
          controller.error(error)
        }
      }
    },
    async cancel(reason) {
      cancelled = true
      try {
        await reader.cancel(reason)
      } finally {
        reader.releaseLock()
      }
    },
  })
  const type = response.headers.get('Content-Type')
  return new Response(body, type ? { headers: { 'Content-Type': type } } : {})
}

// Browsers suspend requestAnimationFrame while a page is hidden. Start a
// fresh idle window on return, including if the transfer is now decoding.
export function onReturn(signal: AbortSignal, touch: () => void) {
  const page = globalThis.document
  const resume = () => {
    if (!page.hidden && !signal.aborted) touch()
  }
  const stop = () => {
    page?.removeEventListener?.('visibilitychange', resume)
    signal.removeEventListener('abort', stop)
  }
  page?.addEventListener?.('visibilitychange', resume)
  signal.addEventListener('abort', stop, { once: true })
  return stop
}
