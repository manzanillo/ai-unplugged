// Game logic for "Finde den Schatz": a 4×4 Wumpus world with one crocodile,
// two whirlpools and one treasure. Pure functions, no React.

export const ROWS = ["D", "C", "B", "A"]
export const COLS = [1, 2, 3, 4]
export const START = "A1"
export const COUNTS = { K: 1, S: 2, T: 1 }

// Index 0 = A1, 1 = A2, …, 15 = D4.
export const COORDS = ["A", "B", "C", "D"].flatMap((r) =>
  COLS.map((c) => `${r}${c}`)
)
const INDEX = Object.fromEntries(COORDS.map((c, i) => [c, i]))

const NEIGHBOURS = COORDS.map((_, i) => {
  const r = Math.floor(i / 4)
  const c = i % 4
  const list = []
  if (r > 0) list.push(i - 4)
  if (r < 3) list.push(i + 4)
  if (c > 0) list.push(i - 1)
  if (c < 3) list.push(i + 1)
  return list
})

export const neighbours = (coord) =>
  NEIGHBOURS[INDEX[coord]].map((i) => COORDS[i])

// The start field and its neighbours never hold an object, so the first
// move is always safe and the start field shows no hints.
const START_ZONE = new Set([INDEX[START], ...NEIGHBOURS[INDEX[START]]])

const BIT = { K: 1, S: 2, T: 4, k: 8, s: 16, t: 32 }
const DANGER = BIT.K | BIT.S

// Bitmask per field: objects on the field plus hints from neighbouring
// objects. A hint is not shown on a field holding the same kind of object.
const signatures = (k, s1, s2, t) => {
  const sig = new Uint8Array(16)
  sig[k] |= BIT.K
  sig[s1] |= BIT.S
  sig[s2] |= BIT.S
  sig[t] |= BIT.T
  const spread = (i, obj, hint) =>
    NEIGHBOURS[i].forEach((n) => {
      if (!(sig[n] & obj)) sig[n] |= hint
    })
  spread(k, BIT.K, BIT.k)
  spread(s1, BIT.S, BIT.s)
  spread(s2, BIT.S, BIT.s)
  spread(t, BIT.T, BIT.t)
  return sig
}

let configs = null
// Every placement allowed by the exclusion and count rules (21,840).
const allConfigs = () => {
  if (configs) return configs
  configs = []
  for (let k = 0; k < 16; k++)
    for (let s1 = 0; s1 < 16; s1++)
      for (let s2 = s1 + 1; s2 < 16; s2++)
        for (let t = 0; t < 16; t++) {
          if (k === s1 || k === s2 || k === t || s1 === t || s2 === t) continue
          configs.push(signatures(k, s1, s2, t))
        }
  return configs
}

const fromSignature = (sig) =>
  ["K", "S", "T", "t", "k", "s"].filter((code) => sig & BIT[code])

const objectIndices = (objects) => ({
  k: INDEX[objects.K[0]],
  s1: INDEX[objects.S[0]],
  s2: INDEX[objects.S[1]],
  t: INDEX[objects.T[0]],
})

// Field contents in display order: objects first, then hints.
export const buildCells = (objects) => {
  const { k, s1, s2, t } = objectIndices(objects)
  const sig = signatures(k, s1, s2, t)
  const cells = {}
  COORDS.forEach((coord, i) => {
    if (sig[i]) cells[coord] = fromSignature(sig[i])
  })
  return cells
}

// What can be derived from the uncovered fields and the knowledge base?
export const analyse = (objects, uncovered) => {
  const { k, s1, s2, t } = objectIndices(objects)
  const actual = signatures(k, s1, s2, t)
  const open = uncovered.map((c) => INDEX[c])
  const consistent = allConfigs().filter((sig) =>
    open.every((i) => sig[i] === actual[i])
  )
  const safe = []
  const danger = []
  let treasure = null
  COORDS.forEach((coord, i) => {
    if (open.includes(i)) return
    if (consistent.every((sig) => !(sig[i] & DANGER))) safe.push(coord)
    if (consistent.every((sig) => sig[i] & DANGER)) danger.push(coord)
    if (consistent.every((sig) => sig[i] & BIT.T)) treasure = coord
  })
  return { safe, danger, treasure, possibilities: consistent.length }
}

export const isPlayable = (coord, uncovered) =>
  !uncovered.includes(coord) &&
  neighbours(coord).some((n) => uncovered.includes(n))

// Fields that are next to the uncovered area and provably safe.
export const safeMoves = (objects, uncovered) =>
  analyse(objects, uncovered).safe.filter((c) => isPlayable(c, uncovered))

// Can the treasure be reached from the start without ever guessing?
export const solve = (objects) => {
  let uncovered = [START]
  let steps = 0
  while (!uncovered.includes(objects.T[0])) {
    const moves = safeMoves(objects, uncovered)
    if (!moves.length) return { solvable: false, steps }
    uncovered = [...uncovered, ...moves]
    steps += 1
  }
  return { solvable: true, steps }
}

const pick = (list, rng) => list[Math.floor(rng() * list.length)]

// Random boards are only accepted if they can be solved by pure reasoning
// and need at least `minSteps` rounds of deduction to stay interesting.
export const randomBoard = (rng = Math.random, minSteps = 3) => {
  const free = COORDS.filter((_, i) => !START_ZONE.has(i))
  for (let attempt = 0; attempt < 2000; attempt++) {
    const pool = [...free]
    const take = () => pool.splice(pool.indexOf(pick(pool, rng)), 1)[0]
    const objects = { K: [take()], S: [take(), take()], T: [take()] }
    const { solvable, steps } = solve(objects)
    if (solvable && steps >= minSteps) return objects
  }
  return null
}
