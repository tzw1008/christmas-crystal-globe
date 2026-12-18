// A 16-bar original music-box waltz. The transport follows the audio clock.
const bars = [
  [48, 55, 64, 79, 76, 74, 72, 76, 0],
  [43, 55, 62, 71, 74, 79, 83, 0, 81],
  [45, 52, 60, 81, 76, 72, 69, 72, 76],
  [40, 52, 59, 79, 0, 76, 74, 71, 0],
  [41, 48, 57, 72, 77, 81, 84, 81, 77],
  [48, 55, 64, 79, 76, 72, 67, 0, 72],
  [38, 50, 57, 74, 77, 81, 79, 77, 74],
  [43, 50, 59, 71, 0, 74, 79, 0, 0],
  [48, 55, 64, 84, 83, 79, 76, 79, 0],
  [47, 55, 62, 83, 81, 79, 74, 76, 79],
  [45, 52, 60, 81, 84, 88, 86, 84, 81],
  [40, 52, 59, 79, 0, 76, 71, 74, 0],
  [41, 48, 57, 77, 81, 84, 81, 0, 77],
  [48, 55, 64, 76, 79, 84, 79, 76, 0],
  [43, 50, 59, 74, 76, 77, 79, 74, 71],
  [48, 55, 64, 72, 0, 0, 0, 67, 0],
]
export class MusicBox {
  private ctx?: AudioContext
  private gain!: GainNode
  private next = 0
  private beat = 0
  private timer = 0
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
      this.next += i % 2 ? 0.331 : 0.351
    }
  }
  set(state: boolean) {
    if (state && !this.ctx) {
      if (!window.AudioContext) return
      const a = (this.ctx = new AudioContext())
      this.gain = a.createGain()
      this.gain.gain.value = 0
      const delay = a.createDelay(),
        echo = a.createGain()
      delay.delayTime.value = 0.287
      echo.gain.value = 0.147
      this.gain.connect(a.destination)
      this.gain.connect(delay).connect(echo).connect(a.destination)
      echo.connect(delay)
    }
    clearInterval(this.timer)
    this.enabled = state
    if (state) {
      void this.ctx!.resume()
      this.schedule()
      this.timer = window.setInterval(this.schedule, 110)
    }
    this.adjust(this.volume)
  }
  adjust(v: number) {
    this.volume = v
    if (this.ctx) this.gain.gain.setTargetAtTime(this.enabled ? v : 0, this.ctx.currentTime, 0.045)
  }
  chime(notes: number[], gap = 0.13) {
    if (!this.enabled) return
    notes.forEach((n, i) => this.note(n, this.ctx!.currentTime + gap * i, 0.064, 1.65))
  }
  pause(hidden: boolean) {
    if (hidden) void this.ctx?.suspend()
    else if (this.enabled) void this.ctx?.resume()
  }
  dispose() {
    clearInterval(this.timer)
    void this.ctx?.close()
  }
}
