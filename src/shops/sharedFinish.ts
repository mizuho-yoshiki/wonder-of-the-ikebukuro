import * as T from 'three'
import type { GLTFParser } from 'three/addons/loaders/GLTFLoader.js'
import { AssetError, tracked, type Progress } from './transfer.ts'

// Cache two immutable JPEGs at most. A different deployment or hash never
// borrows another URL's pixels. There are no idle entries between visits.
const active = new Map<string, Finish>()

class Finish {
  readonly controller = new AbortController()
  readonly users = new Set<Progress>()
  readonly blob: Promise<Blob>
  url?: string
  private decoded?: Promise<T.Source>
  private source?: T.Source

  constructor(url: URL) {
    this.blob = fetch(url, { signal: this.controller.signal }).then((response) => {
      if (!response.ok) throw new AssetError('Street material', response.status)
      return tracked(response, (slow) => this.users.forEach((touch) => touch(slow))).blob()
    })
  }

  decode(load: () => Promise<T.Source>) {
    return (this.decoded ??= load().then(
      (source) => {
        // Browser decoding can outlive the last facade.
        if (this.users.size) this.source = source
        else source.data.close?.()
        return source
      },
      (reason) => {
        // A new entrant may be able to decode even while the original owners
        // are still waiting on their other maps.
        this.decoded = undefined
        throw reason
      },
    ))
  }

  release(touch: Progress) {
    this.users.delete(touch)
    if (this.users.size) return
    for (const [key, value] of active) if (value === this) active.delete(key)
    this.controller.abort()
    if (this.url) {
      // Retire this lease immediately, even if the browser has not opened
      // the decoder's blob yet. Removing its URL before the read results in
      // a spurious image error on WebKit during a quick turn or a map jump.
      const url = this.url
      if (this.decoded && !this.source) {
        // A stalled browser decoder might never call either handler.
        // Bound the orphan URL's lifetime without retaining any shop.
        let done = false
        const revoke = () => {
          if (done) return
          done = true
          clearTimeout(expiry)
          URL.revokeObjectURL(url)
        }
        const expiry = setTimeout(revoke, 120_000)
        void this.decoded.then(revoke, revoke)
      } else URL.revokeObjectURL(url)
    }
    this.source?.data.close?.()
  }
}

// Each facade holds one reference per file, including while it is still
// downloading. Raw facadeImages callers take ownership of private blob URLs.
export class SharedFinishes {
  private readonly files = new Map<string, Finish>()
  private readonly shared = new Map<object, T.Source>()
  private readonly embedded = new Set<ImageBitmap>()
  private notify?: Progress
  private readonly touch: Progress = (slow) => this.notify?.(slow)
  private released = false
  error?: unknown

  async acquire(base: URL, names: Set<string>, signal: AbortSignal, progress?: Progress, pool = true) {
    if (signal.aborted) throw signal.reason
    this.notify = progress
    let stop: () => void
    const aborted = new Promise<never>((_, reject) => {
      stop = () => reject(signal.reason)
      signal.addEventListener('abort', stop, { once: true })
    })
    try {
      for (const name of names) {
        const url = new URL(name, base)
        let entry = pool && active.get(url.href)
        if (!entry) {
          entry = new Finish(url)
          if (pool && active.size < 2) active.set(url.href, entry)
        }
        entry.users.add(this.touch)
        this.files.set(name, entry)
      }
      // Do not allocate any object URLs until the entire set has arrived.
      const files = [...this.files]
      const blobs = await Promise.race([Promise.all(files.map(([, f]) => f.blob)), aborted])
      if (signal.aborted) throw signal.reason
      const urls = new Map<string, string>()
      for (const [i, [name, file]] of files.entries()) {
        file.url ??= URL.createObjectURL(blobs[i])
        urls.set(name, file.url)
      }
      return urls
    } catch (error) {
      this.release()
      throw error
    } finally {
      this.notify = undefined
      signal.removeEventListener('abort', stop!)
    }
  }

  // Keep GLTFLoader's browser-specific decoder, sampler and texture transform.
  // Decode once, but let each GLB build its own texture wrappers.
  install(parser: GLTFParser) {
    const decoder = parser.textureLoader
    const loader = new T.TextureLoader(parser.options.manager)
    loader.load = (name, onLoad, _, onError) => {
      const file = this.files.get(name)
      const decode = async () => {
        const data = await decoder.loadAsync(name)
        return data instanceof T.Texture ? data.source : new T.Source(data)
      }
      const texture = new T.Texture()
      const pending = file ? file.decode(decode) : decode()
      pending.then(
        (source) => {
          if (file) {
            if (!this.released) this.shared.set(source.data, source)
          } else if (source.data.close) {
            if (this.released) source.data.close()
            else this.embedded.add(source.data)
          }
          texture.image = source.data
          texture.needsUpdate = true
          onLoad?.(texture)
        },
        (error) => {
          // GLTFLoader revokes embedded URLs only on successful decodes.
          if (!file && name.startsWith('blob:')) URL.revokeObjectURL(name)
          this.error ??= error ?? Error('Street image decode failed')
          onError?.(error)
        },
      )
      return texture
    }
    parser.textureLoader = loader
    return { name: 'SharedFinishes' }
  }

  // KHR_texture_transform clones and dirties the source. Bind the common
  // source only afterwards so later facades don't trigger another upload.
  bind(texture: T.Texture) {
    const source = this.shared.get(texture.image)
    if (source) texture.source = source
  }

  release() {
    if (this.released) return
    this.released = true
    this.files.forEach((file) => file.release(this.touch))
    this.embedded.forEach((bitmap) => bitmap.close())
    this.embedded.clear()
    this.shared.clear()
  }
}
