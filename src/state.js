import { useEffect, useState } from 'react'
const KEY = 'hogwarts-sim-2'
export const initial = { step: 'envelope', hero: { name: '', surname: '', look: '' }, answers: [], profile: null, cart: {}, place: null, money: 0, scene: 'start', clock: 635, trust: {}, seen: [], known: [], ach: [], toast: null, house: null, notes: [], sched: false, plain: false }
export function useGame() {
  const [game, setGame] = useState(() => {
    try { return { ...initial, ...JSON.parse(localStorage.getItem(KEY)) } } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(game)) } catch {} }, [game])
  return [game, patch => setGame(g => ({ ...g, ...patch }))]
}
