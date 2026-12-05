// Synthesized Web Audio API Christmas Music Box ("We Wish You a Merry Christmas" & "Jingle Bells")
// Requires no external audio files and starts cleanly on user gesture.

const NOTE_FREQ = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

const MELODY = [
  // We Wish You a Merry Christmas
  ['G4', 0.45], ['C5', 0.45], ['C5', 0.25], ['D5', 0.25], ['C5', 0.25], ['B4', 0.25],
  ['A4', 0.45], ['A4', 0.45], ['A4', 0.45],
  ['D5', 0.45], ['D5', 0.25], ['E5', 0.25], ['D5', 0.25], ['C5', 0.25],
  ['B4', 0.45], ['G4', 0.45], ['G4', 0.45],
  ['E5', 0.45], ['E5', 0.25], ['F5', 0.25], ['E5', 0.25], ['D5', 0.25],
  ['C5', 0.45], ['A4', 0.45], ['G4', 0.25], ['G4', 0.25],
  ['A4', 0.45], ['D5', 0.45], ['B4', 0.45], ['C5', 0.9],
  // Jingle Bells chorus
  ['E5', 0.35], ['E5', 0.35], ['E5', 0.7],
  ['E5', 0.35], ['E5', 0.35], ['E5', 0.7],
  ['E5', 0.35], ['G5', 0.35], ['C5', 0.45], ['D5', 0.25], ['E5', 1.1],
  ['F5', 0.35], ['F5', 0.35], ['F5', 0.45], ['F5', 0.25],
  ['F5', 0.35], ['E5', 0.35], ['E5', 0.35], ['E5', 0.25],
  ['E5', 0.35], ['D5', 0.35], ['D5', 0.35], ['E5', 0.35], ['D5', 0.65], ['G5', 0.85],
];

export class MusicBox {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timer = null;
    this.stepIndex = 0;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _playBellNote(freq, duration) {
    if (!this.ctx || !freq) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.6, duration * 2.2));

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.22;

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + Math.max(0.65, duration * 2.3));
    osc2.stop(now + Math.max(0.65, duration * 2.3));
  }

  _scheduleNext() {
    if (!this.isPlaying) return;
    const [note, dur] = MELODY[this.stepIndex];
    this._playBellNote(NOTE_FREQ[note], dur);
    this.stepIndex = (this.stepIndex + 1) % MELODY.length;
    this.timer = setTimeout(() => this._scheduleNext(), dur * 1000);
  }

  start() {
    if (this.isPlaying) return;
    this._ensureCtx();
    this.isPlaying = true;
    this._scheduleNext();
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }
}
