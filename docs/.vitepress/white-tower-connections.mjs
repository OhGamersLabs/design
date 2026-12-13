// A through trip between stops on one service is one leg. Keep a separate
// search state for arrivals by lift, since a second consecutive lift cannot
// be boarded without leaving the interchange.
export function connections(network, start, end) {
  if (start === end) return [[]]
  const outgoing = new Map(network.entrances.map(p => [p.id, []]))
  for (const e of network.edges) outgoing.get(e.start).push(e)
  if (!outgoing.has(start) || !outgoing.has(end)) return []
  function find(penalty) {
    const open = new Map([[start, { id: start, cost: 0, via: '', legs: [] }]])
    const seen = new Set()
    while (open.size) {
      let at, next
      for (const [key, row] of open) if (!next || row.cost < next.cost) {
        at = key
        next = row
      }
      open.delete(at)
      if (next.id === end) return next.legs
      seen.add(at)
      for (const edge of outgoing.get(next.id)) {
        if (next.via === 'rise' && edge.via === 'rise') continue
        const key = edge.end + (edge.via === 'rise' ? '+' : '')
        if (seen.has(key)) continue
        const cost = next.cost + edge.secs + (next.via ? penalty : 0)
        if (open.has(key) && open.get(key).cost <= cost) continue
        open.set(key, { id: edge.end, via: edge.via, cost, legs: [...next.legs, edge] })
      }
    }
    return null
  }
  const few = find(86400)
  if (!few) return []
  const fast = find(2.5)
  const seconds = legs => legs.reduce((total, e) => total + e.secs, 0)
  return fast && seconds(fast) + .5 < seconds(few) ? [few, fast] : [few]
}
