"""Mixes the orchestral score (out/music.wav) with the trailer sound effects into out/soundtrack_score.wav."""
import os, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR, DUR = 44100, 90.0
N = int(SR * DUR)


def read(name):
    with wave.open(os.path.join(HERE, 'out', name)) as w:
        assert w.getframerate() == SR
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, w.getnchannels()) / 32768
    out = np.zeros((N, 2)); n = min(N, len(x)); out[:n] = x[:n]
    return out


music = read('music.wav')
sfx = read('sfx_for_score.wav')
music /= np.max(np.abs(music))
sfx /= np.max(np.abs(sfx))
mix = music * 1.0 + sfx * 0.45
# gentle bus compression: soft-knee tanh limiter after a little drive
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
t = np.arange(N) / SR
mix *= np.clip(t / 0.05, 0, 1)[:, None] * np.clip((DUR - t) / 1.0, 0, 1)[:, None]
mix *= 0.93 / np.max(np.abs(mix))
with wave.open(os.path.join(HERE, 'out', 'soundtrack_score.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote soundtrack_score.wav')
