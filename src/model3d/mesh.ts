import { add, cross, dot, length, normalize, scale, sub, type Vec3 } from './vec'

/** Triangles ready for the GPU. `shade` darkens folds and creases (1 is no darkening). */
export interface Mesh {
  positions: Float32Array
  normals: Float32Array
  shade: Float32Array
  indices: Uint32Array
}

/** A signed distance: negative inside the shape, positive outside. */
export type Sdf = (p: Vec3) => number

/** Pushes a surface point along its normal (`offset`) and says how shadowed it is (`shade`). */
export type Relief = (p: Vec3, normal: Vec3) => { offset: number; shade: number }

/** Normals averaged from the faces around each vertex. */
function faceNormals(positions: Float32Array, indices: Uint32Array): Float32Array {
  const normals = new Float32Array(positions.length)
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3]
    const pa: Vec3 = [positions[a], positions[a + 1], positions[a + 2]]
    const n = cross(
      sub([positions[b], positions[b + 1], positions[b + 2]], pa),
      sub([positions[c], positions[c + 1], positions[c + 2]], pa),
    )
    for (const v of [a, b, c]) {
      normals[v] += n[0]
      normals[v + 1] += n[1]
      normals[v + 2] += n[2]
    }
  }
  for (let v = 0; v < normals.length; v += 3) {
    const l = Math.hypot(normals[v], normals[v + 1], normals[v + 2]) || 1
    normals[v] /= l
    normals[v + 1] /= l
    normals[v + 2] /= l
  }
  return normals
}

const gradient = (sdf: Sdf, p: Vec3): Vec3 => {
  const e = 1e-3
  return normalize([
    sdf([p[0] + e, p[1], p[2]]) - sdf([p[0] - e, p[1], p[2]]),
    sdf([p[0], p[1] + e, p[2]]) - sdf([p[0], p[1] - e, p[2]]),
    sdf([p[0], p[1], p[2] + e]) - sdf([p[0], p[1], p[2] - e]),
  ])
}

/**
 * The surface of a solid seen from `center`: a sphere of directions (built from
 * a subdivided cube, so there are no pinched poles) pushed out to where each
 * one leaves the solid, then sculpted by `relief`.
 */
export function surface(sdf: Sdf, center: Vec3, detail: number, relief?: Relief): Mesh {
  const n = detail
  const verts: number[] = []
  const shades: number[] = []
  const indices: number[] = []
  // The six faces of a cube, each as an origin and two edge directions.
  const faces: [Vec3, Vec3, Vec3][] = [
    [
      [1, -1, -1],
      [0, 2, 0],
      [0, 0, 2],
    ],
    [
      [-1, -1, 1],
      [0, 2, 0],
      [0, 0, -2],
    ],
    [
      [-1, 1, -1],
      [0, 0, 2],
      [2, 0, 0],
    ],
    [
      [-1, -1, 1],
      [0, 0, -2],
      [2, 0, 0],
    ],
    [
      [-1, -1, 1],
      [2, 0, 0],
      [0, 2, 0],
    ],
    [
      [1, -1, -1],
      [-2, 0, 0],
      [0, 2, 0],
    ],
  ]
  const reach = 3
  for (const [origin, du, dv] of faces) {
    const base = verts.length / 3
    for (let j = 0; j <= n; j++) {
      for (let i = 0; i <= n; i++) {
        // Spread the grid so cells are about even once bent onto the sphere.
        const u = Math.tan(((i / n) * 2 - 1) * (Math.PI / 4))
        const v = Math.tan(((j / n) * 2 - 1) * (Math.PI / 4))
        const dir = normalize(add(add(origin, scale(du, (u + 1) / 2)), scale(dv, (v + 1) / 2)))
        // March out to the first point outside, then narrow it down.
        let lo = 0
        let hi = reach
        for (let s = 1; s <= 96; s++) {
          const t = (s / 96) * reach
          if (sdf(add(center, scale(dir, t))) > 0) {
            hi = t
            lo = ((s - 1) / 96) * reach
            break
          }
        }
        for (let k = 0; k < 24; k++) {
          const mid = (lo + hi) / 2
          if (sdf(add(center, scale(dir, mid))) > 0) hi = mid
          else lo = mid
        }
        let p = add(center, scale(dir, (lo + hi) / 2))
        let shade = 1
        if (relief) {
          const r = relief(p, gradient(sdf, p))
          p = add(p, scale(gradient(sdf, p), r.offset))
          shade = r.shade
        }
        verts.push(...p)
        shades.push(shade)
      }
    }
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const a = base + j * (n + 1) + i
        const b = a + 1
        const c = a + n + 1
        const d = c + 1
        indices.push(a, b, d, a, d, c)
      }
    }
  }
  return weld(verts, shades, indices)
}

