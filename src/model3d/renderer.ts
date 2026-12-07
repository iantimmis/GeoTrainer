import { orbit, perspective, type Mat4 } from './mat4'
import type { Mesh } from './mesh'

/** One named piece of a model; pieces sharing an id are the same answer (left and right). */
export interface ModelPart {
  id: string
  mesh: Mesh
}

/** Where the camera sits: turned and tipped around the model, and how far back. */
export interface Camera {
  yaw: number
  pitch: number
  distance: number
  target: [number, number, number]
}

/** How to draw one part this frame. */
export interface PartStyle {
  color: [number, number, number]
  /** Below 1 the part is see-through and drawn after the solid ones. */
  alpha: number
  /** 0…1: a soft glow, for the part under the pointer or just named. */
  glow: number
}

const VERTEX = `#version 300 es
in vec3 aPos;
in vec3 aNormal;
in float aShade;
uniform mat4 uProj;
uniform mat4 uView;
out vec3 vNormal;
out vec3 vEye;
out float vShade;
void main() {
  vec4 eye = uView * vec4(aPos, 1.0);
  vEye = eye.xyz;
  vNormal = mat3(uView) * aNormal;
  vShade = aShade;
  gl_Position = uProj * eye;
}`

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vEye;
in float vShade;
uniform vec3 uColor;
uniform float uAlpha;
uniform float uGlow;
out vec4 outColor;
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(-vEye);
  if (!gl_FrontFacing) n = -n;
  // A soft key light from the upper left, a cool fill from below, and a rim of light.
  vec3 key = normalize(vec3(-0.45, 0.65, 0.6));
  float wrap = max((dot(n, key) + 0.35) / 1.35, 0.0);
  float fill = max(dot(n, normalize(vec3(0.5, -0.6, 0.4))), 0.0) * 0.18;
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.6);
  float spec = pow(max(dot(n, normalize(key + v)), 0.0), 36.0) * 0.12;
  vec3 base = uColor * vShade;
  vec3 c = base * (0.32 + 0.78 * wrap + fill) + spec + rim * mix(uColor, vec3(1.0), 0.35) * 0.35;
  c += uGlow * mix(uColor, vec3(1.0), 0.5) * 0.35;
  float a = uAlpha < 1.0 ? uAlpha + rim * 0.45 * (1.0 - uAlpha) : 1.0;
  outColor = vec4(c, a);
}`

const PICK_FRAGMENT = `#version 300 es
precision highp float;
uniform vec3 uColor;
out vec4 outColor;
void main() { outColor = vec4(uColor, 1.0); }`

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, 'aPos')
  gl.bindAttribLocation(program, 1, 'aNormal')
  gl.bindAttribLocation(program, 2, 'aShade')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link')
  return program
}

interface Uploaded {
  id: string
  vao: WebGLVertexArrayObject
  count: number
}

/** Draws a model of named parts with WebGL 2, and says which part is under a point. */
export class Renderer {
  private gl: WebGL2RenderingContext
  private shaded: WebGLProgram
  private flat: WebGLProgram
  private parts: Uploaded[] = []
  private buffers: WebGLBuffer[] = []
  private pickTarget?: {
    fb: WebGLFramebuffer
    color: WebGLRenderbuffer
    depth: WebGLRenderbuffer
    w: number
    h: number
  }

  private canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false })
    if (!gl) throw new Error('WebGL 2 is not available')
    this.gl = gl
    this.shaded = compile(gl, VERTEX, FRAGMENT)
    this.flat = compile(gl, VERTEX, PICK_FRAGMENT)
  }

  setParts(parts: ModelPart[]) {
    const gl = this.gl
    this.parts = parts.map(({ id, mesh }) => {
      const vao = gl.createVertexArray()!
      gl.bindVertexArray(vao)
      for (const [loc, data, size] of [
        [0, mesh.positions, 3],
        [1, mesh.normals, 3],
        [2, mesh.shade, 1],
      ] as const) {
        const buf = gl.createBuffer()!
        this.buffers.push(buf)
        gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
      }
      const ibuf = gl.createBuffer()!
      this.buffers.push(ibuf)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW)
      gl.bindVertexArray(null)
      return { id, vao, count: mesh.indices.length }
    })
  }

  private matrices(camera: Camera, w: number, h: number): [Mat4, Mat4] {
    // On a tall, narrow screen, step back so the model still fits across.
    const fit = Math.max(1, 0.85 / (w / h))
    return [
      perspective((32 * Math.PI) / 180, w / h, 0.1, 50),
      orbit(camera.yaw, camera.pitch, camera.distance * fit, camera.target),
    ]
  }

  /** Draws every part that has a style over `background`; parts without one are hidden. */
  draw(camera: Camera, styles: Map<string, PartStyle>, background: [number, number, number]) {
    const gl = this.gl
    const { width: w, height: h } = this.canvas
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h)
    gl.clearColor(...background, 1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST)
    gl.useProgram(this.shaded)
    const [proj, view] = this.matrices(camera, w, h)
    const u = (name: string) => gl.getUniformLocation(this.shaded, name)
    gl.uniformMatrix4fv(u('uProj'), false, proj)
    gl.uniformMatrix4fv(u('uView'), false, view)
    const solid = this.parts.filter((p) => (styles.get(p.id)?.alpha ?? 0) >= 1)
    const clear = this.parts.filter((p) => {
      const a = styles.get(p.id)?.alpha ?? 0
      return a > 0 && a < 1
    })
    const one = (p: Uploaded) => {
      const s = styles.get(p.id)!
      gl.uniform3fv(u('uColor'), s.color)
      gl.uniform1f(u('uAlpha'), s.alpha)
      gl.uniform1f(u('uGlow'), s.glow)
      gl.bindVertexArray(p.vao)
      gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_INT, 0)
    }
    gl.disable(gl.BLEND)
    gl.depthMask(true)
    gl.disable(gl.CULL_FACE)
    solid.forEach(one)
    // See-through parts: only their near faces, blended over what is already drawn.
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(false)
    gl.enable(gl.CULL_FACE)
    clear.forEach(one)
    gl.disable(gl.CULL_FACE)
    gl.depthMask(true)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(null)
  }

  /**
   * The part under the canvas pixel (x, y), trying each group of ids in turn, so
   * parts seen through a see-through one win over it.
   */
  pick(camera: Camera, x: number, y: number, groups: string[][]): string | undefined {
    const gl = this.gl
    const { width: w, height: h } = this.canvas
    if (!this.pickTarget || this.pickTarget.w !== w || this.pickTarget.h !== h) {
      if (this.pickTarget) {
        gl.deleteFramebuffer(this.pickTarget.fb)
        gl.deleteRenderbuffer(this.pickTarget.color)
        gl.deleteRenderbuffer(this.pickTarget.depth)
      }
      const fb = gl.createFramebuffer()!
      const color = gl.createRenderbuffer()!
      const depth = gl.createRenderbuffer()!
      gl.bindRenderbuffer(gl.RENDERBUFFER, color)
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, h)
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h)
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
      this.pickTarget = { fb, color, depth, w, h }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.pickTarget.fb)
    gl.viewport(0, 0, w, h)
    gl.useProgram(this.flat)
    gl.enable(gl.DEPTH_TEST)
    gl.disable(gl.CULL_FACE)
    gl.disable(gl.BLEND)
    const [proj, view] = this.matrices(camera, w, h)
    gl.uniformMatrix4fv(gl.getUniformLocation(this.flat, 'uProj'), false, proj)
    gl.uniformMatrix4fv(gl.getUniformLocation(this.flat, 'uView'), false, view)
    const uColor = gl.getUniformLocation(this.flat, 'uColor')
    const pixel = new Uint8Array(4)
    let found: string | undefined
    for (const group of groups) {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const ids = this.parts.filter((p) => group.includes(p.id))
      ids.forEach((p, i) => {
        const n = i + 1
        gl.uniform3f(uColor, (n & 255) / 255, ((n >> 8) & 255) / 255, 0)
        gl.bindVertexArray(p.vao)
        gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_INT, 0)
      })
      gl.readPixels(Math.round(x), Math.round(h - y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      const n = pixel[0] + (pixel[1] << 8)
      if (n > 0) {
        found = ids[n - 1].id
        break
      }
    }
    gl.bindVertexArray(null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return found
  }

  dispose() {
    const gl = this.gl
    this.buffers.forEach((b) => gl.deleteBuffer(b))
    this.parts.forEach((p) => gl.deleteVertexArray(p.vao))
    if (this.pickTarget) gl.deleteFramebuffer(this.pickTarget.fb)
    gl.deleteProgram(this.shaded)
    gl.deleteProgram(this.flat)
  }
}
