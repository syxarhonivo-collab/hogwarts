import { useState } from 'react'
import quiz from './data/quiz.json'
import shop from './data/shop.json'
import { useGame, initial } from './state.js'

function buildProfile(answers) {
  const p = { scores: { g: 0, s: 0, r: 0, h: 0 }, traits: [] }
  answers.forEach((i, n) => {
    const { house, trait, t, ...rest } = quiz.questions[n].options[i]
    Object.assign(p, rest)
    if (house) p.scores[house]++
    if (trait) p.traits.push(trait)
  })
  p.house = Object.entries(p.scores).sort((a, b) => b[1] - a[1])[0][0]
  p.length = 9 + (answers.reduce((s, i, n) => s + i * (n + 1), 0) % 11) / 2
  p.tolerance = { жёсткая: 0, упругая: 1, гибкая: 2 }[p.flex]
  return p
}

function Create({ game, set }) {
  const h = game.hero
  const field = (k, label) => (
    <label className="block mt-4">{label}
      <input className="field" value={h[k]} maxLength={k === 'look' ? 200 : 30} onChange={e => set({ hero: { ...h, [k]: e.target.value } })} />
    </label>)
  return <>
    <h1>Кому адресовать письмо?</h1>
    {field('name', 'Имя')}{field('surname', 'Фамилия')}{field('look', 'Внешность и приметы')}
    <button className="btn mt-6" disabled={!h.name.trim() || !h.surname.trim()} onClick={() => set({ step: 'quiz' })}>Перейти к вопросам</button>
  </>
}

function Quiz({ game, set }) {
  const n = game.answers.length
  const pick = i => {
    const answers = [...game.answers, i]
    if (answers.length < quiz.questions.length) return set({ answers })
    const profile = buildProfile(answers)
    set({ answers, profile, money: quiz.origins[profile.origin].budget, step: 'letter' })
  }
  return <>
    <h2>{quiz.questions[n].q}</h2>
    <div className="grid gap-3 mt-4">
      {quiz.questions[n].options.map((o, i) => <button key={n + '-' + i} className="btn" onClick={() => pick(i)}>{o.t}</button>)}
    </div>
  </>
}

function Card({ game }) {
  const p = game.profile, o = quiz.origins[p.origin]
  return <>
    <div className="seal">{quiz.houses[p.house][0]}</div>
    <h1 className="mt-3">{game.hero.name} {game.hero.surname}</h1>
    <p>{quiz.houses[p.house]}. {o.title}.</p>
    {game.hero.look && <p>Приметы: {game.hero.look}</p>}
    <p className="mt-3">{o.family}</p><p>{o.arrival}</p>
    <p className="mt-3">Палочка: {p.wood}, {p.core}, {p.length} дюйма, {p.flex}.</p>
    <p>Характер: {p.traits.join(', ')}.</p>
  </>
}

function Shop({ game, set }) {
  const budget = quiz.origins[game.profile.origin].budget
  const chosen = shop.flatMap(c => c.items.filter(i => i.id === game.cart[c.id]))
  const left = budget - chosen.reduce((s, i) => s + i.price, 0)
  const missing = shop.filter(c => c.required && !game.cart[c.id])
  return <>
    <h1>Косой переулок</h1>
    <p className="sticky top-0 py-2 bg-[var(--paper)]">В кошельке: <b>{left} гал.</b></p>
    {shop.map(c => <section key={c.id}>
      <h2>{c.title}{!c.required && ' (по желанию)'}</h2>
      <div className="grid gap-2 sm:grid-cols-2 mt-2">
        {c.items.map(i => {
          const on = game.cart[c.id] === i.id
          const old = c.items.find(x => x.id === game.cart[c.id])?.price || 0
          const locked = i.rich && game.profile.origin !== 'noble'
          return <button key={i.id} className="btn" aria-pressed={on} disabled={!on && (locked || i.price - old > left)}
            onClick={() => set({ cart: { ...game.cart, [c.id]: on ? undefined : i.id } })}>
            {i.name}, {i.price} гал.
            <small className="block">{locked ? 'Продают только старым семьям' : i.note}</small>
          </button>
        })}
      </div>
    </section>)}
    {missing.length > 0 && <p className="mt-4">Ещё нужно: {missing.map(c => c.title.toLowerCase()).join(', ')}.</p>}
    <button className="btn mt-4" disabled={missing.length > 0} onClick={() => set({ step: 'ready', money: left, inventory: chosen })}>Оплатить покупки</button>
  </>
}

function Settings({ game, set }) {
  const [key, setKey] = useState(() => { try { return localStorage.getItem('hogwarts-api-key') || '' } catch { return '' } })
  return <details className="mt-8">
    <summary className="cursor-pointer">Настройки</summary>
    <label className="block mt-3"><input type="checkbox" checked={game.plain} onChange={e => set({ plain: e.target.checked })} /> Максимально читаемый режим</label>
    <label className="block mt-3">Свой API-ключ (необязательно, пригодится для проверки эссе)
      <input className="field" type="password" value={key} onChange={e => { setKey(e.target.value); try { localStorage.setItem('hogwarts-api-key', e.target.value) } catch {} }} />
    </label>
    <button className="btn mt-3" onClick={e => e.currentTarget.dataset.sure ? set(initial) : (e.currentTarget.dataset.sure = 1, e.currentTarget.textContent = 'Нажмите ещё раз, чтобы стереть всё')}>Начать заново</button>
  </details>
}

export default function App() {
  const [game, set] = useGame()
  const props = { game, set }
  return <div data-house={game.profile?.house} data-plain={game.plain} className="min-h-screen p-3 sm:p-8 bg-[var(--bg)]">
    <main className="sheet max-w-2xl mx-auto p-5 sm:p-10">
      {game.step === 'create' && <Create {...props} />}
      {game.step === 'quiz' && <Quiz {...props} />}
      {game.step === 'letter' && <><Card game={game} /><button className="btn mt-6" onClick={() => set({ step: 'shop' })}>Отправиться за покупками</button></>}
      {game.step === 'shop' && <Shop {...props} />}
      {game.step === 'ready' && <><Card game={game} />
        <h2>Сундук</h2>
        <ul>{game.inventory.map(i => <li key={i.id}>{i.name}</li>)}{quiz.origins[game.profile.origin].relic && <li>{quiz.origins[game.profile.origin].relic}</li>}</ul>
        <p className="mt-3">Осталось: {game.money} гал. Библиотека откроется в следующем обновлении.</p></>}
      <Settings {...props} />
      <p className="mt-6 text-sm">Некоммерческий фанатский проект.</p>
    </main>
  </div>
}
