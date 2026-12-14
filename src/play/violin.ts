/** One shared audio context, made on the first sound (browsers only allow it after a tap or key). */
let context: AudioContext | undefined
export function audio(): AudioContext {
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

/**
 * A bowed-string note: a sawtooth (the bow's stick-slip buzz) softened by a
 * low-pass filter and a body resonance, with a gentle swell and a little vibrato.
 * The vibrato is the same for every player, so only the pitch tells them apart.
 */
export function playNote(ctx: AudioContext, frequency: number, start: number, duration: number) {
  const osc = ctx.createOscillator()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(frequency, start)

  // Vibrato: a slow wobble of a few cents, easing in after the attack.
  const wobble = ctx.createOscillator()
  wobble.frequency.value = 5.5
  const depth = ctx.createGain()
  depth.gain.setValueAtTime(0, start)
  depth.gain.linearRampToValueAtTime(frequency * 0.0025, start + 0.35)
  wobble.connect(depth).connect(osc.frequency)

  const tone = ctx.createBiquadFilter()
  tone.type = 'lowpass'
  tone.frequency.value = Math.min(6000, frequency * 6)
  tone.Q.value = 0.7
  const body = ctx.createBiquadFilter()
  body.type = 'peaking'
  body.frequency.value = 2800
  body.gain.value = 4

  const amp = ctx.createGain()
  amp.gain.setValueAtTime(0, start)
  amp.gain.linearRampToValueAtTime(0.16, start + 0.09)
  amp.gain.setValueAtTime(0.16, start + duration - 0.15)
  amp.gain.linearRampToValueAtTime(0, start + duration)

  osc.connect(tone).connect(body).connect(amp).connect(ctx.destination)
  osc.start(start)
  wobble.start(start)
  osc.stop(start + duration + 0.05)
  wobble.stop(start + duration + 0.05)
}
