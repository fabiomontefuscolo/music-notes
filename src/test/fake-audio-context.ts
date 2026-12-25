import { vi } from 'vitest';

export class FakeAudioParam {
  setValueAtTime = vi.fn((value: number, _time: number) => {
    this.value = value;
  });

  linearRampToValueAtTime = vi.fn((value: number, _time: number) => {
    this.value = value;
  });

  cancelScheduledValues = vi.fn((_time: number) => undefined);

  constructor(public value: number) {}
}

export class FakeOscillatorNode {
  frequency = new FakeAudioParam(440);
  type: OscillatorType = 'sine';
  connect = vi.fn();
  start = vi.fn();
}

export class FakeGainNode {
  gain = new FakeAudioParam(1);
  connect = vi.fn();
}

export class FakeAudioContext {
  currentTime = 10;
  state: AudioContextState = 'running';
  destination = {} as AudioNode;
  oscillators: FakeOscillatorNode[] = [];
  gains: FakeGainNode[] = [];

  resume = vi.fn(() => {
    this.state = 'running';
    return Promise.resolve();
  });

  createOscillator = vi.fn(() => {
    const oscillator = new FakeOscillatorNode();
    this.oscillators.push(oscillator);
    return oscillator as unknown as OscillatorNode;
  });

  createGain = vi.fn(() => {
    const gain = new FakeGainNode();
    this.gains.push(gain);
    return gain as unknown as GainNode;
  });

  asAudioContext(): AudioContext {
    return this as unknown as AudioContext;
  }
}
