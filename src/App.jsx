import { useState } from 'react'
import quiz from './data/quiz.json'
import places from './data/shop.json'
import { useGame, initial } from './state.js'
import { Atmosphere, Ticket } from './Atmosphere.jsx'
import { Story, Journal, GenderPick } from './Story.jsx'

const WOOD = { дуб: 'Дуб выбирает стойких и верных. Такая палочка не любит, когда хозяин колеблется.', ива: 'Ива тянется к тем, в ком есть скрытый дар, и хороша в исцеляющих чарах.', остролист: 'Остролист считают оберегом. Он помогает тем, кому приходится бороться с собственной вспыльчивостью.', ясень: 'Ясень привязывается к одному хозяину и неохотно служит чужим.' }
const CORE = { 'сердечная жила дракона': 'Жила дракона даёт мощь и быстро учится, но бывает своенравной.', 'перо феникса': 'Перо феникса встречается реже прочих. Оно разборчиво и порой действует по своему разумению.', 'волос единорога': 'Волос единорога даёт самое ровное и послушное волшебство.' }
const all = places.flatMap(p => p.cats)
const price = cart => (cart.wand ? 7 : 0) + all.reduce((s, c) => s + (c.items.find(i => i[0] === cart[c.id])?.[2] || 0), 0)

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

const Corners = () => ['top-1 left-1', 'top-1 right-1 -scale-x-100', 'bottom-1 left-1 -scale-y-100', 'bottom-1 right-1 -scale-100'].map(c =>
  <svg key={c} className={'corner ' + c} viewBox="0 0 80 80" fill="none" stroke="#56603a" strokeWidth="1.6" aria-hidden="true">
    <path d="M4 76C4 30 30 4 76 4M6 44c20 4 30-14 18-22-9-5-16 7-7 10M44 6c-4 20 14 30 22 18 5-9-7-16-10-7" />
    <path fill="#56603a" d="M10 58q14-2 14-14-13 1-14 14M58 10q-2 14-14 14 1-13 14-14" />
  </svg>)

function Envelope({ set }) {
  return <div className="text-center">
    <h1>Вам письмо</h1>
    <button className="envelope" onClick={() => set({ step: 'invite' })} aria-label="Открыть конверт"><span className="seal">Х</span></button>
    <p>Утром сова оставила это на подоконнике. Сломайте печать.</p>
  </div>
}

function Invite({ set }) {
  return <div className="unfold quill text-[1.45rem]">
    <h2 className="text-center">Школа чародейства и волшебства «Хогвартс»</h2>
    <p className="mt-6">Доброго дня!</p>
    <p>С радостью сообщаем: для вас приготовлено место среди первокурсников нашей школы.</p>
    <p>Занятия начинаются первого сентября. Поезд отходит с платформы девять и три четверти ровно в одиннадцать утра.</p>
    <p>К письму приложен перечень вещей, без которых учиться будет затруднительно. Всё нужное найдётся в Косом переулке.</p>
    <p>Ждём вашу сову с ответом до конца июля.</p>
    <p className="text-right mt-6">С наилучшими пожеланиями,<br />Минерва Макгонагалл,<br />заместитель директора</p>
    <button className="plate text-center" onClick={() => set({ step: 'create' })}>Написать ответ</button>
  </div>
}

function Create({ game, set }) {
  const h = game.hero
  return <>
    <h1>Расскажите о себе</h1>
    <GenderPick game={game} set={set} />
    {[['name', 'Имя'], ['surname', 'Фамилия'], ['look', 'Внешность и приметы']].map(([k, label]) => <label key={k} className="block mt-4">{label}
      <input className="field" value={h[k]} maxLength={k === 'look' ? 200 : 30} onChange={e => set({ hero: { ...h, [k]: e.target.value } })} /></label>)}
    <button className="plate mt-6 text-center" disabled={!h.g || !h.name.trim() || !h.surname.trim()} onClick={() => set({ step: 'quiz' })}>Дальше</button>
  </>
}

function Quiz({ game, set }) {
  const n = game.answers.length
  const pick = i => {
    const answers = [...game.answers, i]
    if (answers.length < quiz.questions.length) return set({ answers })
    set({ answers, profile: buildProfile(answers), step: 'card' })
  }
  return <>
    <h1>{quiz.questions[n].q}</h1>
    <div className="grid gap-4">{quiz.questions[n].options.map((o, i) => <button key={n + '-' + i} className="plate" onClick={() => pick(i)}>{o.t}</button>)}</div>
  </>
}

function Card({ game }) {
  const p = game.profile, o = quiz.origins[p.origin]
  return <>
    <div className="seal">{game.hero.surname[0]}</div>
    <h1>{game.hero.name} {game.hero.surname}</h1>
    <h3>{o.title}</h3>
    <p>{o.family}</p><p>{o.arrival}</p>
    {game.hero.look && <p>Приметы: {game.hero.look}</p>}
    <p>Характер: {p.traits.join(', ')}.</p>
  </>
}

