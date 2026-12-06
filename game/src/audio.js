// All sound is synthesised with WebAudio oscillators — no audio files, no network. The
// context is created lazily on the first user gesture, so the page never asks for audio
// before the player has clicked. Every effect is one short envelope: a blip, a chime, a
// clunk or a little rising arpeggio for the win.

export function createAudio() {
  let context = null;
  let enabled = true;

  function ensure() {
    if (context) return context;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
    return context;
  }

  /** Unlock audio from a user gesture; safe to call on every click. */
  function unlock() {
    const ctx = ensure();
    if (ctx && ctx.state === 'suspended') void ctx.resume();
  }

  function tone(freq, startAt, duration, type, volume) {
    const ctx = ensure();
    if (!ctx || !enabled) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = freq;
    gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(ctx.currentTime + startAt);
    oscillator.stop(ctx.currentTime + startAt + duration + 0.05);
  }

  function playClick() {
    tone(660, 0, 0.07, 'triangle', 0.12);
  }

  function playTalk() {
    tone(520, 0, 0.06, 'sine', 0.1);
    tone(780, 0.07, 0.08, 'sine', 0.08);
  }

  function playPickup() {
    tone(880, 0, 0.09, 'triangle', 0.14);
    tone(1318, 0.09, 0.14, 'triangle', 0.12);
  }

  function playUnlock() {
    tone(196, 0, 0.12, 'square', 0.08);
    tone(294, 0.1, 0.16, 'square', 0.08);
    tone(440, 0.22, 0.2, 'triangle', 0.1);
  }

  function playWrong() {
    tone(220, 0, 0.12, 'sawtooth', 0.05);
    tone(180, 0.1, 0.16, 'sawtooth', 0.05);
  }

  function playWin() {
    const notes = [523, 659, 784, 1046, 1318];
    notes.forEach((freq, i) => tone(freq, i * 0.12, 0.3, 'triangle', 0.14));
    tone(1568, 0.6, 0.5, 'sine', 0.1);
  }

  function setEnabled(value) {
    enabled = value;
  }

  return { unlock, playClick, playTalk, playPickup, playUnlock, playWrong, playWin, setEnabled };
}
