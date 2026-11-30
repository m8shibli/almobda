"""Calm cinematic piano + pad bed whose chords change on the scene cuts (10s -> 26s). Procedural, royalty-free."""
import numpy as np
from scipy import signal
import sfx
SR = sfx.SR
rng = np.random.default_rng(3)
M = lambda n: 440.0 * 2 ** ((n - 69) / 12)
# chord changes land on the main scene transitions of the unboxing
CHANGES = [(10.0, 'Dm', [50, 57, 62, 65, 69]), (12.17, 'Bb', [46, 58, 62, 65, 69]), (14.43, 'F', [53, 57, 60, 65, 69]),
           (17.8, 'Gm', [55, 58, 62, 67, 70]), (20.53, 'Bb', [46, 58, 62, 65, 70]), (22.93, 'A', [57, 61, 64, 69, 73]), (24.4, 'Dm', [50, 57, 62, 65, 69])]
CUTS = [10.17, 10.57, 12.17, 12.93, 13.9, 14.43, 15.07, 15.87, 16.23, 17.07, 17.4, 17.8, 19.53, 20.53, 21.17, 21.57, 22.27, 22.93, 23.33, 24.4, 25.53]


def piano(f, d=2.2, amp=1.0):
    n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for h, a in enumerate([1, .5, .28, .18, .1, .06], 1):
        y += a * np.sin(2 * np.pi * f * h * (1 + 0.0006 * h * h) * t) * np.exp(-t * (1.6 + 1.1 * h))
    y *= np.minimum(1, t / 0.004)
    return sfx.lp(y, 5000) * amp


def bell(f, d=2.6, amp=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dc) for r, a, dc in [(1, 1, 1.6), (2.76, .35, 2.6), (5.4, .12, 4.5)])
    return y * np.minimum(1, t / 0.003) * amp


def pad(freqs, d):
    n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f in freqs:
        for det in (-0.004, 0, 0.004):
            y += signal.sawtooth(2 * np.pi * f * (1 + det) * t) / 3
    y = sfx.lp(y, 900, 2)
    return y * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t + rng.random() * 6))


def bed(total, start, end, fade_in=1.2, fade_out=1.8, gain=1.0):
    n = int(total * SR); L = np.zeros((n, 2)); dur = end - start
    bounds = [c[0] for c in CHANGES] + [end + 1.0]
    def add(y, t0, pan=0.0):
        s = int(t0 * SR)
        if s < 0 or s >= n: return
        y = y[:n - s]; L[s:s + len(y)] += sfx.stereo(y, pan)
    for i, (t0, _, notes) in enumerate(CHANGES):
        t1 = min(bounds[i + 1], end + 0.5); seg = t1 - t0 + 1.2
        p = pad([M(x) for x in notes[1:4]], seg) * 0.20
        e = np.minimum(1, np.arange(len(p)) / SR / 0.9) * np.minimum(1, (len(p) / SR - np.arange(len(p)) / SR) / 1.2)
        add(p * e, t0)
        add(piano(M(notes[0] - 12), 3.0, 0.75), t0, -.2)           # soft bass root
        step = 0.43; k = 0; tt = t0 + 0.05
        arp = [1, 2, 3, 4, 3, 2, 3, 4, 2, 3]                        # gentle rolling arpeggio
        while tt < t1:
            f = M(notes[arp[k % len(arp)]] + (12 if k % 5 == 3 else 0))
            add(piano(f, 2.2, 0.30 * (0.8 + 0.2 * rng.random())), tt, rng.uniform(-.4, .4)); k += 1; tt += step
    for c in CUTS:                                                  # soft chime on every cut, following the current chord
        if not start <= c <= end - 0.4: continue
        notes = [x for x in CHANGES if x[0] <= c][-1][2]
        add(bell(M(notes[3] + 12), 2.4, 0.07), c + 0.02, rng.uniform(-.5, .5))
    for t0, _, _ in CHANGES[1:]:                                    # slightly bigger swell at the chord changes
        add(sfx.whoosh(dur=0.9, vol=0.12) if False else np.zeros(10), t0)
    a = sfx.reverb(L, wet=0.35, length=2.4)[:n]
    s0, s1 = int(start * SR), int(end * SR)
    env = np.zeros(n); env[s0:s1] = 1
    fi, fo = int(fade_in * SR), int(fade_out * SR)
    env[s0:s0 + fi] = np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
    env[s1 - fo:s1] = np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    a = a * env[:, None]
    return a / (np.max(np.abs(a)) + 1e-9) * 0.9 * gain
