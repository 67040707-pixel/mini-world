let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  startOffset = 0,
  type: OscillatorType = 'sine',
  volume = 0.08,
  endFreq?: number,
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  const start = ctx.currentTime + startOffset;
  osc.frequency.setValueAtTime(frequency, start);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

export function playCorrectSound(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.14, 0, 'triangle', 0.09);
  playTone(659.25, 0.16, 0.08, 'triangle', 0.09);
  playTone(783.99, 0.25, 0.16, 'triangle', 0.09);
}

export function playWrongSound(muted: boolean): void {
  if (muted) return;
  playTone(220, 0.14, 0, 'sawtooth', 0.04, 150);
  playTone(170, 0.2, 0.09, 'sine', 0.07, 130);
}

export function playHintSound(muted: boolean): void {
  if (muted) return;
  playTone(740, 0.11, 0, 'sine', 0.06);
  playTone(987.77, 0.14, 0.06, 'sine', 0.05);
}

export function playMatchSound(muted: boolean): void {
  if (muted) return;
  playTone(587.33, 0.1, 0, 'triangle', 0.08);
  playTone(880, 0.18, 0.06, 'triangle', 0.07);
}

export function playAttackSound(muted: boolean): void {
  if (muted) return;
  playTone(320, 0.12, 0, 'sawtooth', 0.07, 90);
  playTone(660, 0.18, 0.04, 'triangle', 0.08, 1040);
}

export function playPlayerHurtSound(muted: boolean): void {
  if (muted) return;
  playTone(180, 0.22, 0, 'sawtooth', 0.06, 70);
}

export function playUnlockFanfare(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.14, 0, 'triangle', 0.09);
  playTone(659.25, 0.14, 0.09, 'triangle', 0.09);
  playTone(783.99, 0.16, 0.18, 'triangle', 0.09);
  playTone(1046.5, 0.45, 0.27, 'triangle', 0.1);
}

export function playTickSound(muted: boolean): void {
  if (muted) return;
  playTone(820, 0.04, 0, 'sine', 0.03);
}

export function speakEnglishWord(word: string, muted = false): void {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.92;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully skip speech synthesis if unsupported
  }
}
