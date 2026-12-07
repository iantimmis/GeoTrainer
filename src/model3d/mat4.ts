/** Column-major 4×4 matrices, as WebGL expects them. */
export type Mat4 = Float32Array

export function perspective(fovY: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fovY / 2)
  const nf = 1 / (near - far)
  // prettier-ignore
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ])
}

/**
 * The view of a camera orbiting `target`: turned `yaw` about the vertical, tipped
 * `pitch` above the horizon, and `distance` away.
 */
export function orbit(yaw: number, pitch: number, distance: number, target: [number, number, number]): Mat4 {
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)
  // Rotation: yaw about y, then pitch about x; then push the scene away from the eye.
  // prettier-ignore
  const r = [
    cy, sy * sp, -sy * cp,
    0, cp, sp,
    sy, -cy * sp, cy * cp,
  ]
  const [tx, ty, tz] = target
  // prettier-ignore
  return new Float32Array([
    r[0], r[1], r[2], 0,
    r[3], r[4], r[5], 0,
    r[6], r[7], r[8], 0,
    -(r[0] * tx + r[3] * ty + r[6] * tz),
    -(r[1] * tx + r[4] * ty + r[7] * tz),
    -(r[2] * tx + r[5] * ty + r[8] * tz) - distance,
    1,
  ])
}
