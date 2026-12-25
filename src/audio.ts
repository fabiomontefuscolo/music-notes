import { getFrequency, type KeyPitch } from './pitch';

const ATTACK_SECONDS = 0.01;
const RELEASE_SECONDS = 0.03;

interface Voice {
  context: AudioContext;
  oscillator: OscillatorNode;
  gain: GainNode;
}

export interface NotePlayer {
  noteOn(pitch: KeyPitch): void;
  noteOff(): void;
}

export class WebAudioNotePlayer implements NotePlayer {
  private voice?: Voice;

  constructor(
    private readonly contextFactory: () => AudioContext = () => new AudioContext(),
  ) {}

  noteOn(pitch: KeyPitch): void {
    const voice = this.getVoice();
    const { context, oscillator, gain } = voice;
    const now = context.currentTime;

    if (context.state === 'suspended') {
      // A later note retries when the browser rejects this resume attempt.
      void context.resume().catch(() => undefined);
    }

    oscillator.frequency.setValueAtTime(getFrequency(pitch), now);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + ATTACK_SECONDS);
  }

  noteOff(): void {
    if (!this.voice) return;

    const { context, gain } = this.voice;
    const now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + RELEASE_SECONDS);
  }

  private getVoice(): Voice {
    if (this.voice) return this.voice;

    const context = this.contextFactory();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = 'sine';
    gain.gain.value = 0;
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();

    this.voice = { context, oscillator, gain };
    return this.voice;
  }
}
