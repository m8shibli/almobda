"""Audio mix for the phone-review edit: cleaned voice + procedural SFX + a ducked music bed.
Reuses the synth helpers in ../sana-video/sfx.py and adds water / fall / battery effects.
Usage: python3 audio.py <voice.wav (48k stereo)> <cues.json> <out.wav>
"""
import json, os, sys, wave
import numpy as np
from scipy import signal

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sana-video'))
import sfx
from sfx import SR, t_, env, bp, lp, hp, stereo, norm, sweep_filter

rng = np.random.default_rng(7)


def water_splash(dur=1.1, vol=1.0, **_):
    n = rng.standard_normal(int(dur * SR))
    body = sweep_filter(n, 5200, 700, q=0.9) * env(len(n), 0.004, dur, 5)
    sizzle = hp(n, 5000) * env(len(n), 0.002, dur * .6, 7) * .35
    bub = bubbles(dur=dur, vol=.8)[:, 0]
    m = norm(body + sizzle, .8) + bub[:len(n)] * .4
    return stereo(norm(m, .9) * vol)


def water_stream(dur=3.0, vol=1.0, **_):
    n = rng.standard_normal(int(dur * SR))
    x = bp(n, 900, 7000) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * t_(dur)))
    e = np.minimum(1, t_(dur) / .25) * np.minimum(1, (dur - t_(dur)) / .3)
    return stereo(norm(x * e, .5) * vol)


def bubbles(dur=1.5, vol=1.0, **_):
    out = np.zeros(int(dur * SR))
    for _i in range(int(dur * 14)):
        s = rng.uniform(0, dur - .12); d = rng.uniform(.04, .1)
        f0 = rng.uniform(500, 1400); t = t_(d)
        f = f0 * (1 + 2.2 * t / d)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / d * 5) * rng.uniform(.3, 1)
        i = int(s * SR); out[i:i + len(y)] += y
    return stereo(norm(out, .6) * vol, rng.uniform(-.4, .4))


def drip(vol=1.0, **_):
    d = .18; t = t_(d); f = 1500 * np.exp(-t * 9) + 400
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22)
    return stereo(y * .6 * vol)


def whistle_fall(dur=0.9, vol=1.0, **_):
    """air rush growing in pitch + intensity as the phone falls"""
    n = rng.standard_normal(int(dur * SR))
    x = sweep_filter(n, 350, 3800, q=1.6)
    e = (t_(dur) / dur) ** 1.6
    t = t_(dur)
    wh = np.sin(2 * np.pi * np.cumsum(600 + 1500 * (t / dur) ** 2) / SR) * .12
    return stereo(norm(x * e + wh * e, .85) * vol)


def hard_hit(vol=1.0, **_):
    """phone hitting concrete: low thud + plastic/metal crack"""
    t = t_(.6)
    thud = np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 14) + 45) / SR) * np.exp(-t * 9)
    n = rng.standard_normal(len(t))
    crack = hp(n, 2500) * np.exp(-t * 45) * .6
    rattle = bp(n, 900, 2600) * np.exp(-t * 18) * .35
    return stereo(norm(thud + crack + rattle, .95) * vol)


def bounce(vol=1.0, n=3, **_):
    out = np.zeros(int(.9 * SR)); amp = 1.0; t0 = 0.0; gap = .17
    for _i in range(n):
        h = hard_hit(vol=amp)[:, 0][:int(.25 * SR)]
        i = int(t0 * SR); out[i:i + len(h)] += h
        t0 += gap; gap *= .62; amp *= .5
    return stereo(norm(out, .7) * vol)


def charge(dur=1.0, vol=1.0, **_):
    """rising arpeggio, battery filling"""
    out = np.zeros(int((dur + .4) * SR)); steps = 8
    for k in range(steps):
        f = 392 * 2 ** (k / 6)
        s = k * dur / steps; d = .22; t = t_(d)
        y = (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 11)
        i = int(s * SR); out[i:i + len(y)] += y * (.5 + .5 * k / steps)
    return stereo(norm(out, .6) * vol)


def lock(vol=1.0, **_):
    """IP-rating badge: metallic stamp + click"""
    s = sfx.stamp()[:, 0]
    t = t_(.25); ping = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 28) * .4
    m = s[:len(t)] * .9 + ping
    return stereo(norm(m, .9) * vol)


def whoosh_b(dur=.5, vol=1.0, **_):
    return sfx.swoosh(dur=dur, vol=vol)


def read_wav(p):
    w = wave.open(p)
    assert w.getframerate() == SR and w.getsampwidth() == 2
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
    return a.reshape(-1, w.getnchannels()) if w.getnchannels() == 2 else np.stack([a, a], 1)


def main(voice_p, cue_p, out_p):
    voice = read_wav(voice_p); n = len(voice)
    data = json.load(open(cue_p))
    gen = {k: v for k, v in globals().items() if callable(v)}
    gen.update({k: v for k, v in vars(sfx).items() if callable(v) and k not in gen})
    fx = np.zeros((n + 5 * SR, 2))
    for c in data['cues']:
        c = dict(c); kind = c.pop('type'); t0 = c.pop('t')
        y = gen[kind](**c)
        s = max(0, int(t0 * SR)); fx[s:s + len(y)] += y[:len(fx) - s]
    fx = fx[:n]

    total = n / SR
    music = sfx.music(total)[:n]
    if len(music) < n:
        music = np.pad(music, ((0, n - len(music)), (0, 0)))
    env_ = np.abs(voice).mean(1)
    env_ = signal.sosfiltfilt(signal.butter(2, 4, fs=SR, output='sos'), env_)
    env_ = env_ / (env_.max() + 1e-9)
    duck = 1 - 0.65 * np.clip(env_ * 6, 0, 1)

    mix = voice * 1.0 + fx * 0.5 + music * (0.20 * duck)[:, None]
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.93
    with wave.open(out_p, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    print('wrote', out_p)


if __name__ == '__main__':
    main(*sys.argv[1:4])