function Shop({ game, set }) {
  const p = game.profile
  const budget = quiz.origins[p.origin].budget
  const left = budget - price(game.cart)
  const here = places.find(x => x.id === game.place)
  const done = x => x.id === 'wand' ? game.cart.wand : x.cats.every(c => !c.req || game.cart[c.id])
  const must = places.filter(x => x.id !== 'pets')
  const put = (id, v) => set({ cart: { ...game.cart, [id]: v } })
  return <div className="grid gap-8 md:grid-cols-[13rem_1fr]">
    <aside className="note self-start">
      <h3>Список покупок</h3>
      {places.map(x => <button key={x.id} className={'block text-left py-1 cursor-pointer ' + (x.id === game.place ? 'underline' : '')} onClick={() => set({ place: x.id })}>
        {x.id !== 'pets' && done(x) ? '☑' : '☐'} {x.name}{x.id === 'pets' && ' (по желанию)'}</button>)}
      <p><b>В кошельке: {left} гал.</b></p>
      <button className="plate text-center" disabled={!must.every(done)} onClick={() => set({ step: 'ready', money: left })}>Всё куплено</button>
    </aside>
    <section>
      {!here && <><h1>Косой переулок</h1><p>Кирпичная стена расступилась. Вывески качаются на ветру, где-то ухают совы.</p><p>Выберите в списке, куда зайти сначала.</p></>}
      {here && <><h1>{here.name}</h1><p>{here.intro}</p></>}
      {here?.id === 'wand' && <>
        <p>«Любопытно…» Старый мастер долго перебирает коробки. Одна палочка смахивает вазу, другая молчит. Третья теплеет в ладони.</p>
        <div className="plate">
          <h3>{p.wood[0].toUpperCase() + p.wood.slice(1)}, {p.core}</h3>
          <p>{p.length} дюйма, {p.flex}.</p><p>{WOOD[p.wood]}</p><p>{CORE[p.core]}</p>
        </div>
        <button className="plate mt-4 text-center" aria-pressed={!!game.cart.wand} disabled={!game.cart.wand && left < 7} onClick={() => put('wand', game.cart.wand ? undefined : true)}>{game.cart.wand ? 'Палочка ваша (вернуть)' : 'Взять за 7 гал.'}</button>
      </>}
      {here?.cats.map(c => <div key={c.id}>
        <h2>{c.title}{!c.req && ' (по желанию)'}</h2>
        <div className="grid gap-3 sm:grid-cols-2">{c.items.map(([id, name, cost, note, rich]) => {
          const on = game.cart[c.id] === id
          const old = c.items.find(i => i[0] === game.cart[c.id])?.[2] || 0
          const locked = rich && p.origin !== 'noble'
          return <button key={id} className="plate" aria-pressed={on} disabled={!on && (locked || cost - old > left)} onClick={() => put(c.id, on ? undefined : id)}>
            <b className="block">{name}</b><span className="block">{locked ? 'Только для старых семей.' : note}</span><span className="block text-right">{cost} гал.</span>
          </button>
        })}</div>
      </div>)}
    </section>
  </div>
}

function Settings({ game, set }) {
  const [sure, setSure] = useState(false)
  const [key, setKey] = useState(() => { try { return localStorage.getItem('hogwarts-api-key') || '' } catch { return '' } })
  return <details className="mt-8"><summary className="cursor-pointer">Настройки</summary>
    <label className="block my-3"><input type="checkbox" checked={game.plain} onChange={e => set({ plain: e.target.checked })} /> Читаемый шрифт</label>
    <label className="block my-3">Свой API-ключ (необязательно)
      <input className="field" type="password" autoComplete="off" value={key} onChange={e => { setKey(e.target.value); try { localStorage.setItem('hogwarts-api-key', e.target.value) } catch {} }} /></label>
    <button className="plate" onClick={() => { if (sure) set(initial); setSure(!sure) }}>{sure ? 'Нажмите ещё раз, чтобы стереть всё' : 'Начать заново'}</button>
  </details>
}

export default function App() {
  const [game, set] = useGame()
  const props = { game, set }
  return <div data-plain={game.plain} data-house={game.house} className="min-h-screen p-3 sm:p-8">
    <Atmosphere hall={game.step === 'story' && /^(sort|g\d|r\d|h\d|s\d|speech)/.test(game.scene)} />
    <Journal game={game} />
    <div className={'lace mx-auto ' + (game.step === 'shop' ? 'max-w-5xl' : 'max-w-2xl')}>
      <main className="sheet p-6 sm:p-12"><Corners />
        {game.step === 'envelope' && <Envelope set={set} />}
        {game.step === 'invite' && <Invite set={set} />}
        {game.step === 'create' && <Create {...props} />}
        {game.step === 'quiz' && <Quiz {...props} />}
        {game.step === 'card' && <><Card game={game} /><button className="plate mt-6 text-center" onClick={() => set({ step: 'shop' })}>Отправиться в Косой переулок</button></>}
        {game.step === 'shop' && <Shop {...props} />}
        {game.step === 'ready' && <><Card game={game} />
          <h2>Ваш сундук</h2>
          <ul><li>❧ Волшебная палочка</li>{all.map(c => c.items.find(i => i[0] === game.cart[c.id])).filter(Boolean).map(i => <li key={i[0]}>❧ {i[1]}</li>)}{quiz.origins[game.profile.origin].relic && <li>❧ {quiz.origins[game.profile.origin].relic}</li>}</ul>
          <p>Осталось: {game.money} гал.</p>
          <button className="plate text-center" onClick={() => set({ step: 'story' })}>Первое сентября: на вокзал</button></>}
        {game.step === 'story' && <><Ticket game={game} /><Story {...props} /></>}
        <Settings {...props} />
      </main>
    </div>
  </div>
}
