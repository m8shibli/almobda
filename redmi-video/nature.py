"""Soft nature ambience (wind, birds, stream, faint airy drone) - no drums, no instruments.
Generated procedurally, so it is royalty-free."""
import numpy as np
from scipy import signal
import sfx
SR = sfx.SR


def _lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def _bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)


def _slow_noise(n, rate, rng):
    """smooth random curve in 0..1"""
    k = max(2, int(n / SR * rate) + 2)
    v = rng.random(k)
    x = np.interp(np.linspace(0, k - 1, n), np.arange(k), v)
    return x


def ambience(dur, seed=7):
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    # wind: low-passed noise with slow gusting
    w = _bp(rng.standard_normal(n), 120, 900) * (0.35 + 0.65 * _slow_noise(n, 0.25, rng))
    w2 = _bp(rng.standard_normal(n), 900, 2600) * (0.1 + 0.9 * _slow_noise(n, 0.35, rng) ** 2) * 0.35
    wind = (w + w2) * 0.9
    # stream: band noise with fast random shimmer + faint bubbles
    s = _bp(rng.standard_normal(n), 1800, 7000) * (0.5 + 0.5 * _slow_noise(n, 14, rng))
    s += _bp(rng.standard_normal(n), 400, 1200) * (0.3 + 0.7 * _slow_noise(n, 7, rng)) * 0.6
    stream = s * 0.22
    # airy drone: D / A / F# soft sines, slow swell
    t = np.arange(n) / SR
    drone = np.zeros(n)
    for f, a in [(73.4, 1.0), (110.0, .7), (146.8, .5), (185.0, .25), (220.0, .3)]:
        drone += a * np.sin(2 * np.pi * f * t + rng.random() * 6) * (0.75 + 0.25 * np.sin(2 * np.pi * (0.07 + rng.random() * .05) * t + rng.random() * 6))
    drone = _lp(drone, 700) * 0.10
    L = wind * 0.5 + stream + drone
    R = wind * 0.5 + np.roll(stream, 211) + drone
    amb = np.stack([L, R], 1)
    # birds: short FM chirps in phrases, spread over the stereo field
    birds = np.zeros((n, 2))
    pos = 0.6
    while pos < dur - 0.8:
        f0 = rng.uniform(2400, 4600); pan = rng.uniform(-.8, .8); nch = rng.integers(2, 6); vol = rng.uniform(.25, .6)
        tt = pos
        for k in range(nch):
            d = rng.uniform(.06, .13); m = int(d * SR); x = np.arange(m) / SR
            fi = f0 * (1 + 0.35 * np.sin(np.pi * x / d) * (1 if k % 2 else -1)) + 600 * x / d
            ph = 2 * np.pi * np.cumsum(fi) / SR
            ch = np.sin(ph) * np.sin(np.pi * x / d) ** 1.5
            ch += 0.25 * np.sin(2 * ph) * np.sin(np.pi * x / d) ** 1.5
            s0 = int(tt * SR)
            if s0 + m < n:
                birds[s0:s0 + m] += sfx.stereo(ch * vol * .18, pan)
            tt += d + rng.uniform(.03, .08)
        pos += rng.uniform(1.4, 3.6)
    # distant dove-like coo (low, slow two-tone) once or twice
    for c in (dur * 0.35, dur * 0.8):
        for k, (f, d) in enumerate([(420, .35), (380, .55)]):
            m = int(d * SR); x = np.arange(m) / SR
            coo = np.sin(2 * np.pi * f * x + 3 * np.sin(2 * np.pi * 5 * x)) * np.sin(np.pi * x / d) ** 2
            s0 = int((c + k * .42) * SR)
            if s0 + m < n: birds[s0:s0 + m] += sfx.stereo(coo * .07, -.4)
    mix = amb + birds
    mix = sfx.reverb(mix, wet=0.22, length=2.2)[:n]
    return mix


def bed(total, start, end, fade_in=1.6, fade_out=2.0, gain=1.0):
    """full-length stereo array (total seconds) with the ambience only between start..end"""
    n = int(total * SR)
    out = np.zeros((n, 2))
    a = ambience(end - start)
    m = len(a)
    e = np.ones(m)
    fi, fo = int(fade_in * SR), int(fade_out * SR)
    e[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
    e[-fo:] = np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    a = a * e[:, None]
    a = a / (np.max(np.abs(a)) + 1e-9) * 0.9 * gain
    s = int(start * SR)
    out[s:s + m] = a[:n - s]
    return out
