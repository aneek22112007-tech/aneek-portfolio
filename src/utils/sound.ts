class SoundEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private oscA: OscillatorNode | null = null
  private oscB: OscillatorNode | null = null
  private enabled = false

  public isEnabled(): boolean {
    return this.enabled
  }

  public toggle(): boolean {
    if (this.enabled) {
      this.stop()
      return false
    }
    this.start()
    return true
  }

  public start() {
    if (typeof window === 'undefined') return
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    if (!this.ctx) {
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }

    const now = this.ctx.currentTime
    const master = this.ctx.createGain()
    master.gain.setValueAtTime(0.0001, now)
    master.gain.exponentialRampToValueAtTime(0.035, now + 1.1)

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(240, now)

    const oscA = this.ctx.createOscillator()
    oscA.type = 'sine'
    oscA.frequency.setValueAtTime(65.41, now) // C2

    const oscB = this.ctx.createOscillator()
    oscB.type = 'triangle'
    oscB.frequency.setValueAtTime(98.0, now) // G2

    const gainB = this.ctx.createGain()
    gainB.gain.setValueAtTime(0.28, now)

    oscA.connect(filter)
    oscB.connect(gainB)
    gainB.connect(filter)
    filter.connect(master)
    master.connect(this.ctx.destination)

    oscA.start(now)
    oscB.start(now)

    this.master = master
    this.oscA = oscA
    this.oscB = oscB
    this.enabled = true
  }

  public stop() {
    if (!this.ctx || !this.master) {
      this.enabled = false
      return
    }
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now)
    this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35)

    const oscA = this.oscA
    const oscB = this.oscB
    window.setTimeout(() => {
      try {
        oscA?.stop()
        oscB?.stop()
        oscA?.disconnect()
        oscB?.disconnect()
      } catch {
        /* ignore */
      }
    }, 380)
    this.oscA = null
    this.oscB = null
    this.master = null
    this.enabled = false
  }

  public ping(freq = 540) {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.09)
    g.gain.setValueAtTime(0.025, now)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
    osc.connect(g)
    g.connect(this.ctx.destination)
    osc.start(now)
    osc.stop(now + 0.15)
  }
}

export const soundEngine = new SoundEngine()
