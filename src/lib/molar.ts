// Normalized training coordinates, not mm. Each column holds a surface, removal
// depth and deposited material. This deliberately does not model undercuts.
export const N = 129
export type Tool = 'orbit' | 'cut' | 'fill' | 'polish'
const sq = (a: number) => a * a
const bell = (x: number, z: number) => Math.exp(-x * x - z * z)
function column(index: number) {
  const u = ((index % N) - 64) / 64,
    v = (Math.floor(index / N) - 64) / 64
  const x = u * Math.sqrt(1 - 0.46 * v ** 4),
    z = v * Math.sqrt(1 - 0.46 * u ** 4)
  const edge = Math.max(Math.abs(u), Math.abs(v))
  const a = x + 0.052 * Math.sin(8 * z) - 0.08 * z,
    b = z + 0.046 * Math.sin(9 * x) + 0.07 * x
  const cusp = (cx: number, cz: number, h: number) => h * bell((x - cx) / 0.34, (z - cz) / 0.38)
  const groove =
    0.065 * bell(a / 0.033, b / 0.69) +
    0.075 * bell(a / 0.75, b / 0.035) +
    0.043 * bell((b + Math.abs(a) * 0.59 - 0.32) / 0.026, a / 0.56)
  const surface =
    0.28 +
    cusp(-0.42, -0.49, 0.33) +
    cusp(0.47, -0.45, 0.29) +
    cusp(-0.48, 0.46, 0.39) +
    cusp(0.42, 0.43, 0.32) -
    groove -
    0.32 * edge ** 10
  const r =
    Math.hypot((a + 0.07) / 0.32, (b - 0.02) / 0.23) + 0.055 * Math.cos(x * 39) * Math.sin(z * 30)
  const target = r < 1 ? 0.06 + 0.235 * (1 - r * r) : 0
  const pulp =
    -0.42 +
    0.13 * bell((Math.abs(x) - 0.35) / 0.2, (Math.abs(z) - 0.35) / 0.2) -
    0.7 * (x * x + z * z)
  return { x, z, surface, target, pulp, r, edge }
}
export const columns = Array.from({ length: N * N }, (_, i) => column(i))
export class TrainingMolar {
  cut = new Float32Array(N * N)
  fill = new Float32Array(N * N)
  history: Float32Array<ArrayBuffer>[][] = []
  snapshot() {
    this.history.push([this.cut.slice(), this.fill.slice()])
    if (this.history.length > 36) this.history.shift()
  }
  undo() {
    const state = this.history.pop()
    if (state) {
      this.cut = state[0]
      this.fill = state[1]
    }
  }
  reset() {
    this.history = []
    this.cut.fill(0)
    this.fill.fill(0)
  }
  height(i: number) {
    return columns[i].surface - this.cut[i] + this.fill[i]
  }
  stroke(tool: Tool, x: number, z: number, size: number) {
    if (tool === 'orbit') return
    for (let i = 0; i < columns.length; i++) {
      const c = columns[i]
      if (c.edge > 0.86) continue
      const d = (sq(x - c.x) + sq(z - c.z)) / sq(size)
      if (d >= 1) continue
      const weight = Math.sqrt(1 - d)
      if (tool === 'cut') {
        const delta = 0.038 * weight
        this.cut[i] = Math.min(0.94, this.cut[i] + Math.max(0, delta - this.fill[i]))
        this.fill[i] = Math.max(0, this.fill[i] - delta)
      } else if (tool === 'fill' && this.cut[i] > 0) {
        this.fill[i] = Math.min(this.cut[i] + 0.09, this.fill[i] + 0.079 * weight)
      } else if (tool === 'polish') {
        this.fill[i] = Math.max(0, this.fill[i] - 0.022 * weight)
      }
    }
  }
  stats() {
    let target = 0,
      cleared = 0,
      margin = 0,
      edgeDone = 0,
      loss = 0,
      missing = 0,
      restored = 0,
      high = 0,
      exposed = false
    for (let i = 0; i < columns.length; i++) {
      const c = columns[i],
        depth = this.cut[i],
        diff = depth - this.fill[i]
      if (c.target) {
        target++
        if (depth >= c.target) cleared++
        if (c.r > 0.72) {
          margin++
          if (depth >= c.target) edgeDone++
        }
      }
      if (depth > c.target + 0.065) loss++
      if (c.surface - depth <= c.pulp) exposed = true
      if (depth > 0.025) {
        missing++
        if (this.fill[i] > 0 && Math.abs(diff) < 0.03) restored++
      }
      if (diff < -0.03) high++
    }
    return {
      target: Math.floor((100 * cleared) / target),
      margin: Math.floor((100 * edgeDone) / margin),
      loss,
      exposed,
      restored: missing ? Math.floor((100 * restored) / missing) : 0,
      high,
    }
  }
}
