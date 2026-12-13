"""Synthesises an original epic-trailer soundtrack (drums, booms, whooshes, finale chord)
from out/cues.json, so every hit lines up with the visuals. Writes out/soundtrack.wav."""
import json, wave, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
meta = json.load(open(os.path.join(HERE, 'out', 'cues.json')))
SR = 44100
SFX_ONLY = os.environ.get('SFX_ONLY') == '1'
WITH_SCORE = os.environ.get('WITH_SCORE') == '1'  # orchestral score supplies the drum hits and the gag  # leave room for music added in a phone editor
DUR = meta['dur']
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(31)


def smooth(x, k):
    if k <= 1:
        return x
    return np.convolve(x, np.ones(k) / k, mode='same')


def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N:
        return
    if i < 0:
        sig = sig[-i:]; i = 0
    sig = sig[: N - i]
    L[i:i + len(sig)] += sig * gain * (1 - max(0, pan))
    R[i:i + len(sig)] += sig * gain * (1 + min(0, pan))


def tvec(d):
    return np.arange(int(d * SR)) / SR


def taiko(pitch=1.0, dur=0.9, decay=6.0):
    t = tvec(dur)
    f = (45 + 110 * np.exp(-t * 25)) * pitch
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay)
    skin = smooth(rng.standard_normal(len(t)), 6) * np.exp(-t * 45) * 0.6
    return np.tanh((body + skin) * 1.6)


def clack():
    t = tvec(0.08)
    n = rng.standard_normal(len(t))
    n = n - smooth(n, 4)  # crude high-pass
    return n * np.exp(-t * 60) * 0.5


def boom():
    t = tvec(3.0)
    f = 32 + 90 * np.exp(-t * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    crash = smooth(rng.standard_normal(len(t)), 25) * np.exp(-t * 3.0) * 0.9
    return np.tanh((sub * 1.4 + crash + taiko(0.7, 3.0, 3.5) * 0.6) * 1.3)


def whoosh(d=0.7):
    t = tvec(d)
    n = rng.standard_normal(len(t))
    band = smooth(n, 6) - smooth(n, 40)
    env = (t / d) ** 2.5
    return band * env * 1.6


def swish():
    t = tvec(0.25)
    n = rng.standard_normal(len(t))
    band = smooth(n, 3) - smooth(n, 14)
    return band * np.sin(np.pi * t / 0.25) ** 2 * 0.9


def boing():
    t = tvec(0.9)
    f = 180 + 260 * (1 - np.exp(-t * 6)) + 30 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 2)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.5) * 0.7


def tick():
    t = tvec(0.05)
    return np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 120) * 0.5


def firework():
    t = tvec(2.0)
    pop = smooth(rng.standard_normal(len(t)), 8) * np.exp(-t * 18)
    crackle = np.zeros(len(t))
    for _ in range(60):
        i = int(rng.uniform(0.2, 1.8) * SR)
        crackle[i:i + 200] += rng.standard_normal(200) * np.exp(-np.arange(200) / 30) * rng.uniform(0.1, 0.35)
    return pop * 1.2 + crackle


# ---------------------------------------------------------------- cue one-shots
for c in meta['cues']:
    t, ty = c['t'], c['type']
    if ty == 'boom':
        add(boom(), t, 0.95)
    elif ty == 'hit' and not WITH_SCORE:
        add(taiko(1.0, 0.9), t, 0.75)
    elif ty == 'whoosh':
        w = whoosh(0.7); add(w, t - 0.7, 0.5, -0.3); add(whoosh(0.7), t - 0.7, 0.5, 0.3)
    elif ty == 'swish':
        add(swish(), t - 0.1, 0.45)
    elif ty == 'boing' and not WITH_SCORE:
        add(boing(), t, 0.6)
    elif ty == 'firework':
        add(firework(), t, 0.45, float(rng.uniform(-0.6, 0.6)))

# ---------------------------------------------------------------- drum grooves (100 BPM, aligned with cards)
BEAT = 0.6


def groove(start, end, intensity=1.0):
    t = start
    bar = 0
    while t < end - 0.05:
        # pattern in beats within a 4-beat bar (beat 0 is the card slam, already a 'hit' cue)
        for b, p, g in [(1, 1.25, 0.45), (1.5, 1.25, 0.35), (2, 0.9, 0.6), (3, 1.25, 0.45), (3.5, 1.1, 0.5)]:
            tt = t + b * BEAT
            if tt < end:
                add(taiko(p, 0.6, 9), tt, g * intensity)
        for k in range(8):
            tt = t + k * BEAT / 2
            if tt < end:
                add(clack(), tt, (0.35 if k % 2 else 0.2) * intensity, 0.25 if k % 2 else -0.25)
        t += 4 * BEAT
        bar += 1


if not SFX_ONLY:
    groove(24.15, 60.0, 1.0)
    groove(66.4, 81.9, 1.1)
# tension ticks during the trash talk
for k in range(12):
    add(tick(), 60.0 + k * 0.5, 0.6)
# build-up drum roll into the invite title
for k in range(16):
    add(taiko(1.3, 0.3, 14), 71.3 + k * (1.6 / 16) ** 1.0 * (1 - k / 40), 0.15 + k * 0.025)

# ---------------------------------------------------------------- drone bed
t = np.arange(N) / SR
drone = (np.sin(2 * np.pi * 55 * t) * 0.5 + np.sin(2 * np.pi * 82.4 * t) * 0.3 + np.sin(2 * np.pi * 110 * t) * 0.15)
drone *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t)
env = np.clip(t / 3, 0, 1) * (1 - np.clip((t - 81.8) / 0.4, 0, 1))
drone_env = env * np.where((t > 24) & (t < 60), 0.6, 1.0)
low_noise = smooth(rng.standard_normal(N), 60) * 1.5
if not SFX_ONLY:
    L += (drone + low_noise) * drone_env * 0.16
    R += (drone + low_noise * -1) * drone_env * 0.16

# ---------------------------------------------------------------- finale chord (D major, warm saw-ish)
fs, fe = 85.9, DUR
ft = tvec(fe - fs)
chord = np.zeros(len(ft))
for f0 in [73.42, 146.83, 185.0, 220.0, 293.66, 440.0]:
    for h in range(1, 7):
        chord += np.sin(2 * np.pi * f0 * h * ft + h) / (h * 1.3)
cenv = np.clip(ft / 0.9, 0, 1) * np.clip((fe - fs - ft) / 1.2, 0, 1)
chord = smooth(chord, 3) * cenv * 0.07
if not SFX_ONLY:
    add(chord, fs, 1.0)
# celebratory drum hits on the finale
for k, tt in enumerate([86.5, 87.0, 87.6, 88.2]):
    add(taiko(0.9, 0.9), tt, 0.5)

# ---------------------------------------------------------------- master
mix = np.stack([L, R], axis=1)
mix = np.tanh(mix * 1.1)
mix *= (0.5 if SFX_ONLY else 0.89) / np.max(np.abs(mix))
fade = np.clip((DUR - t) / 0.8, 0, 1)[:, None]
mix *= fade
pcm = (mix * 32767).astype(np.int16)
with wave.open(os.path.join(HERE, 'out', ('sfx_for_score.wav' if WITH_SCORE else 'soundtrack_sfx.wav') if SFX_ONLY else 'soundtrack.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('wrote audio', pcm.shape)
