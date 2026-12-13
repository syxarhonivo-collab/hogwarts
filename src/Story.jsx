import story from './data/story.json'
import quiz from './data/quiz.json'

const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`

export function Story({ game, set }) {
  const id = game.node, node = story.nodes[id]
  const inTrain = ['train', 'boys', 'girl', 'blond', 'quiet'].includes(id)
  const go = ([, to, min, rep = {}, , cost = 0]) => {
    const next = { ...game.rep }
    for (const k in rep) next[k] = (next[k] || 0) + rep[k]
    const who = story.nodes[to].who
    if (who) next[who] ??= 0
    set({ node: to, time: game.time + min, rep: next, money: game.money - cost })
    window.scrollTo(0, 0)
  }
  return <div key={id}>
    <p className="text-right">{game.time < 660 ? `Часы: ${clock(game.time)}. Поезд в 11:00.` : 'Поезд в пути.'}</p>
    {node.text && <p>{node.text}</p>}
    {id === 'train' && <p>{game.time >= 655 ? 'Вы вскочили на подножку в последнюю минуту, проводник уже закрывал двери.' : 'Вы успели с запасом и можете выбирать не спеша.'}</p>}
    {node.say && <div className="flex gap-3 items-end my-4">
      <img key={node.who} className="w-28 sm:w-40" alt="" src={`${import.meta.env.BASE_URL}images/npc/${node.who}.png`} onError={e => (e.target.style.display = 'none')} />
      <div className="plate !cursor-default"><h3>{story.names[node.who]}</h3><p>{node.say}</p></div>
    </div>}
    <div className="grid gap-3 mt-5">{node.c.filter(c => !c[4] || c[4].includes(game.profile.origin)).map(c =>
      <button key={c[0]} className="plate" disabled={(c[5] || 0) > game.money} onClick={() => go(c)}>{c[0]}</button>)}</div>
    {inTrain && <p className="text-center">❦</p>}
  </div>
}

export function Journal({ game }) {
  if (!game.profile) return null
  const rep = game.rep || {}
  const total = Object.values(rep).reduce((a, b) => a + b, 0)
  const spent = Object.keys(game.cart).length
  const money = ['ready', 'story'].includes(game.step) ? game.money : null
  const mood = v => v > 1 ? 'тепло' : v < 0 ? 'холодно' : 'присматривается'
  return <details className="fixed top-2 right-2 z-10 max-w-64 max-h-[80vh] overflow-auto bg-[var(--paper)] border-4 border-double border-[var(--ink)] px-3 py-1 text-xl shadow-lg">
    <summary className="cursor-pointer">Дневник</summary>
    <p>Репутация: {total}</p>
    <p>Галлеоны: {money ?? (spent ? 'см. список покупок' : quiz.origins[game.profile.origin].budget)}</p>
    <details><summary className="cursor-pointer">Знакомые</summary>
      {Object.keys(rep).length ? Object.entries(rep).map(([k, v]) => <p key={k}>{story.names[k]}: {mood(v)}</p>) : <p>Пока никого.</p>}
    </details>
    <p>Расписание уроков появится, когда начнётся учёба.</p>
  </details>
}
