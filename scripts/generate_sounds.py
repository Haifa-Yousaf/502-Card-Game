"""Generates the small sound-effect WAV files used by the app (no third-party assets needed).

Run:  python3 scripts/generate_sounds.py
"""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).resolve().parent.parent / "assets" / "sounds"
OUT.mkdir(parents=True, exist_ok=True)
random.seed(502)


def write(name, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    scale = 0.85 * 32767 / peak
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(s * scale)) for s in samples))


def tone(freq, dur, decay=6.0, harmonics=((1, 1.0),), start_vol=1.0):
    n = int(RATE * dur)
    out = []
    for i in range(n):
        t = i / RATE
        env = math.exp(-decay * t / dur) * min(1.0, i / (0.004 * RATE))
        v = sum(a * math.sin(2 * math.pi * freq * h * t) for h, a in harmonics)
        out.append(v * env * start_vol)
    return out


def noise(dur, lp=0.3, env_fn=None):
    n = int(RATE * dur)
    out, prev = [], 0.0
    for i in range(n):
        prev = prev + lp * (random.uniform(-1, 1) - prev)  # one-pole low-pass
        env = env_fn(i / n) if env_fn else 1.0
        out.append(prev * env)
    return out


def mix(*tracks):
    n = max(len(t) for t in tracks)
    return [sum(t[i] if i < len(t) else 0.0 for t in tracks) for i in range(n)]


def concat(*tracks):
    out = []
    for t in tracks:
        out.extend(t)
    return out


# card selected: short bright tick
write("select", tone(1040, 0.07, decay=7, harmonics=((1, 1.0), (2, 0.3))))

# card placed: soft thump + paper slap
thump = tone(140, 0.14, decay=7, harmonics=((1, 1.0), (2, 0.4)))
slap = noise(0.05, lp=0.5, env_fn=lambda p: (1 - p) ** 2)
write("place", mix(thump, [s * 0.9 for s in slap]))

# draw: swish that rises then fades
write("draw", noise(0.2, lp=0.18, env_fn=lambda p: math.sin(math.pi * p) ** 1.5))

# win: rising arpeggio
notes = [523.25, 659.25, 783.99, 1046.5]
win = concat(*[tone(f, 0.16, decay=4, harmonics=((1, 1.0), (2, 0.25), (3, 0.1))) for f in notes[:-1]])
win += tone(notes[-1], 0.55, decay=3.5, harmonics=((1, 1.0), (2, 0.25), (3, 0.1)))
write("win", win)

# lose: falling minor line
lose = concat(
    *[tone(f, 0.22, decay=3.5, harmonics=((1, 1.0), (2, 0.35))) for f in (392.0, 349.23, 311.13)],
    tone(233.08, 0.6, decay=3, harmonics=((1, 1.0), (2, 0.35))),
)
write("lose", lose)
print("wrote", sorted(p.name for p in OUT.glob("*.wav")))
