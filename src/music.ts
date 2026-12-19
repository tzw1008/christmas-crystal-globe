// We Wish You a Merry Christmas. Traditional tune in C, newly arranged for
// comb tines and quiet broken chords. Each bar has six eighth-note slots.
const bars = [
  [48, 55, 64, 72, 0, 72, 74, 72, 71],
  [41, 53, 60, 69, 0, 69, 0, 69, 0],
  [50, 57, 65, 74, 0, 74, 76, 74, 72],
  [43, 55, 62, 71, 0, 67, 0, 67, 0],
  [48, 55, 64, 76, 0, 76, 77, 76, 74],
  [45, 52, 60, 72, 0, 69, 0, 67, 67],
  [43, 50, 59, 69, 0, 74, 0, 71, 0],
  [48, 55, 64, 72, 0, 0, 0, 67, 0],
  [48, 55, 64, 72, 0, 72, 0, 72, 0],
  [43, 55, 62, 71, 0, 0, 0, 71, 0],
  [45, 52, 60, 72, 0, 71, 0, 69, 0],
  [40, 52, 59, 67, 0, 0, 0, 74, 0],
  [48, 55, 64, 76, 0, 74, 0, 72, 0],
  [41, 53, 60, 67, 0, 0, 0, 67, 67],
  [43, 50, 59, 69, 0, 74, 0, 71, 0],
  [48, 55, 64, 72, 0, 0, 0, 67, 0],
]
type Recording = { element: HTMLAudioElement; mix: GainNode; home: boolean; failed: boolean }

