import { useState } from 'react'
import story from './data/story.json'
import quiz from './data/quiz.json'

const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
const Q = [
  ['Задача кажется невыполнимой. На что вы положитесь?', ['На смелость', 'g'], ['На расчёт', 's'], ['На своих', 'h'], ['На знания', 'r']],
  ['Какая книга на полке притянет первой?', ['О подвигах', 'g'], ['О великих волшебниках и их пути к власти', 's'], ['О нерешённых загадках', 'r'], ['О травах и домашних чарах', 'h']],
  ['Друг нарушил правила. Что вы сделаете?', ['Разделю вину', 'h'], ['Помогу скрыть следы', 's'], ['Заступлюсь, если он был прав', 'g'], ['Разберусь, зачем это правило', 'r']],
  ['Чего вы хотите от этих семи лет?', ['Испытать себя', 'g'], ['Многого добиться', 's'], ['Понять, как устроен мир', 'r'], ['Найти настоящих друзей', 'h']]]

function Hat({ game, done }) {
  const [a, setA] = useState([])
  const score = { ...game.profile.scores }
  a.forEach(h => score[h]++)
  const top = Object.entries(score).sort((x, y) => y[1] - x[1])
  if (a.length < Q.length) {
    const [q, ...opts] = Q[a.length]
    return <><p><i>Шляпа:</i> «{q}»</p><div className="grid gap-3">{opts.map(([t, h]) => <button key={t} className="plate" onClick={() => setA([...a, h])}>{t}</button>)}</div></>
  }
  const close = top[0][1] - top[1][1] <= 1
  return <><p><i>Шляпа:</i> «{close ? 'Трудно, трудно… А что скажешь ты?' : 'Что ж, мне всё ясно.'}»</p>
    <div className="grid gap-3">{(close ? top.slice(0, 2) : top.slice(0, 1)).map(([h]) => <button key={h} className="plate" onClick={() => done(h)}>{close ? quiz.houses[h] : 'Слушать приговор'}</button>)}</div></>
}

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
  const talk = (node.d || []).filter(([, , , c]) => !c || (c === 'ceiling' ? (game.ach || []).includes(c) : (game.trust?.[c] || 0) > 0))
  const lines = node.d ? talk : [].concat(node.say || [])
  const n = pos.id === id ? Math.min(pos.n, Math.max(lines.length - 1, 0)) : 0
  const more = n < lines.length - 1
  const known = [...(game.known || []), ...(more ? [] : node.learn || [])]
  const name = known.includes(node.who) ? story.names[node.who] : story.alias[node.who]
  if (!game.hero.g) return <><h2>Кто едет в Хогвартс?</h2><GenderPick game={game} set={set} /></>
  const go = ([, target, min, trust = {}, , cost = 0, ach, note]) => {
    const dest = target === 'dorm' ? 'dorm_' + game.house : target
    const to = dest === 'cart' && seen.includes('cart') ? 'corridor' : dest
    const next = { ...game.trust }
    for (const k in trust) next[k] = (next[k] || 0) + trust[k]
    const who = story.nodes[to].who
    if (who) next[who] ??= 0
    for (const [w] of story.nodes[to].d || []) if (w && w !== 'hat') next[w] ??= 0
    const got = ach && !(game.ach || []).includes(ach)
    set({ notes: note ? [...new Set([...(game.notes || []), note])] : game.notes || [], sched: game.sched || to === 'bed', toast: got ? ach : null, ach: got ? [...(game.ach || []), ach] : game.ach || [], known: [...(game.known || []), ...(node.learn || [])], scene: to, clock: to === "train" ? Math.max(game.clock + min, 660) : to === "pier" ? 1200 : game.clock + min, trust: next, money: game.money - cost, seen: HUBS.includes(to) || to === 'cart' ? [...seen, to] : seen })
    window.scrollTo(0, 0)
  }
  return <div key={id} className="unfold">
    <p className="text-right">{clock(game.clock)}</p>
    {node.text?.map(t => <p key={t}>{g(t)}</p>)}
    {node.d && talk.slice(0, n + 1).map(([w, act, t]) => w ? <div key={t} className="plate !cursor-default flex gap-3 my-4">
      <div className="relative shrink-0 w-20 h-28 sm:w-32 sm:h-44 border-2 border-dashed border-[var(--ink)] grid place-items-center text-center text-base">
        <span>{story.names[w]}</span>
        <img className="absolute inset-0 w-full h-full object-cover" alt="" src={`${import.meta.env.BASE_URL}images/npc/${w}.png`} onError={e => (e.target.style.display = 'none')} />
      </div>
      <div><h3>{story.names[w]}</h3>{act && <p><i>{g(act)}</i></p>}<p>«{g(t)}»</p></div>
    </div> : <p key={t}>{g(t)}</p>)}
    {node.d && more && <button className="plate text-center" onClick={() => setPos({ id, n: n + 1 })}>Дальше</button>}
    {node.hat && !more && <Hat game={game} done={h => { set({ house: h, scene: 'sorted_' + h }); window.scrollTo(0, 0) }} />}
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
    {!more && !node.c.length && !node.hat && <button className="plate mt-4 text-center" onClick={() => set({ scene: 'start', clock: 635, trust: {}, seen: [], known: [], toast: null, house: null, notes: [], sched: false })}>Пройти дорогу заново с другими выборами</button>}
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
    {game.house && <p>Факультет: {quiz.houses[game.house]}</p>}
    <details><summary className="cursor-pointer">Тетрадь</summary>{game.notes?.length ? game.notes.map(x => <p key={x}>✎ {x}</p>) : <p>Пока пусто.</p>}</details>
    <details><summary className="cursor-pointer">Расписание</summary>{game.sched ? [['9:00', 'Заклинания', 'Флитвик'], ['11:00', 'Трансфигурация', 'Макгонагалл'], ['14:00', 'Травология', 'Стебль']].map(([t, s, p]) => <p key={t}><b>{t}</b> {s}, проф. {p}</p>) : <p>Выдадут после пира.</p>}</details>
  </details>
}
