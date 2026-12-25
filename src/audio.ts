import { getFrequency, KEY_PITCHES, type KeyPitch } from './pitch';

const ATTACK_SECONDS = 0.01;
const RELEASE_SECONDS = 0.03;
const VOICE_GAIN = 1 / KEY_PITCHES.length;

interface Voice {
  oscillator: OscillatorNode;
  gain: GainNode;
}

export interface NotePlayer {
  noteOn(pitch: KeyPitch): void;
  noteOff(pitch: KeyPitch): void;
}

export class WebAudioNotePlayer implements NotePlayer {
  private context?: AudioContext;
  private readonly voices = new Map<KeyPitch['key'], Voice>();

  constructor(
    private readonly contextFactory: () => AudioContext = () => new AudioContext(),
  ) {}

  noteOn(pitch: KeyPitch): void {
    const context = this.getContext();
    const { oscillator, gain } = this.getVoice(pitch, context);
    const now = context.currentTime;

    if (context.state === 'suspended') {
      // A later note retries when the browser rejects this resume attempt.
      void context.resume().catch(() => undefined);
    }

    oscillator.frequency.setValueAtTime(getFrequency(pitch), now);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(VOICE_GAIN, now + ATTACK_SECONDS);
  }

  noteOff(pitch: KeyPitch): void {
    const context = this.context;
    const voice = this.voices.get(pitch.key);
    if (!context || !voice) return;

    const { gain } = voice;
    const now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + RELEASE_SECONDS);
  }

  private getContext(): AudioContext {
    if (!this.context) this.context = this.contextFactory();
    return this.context;
  }

  private getVoice(pitch: KeyPitch, context: AudioContext): Voice {
    const existing = this.voices.get(pitch.key);
    if (existing) return existing;

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = 'sine';
    gain.gain.value = 0;
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();

    const voice = { oscillator, gain };
    this.voices.set(pitch.key, voice);
    return voice;
  }
}
