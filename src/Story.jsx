import story from './data/story.json'
import quiz from './data/quiz.json'

const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
const HUBS = ['girls', 'lads', 'boys', 'books']

export function Story({ game, set }) {
  const id = story.nodes[game.scene] ? game.scene : 'start'
  const node = story.nodes[id]
  const seen = game.seen || []
  const go = ([, target, min, trust = {}, , cost = 0]) => {
    const to = target === 'cart' && seen.includes('cart') ? 'corridor' : target
    const next = { ...game.trust }
    for (const k in trust) next[k] = (next[k] || 0) + trust[k]
    const who = story.nodes[to].who
    if (who) next[who] ??= 0
    set({ scene: to, clock: game.clock + min, trust: next, money: game.money - cost, seen: HUBS.includes(to) || to === 'cart' ? [...seen, to] : seen })
    window.scrollTo(0, 0)
  }
  return <div key={id} className="unfold">
    <p className="text-right">{clock(game.clock)}</p>
    {node.text?.map(t => <p key={t}>{t}</p>)}
    {node.say && <div className="plate !cursor-default flex flex-col sm:flex-row gap-4 my-5">
      <div className="relative shrink-0 self-center w-36 h-48 border-2 border-dashed border-[var(--ink)] grid place-items-center text-center">
        <span>{story.names[node.who]}</span>
        <img key={node.who} className="absolute inset-0 w-full h-full object-cover empty:hidden" alt="" src={`${import.meta.env.BASE_URL}images/npc/${node.who}.png`} onError={e => (e.target.style.display = 'none')} />
      </div>
      <div><h3>{story.names[node.who]}</h3><p>«{node.say}»</p></div>
    </div>}
    <div className="grid gap-3 mt-6">{node.c.filter(c => !(HUBS.includes(c[1]) && seen.includes(c[1])) && (!c[4] || c[4].includes(game.profile.origin))).map(c =>
      <button key={c[0]} className="plate" disabled={(c[5] || 0) > game.money} onClick={() => go(c)}>{c[0]}</button>)}</div>
    {!node.c.length && <button className="plate mt-4 text-center" onClick={() => set({ scene: 'start', clock: 635, trust: {}, seen: [] })}>Пройти дорогу заново с другими выборами</button>}
  </div>
}

const mood = v => v < 0 ? 'насторожен(а)' : v === 0 ? 'только познакомились' : v < 3 ? 'присматривается' : v < 5 ? 'расположен(а)' : 'доверяет'

export function Journal({ game }) {
  if (!game.profile) return null
  const trust = game.trust || {}
  const money = ['ready', 'story'].includes(game.step) ? game.money : null
  return <details className="fixed top-2 right-2 z-10 max-w-64 max-h-[80vh] overflow-auto bg-[var(--paper)] border-4 border-double border-[var(--ink)] px-3 py-1 text-xl shadow-lg">
    <summary className="cursor-pointer">Дневник</summary>
    <p>Репутация: {Object.values(trust).some(v => v > 2) ? 'о вас уже говорят' : 'пока никто не знает'}</p>
    <p>Галлеоны: {money ?? (Object.keys(game.cart).length ? 'см. список покупок' : quiz.origins[game.profile.origin].budget)}</p>
    <details><summary className="cursor-pointer">Знакомые</summary>
      {Object.keys(trust).length ? Object.entries(trust).map(([k, v]) => <p key={k}>{story.names[k]}: {mood(v)}</p>) : <p>Пока никого.</p>}
    </details>
    <p>Расписание уроков появится, когда начнётся учёба.</p>
  </details>
}
