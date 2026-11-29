import { useCallback, useEffect, useRef, useState } from 'react'

// Peaceful offline Web Audio API morning orchard birdsong & soft breeze synthesizer
export function useNatureAudio() {
  const [playing, setPlaying] = useState(false)
  const ctxRef = useRef<AudioContext | null>(null)
  const timerRef = useRef<number | null>(null)
  const gainRef = useRef<GainNode | null>(null)

  const stop = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {})
      ctxRef.current = null
    }
    gainRef.current = null
    setPlaying(false)
  }, [])

  const triggerChirp = useCallback((ctx: AudioContext, master: GainNode) => {
    const now = ctx.currentTime
    const notes = Math.random() > 0.45 ? 2 : 3
    const baseFreq = 2400 + Math.random() * 1400

    for (let i = 0; i < notes; i++) {
      const start = now + i * (0.11 + Math.random() * 0.06)
      const osc = ctx.createOscillator()
      const env = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(baseFreq, start)
      osc.frequency.exponentialRampToValueAtTime(baseFreq * (1.28 + Math.random() * 0.25), start + 0.055)
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, start + 0.11)

      env.gain.setValueAtTime(0.0001, start)
      env.gain.linearRampToValueAtTime(0.045, start + 0.025)
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.12)

      osc.connect(env)
      env.connect(master)
      osc.start(start)
      osc.stop(start + 0.13)
    }
  }, [])

  const toggle = useCallback(() => {
    if (playing) {
      stop()
      return
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new AudioCtx()
      const master = ctx.createGain()
      master.gain.value = 0.65
      master.connect(ctx.destination)

      // Soft warm orchard breeze (filtered pink-like noise)
      const bufferSize = ctx.sampleRate * 2
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const out = noiseBuffer.getChannelData(0)
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        out[i] = (lastOut + 0.02 * white) / 1.02
        lastOut = out[i]
        out[i] *= 0.18
      }
      const noise = ctx.createBufferSource()
      noise.buffer = noiseBuffer
      noise.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 380
      const breezeGain = ctx.createGain()
      breezeGain.gain.value = 0.18
      noise.connect(filter)
      filter.connect(breezeGain)
      breezeGain.connect(master)
      noise.start()

      ctxRef.current = ctx
      gainRef.current = master
      setPlaying(true)

      triggerChirp(ctx, master)
      timerRef.current = window.setInterval(() => {
        if (ctxRef.current && gainRef.current && Math.random() < 0.72) {
          triggerChirp(ctxRef.current, gainRef.current)
        }
      }, 2400)
    } catch {
      setPlaying(false)
    }
  }, [playing, stop, triggerChirp])

  useEffect(() => () => stop(), [stop])

  return { playing, toggle, stop }
}
