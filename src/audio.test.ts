import { describe, expect, it, vi } from 'vitest';
import { WebAudioNotePlayer } from './audio';
import { getPitchForKey } from './pitch';
import { FakeAudioContext } from './test/fake-audio-context';

function pitch(key: string) {
  const match = getPitchForKey(key);
  if (!match) throw new Error(`Missing test pitch: ${key}`);
  return match;
}

describe('WebAudioNotePlayer', () => {
  it('creates one persistent voice lazily', () => {
    const context = new FakeAudioContext();
    const contextFactory = vi.fn(() => context.asAudioContext());
    const player = new WebAudioNotePlayer(contextFactory);

    player.noteOff();
    expect(contextFactory).not.toHaveBeenCalled();

    player.noteOn(pitch('a'));
    player.noteOn(pitch('s'));

    expect(contextFactory).toHaveBeenCalledTimes(1);
    expect(context.createOscillator).toHaveBeenCalledTimes(1);
    expect(context.createGain).toHaveBeenCalledTimes(1);
    expect(context.oscillator.start).toHaveBeenCalledTimes(1);
    expect(context.oscillator.connect).toHaveBeenCalledWith(context.gain);
    expect(context.gain.connect).toHaveBeenCalledWith(context.destination);
  });

  it('sets the mapped frequency and attacks with a gain ramp', () => {
    const context = new FakeAudioContext();
    const player = new WebAudioNotePlayer(() => context.asAudioContext());

    player.noteOn(pitch('h'));

    expect(context.oscillator.frequency.setValueAtTime).toHaveBeenLastCalledWith(440, 10);
    expect(context.gain.gain.setValueAtTime).toHaveBeenLastCalledWith(0, 10);
    expect(context.gain.gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(
      1,
      expect.any(Number),
    );
    expect(context.resume).not.toHaveBeenCalled();
  });

  it('releases the active voice with a gain ramp', () => {
    const context = new FakeAudioContext();
    const player = new WebAudioNotePlayer(() => context.asAudioContext());
    player.noteOn(pitch('h'));
    context.gain.gain.linearRampToValueAtTime.mockClear();

    player.noteOff();

    expect(context.gain.gain.cancelScheduledValues).toHaveBeenLastCalledWith(10);
    expect(context.gain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, expect.any(Number));
  });

  it('resumes suspended audio from the note-triggering gesture', () => {
    const context = new FakeAudioContext();
    context.state = 'suspended';
    const player = new WebAudioNotePlayer(() => context.asAudioContext());

    player.noteOn(pitch('h'));

    expect(context.resume).toHaveBeenCalledTimes(1);
    expect(context.oscillator.frequency.setValueAtTime).toHaveBeenLastCalledWith(440, 10);
  });

  it('handles a rejected resume and retries on a later note', async () => {
    const context = new FakeAudioContext();
    context.state = 'suspended';
    context.resume.mockImplementationOnce(() => Promise.reject(new Error('Blocked')));
    const player = new WebAudioNotePlayer(() => context.asAudioContext());

    player.noteOn(pitch('a'));
    await Promise.resolve();
    player.noteOn(pitch('s'));

    expect(context.resume).toHaveBeenCalledTimes(2);
    expect(context.oscillator.frequency.setValueAtTime).toHaveBeenLastCalledWith(
      440 * 2 ** ((62 - 69) / 12),
      10,
    );
  });
});
