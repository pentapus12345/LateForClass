"""Build a single MP3 sound bank from the CC0 files listed in assets/audio/README.md."""
from array import array
from math import sqrt
from pathlib import Path
from subprocess import check_output, run

AUDIO = Path(__file__).resolve().parents[1] / 'assets/audio'
RATE = 32000
SLOT = 18432  # 16 MP3 frames at 32 kHz. Keep in sync with SchoolAudio.
SAMPLES = [
    # Source, slots per sound, low pass (Hz), target RMS over 0.3 seconds
    ('footstep_concrete', 1, 6800, .094),
    ('footstep_wood', 1, 6000, .091),
    ('footstep_carpet', 1, 3600, .061),
    ('footstep_grass', 1, 7500, .068),
    ('Corsica_S', 1, 7900, .074),
    ('door_open', 3, 7700, .134),
    ('book_flip', 1, 8800, .085),
    ('book_place', 1, 6800, .099),
    ('cloth_', 1, 5200, .065),
    ('creak_', 3, 4600, .073),
    ('door_close_', 3, 3900, .113),
    ('bird_', 4, 9000, .116),
    ('leaves_', 5, 3400, .14),
    ('voices_', 5, 3100, .20),
    ('whisper_', 4, 5300, .143),
    ('chalk_', 3, 7300, .118),
    ('chair_', 2, 3900, .090),
    ('cutlery_', 2, 6700, .080),
    ('clock_', 4, 6200, .107),
]


def prepare(path, slots, cutoff, target):
    high = 1400 if path.name.startswith('bird_') else 90
    raw = check_output(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE),
                        '-af', f'highpass=f={high},lowpass=f={cutoff}', '-f', 'f32le', '-'])
    samples = array('f', raw)
    threshold = max(map(abs, samples)) * .035
    onset = next(i for i, s in enumerate(samples) if abs(s) > threshold)
    # Leave a short lead-in to protect transients. Silence between slots
    # absorbs MP3 pre-echo and the decoder's fractional sample boundaries.
    step = samples[max(0, onset - 128):][:slots * SLOT - 1024]
    # Wind, voices and distant birds enter and leave the mix gently.
    soft = path.name.startswith(('whisper_', 'voices_', 'leaves_', 'bird_'))
    attack, decay = (int(.26 * RATE), int(.43 * RATE)) if soft else (24, 1280)
    gain = min(.68 / max(map(abs, step)), target * sqrt(.3 * RATE / sum(s*s for s in step)))
    sound = array('f', [0]) * (slots * SLOT)
    for i, s in enumerate(step):
        sound[192 + i] = s * gain * min(1, i / attack, (len(step) - i) / decay)
    return sound


def main():
    bank = array('f')
    for prefix, slots, cutoff, rms in SAMPLES:
        paths = sorted((AUDIO / 'source').glob(prefix + '*'))
        print(prefix, len(bank) // SLOT, len(paths))
        for path in paths:
            bank.extend(prepare(path, slots, cutoff, rms))
    if len(bank) != 124 * SLOT:
        raise ValueError('Foley sources do not match the playback table')
    run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-',
         '-c:a', 'libmp3lame', '-q:a', '2', AUDIO / 'foley.mp3'], input=bank.tobytes(), check=True)


if __name__ == '__main__':
    main()
