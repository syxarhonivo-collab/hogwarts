import { useEffect, useState } from 'react'
const KEY = 'hogwarts-sim'
export const initial = { v: 1, step: 'create', hero: { name: '', surname: '', look: '' }, answers: [], profile: null, cart: {}, money: 0, inventory: [], plain: false }
export function useGame() {
  const [game, setGame] = useState(() => {
    try { return { ...initial, ...JSON.parse(localStorage.getItem(KEY)) } } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(game)) } catch {} }, [game])
  return [game, patch => setGame(g => ({ ...g, ...patch }))]
}
