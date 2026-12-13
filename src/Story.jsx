import { useState } from 'react'
import story from './data/story.json'
import quiz from './data/quiz.json'

const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
const HUBS = ['girls', 'lads', 'boys', 'books']

export function GenderPick({ game, set }) {
  return <div className="grid grid-cols-2 gap-3 mt-4">{[['m', 'Мальчик'], ['f', 'Девочка']].map(([v, l]) =>
    <button key={v} className="plate text-center" aria-pressed={game.hero.g === v} onClick={() => set({ hero: { ...game.hero, g: v } })}>{l}</button>)}</div>
}

export function Story({ game, set }) {
  const [pos, setPos] = useState({ id: '', n: 0 })
  const id = story.nodes[game.scene] ? game.scene : 'start'
  const node = story.nodes[id]
  const seen = game.seen || []
  const g = s => s.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, m, w) => game.hero.g === 'f' ? w : m)
  const lines = [].concat(node.say || [])
  const n = pos.id === id ? Math.min(pos.n, Math.max(lines.length - 1, 0)) : 0
  const more = n < lines.length - 1
  const known = [...(game.known || []), ...(more ? [] : node.learn || [])]
  const name = known.includes(node.who) ? story.names[node.who] : story.alias[node.who]
  if (!game.hero.g) return <><h2>Кто едет в Хогвартс?</h2><GenderPick game={game} set={set} /></>
  const go = ([, target, min, trust = {}, , cost = 0, ach]) => {
    const to = target === 'cart' && seen.includes('cart') ? 'corridor' : target
    const next = { ...game.trust }
    for (const k in trust) next[k] = (next[k] || 0) + trust[k]
    const who = story.nodes[to].who
    if (who) next[who] ??= 0
    const got = ach && !(game.ach || []).includes(ach)
    set({ toast: got ? ach : null, ach: got ? [...(game.ach || []), ach] : game.ach || [], known: [...(game.known || []), ...(node.learn || [])], scene: to, clock: to === "train" ? Math.max(game.clock + min, 660) : game.clock + min, trust: next, money: game.money - cost, seen: HUBS.includes(to) || to === 'cart' ? [...seen, to] : seen })
    window.scrollTo(0, 0)
  }
  return <div key={id} className="unfold">
    <p className="text-right">{clock(game.clock)}</p>
    {node.text?.map(t => <p key={t}>{g(t)}</p>)}
    {node.say && <div className="plate !cursor-default flex flex-col sm:flex-row gap-4 my-5">
      <div className="relative shrink-0 self-center w-36 h-48 border-2 border-dashed border-[var(--ink)] grid place-items-center text-center">
        <span>{name}</span>
        <img key={node.who} className="absolute inset-0 w-full h-full object-cover empty:hidden" alt="" src={`${import.meta.env.BASE_URL}images/npc/${node.who}.png`} onError={e => (e.target.style.display = 'none')} />
      </div>
      <div className="flex-1"><h3>{name}</h3>{lines.slice(0, n + 1).map(l => <p key={l}>«{g(l)}»</p>)}
        {more && <button className="plate text-center" onClick={() => setPos({ id, n: n + 1 })}>Слушать дальше</button>}</div>
    </div>}
    {game.toast && <div className="ticket text-center mt-5"><b>✦ Достижение: {story.ach[game.toast][0]} ✦</b><p>{story.ach[game.toast][1]}</p></div>}
    <div className="grid gap-3 mt-6">{!more && node.c.filter(c => !(HUBS.includes(c[1]) && seen.includes(c[1])) && (!c[4] || c[4].includes(game.profile.origin))).map(c =>
      <button key={c[0]} className="plate" disabled={(c[5] || 0) > game.money} onClick={() => go(c)}>{g(c[0])}</button>)}</div>
    {!more && !node.c.length && <button className="plate mt-4 text-center" onClick={() => set({ scene: 'start', clock: 635, trust: {}, seen: [], known: [], toast: null })}>Пройти дорогу заново с другими выборами</button>}
  </div>
}

const mood = v => v < 0 ? 'держится настороже' : v === 0 ? 'только познакомились' : v < 3 ? 'присматривается' : v < 5 ? 'относится тепло' : 'доверяет'

export function Journal({ game }) {
  if (!game.profile) return null
  const trust = game.trust || {}
  const money = ['ready', 'story'].includes(game.step) ? game.money : null
  return <details className="fixed top-2 right-2 z-10 max-w-64 max-h-[80vh] overflow-auto bg-[var(--paper)] border-4 border-double border-[var(--ink)] px-3 py-1 text-xl shadow-lg">
    <summary className="cursor-pointer">Дневник</summary>
    <p>Репутация: {Object.values(trust).some(v => v > 2) ? 'о вас уже говорят' : 'пока никто не знает'}</p>
    <p>Галлеоны: {money ?? (Object.keys(game.cart).length ? 'см. список покупок' : quiz.origins[game.profile.origin].budget)}</p>
    <details><summary className="cursor-pointer">Знакомые</summary>
      {Object.keys(trust).length ? Object.entries(trust).map(([k, v]) => <p key={k}>{(game.known || []).includes(k) ? story.names[k] : story.alias[k]}: {mood(v)}</p>) : <p>Пока никого.</p>}
    </details>
    <details><summary className="cursor-pointer">Достижения</summary>
      {game.ach?.length ? game.ach.map(k => <p key={k}><b>{story.ach[k][0]}.</b> {story.ach[k][1]}</p>) : <p>Пока пусто.</p>}
    </details>
    <p>Расписание уроков появится, когда начнётся учёба.</p>
  </details>
}
