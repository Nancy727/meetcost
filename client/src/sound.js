// Small Web Audio sounds. No audio files are downloaded. The AudioContext is
// created only after the user turns sound on, so it starts without a warning.
let audioContext = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  try {
    if (!audioContext) audioContext = new AudioContextClass();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  } catch {
    return null;
  }
}

function tone(context, { frequency, endFrequency, type = 'sine', when = 0, duration, volume }) {
  const now = context.currentTime + when;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency) osc.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain).connect(context.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

// A soft metallic clink for a coin flip.
export function playClinkSound() {
  try {
    const context = getContext();
    if (!context) return;
    tone(context, { frequency: 2350, endFrequency: 2100, type: 'triangle', duration: 0.22, volume: 0.045 });
    tone(context, { frequency: 3560, type: 'sine', when: 0.015, duration: 0.18, volume: 0.025 });
  } catch {
    // Sound is a nice extra. It must never break the page.
  }
}

// Three gentle rising notes for a milestone or a saved meeting.
export function playChimeSound() {
  try {
    const context = getContext();
    if (!context) return;
    [
      [523.25, 0],
      [659.25, 0.1],
      [783.99, 0.2],
    ].forEach(([frequency, when]) => {
      tone(context, { frequency, type: 'sine', when, duration: 0.55, volume: 0.05 });
    });
  } catch {
    // Sound is a nice extra. It must never break the page.
  }
}

// A short bright pop when a meeting starts or saves.
export function playPopSound() {
  try {
    const context = getContext();
    if (!context) return;
    tone(context, { frequency: 620, endFrequency: 1040, type: 'sine', duration: 0.18, volume: 0.055 });
  } catch {
    // Sound is a nice extra. It must never break the page.
  }
}
