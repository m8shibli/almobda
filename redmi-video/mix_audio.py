"""Voice (cleaned) + SFX cues + calm music bed (10s -> 26s).  Usage: mix_audio.py voice.wav cues.json out.wav"""
import json, sys, wave
import numpy as np
from scipy import signal
import sfx, calm_music
SR = sfx.SR
MUSIC_START, MUSIC_END = 10.0, 26.0


def read_wav(p):
    w = wave.open(p); assert w.getframerate() == SR and w.getsampwidth() == 2
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
    return a.reshape(-1, w.getnchannels()) if w.getnchannels() == 2 else np.stack([a, a], 1)


def main(voice_p, cue_p, out_p):
    voice = read_wav(voice_p); n = len(voice)
    fx = np.zeros((n + 5 * SR, 2))
    for c in json.load(open(cue_p))['cues']:
        c = dict(c); kind = c.pop('type'); t0 = c.pop('t')
        y = getattr(sfx, kind)(**c); s = max(0, int(t0 * SR)); fx[s:s + len(y)] += y[:len(fx) - s]
    fx = fx[:n]
    bed = calm_music.bed(n / SR, MUSIC_START, MUSIC_END, fade_in=1.5, fade_out=1.8)[:n]
    mix = voice * 1.0 + fx * 0.38 + bed * 0.32
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.93
    with wave.open(out_p, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    print('wrote', out_p)


if __name__ == '__main__':
    main(*sys.argv[1:4])
