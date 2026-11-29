/**
 * Ambiance sonore 100 % synthétisée (Web Audio) : aucun fichier audio, donc aucun droit à gérer.
 * - nappe électronique (accords lents) + arpège discret avec écho
 * - bruit de pluie et grondement urbain
 * - petits sons d'interface
 * Coupé par défaut : le navigateur n'autorise le son qu'après une action du visiteur.
 */

type Sfx = 'blip' | 'open' | 'close' | 'mission' | 'success' | 'type' | 'error'

let ctx: AudioContext | null = null
let master: GainNode
let musicBus: GainNode
let enabled = false
let timers: number[] = []
let loops: AudioScheduledSourceNode[] = []

const NOTE = (m: number) => 440 * 2 ** ((m - 69) / 12)
// La mineur : Am9, Fmaj7, Dm9, Em7 (notes MIDI)
const CHORDS = [
  [45, 57, 60, 64, 71],
  [41, 57, 60, 64, 69],
  [38, 57, 60, 65, 69],
  [40, 55, 59, 62, 67],
]

function ensure() {
  if (ctx) return ctx
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = 0.8
  master.connect(ctx.destination)
  musicBus = ctx.createGain()
  musicBus.gain.value = 0.9
  musicBus.connect(master)
  return ctx
}

function noiseBuffer(c: AudioContext) {
  const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return buf
}

function startAmbient() {
  const c = ensure()
  const noise = noiseBuffer(c)

  // pluie : bruit blanc filtré dans les aigus
  const rain = c.createBufferSource()
  rain.buffer = noise
  rain.loop = true
  const hp = c.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 2600
  const rainGain = c.createGain()
  rainGain.gain.value = 0.018
  rain.connect(hp).connect(rainGain).connect(master)

  // grondement de la ville
  const hum = c.createBufferSource()
  hum.buffer = noise
  hum.loop = true
  hum.playbackRate.value = 0.5
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 160
  const humGain = c.createGain()
  humGain.gain.value = 0.06
  hum.connect(lp).connect(humGain).connect(master)

  rain.start()
  hum.start()
  loops.push(rain, hum)

  // écho partagé par l'arpège
  const delay = c.createDelay()
  delay.delayTime.value = 0.375
  const fb = c.createGain()
  fb.gain.value = 0.35
  const wet = c.createGain()
  wet.gain.value = 0.5
  delay.connect(fb).connect(delay)
  delay.connect(wet).connect(musicBus)

  let chord = 0
  const playChord = () => {
    const t = c.currentTime
    const notes = CHORDS[chord % CHORDS.length]
    const filter = c.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(500, t)
    filter.frequency.linearRampToValueAtTime(1100, t + 4)
    filter.frequency.linearRampToValueAtTime(500, t + 8)
    const g = c.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.03, t + 2)
    g.gain.setValueAtTime(0.03, t + 6)
    g.gain.linearRampToValueAtTime(0, t + 8.4)
    filter.connect(g).connect(musicBus)
    notes.forEach((n, i) => {
      for (const detune of [-7, 7]) {
        const o = c.createOscillator()
        o.type = i === 0 ? 'triangle' : 'sawtooth'
        o.frequency.value = NOTE(n)
        o.detune.value = detune
        o.connect(filter)
        o.start(t)
        o.stop(t + 8.5)
      }
    })
    chord++
  }

  let step = 0
  const arp = () => {
    const t = c.currentTime
    const notes = CHORDS[(chord - 1 + CHORDS.length) % CHORDS.length].slice(1)
    if (step % 8 === 3 || step % 8 === 7) {
      step++
      return // silences pour laisser respirer
    }
    const o = c.createOscillator()
    o.type = 'square'
    o.frequency.value = NOTE(notes[step % notes.length] + 12)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.012, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22)
    const f = c.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 1800
    o.connect(f).connect(g)
    g.connect(musicBus)
    g.connect(delay)
    o.start(t)
    o.stop(t + 0.25)
    step++
  }

  playChord()
  timers.push(window.setInterval(playChord, 8000), window.setInterval(arp, 250))
}

function stopAmbient() {
  timers.forEach(clearInterval)
  timers = []
  loops.forEach((l) => {
    try {
      l.stop()
    } catch {
      /* déjà arrêté */
    }
  })
  loops = []
}

export function setAudioEnabled(on: boolean) {
  if (on === enabled) return
  enabled = on
  if (on) {
    const c = ensure()
    void c.resume()
    startAmbient()
  } else {
    stopAmbient()
    void ctx?.suspend()
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number) {
  const c = ctx!
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(vol, start + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  o.connect(g).connect(master)
  o.start(start)
  o.stop(start + dur + 0.02)
}

export function sfx(kind: Sfx) {
  if (!enabled || !ctx) return
  const t = ctx.currentTime
  switch (kind) {
    case 'blip':
      tone(880, t, 0.08, 'square', 0.03)
      break
    case 'type':
      tone(1200 + Math.random() * 200, t, 0.03, 'square', 0.008)
      break
    case 'open':
      tone(520, t, 0.08, 'triangle', 0.05)
      tone(780, t + 0.06, 0.1, 'triangle', 0.05)
      break
    case 'close':
      tone(660, t, 0.07, 'triangle', 0.04)
      tone(440, t + 0.05, 0.09, 'triangle', 0.04)
      break
    case 'error':
      tone(180, t, 0.15, 'square', 0.03)
      break
    case 'mission':
      ;[0, 4, 7, 12].forEach((s, i) => tone(NOTE(72 + s), t + i * 0.07, 0.18, 'square', 0.03))
      break
    case 'success':
      ;[0, 7, 12, 16, 19].forEach((s, i) => tone(NOTE(67 + s), t + i * 0.08, 0.3, 'triangle', 0.05))
      break
  }
}