/** Joins the duplicate vertices along the cube's seams, so normals run smoothly across them. */
function weld(verts: number[], shades: number[], indices: number[]): Mesh {
  const key = (i: number) =>
    `${Math.round(verts[i * 3] * 1e5)},${Math.round(verts[i * 3 + 1] * 1e5)},${Math.round(verts[i * 3 + 2] * 1e5)}`
  const seen = new Map<string, number>()
  const remap = new Uint32Array(verts.length / 3)
  const positions: number[] = []
  const shade: number[] = []
  for (let i = 0; i < verts.length / 3; i++) {
    const k = key(i)
    let at = seen.get(k)
    if (at === undefined) {
      at = positions.length / 3
      seen.set(k, at)
      positions.push(verts[i * 3], verts[i * 3 + 1], verts[i * 3 + 2])
      shade.push(shades[i])
    }
    remap[i] = at
  }
  const out = new Uint32Array(indices.length)
  for (let i = 0; i < indices.length; i++) out[i] = remap[indices[i]]
  const p = new Float32Array(positions)
  return { positions: p, normals: faceNormals(p, out), shade: new Float32Array(shade), indices: out }
}

/**
 * A tube swept along a smooth curve through `points`, rounded shut at both ends.
 * `radius(t)` gives its half-width and half-height at t = 0…1; `side` fixes which
 * way the width runs, for flat bands like the corpus callosum.
 */
export function tube(
  points: Vec3[],
  radius: (t: number) => number | [number, number],
  options: { segments?: number; rings?: number; side?: Vec3; shade?: (p: Vec3, t: number) => number } = {},
): Mesh {
  const { segments = 20, rings = 64, side } = options
  const curve = catmullRom(points, rings)
  const positions: number[] = []
  const shade: number[] = []
  const indices: number[] = []
  let normal: Vec3 | undefined
  // Each rounded cap is as long as the tube is wide there.
  let total = 0
  for (let k = 1; k < curve.length; k++) total += length(sub(curve[k], curve[k - 1]))
  const width = (t: number) => {
    const r = radius(t)
    return typeof r === 'number' ? r : Math.max(r[0], r[1])
  }
  const e0 = Math.min(0.4, width(0.02) / total)
  const e1 = Math.min(0.4, width(0.98) / total)
  for (let k = 0; k < curve.length; k++) {
    const t = k / (curve.length - 1)
    const tangent = normalize(sub(curve[Math.min(k + 1, curve.length - 1)], curve[Math.max(k - 1, 0)]))
    // Carry the frame along the curve without twisting.
    let across: Vec3
    if (side) across = normalize(sub(side, scale(tangent, dot(side, tangent))))
    else {
      const seed = normal ?? (Math.abs(tangent[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])
      across = normalize(cross(cross(tangent, seed as Vec3), tangent))
    }
    normal = across
    const up = cross(tangent, across)
    const r = radius(t)
    const [rw, rh] = typeof r === 'number' ? [r, r] : r
    // Close each end in a rounded cap.
    const m = Math.min(1, t / e0, (1 - t) / e1)
    const round = Math.sqrt(m * (2 - m))
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * Math.PI * 2
      const p = add(curve[k], add(scale(across, Math.cos(a) * rw * round), scale(up, Math.sin(a) * rh * round)))
      positions.push(...p)
      shade.push(options.shade ? options.shade(p, t) : 1)
    }
  }
  for (let k = 0; k < curve.length - 1; k++) {
    for (let s = 0; s < segments; s++) {
      const a = k * segments + s
      const b = k * segments + ((s + 1) % segments)
      indices.push(a, b, a + segments, b, b + segments, a + segments)
    }
  }
  const p = new Float32Array(positions)
  const idx = new Uint32Array(indices)
  return { positions: p, normals: faceNormals(p, idx), shade: new Float32Array(shade), indices: idx }
}

