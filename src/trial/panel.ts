import { japanese } from '../calendar.ts'
import { formatMinute } from '../timetable.ts'
import { conditions, points, titles, trialSkies, type Condition, type Leg, type Mark } from './walk.ts'
import { Session } from './session.ts'
import { questions, contrasts, cautions, suggestions, repeatOffsets } from './record.ts'
import './panel.css'
export { Session, trialLighting } from './session.ts'

const places: Record<Mark, string> = {
  park: '水盤',
  terrace: 'テラス',
  door: '扉の前',
  threshold: '扉の下',
  inside: '店内から',
  bar: '注文口',
  window: '窓際',
  exchange: '受け渡し',
}
const stages: Record<Leg, string> = { ...places, return: '公園へ', end: '西口公園' }
const clock = (t: number) => Math.floor(t / 60) + '分' + String(Math.floor(t) % 60).padStart(2, '0') + '秒'
const icon = (d: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const play = icon('M7 4l13 8-13 8z')
const stop = icon('M8 5v14M16 5v14')
const sound = icon('M11 4 5.5 9H2v6h3.5l5.5 5zM15 8a5 5 0 0 1 0 8M18 5a9 9 0 0 1 0 14')
const mute = icon('M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6M22 9l-6 6')
const tune = icon('M3 7h5m4 0h9M3 17h9m4 0h5M8 5h4v4H8zM12 15h4v4h-4z')
const exit = icon('M5 5l14 14M5 19 19 5')
const row = (body: string) => '<div class="cwrow">' + body + '</div>'
const button = (id: string, label: string, style = '') =>
  `<button type="button" data-do="${id}" class="${style}">${label}</button>`

export function mountPanel(s: Session) {
  const o = s.options
  const root = document.createElement('section')
  root.id = 'cafeWalk'
  root.setAttribute('aria-label', '西口公園の比較散策')
  document.body.appendChild(root)
  document.body.classList.add('cafe-walk')
  const env = `${japanese[o.season]}の${o.label}　${formatMinute(o.time)}　${s.kit.reduced ? '軽量' : '標準'}`
  const count = s.series.length
  const label = () =>
    s.blind ? '散策 ' + (s.index + 1) + ' / ' + count : s.condition + '　' + titles[s.condition]
  const code = (c: Condition) =>
    `<button type="button" data-cond="${c}" aria-label="${c} ${titles[c]}" aria-pressed="${s.condition === c}">${c}</button>`
  const keys = () =>
    s.blind
      ? ''
      : '<div class="cwkeys" role="group" aria-label="条件を切り替える">' +
        conditions.map(code).join('') +
        '</div>'
  root.innerHTML = `<div id="cwBand" hidden>
    <div class="cwpill"><b id="cwLabel"></b><span id="cwTime"></span><i id="cwProgress"></i></div>
    <div class="cwpill">${s.blind ? '' : `<button type="button" data-do="voice" aria-label="音を切り替える"></button>`}<button type="button" data-do="pause" aria-label="一時停止と設定">${stop}</button></div>
    </div>
    <div id="cwDock" hidden>${keys()}${s.blind ? button('rate', '評価へ') : button('tune', tune) + button('walk', '自由に歩く')}</div>
    <div id="cwMask" hidden><section id="cwCard" role="dialog" aria-modal="true" aria-labelledby="cwTitle" tabindex="-1"></section></div>
    <div id="cwNotice" role="status" hidden></div>`
  const el = (name: string) => root.querySelector<HTMLElement>('#cw' + name)!
  const get = (name: string) => root.querySelector<HTMLButtonElement>('[data-do="' + name + '"]')
  const panel = el('Card'),
    mask = el('Mask')
  const game = document.getElementById('game')!
  get('tune')?.setAttribute('aria-label', '場所・設定')
  let lastText = '',
    errorTimer = 0,
    still = false
  const announce = (text: string) => {
    el('Notice').hidden = false
    el('Notice').textContent = text
    clearTimeout(errorTimer)
    errorTimer = window.setTimeout(() => {
      el('Notice').hidden = true
    }, 4200)
  }
  function update() {
    const sec = Math.floor(s.seconds)
    const title = label()
    if (el('Label').textContent !== title) el('Label').textContent = title
    const timer =
      (still ? '停止中' : s.guided ? stages[s.walk.leg] : '自由散策') +
      '　' +
      Math.floor(sec / 60) +
      ':' +
      String(sec % 60).padStart(2, '0')
    if (timer !== lastText) {
      el('Time').textContent = lastText = timer
      el('Progress').style.width = (s.guided ? s.walk.progress * 100 : 0) + '%'
    }
    if (s.ended && s.running) {
      s.suspend()
      if (s.blind) rate()
      else pause(true)
    }
  }
  function active(frozen = false) {
    still = frozen
    document.body.classList.toggle('cafe-manual', !s.guided && !still)
    const toggle = get('pause')!
    toggle.innerHTML = still ? play : stop
    toggle.setAttribute('aria-label', still ? '散策を再開' : s.blind ? '一時停止と設定' : '画面を止めて比較')
    el('Band').hidden = false
    el('Dock').hidden = s.blind && s.guided
    mask.hidden = true
    panel.replaceChildren()
    root
      .querySelectorAll('[data-cond]')
      .forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.cond === s.condition)))
    game.inert = still
    const voice = get('voice')
    if (voice) {
      voice.innerHTML = s.voice ? sound : mute
      voice.setAttribute('aria-pressed', String(s.voice))
    }
    if (get('walk')) get('walk')!.hidden = !s.guided
    if (still) {
      s.suspend()
      s.dirty = true
    } else s.begin()
    update()
  }
  function show(title: string, body: string, tag = env) {
    still = false
    document.body.classList.remove('cafe-manual')
    el('Band').hidden = el('Dock').hidden = true
    game.inert = true
    panel.innerHTML = `<div class="cwtop"><small>池袋西口公園　/　${tag}</small><a href="./" aria-label="通常の散策に戻る">${exit}</a></div>
      <h1 id="cwTitle">${title}</h1>${body}`
    panel.querySelectorAll('.chosen').forEach((b) => b.setAttribute('aria-pressed', 'true'))
    mask.hidden = false
    panel.scrollTop = 0
    panel.focus({ preventScroll: true })
  }
  function settings() {
    if (s.blind && s.index > 0) return ''
    return `<details><summary>時間帯・画質を変える</summary><div class="cwOptions">
      ${Object.entries(trialSkies)
        .map(([k, t]) => button('sky-' + k, t, k === o.sky ? 'chosen' : ''))
        .join('')}
      ${button('lite', '標準', s.kit.reduced ? '' : 'chosen')}${button('light', '軽量', s.kit.reduced ? 'chosen' : '')}
      </div><small>変更するとスタート地点から読み込み直します。</small></details>`
  }
  function intro() {
    if (s.index === count) {
      result()
      return
    }
    const text = s.blind
      ? `同じ道を${count}回歩きます。条件名は最後に表示します。各回の感想はこのタブ内に残り、送信されません。`
      : '右上の一時停止で画面を止め、下の A〜D で同じ瞬間を見比べられます。'
    show(
      s.blind ? label() : '公園からカフェへ',
      `
      <p>${o.open ? 'カフェの窓際まで行き、公園に戻ります。<br>片道46.8 m ・ 自動で約1分20秒' : '閉店中は公園から外観を見比べられます。'}</p>
      ${!s.blind ? '<div class="cwChoices">' + conditions.map((c) => `<button data-cond="${c}" aria-pressed="${s.condition === c}"><b>${c}</b>${titles[c]}</button>`).join('') + '</div>' : ''}
      <p class="cwmuted">${text}</p>
      ${
        !o.open
          ? ''
          : s.index > 0
            ? '<p>ひと休みしたら、同じ音量・歩き方で次の散策へ。</p>'
            : row(
                ['自動で歩く', '自分で歩く']
                  .map((t, i) => button(i ? 'free' : 'guide', t, s.guided === !i ? 'chosen' : ''))
                  .join(''),
              )
      }
      <p id="cwHelp"></p>
      ${settings()}
      <div class="cwfoot">${s.card.audio !== false ? button('sound', sound + '音ありで開始', 'gold') : ''}
      ${button('silent', '音なしで開始', s.card.audio === false ? 'gold' : 'quiet')}</div>
      <small>音量は控えめから。途中でいつでも一時停止できます。</small>`,
    )
    el('Help').textContent = s.guided
      ? '視点も自動で動きます。'
      : '画面をドラッグして見回し、左のスティックか WASD で歩きます。' +
        (s.blind ? '戻ったら「評価へ」を押してください。' : '')
  }
  function report() {
    const n = s.stats.report()
    return `<details><summary>この回の計測</summary><p class="cwmuted">${n.buffer} px　${n.fps ?? '—'} FPS　p95 ${n.p95 ?? '—'} ms<br>
      描画 ${n.calls ?? '—'} 回　${n.triangles?.toLocaleString() ?? '—'} 三角形<br>
      50 ms 超 ${n.slow ?? '—'} 回　読込 ${(n.readyMs / 1000).toFixed(2)} 秒
      ${n.mixed ? '<br>条件や歩き方を途中で変更した参考値です。' : ''}</p>
      ${button('copyStats', '計測をコピー')}</details>`
  }
  function pause(end = false) {
    s.suspend()
    const marks = (Object.keys(places) as Mark[])
      .filter((k) => o.open || k === 'park' || k === 'terrace' || k === 'door')
      .map((k) => button('at-' + k, places[k]))
      .join('')
    const body = s.blind
      ? ''
      : `<div class="cwrow">${keys()}${button('voice', s.voice ? mute + '消音' : sound + '音をオン')}</div>
      <p class="cwmuted">場所を選ぶと、そこから自由に歩けます。</p><div class="cwOptions">${marks}</div>`
    show(
      end ? '公園に戻りました' : 'ひと休み',
      `
      <p>${label()}　・　${clock(s.seconds)}</p>
      ${body}${s.blind ? '' : settings() + report()}
      <div class="cwfoot">${button('resume', play + (end ? '自由に歩く' : '再開'), 'gold')}
      ${s.blind ? button('rate', s.guided ? '途中終了' : '評価へ') : ''}${button('retry', 'もう一度')}</div>
      ${!s.blind ? '<a class="cwlink" href="' + link('blind') + '">条件を伏せて4回試す →</a>' : ''}`,
    )
  }
  function link(key: string) {
    const u = new URL(location.href)
    return (
      '?' +
      new URLSearchParams({
        trial: key,
        sky: o.sky,
        season: o.season,
        ...(u.searchParams.get('lite') === '1' ? { lite: '1' } : {}),
      })
    )
  }
  function rate() {
    s.suspend()
    if (!s.blind) return pause()
    show(
      'いまの散策はどうでしたか',
      `${s.guided && !s.ended ? '<p>途中終了として残します。この組の点差は計算しません。</p>' : ''}<p class="cwmuted">1 そう思わない　4 中立　7 強くそう思う<br>分からない項目は空欄のままで大丈夫です。</p>
      <form>${questions
        .map(
          (q, i) => `<fieldset><legend>${q}</legend><div class="cwscale">
      ${[1, 2, 3, 4, 5, 6, 7].map((k) => `<label><input type="radio" name="q${i}" value="${k}"><span>${k}</span></label>`).join('')}
      </div></fieldset>`,
        )
        .join('')}
      ${s.index + 1 === count ? `<fieldset><legend>もう一度歩きたいのは何回目？</legend><div class="cwscale">${Array.from({ length: count + 1 }, (_, i) => `<label><input type="radio" name="choice" value="${i}"><span>${i ? i + '回目' : '保留'}</span></label>`).join('')}</div></fieldset>` : ''}
      <textarea rows="2" maxlength="240" aria-label="ひとこと" placeholder="気になった場面・音・端末の熱など（任意）"></textarea>
      ${row((s.ended ? button('retry', 'この回をやり直す') : button('resume', '戻る')) + button('save', s.index + 1 === count ? '結果を見る' : '記録して次へ', 'gold'))}</form>`,
      label(),
    )
  }
  function result() {
    const items = s.card.entries
    const flags = cautions(items)
    const selected = s.card.choice
    const offsets = repeatOffsets(items)
    const deltas = questions.map((_, i) => contrasts(items, i))
    const first = (n: number) => (n > 0 ? '+' + n : String(n))
    const columns = (values: (number | null | undefined)[]) =>
      values.map((n) => '<td>' + (n == null ? '—' : first(n)) + '</td>').join('')
    const compare = deltas.some(Boolean)
      ? `<details><summary>組み合わせごとの点差</summary>
      <table><thead><tr><th>比較</th><th>実感</th><th>暮らし</th><th>滞在</th><th>操作</th></tr></thead><tbody>
      <tr><th>光　B − A</th>${columns(deltas.map((d) => d?.light[0]))}</tr>
      <tr><th>光　D − C</th>${columns(deltas.map((d) => d?.light[1]))}</tr>
      <tr><th>人・音　C − A</th>${columns(deltas.map((d) => d?.life[0]))}</tr>
      <tr><th>人・音　D − B</th>${columns(deltas.map((d) => d?.life[1]))}</tr></tbody></table>
      <p class="cwmuted">4つとも回答した項目だけを比較します。順番を変えて、別の日にも同じ場面で差を感じるか確かめられます。</p></details>`
      : ''
    const tr = items
      .map(
        ({ condition: c, scores }, i) =>
          `<tr><th>${i + 1}　<b>${c}</b> ${titles[c]}</th>${scores.map((v) => '<td>' + (v ?? '—') + '</td>').join('')}</tr>`,
      )
      .join('')
    show(
      '散策の記録',
      `<table><thead><tr><th>順番と条件</th><th>実感</th><th>暮らし</th><th>滞在</th><th>操作</th></tr></thead><tbody>${tr}</tbody></table>
      ${selected ? '<p class="cwChoice">もう一度歩きたい回　' + selected + '回目 ・ ' + titles[items[selected - 1].condition] + '</p>' : ''}
      <p class="cwmuted">今回のお一人分の記録です。実感は歩いたときの本物らしさ、滞在はもう少しここにいたいと感じた度合いです。</p>
      ${s.options.repeat ? '<p>2回とも基準の散策です。' + (offsets ? '回答の揺れ幅は左から ' + offsets.map((v) => v ?? '—').join(' ／ ') + ' 点です。' : '') + '</p>' : ''}
      ${flags.length ? '<p>' + flags.join('・') + 'を含むので、感想だけを参考にしてください。点差は計算していません。</p>' : compare}
      <div id="cwNotes"></div>
      ${row(button('copy', '感想をコピー', 'gold') + button('reset', s.options.repeat ? 'もう一度試す' : '順番を変えて試す'))}
      <details><summary>各回の計測</summary>
      <table><thead><tr><th>回</th><th>準備</th><th>FPS</th><th>p95</th><th>50 ms超</th></tr></thead>
      <tbody>${items.map(({ stats: q }, i) => `<tr><th>${i + 1}</th><td>${(q.readyMs / 1000).toFixed(2)} 秒</td><td>${q.fps ?? '—'}</td><td>${q.p95 ?? '—'} ms</td><td>${q.slow ?? '—'} 回</td></tr>`).join('')}</tbody></table>
      <p class="cwmuted">準備は最初の画面が出るまで、p95は描画の95%が収まった間隔です。${suggestions(items).join('')}</p>
      ${button('export', '詳細データをコピー')}</details>
      ${s.options.repeat ? '<a class="cwlink" href="' + link('blind') + '">条件を伏せて4回試す →</a>' : ''}
      <a class="cwlink" href="${link('D')}">好きな場所で切り替えてみる →</a>`,
    )
    items.forEach((v, i) => {
      if (v.note) {
        const p = document.createElement('p')
        p.textContent = i + 1 + '　' + v.note
        el('Notes').appendChild(p)
      }
    })
  }
  async function copy(action: string) {
    const flags = cautions(s.card.entries)
    const out =
      action !== 'copyStats'
        ? {
            rounds: s.card.entries,
            flags,
            choice: s.card.choice,
            offsets: repeatOffsets(s.card.entries),
            suggestions: suggestions(s.card.entries),
            contrasts:
              flags.length || s.options.repeat
                ? undefined
                : questions.map((_, i) => contrasts(s.card.entries, i)),
          }
        : { condition: s.condition, sound: s.voice, guided: s.guided, stats: s.report() }
    const value =
      action === 'copy'
        ? [
            '西口公園 v' + __GAME_VERSION__ + '　' + env + '　1人分',
            '歩行・暮らし・滞在・操作（各7点）',
            ...s.card.entries.map((v, i) =>
              [`${i + 1}回目 ${v.condition}`, v.scores.map((n) => n ?? '—').join(' / '), v.note]
                .filter(Boolean)
                .join('　'),
            ),
            s.card.choice ? 'もう一度歩きたい回　' + s.card.choice + '回目' : '',
            flags.join('・'),
          ]
            .filter(Boolean)
            .join('\n')
        : JSON.stringify(
            { version: __GAME_VERSION__, session: env, seed: o.seed, questions, ...out },
            null,
            2,
          )
    try {
      await navigator.clipboard.writeText(value)
      announce('コピーしました')
    } catch {
      const field = document.createElement('textarea')
      field.readOnly = true
      field.value = value
      panel.appendChild(field)
      field.focus()
      field.select()
      announce('選択したテキストをコピーできます')
    }
  }
  const loading = (enabled: boolean) => {
    s.pending = enabled
    root.setAttribute('aria-busy', String(enabled))
    root.querySelectorAll('button').forEach((b) => (b.disabled = enabled))
  }
  function reload(params?: URLSearchParams) {
    if (params) location.replace('?' + params)
    else location.reload()
  }
  root.onclick = async (ev) => {
    const b = (ev.target as Element).closest('button')
    if (!b || s.pending) return
    const act = b.dataset.do
    const c = b.dataset.cond as Condition | undefined
    if (c || act === 'voice' || act === 'sound' || act === 'silent') {
      const introScreen = !!get('silent')
      const running = s.running
      if (running) s.suspend()
      loading(true)
      try {
        if (c) await s.select(c)
        else await s.listen(act === 'voice' ? !s.voice : act === 'sound')
        if (introScreen && c) intro()
        else if (still) active(true)
        else if (!introScreen && !running) pause(s.ended)
        else active()
      } catch {
        announce(
          c
            ? '光または音を準備できませんでした。再度お試しください。'
            : '音を準備できませんでした。消音でも開始できます。',
        )
        if (running) active()
      } finally {
        loading(false)
      }
      return
    }
    if (act === 'pause' && !s.blind) active(!still)
    if ((act === 'pause' && s.blind) || act === 'tune') pause()
    if (act === 'guide' || act === 'free') {
      s.guided = act === 'guide'
      intro()
    }
    if (act === 'walk') {
      s.manual()
      active()
      announce('自由散策に切り替えました')
    }
    if (act === 'resume') {
      if (s.ended) {
        s.manual()
        s.ended = false
      }
      active()
    }
    if (act?.startsWith('at-')) {
      if (!s.kit.jump(act.slice(3) as Mark))
        return announce('今は人が通っています。少し待ってからお試しください。')
      s.manual()
      s.ended = false
      active()
    }
    if (act === 'retry') reload()
    if (act === 'reset') s.reset()
    if (act === 'copy' || act === 'copyStats' || act === 'export') await copy(act)
    if (act === 'rate') rate()
    if (act === 'save') {
      const form = panel.querySelector('form')!
      const values = new FormData(form)
      const scores = questions.map((_, i) => Number(values.get('q' + i)) || null)
      if (
        s.score(
          scores,
          form.querySelector('textarea')!.value.trim(),
          Number(values.get('choice')) || undefined,
        )
      )
        result()
      else {
        loading(true)
        reload()
      }
    }
    if (act === 'lite' || act === 'light' || act?.startsWith('sky-')) {
      const params = new URL(location.href).searchParams
      if (act === 'lite') params.delete('lite')
      else if (act === 'light') params.set('lite', '1')
      else {
        params.delete('at')
        params.set('sky', act.slice(4))
      }
      reload(params)
    }
  }
  document.addEventListener('visibilitychange', () => {
    s.visibility(!document.hidden)
    if (document.hidden && s.running) pause()
  })
  panel.onkeydown = (e) => {
    if (e.key !== 'Tab') return
    const targets = Array.from(panel.querySelectorAll<HTMLElement>('button,a,summary,input,textarea')).filter(
      (b) => b.getClientRects().length,
    )
    if (!targets.length) return
    const first = targets[0],
      last = targets.at(-1)
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last?.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
  return {
    update,
    pause,
    intro,
    failed() {
      show(
        '比較の準備ができませんでした',
        '<p>必要なデータが揃わなかったため、この回は記録していません。</p>' +
          button('retry', '読み込み直す', 'gold'),
      )
    },
  }
}