export class MusicBox {
  private ctx?: AudioContext
  private gain!: GainNode
  private master!: GainNode
  private recordings: Recording[] = []
  private active?: Recording
  private fadeTimer = 0
  private connectMusic(a: AudioContext) {
    for (const id of ['family-track', 'cabin-track']) {
      const element = document.querySelector<HTMLAudioElement>('#' + id)
      if (!element) continue
      const mix = a.createGain()
      mix.gain.value = 0
      a.createMediaElementSource(element).connect(mix).connect(this.master)
      const recording = { element, mix, home: id === 'cabin-track', failed: false }
      element.onerror = () => this.rejectRecording(recording)
      this.recordings.push(recording)
    }
  }
  private rejectRecording(track: Recording) {
    track.failed = true
    track.element.pause()
    if (this.active === track) this.startTune()
  }
  private stopTracks() {
    clearTimeout(this.fadeTimer)
    this.active = undefined
    for (const { element, mix } of this.recordings) {
      element.pause()
      mix.gain.cancelScheduledValues(0)
      mix.gain.value = 0
    }
  }
  private startTune(crossing = 0) {
    const a = this.ctx
    if (!this.enabled || !a || a.state === 'closed' || document.hidden) return
    const available = (home: boolean) => this.recordings.find((r) => r.home === home && !r.failed)
    const next = (this.cabin && available(true)) || available(false)
    if (!next) {
      this.stopTracks()
      if (!this.timer) {
        this.schedule()
        this.timer = window.setInterval(this.schedule, 110)
      }
      return
    }
    if (next === this.active && !next.element.paused) return
    clearInterval(this.timer)
    this.timer = 0
    clearTimeout(this.fadeTimer)
    const previous = this.active
    this.active = next
    // Start inside the door click gesture, then fade across the threshold.
    // Keep the outgoing position so it can resume on the return trip.
    void next.element.play().catch(() => {
      if (this.active === next && this.enabled && !document.hidden) this.rejectRecording(next)
    })
    const fade = previous ? Math.min(1.34, crossing * 0.65) : 0.18
    const now = a.currentTime
    const start = now + Math.max(0, crossing * (this.cabin ? 0.66 : 0.34) - fade / 2)
    for (const track of this.recordings) {
      const level = track.mix.gain,
        value = level.value
      level.cancelScheduledValues(now)
      level.setValueAtTime(value, now)
      level.setValueAtTime(value, start)
      level.linearRampToValueAtTime(track === next ? 0.72 : 0, start + fade)
    }
    if (previous && previous !== next) {
      this.fadeTimer = window.setTimeout(() => previous.element.pause(), 1000 * (start - now + fade) + 45)
    }
  }
  private next = 0
  private beat = 0
  private timer = 0
  private wind?: GainNode
  private fire?: GainNode
  private cabin = false
  private ambience(a: AudioContext) {
    const make = (flame: boolean) => {
      const noise = a.createBuffer(1, a.sampleRate * 7, a.sampleRate)
      const samples = noise.getChannelData(0)
      let pop = 0
      for (let i = 0; i < samples.length; i++) {
        if (Math.random() < 0.000087) pop = Math.random() * 0.97
        pop *= 0.995
        samples[i] =
          (Math.random() * 2 - 1) *
          (flame ? 0.036 + pop : 0.54 + 0.21 * Math.sin((2 * Math.PI * i) / samples.length))
      }
      const src = a.createBufferSource(),
        filter = a.createBiquadFilter(),
        level = a.createGain()
      src.buffer = noise
      src.loop = true
      filter.type = 'lowpass'
      filter.frequency.value = flame ? 1480 : 330
      level.gain.value = 0
      src.connect(filter).connect(level).connect(this.gain)
      src.start()
      return level
    }
    this.wind = make(false)
    this.fire = make(true)
  }
  environment(where: 'desk' | 'snow' | 'home', crossing = 0) {
    const wasHome = this.cabin
    this.cabin = where === 'home'
    if (!this.ctx) return
    const a = this.ctx
    this.wind?.gain.setTargetAtTime(where === 'snow' ? 0.081 : 0, a.currentTime, 0.51)
    this.fire?.gain.setTargetAtTime(where === 'home' ? 0.18 : 0, a.currentTime, 0.53)
    if (this.cabin && !wasHome && this.enabled) {
      const hinge = a.createOscillator(),
        g = a.createGain()
      hinge.frequency.setValueAtTime(196, a.currentTime)
      hinge.frequency.exponentialRampToValueAtTime(96, a.currentTime + 0.37)
      g.gain.setValueAtTime(0.001, a.currentTime)
      g.gain.linearRampToValueAtTime(0.027, a.currentTime + 0.075)
      g.gain.exponentialRampToValueAtTime(0.00001, a.currentTime + 0.426)
      hinge.connect(g).connect(this.gain)
      hinge.start()
      hinge.stop(a.currentTime + 0.45)
    }
    if (wasHome !== this.cabin) this.startTune(crossing)
  }
  enabled = false
  volume = 0.43
  private note(n: number, start: number, strength: number, duration: number) {
    const a = this.ctx!
    for (const [ratio, level, len] of [
      [1, 1, 1],
      [2.003, 0.246, 0.54],
      [3.014, 0.091, 0.32],
      [5.41, 0.064, 0.13],
    ]) {
      const osc = a.createOscillator(),
        env = a.createGain()
      osc.frequency.value = 440 * Math.pow(2, (n - 69) / 12) * ratio
      env.gain.setValueAtTime(0.00001, start)
      env.gain.exponentialRampToValueAtTime(strength * level, start + 0.009)
      env.gain.exponentialRampToValueAtTime(0.00001, start + len * duration)
      osc.connect(env).connect(this.gain)
      osc.start(start)
      osc.stop(start + len * duration + 0.03)
    }
  }
  private schedule = () => {
    const now = this.ctx!.currentTime
    if (this.next < now) this.next = now + 0.04
    while (this.next < now + 0.34) {
      const i = this.beat % 6,
        b = bars[Math.floor(this.beat / 6) % bars.length],
        n = b[3 + i]
      if (i % 2 === 0) this.note(b[i / 2] + 12, this.next, 0.039, i ? 1.7 : 3.35)
      if (n) this.note(n, this.next + 0.023, i % 2 ? 0.056 : 0.084, 2.45)
      this.beat++
      this.next += i % 2 ? 0.277 : 0.297
    }
  }
  set(state: boolean) {
    if (state && !this.ctx) {
      if (!window.AudioContext) return
      const a = (this.ctx = new AudioContext())
      this.gain = a.createGain()
      this.ambience(a)
      this.note(67, a.currentTime + 0.042, 0.087, 2.1)
      this.next = a.currentTime + 0.616
      const delay = a.createDelay(),
        echo = a.createGain()
      delay.delayTime.value = 0.287
      echo.gain.value = 0.147
      this.master = a.createGain()
      this.master.gain.value = 0
      this.master.connect(a.destination)
      this.gain.gain.value = 1
      this.gain.connect(this.master)
      this.gain.connect(delay).connect(echo).connect(this.master)
      this.connectMusic(a)
      echo.connect(delay)
    }
    clearInterval(this.timer)
    this.timer = 0
    this.enabled = state
    if (state) {
      void this.ctx!.resume()
      this.startTune()
    } else this.stopTracks()
    this.adjust(this.volume)
  }
  adjust(v: number) {
    this.volume = v
    if (this.ctx) this.master.gain.setTargetAtTime(this.enabled ? v : 0, this.ctx.currentTime, 0.045)
  }
  chime(notes: number[], gap = 0.13) {
    if (!this.enabled) return
    notes.forEach((n, i) => this.note(n, this.ctx!.currentTime + gap * i, 0.064, 1.65))
  }
  pause(hidden: boolean) {
    if (hidden) {
      this.stopTracks()
      void this.ctx?.suspend()
    } else if (this.enabled) {
      void this.ctx?.resume()
      this.startTune()
    }
  }
  dispose() {
    this.enabled = false
    this.stopTracks()
    for (const { element } of this.recordings) {
      element.onerror = null
      element.removeAttribute('src')
      element.load()
    }
    this.recordings = []
    clearInterval(this.timer)
    void this.ctx?.close()
  }
}