/** `count` points along a smooth curve through every one of `points`. */
function catmullRom(points: Vec3[], count: number): Vec3[] {
  const out: Vec3[] = []
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))]
  // Space samples by distance, so the tube's rings are even.
  const spans = points.length - 1
  for (let k = 0; k < count; k++) {
    const f = (k / (count - 1)) * spans
    const i = Math.min(spans - 1, Math.floor(f))
    const t = f - i
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const t2 = t * t
    const t3 = t2 * t
    out.push(
      [0, 1, 2].map(
        (d) =>
          0.5 *
          (2 * p1[d] +
            (-p0[d] + p2[d]) * t +
            (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 +
            (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3),
      ) as Vec3,
    )
  }
  return out
}

/** Splits a mesh into pieces by where each triangle's middle falls. */
export function split(mesh: Mesh, classify: (centroid: Vec3) => string): Map<string, Mesh> {
  const groups = new Map<string, number[]>()
  const { positions: P, indices: I } = mesh
  for (let i = 0; i < I.length; i += 3) {
    const c: Vec3 = [0, 1, 2].map((d) => (P[I[i] * 3 + d] + P[I[i + 1] * 3 + d] + P[I[i + 2] * 3 + d]) / 3) as Vec3
    const k = classify(c)
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k)!.push(I[i], I[i + 1], I[i + 2])
  }
  const out = new Map<string, Mesh>()
  for (const [k, tris] of groups) out.set(k, subset(mesh, tris))
  return out
}

function subset(mesh: Mesh, tris: number[]): Mesh {
  const remap = new Map<number, number>()
  const positions: number[] = []
  const normals: number[] = []
  const shade: number[] = []
  const indices = new Uint32Array(tris.length)
  tris.forEach((v, i) => {
    let at = remap.get(v)
    if (at === undefined) {
      at = remap.size
      remap.set(v, at)
      positions.push(mesh.positions[v * 3], mesh.positions[v * 3 + 1], mesh.positions[v * 3 + 2])
      normals.push(mesh.normals[v * 3], mesh.normals[v * 3 + 1], mesh.normals[v * 3 + 2])
      shade.push(mesh.shade[v])
    }
    indices[i] = at
  })
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    shade: new Float32Array(shade),
    indices,
  }
}

/** The same mesh reflected left to right, with its triangles turned to face outward again. */
export function mirror(mesh: Mesh): Mesh {
  const positions = mesh.positions.slice()
  const normals = mesh.normals.slice()
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = -positions[i]
    normals[i] = -normals[i]
  }
  const indices = mesh.indices.slice()
  for (let i = 0; i < indices.length; i += 3) [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]]
  return { positions, normals, shade: mesh.shade.slice(), indices }
}

/** Several meshes drawn as one. */
export function merge(meshes: Mesh[]): Mesh {
  const total = (f: (m: Mesh) => number) => meshes.reduce((s, m) => s + f(m), 0)
  const positions = new Float32Array(total((m) => m.positions.length))
  const normals = new Float32Array(positions.length)
  const shade = new Float32Array(total((m) => m.shade.length))
  const indices = new Uint32Array(total((m) => m.indices.length))
  let v = 0
  let i = 0
  for (const m of meshes) {
    positions.set(m.positions, v * 3)
    normals.set(m.normals, v * 3)
    shade.set(m.shade, v)
    for (let k = 0; k < m.indices.length; k++) indices[i + k] = m.indices[k] + v
    v += m.shade.length
    i += m.indices.length
  }
  return { positions, normals, shade, indices }
}

/** Distance helpers for building solids. */
export const ellipsoid =
  (c: Vec3, r: Vec3): Sdf =>
  (p) => {
    const q: Vec3 = [(p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]]
    return (length(q) - 1) * Math.min(...r)
  }

/** A smooth union: the two shapes blend into each other over about `k`. */
export const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - (h * h * k) / 4
}

/** A smooth intersection. */
export const smax = (a: number, b: number, k: number) => -smin(-a, -b, k)
