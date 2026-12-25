import { describe, expect, it, vi } from 'vitest';
import { WebAudioNotePlayer } from './audio';
import { getFrequency, getPitchForKey, KEY_PITCHES } from './pitch';
import { FakeAudioContext } from './test/fake-audio-context';

const VOICE_GAIN = 1 / KEY_PITCHES.length;

function pitch(key: string) {
  const match = getPitchForKey(key);
  if (!match) throw new Error(`Missing test pitch: ${key}`);
  return match;
}

describe('WebAudioNotePlayer', () => {
  it('creates one lazy context and one persistent voice per mapped key', () => {
    const context = new FakeAudioContext();
    const contextFactory = vi.fn(() => context.asAudioContext());
    const player = new WebAudioNotePlayer(contextFactory);

    player.noteOff(pitch('a'));
    expect(contextFactory).not.toHaveBeenCalled();

    player.noteOn(pitch('a'));
    player.noteOn(pitch('s'));
    player.noteOn(pitch('a'));

    expect(contextFactory).toHaveBeenCalledTimes(1);
    expect(context.createOscillator).toHaveBeenCalledTimes(2);
    expect(context.createGain).toHaveBeenCalledTimes(2);
    for (const [index, oscillator] of context.oscillators.entries()) {
      expect(oscillator.start).toHaveBeenCalledTimes(1);
      expect(oscillator.connect).toHaveBeenCalledWith(context.gains[index]);
      expect(context.gains[index].connect).toHaveBeenCalledWith(context.destination);
    }
  });

  it('sets the mapped frequency and attacks with the bounded voice gain', () => {
    const context = new FakeAudioContext();
    const player = new WebAudioNotePlayer(() => context.asAudioContext());

    player.noteOn(pitch('h'));

    expect(context.oscillators[0].frequency.setValueAtTime).toHaveBeenLastCalledWith(440, 10);
    expect(context.gains[0].gain.setValueAtTime).toHaveBeenLastCalledWith(0, 10);
    expect(context.gains[0].gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(
      VOICE_GAIN,
      10.01,
    );
    expect(context.resume).not.toHaveBeenCalled();
  });

  it('plays every mapped pitch simultaneously with full-scale headroom', () => {
    const context = new FakeAudioContext();
    const contextFactory = vi.fn(() => context.asAudioContext());
    const player = new WebAudioNotePlayer(contextFactory);

    for (const mappedPitch of KEY_PITCHES) player.noteOn(mappedPitch);

    expect(contextFactory).toHaveBeenCalledTimes(1);
    expect(context.oscillators).toHaveLength(KEY_PITCHES.length);
    expect(context.gains).toHaveLength(KEY_PITCHES.length);
    for (const [index, mappedPitch] of KEY_PITCHES.entries()) {
      expect(context.oscillators[index].frequency.setValueAtTime).toHaveBeenCalledWith(
        getFrequency(mappedPitch),
        10,
      );
      expect(context.gains[index].gain.linearRampToValueAtTime).toHaveBeenCalledWith(
        VOICE_GAIN,
        10.01,
      );
    }
    expect(VOICE_GAIN * KEY_PITCHES.length).toBe(1);
  });

  it('releases only the requested voice from its current gain', () => {
    const context = new FakeAudioContext();
    const player = new WebAudioNotePlayer(() => context.asAudioContext());
    player.noteOn(pitch('a'));
    player.noteOn(pitch('s'));
    player.noteOn(pitch('d'));
    for (const gain of context.gains) {
      gain.gain.cancelScheduledValues.mockClear();
      gain.gain.setValueAtTime.mockClear();
      gain.gain.linearRampToValueAtTime.mockClear();
    }

    player.noteOff(pitch('s'));

    expect(context.gains[1].gain.cancelScheduledValues).toHaveBeenLastCalledWith(10);
    expect(context.gains[1].gain.setValueAtTime).toHaveBeenLastCalledWith(VOICE_GAIN, 10);
    expect(context.gains[1].gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(0, 10.03);
    for (const index of [0, 2]) {
      expect(context.gains[index].gain.cancelScheduledValues).not.toHaveBeenCalled();
      expect(context.gains[index].gain.linearRampToValueAtTime).not.toHaveBeenCalled();
    }
  });

  it('retriggers a reused voice from its current gain without recreating it', () => {
    const context = new FakeAudioContext();
    const player = new WebAudioNotePlayer(() => context.asAudioContext());
    player.noteOn(pitch('a'));
    player.noteOff(pitch('a'));
    const gain = context.gains[0].gain;
    gain.value = VOICE_GAIN / 2;
    gain.cancelScheduledValues.mockClear();
    gain.setValueAtTime.mockClear();
    gain.linearRampToValueAtTime.mockClear();

    player.noteOn(pitch('a'));

    expect(context.createOscillator).toHaveBeenCalledTimes(1);
    expect(gain.cancelScheduledValues).toHaveBeenLastCalledWith(10);
    expect(gain.setValueAtTime).toHaveBeenLastCalledWith(VOICE_GAIN / 2, 10);
    expect(gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(VOICE_GAIN, 10.01);
  });

  it('schedules independent notes and retries a rejected audio resume', async () => {
    const context = new FakeAudioContext();
    context.state = 'suspended';
    context.resume.mockImplementationOnce(() => Promise.reject(new Error('Blocked')));
    const player = new WebAudioNotePlayer(() => context.asAudioContext());

    player.noteOn(pitch('a'));
    await Promise.resolve();
    player.noteOn(pitch('s'));

    expect(context.resume).toHaveBeenCalledTimes(2);
    expect(context.oscillators).toHaveLength(2);
    expect(context.oscillators[0].frequency.setValueAtTime).toHaveBeenCalledWith(
      getFrequency(pitch('a')),
      10,
    );
    expect(context.oscillators[1].frequency.setValueAtTime).toHaveBeenCalledWith(
      getFrequency(pitch('s')),
      10,
    );
  });
});
