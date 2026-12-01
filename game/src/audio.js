// Procedural WebAudio sounds: every blip, splash and jingle is synthesised here.
// No audio files are shipped; the garden hums from oscillators and filtered noise.
export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  /** Create the context on the first user gesture (browsers demand one). */
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.35;
    return this.muted;
  }

  tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol, freq, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(t0);
  }

  plant() { this.tone(320, 0.12, 'triangle', 0.5, 0, 520); this.noise(0.08, 0.15, 900); }
  water() { this.noise(0.35, 0.4, 1400); this.tone(620, 0.18, 'sine', 0.18, 0.05, 380); }
  harvest() {
    this.tone(523, 0.12, 'triangle', 0.5);
    this.tone(659, 0.12, 'triangle', 0.5, 0.09);
    this.tone(784, 0.2, 'triangle', 0.55, 0.18);
  }
  coin() { this.tone(988, 0.09, 'square', 0.22); this.tone(1319, 0.16, 'square', 0.2, 0.07); }
  pest() { this.tone(900, 0.1, 'sawtooth', 0.25, 0, 300); }
  error() { this.tone(180, 0.16, 'square', 0.25, 0, 120); }
  click() { this.tone(700, 0.05, 'triangle', 0.3); }
  rain() { this.noise(0.6, 0.12, 2200); }
  seasonJingle() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => this.tone(freq, 0.22, 'triangle', 0.45, i * 0.11));
  }
  gameOver() {
    const notes = [392, 330, 262, 196];
    notes.forEach((freq, i) => this.tone(freq, 0.3, 'triangle', 0.4, i * 0.16));
  }
}
