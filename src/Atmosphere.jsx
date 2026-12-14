export function Atmosphere({ hall }) {
  return <div aria-hidden="true">
    <div className="fog" />
    {hall && <><div className="sky" />{Array.from({ length: 14 }, (_, i) => <span key={'c' + i} className="candle" style={{ left: `${(i * 29 + 3) % 98}%`, top: `${(i * 17) % 42}%`, animationDelay: `-${i % 5}s` }} />)}</>}
    {Array.from({ length: 18 }, (_, i) => <span key={i} className="spark" style={{ left: `${(i * 37) % 100}%`, top: `${20 + (i * 53) % 80}%`, animationDelay: `${(i * 1.7) % 9}s` }} />)}
  </div>
}

const STOPS = ['Дом', 'Вокзал', 'Платформа', 'Поезд', 'Замок']

export function Ticket({ game }) {
  const s = game.scene, clock = game.clock
  const pos = !s || s === 'start' ? 0 : ['family', 'help', 'proud'].includes(s) ? 25 : ['barrier', 'lee', 'toe'].includes(s) ? 50
    : /^(hagrid|end|pier|holl|sort|speech|bed|dorm|[grhs]\d)/.test(s) ? 100 : 75 + Math.min(20, Math.max(0, clock - 660) / 8)
  return <div className="ticket">
    <p className="text-center !my-0">Лондон → Хогвартс · платформа 9¾ · 11:00</p>
    <div className="relative h-10 mx-6">
      <div className="absolute inset-x-0 top-5 border-t-2 border-dotted border-[#6d5125]" />
      {STOPS.map((n, i) => <span key={n} className="absolute top-[15px] w-3 h-3 -ml-1.5 rounded-full border border-[#6d5125]" style={{ left: `${i * 25}%`, background: pos >= i * 25 ? '#5c2a1c' : '#e6d2a8' }} />)}
      <span className="absolute top-0 -ml-3 text-2xl transition-all duration-1000" style={{ left: `${pos}%` }} role="img" aria-label="поезд">🚂</span>
    </div>
    <div className="flex justify-between text-base">{STOPS.map(n => <span key={n}>{n}</span>)}</div>
  </div>
}
