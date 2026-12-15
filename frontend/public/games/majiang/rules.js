export const winds = ['东', '南', '西', '北']
export const tileName = t => t < 27
  ? '一二三四五六七八九'[t % 9] + '万筒条'[Math.floor(t / 9)]
  : ['东风','南风','西风','北风','红中','发财','白板'][t - 27]
export const rel = (seat, me) => (seat - me + 4) % 4
export const byTile = (a,b) => a-b
export function countTiles(tiles) {
  const count = Array(34).fill(0)
  for (const tile of tiles) count[tile]++
  return count
}
function sets(c) {
  const t = c.findIndex(n => n > 0)
  if (t < 0) return true
  if (c[t] >= 3) {
    c[t] -= 3
    const ok = sets(c)
    c[t] += 3
    if (ok) return true
  }
  if (t < 27 && t % 9 < 7 && c[t+1] && c[t+2]) {
    c[t]--; c[t+1]--; c[t+2]--
    const ok = sets(c)
    c[t]++; c[t+1]++; c[t+2]++
    return ok
  }
  return false
}
export function winning(tiles) {
  if (!tiles.length || tiles.length % 3 !== 2 || tiles.length > 14) return false
  const c = countTiles(tiles)
  if (c.some(n => n > 4)) return false
  if (tiles.length === 14) {
    if (c.every(n => n % 2 === 0)) return '七对'
    if ([0,8,9,17,18,26,27,28,29,30,31,32,33].every(t => c[t])) return '十三幺'
  }
  for (let t=0; t<34; t++) {
    if (c[t] < 2) continue
    c[t] -= 2
    if (sets(c)) return '平胡'
    c[t] += 2
  }
  return false
}
