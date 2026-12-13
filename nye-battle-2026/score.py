"""Original orchestral score for '31st: The Final Battle' (100 BPM, beat k = 0.6*k s).
Writes out/score.mid; render with FluidSynth + FluidR3_GM (see build_audio.sh).
Team Baahubali = heroic D major / mixolydian brass anthem.
Team KGF       = dark D phrygian-dominant swagger (shehnai, low brass, heavy drums)."""
import os
import mido

HERE = os.path.dirname(os.path.abspath(__file__))
TPB = 480
ev = []  # (beat, kind, ch, a, b)

# ---------------------------------------------------------------- instruments (GM program numbers)
PROG = {0: 48,   # strings ensemble
        1: 42,   # cello
        2: 61,   # brass section
        3: 60,   # french horns
        4: 52,   # choir aahs
        5: 47,   # timpani
        6: 116,  # taiko
        7: 104,  # sitar
        8: 111,  # shehnai
        10: 45,  # pizzicato strings
        11: 55,  # orchestra hit
        12: 57,  # trombone
        13: 58,  # tuba
        14: 44,  # tremolo strings
        15: 56}  # trumpet
VOL = {0: 100, 1: 105, 2: 110, 3: 100, 4: 95, 5: 115, 6: 127, 7: 110, 8: 112, 9: 120,
       10: 105, 11: 100, 12: 110, 13: 110, 14: 90, 15: 105}

NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6,
        'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def m(n):
    """'D4' -> midi number"""
    if isinstance(n, int):
        return n
    name, octv = n[:-1], int(n[-1])
    return 12 * (octv + 1) + NOTE[name]


def note(ch, beat, dur, pitch, vel=100):
    p = m(pitch)
    ev.append((beat, 1, ch, p, vel))
    ev.append((beat + dur * 0.95, 0, ch, p, 0))


def chord(ch, beat, dur, pitches, vel=100):
    for p in pitches:
        note(ch, beat, dur, p, vel)


def line(ch, beat, seq, vel=100, transpose=0):
    """seq: list of (pitch or None, dur)"""
    b = beat
    for p, d in seq:
        if p is not None:
            note(ch, b, d, m(p) + transpose, vel)
        b += d
    return b


def cc(ch, beat, ctrl, val):
    ev.append((beat, 2, ch, ctrl, val))


def drum(beat, key, vel=100):
    note(9, beat, 0.25, key, vel)


KICK, SNARE, CLAP, CRASH, HAT, OHAT, LTOM, MTOM, HTOM, CONGA_H, CONGA_L, TAMB, RIDE = 36, 38, 39, 49, 42, 46, 41, 45, 48, 62, 64, 54, 51


def crash(b, v=110):
    drum(b, CRASH, v); drum(b, 57, v - 10)


def timp_roll(b0, b1, p='D2', v0=50, v1=120):
    n = int((b1 - b0) * 6)
    for i in range(n):
        note(5, b0 + i / 6, 0.2, p, int(v0 + (v1 - v0) * i / n))


def snare_roll(b0, b1, v0=40, v1=120):
    n = int((b1 - b0) * 8)
    for i in range(n):
        drum(b0 + i / 8, SNARE, int(v0 + (v1 - v0) * i / n))


def big_hit(b, root='D', v=120, minor=False):
    third = {'D': 'F#', 'C': 'E', 'G': 'B', 'A': 'C#', 'Bb': 'D', 'Eb': 'G'}[root]
    if minor:
        third = {'D': 'F', 'A': 'C', 'G': 'Bb'}.get(root, third)
    chord(11, b, 1.0, [root + '3', root + '4', third + '4', 'A4' if root == 'D' else root + '5'], v)
    note(6, b, 2, 'D2' if root in 'DEb' else root + '2', 127)
    note(5, b, 1.5, 'D2', 120)
    crash(b, v)


# chord shapes
CH = {
    'D': (['D2', 'D3'], ['D4', 'F#4', 'A4']),
    'C': (['C2', 'C3'], ['C4', 'E4', 'G4']),
    'G': (['G1', 'G2'], ['B3', 'D4', 'G4']),
    'A': (['A1', 'A2'], ['C#4', 'E4', 'A4']),
    'Dm': (['D2', 'D3'], ['D4', 'F4', 'A4']),
    'Bb': (['Bb1', 'Bb2'], ['D4', 'F4', 'Bb4']),
    'D5': (['D2', 'D3'], ['D4', 'A4', 'D5']),
    'Eb': (['Eb2', 'Eb3'], ['Eb4', 'G4', 'Bb4']),
    'Cm': (['C2', 'C3'], ['C4', 'Eb4', 'G4']),
}

# ======================================================================== A. INTRO (b0-16)
for ch in PROG:
    ev.append((0, 3, ch, PROG[ch], 0))
    cc(ch, 0, 7, VOL[ch])
    cc(ch, 0, 91, 70)  # reverb
cc(9, 0, 7, VOL[9])
# dark drone, swelling
for i, v in enumerate(range(40, 100, 12)):
    cc(14, i * 0.8, 11, v)
chord(14, 0, 16, ['D2', 'A2', 'D3'], 85)
chord(4, 1, 15, ['D4', 'A4'], 60)
note(6, 0, 1, 'D2', 90); note(6, 1.5, 1, 'D2', 70)
big_hit(4, 'D', 120, minor=True)
# lonely cello motif
line(1, 4.5, [('D3', 1.5), ('F3', 0.5), ('E3', 1), ('D3', 1), ('A2', 2), ('C3', 1), ('D3', 2.5)], 95)
# the "OVER ..." stingers rise: Dm  Bb  C  D
for b, r, mn in [(8, 'D', True), (10, 'Bb', False), (12, 'C', False), (14, 'D', False)]:
    big_hit(b, r, 115, minor=mn)
    chord(2, b, 0.5, CH[('Dm' if mn else r)][1], 115)
    note(13, b, 0.5, CH[('Dm' if mn else r)][0][0], 110)
    note(6, b + 1, 0.5, 'D2', 90); note(6, b + 1.5, 0.5, 'D2', 80)
for k in range(8):  # pulse on the 8ths
    note(10, 8 + k, 0.3, 'D3', 70 + k * 4)

# ======================================================================== B. THE SCORE? (b16-24)
big_hit(16, 'D', 120, minor=True)
osti = ['D3', 'D3', 'Eb3', 'D3', 'D3', 'D3', 'F3', 'Eb3']
for k in range(16):  # 8th-note tension ostinato, b16-24
    note(1, 16 + k * 0.5, 0.4, osti[k % 8], 80 + k * 2)
    note(0, 16 + k * 0.5, 0.4, m(osti[k % 8]) + 12, 70 + k * 2)
for b in [16, 17, 18, 19]:
    drum(b, KICK, 100); drum(b + 0.5, HAT, 60)
big_hit(20, 'D', 127, minor=True)  # BOTH TEAMS ARE LYING
chord(2, 20, 1.5, ['D3', 'F3', 'A3', 'D4'], 120)
chord(4, 20, 4, ['D4', 'F4', 'A4'], 90)
timp_roll(21, 24, 'A1', 40, 125)
snare_roll(22, 24, 30, 120)

# ======================================================================== C. BAAHUBALI REVEAL (b24-32)
FANFARE = [('D4', 1.5), ('A3', 0.5), ('D4', 0.5), ('E4', 0.5), ('F#4', 1),
           ('A4', 1.5), ('B4', 0.5), ('A4', 1), ('D5', 1)]
big_hit(24, 'D', 125)
line(2, 24, FANFARE, 120); line(3, 24, FANFARE, 105); line(15, 24, FANFARE, 110, 12)
for b, c in [(24, 'D'), (26, 'G'), (28, 'A'), (30, 'D')]:
    chord(0, b, 2, CH[c][1], 95); chord(4, b, 2, CH[c][1], 100)
    note(13, b, 2, CH[c][0][0], 110); note(12, b, 2, CH[c][0][1], 100)
    note(6, b, 1, 'D2', 127); note(6, b + 1, 0.5, 'D2', 100); note(6, b + 1.5, 0.5, 'D2', 110)
    note(5, b, 1, 'D2' if c in 'DG' else 'A1', 110)
big_hit(26, 'G', 115)  # TEAM BAAHUBALI slam (15.6s)
crash(30, 110)

# ======================================================================== D. KGF REVEAL (b32-38) + meet (b38-40)
RIFF = [('D2', 0.75), ('D2', 0.75), ('D2', 0.5), ('Eb2', 0.5), ('D2', 0.5), ('C2', 1)]
big_hit(32, 'D', 125, minor=True)
for bar in range(2):
    b = 32 + bar * 4
    line(13, b, RIFF, 120); line(12, b, RIFF, 115, 12); line(1, b, RIFF, 110, 12)
    chord(4, b, 4, ['D3', 'A3'], 95)
    for x in [0, 0.75, 1.5, 2.5]:
        drum(b + x, KICK, 120)
    drum(b + 1, CLAP, 110); drum(b + 3, CLAP, 110); drum(b + 1, SNARE, 100); drum(b + 3, SNARE, 100)
    note(6, b, 1, 'D2', 127); note(6, b + 2.5, 1, 'D2', 120)
big_hit(34, 'Eb', 120)  # TEAM KGF slam (20.4s)
line(8, 34.5, [('A4', 0.5), ('Bb4', 0.5), ('A4', 0.5), ('G4', 0.5), ('F#4', 0.5), ('Eb4', 0.5), ('D4', 1.5)], 115)
big_hit(38, 'D', 127, minor=True)  # WARRIORS
timp_roll(38.5, 40, 'D2', 60, 127)
snare_roll(38.5, 40, 50, 127)
line(0, 38.5, [(p, 0.1875) for p in ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5']], 100)

# ======================================================================== F. BAAHUBALI CARDS (b40-68, 7 bars)
B_PROG = ['D', 'C', 'G', 'D', 'D', 'C', 'A']
THEME = [  # the Team Baahubali anthem, one bar per chord
    [('D5', 1.5), ('A4', 0.5), ('F#4', 1), ('A4', 1)],
    [('E5', 1.5), ('D5', 0.5), ('C5', 1), ('G4', 1)],
    [('B4', 1.5), ('C5', 0.5), ('D5', 1), ('G5', 1)],
    [('F#5', 1.5), ('E5', 0.5), ('D5', 2)],
]


def dhol_bar(b, v=1.0):
    for x in [0, 0.75, 1.5, 2, 2.75, 3.5]:
        note(6, b + x, 0.4, 'D2', int(118 * v))
        drum(b + x, LTOM, int(95 * v))
    for x in [0.5, 1, 1.25, 2.5, 3, 3.25]:
        drum(b + x, CONGA_H, int(95 * v))
    drum(b + 1, CLAP, int(105 * v)); drum(b + 3, CLAP, int(105 * v))
    for k in range(8):
        drum(b + k * 0.5, TAMB, int((70 if k % 2 else 50) * v))


for i, c in enumerate(B_PROG):
    b = 40 + i * 4
    dhol_bar(b)
    bass, triad = CH[c]
    note(13, b, 4, bass[0], 105); note(1, b, 4, bass[1], 95)
    # strings 8th ostinato over the chord
    arp = [triad[0], triad[1], triad[2], triad[1]] * 2
    for k, p in enumerate(arp):
        note(0, b + k * 0.5, 0.45, m(p) + 12, 85 + (10 if k % 2 == 0 else 0))
    chord(3, b, 4, triad, 80)
    note(11, b, 0.5, m(triad[0]), 95)  # orchestra hit on every card slam
    if i == 0:
        crash(b, 115)
    if 1 <= i <= 4:  # the anthem
        ph = THEME[i - 1]
        line(2, b, ph, 118); line(15, b, ph, 108)
        if i >= 3:
            chord(4, b, 4, triad, 95)
    if i == 5:  # sitar takes the tune
        line(7, b, [('D5', 0.25), ('E5', 0.25), ('F#5', 0.5), ('A5', 1), ('G5', 0.25), ('F#5', 0.25), ('E5', 0.5), ('D5', 1)], 120)
        line(7, b + 4, [('E5', 0.25), ('F#5', 0.25), ('G5', 0.5), ('E5', 1), ('C5', 0.5), ('D5', 0.5), ('E5', 1)], 120)
    if i == 6:  # A major: build towards KGF
        chord(2, b, 1, ['C#4', 'E4', 'A4'], 115); chord(2, b + 2, 1, ['C#4', 'E4', 'A4'], 120)
        snare_roll(b + 2, b + 4, 50, 125)
        timp_roll(b + 2, b + 4, 'A1', 60, 125)

# ======================================================================== G. KGF CARDS (b68-100, 8 bars)
K_PROG = ['D5', 'Eb', 'D5', 'Cm', 'D5', 'Eb', 'D5', 'Cm']
SHEHNAI = [
    [('A4', 0.5), ('Bb4', 0.5), ('A4', 1), ('F#4', 0.5), ('G4', 0.5), ('A4', 1)],
    [('Bb4', 1.5), ('A4', 0.5), ('G4', 1), ('F#4', 1)],
    [('F#4', 0.5), ('G4', 0.5), ('A4', 0.5), ('Bb4', 0.5), ('A4', 2)],
    [('G4', 1), ('F#4', 0.5), ('Eb4', 0.5), ('D4', 2)],
]


def kgf_beat(b, v=1.0):
    for x in [0, 0.75, 1.75, 2, 2.5]:
        drum(b + x, KICK, int(125 * v))
    drum(b + 1, SNARE, int(115 * v)); drum(b + 3, SNARE, int(115 * v))
    drum(b + 1, CLAP, int(110 * v)); drum(b + 3, CLAP, int(110 * v))
    for k in range(8):
        drum(b + k * 0.5, HAT, int((85 if k % 2 else 60) * v))
    note(6, b, 1, 'D2', 127); note(6, b + 2.5, 1, 'D2', 120)


for i, c in enumerate(K_PROG):
    b = 68 + i * 4
    kgf_beat(b)
    bass, triad = CH[c]
    riff = RIFF if c == 'D5' else [(bass[0], 0.75), (bass[0], 0.75), (bass[0], 0.5), (bass[0], 0.5), (bass[0], 0.5), (bass[0], 1)]
    line(13, b, riff, 120); line(12, b, riff, 112, 12); line(1, b, riff, 105, 12)
    for x in [0, 1.5, 2.5]:  # stabbed string chords
        chord(0, b + x, 0.4, triad, 105)
    note(11, b, 0.5, m(triad[0]) - 12, 100)
    if i == 0:
        crash(b, 120)
    if 1 <= i <= 4:
        line(8, b, SHEHNAI[i - 1], 122)
    if 5 <= i <= 6:  # heavy brass takes the tune an octave down, choir on top
        line(2, b, SHEHNAI[i - 5], 120, -12); line(3, b, SHEHNAI[i - 5], 105, -12)
        chord(4, b, 4, triad, 100)
    if i == 7:
        line(8, b, SHEHNAI[3], 122)
        snare_roll(b + 2, b + 4, 40, 110)

# ======================================================================== H. TRASH TALK (b100-110): sneaky pizzicato
big_hit(100, 'D', 110)
PIZZ_B = ['D3', 'A2', 'D3', 'F#3', 'E3', 'A2', 'E3', 'G3']
PIZZ_K = ['D3', 'A2', 'Eb3', 'D3', 'C3', 'G2', 'C3', 'Eb3']
for k in range(9):
    note(10, 100.5 + k * 0.5, 0.3, PIZZ_B[k % 8], 100)
for k in range(4):
    note(13, 101 + k, 0.3, 'D2', 75)
for k in range(10):
    note(10, 105 + k * 0.5, 0.3, PIZZ_K[k % 8], 105)
for b in range(100, 110):
    drum(b, KICK, 70); drum(b + 0.5, HAT, 55)
big_hit(105, 'Eb', 110)
chord(14, 100, 5, ['D3', 'A3'], 60); chord(14, 105, 4, ['Eb3', 'Bb3'], 60)
timp_roll(108, 110, 'D2', 50, 127); snare_roll(108, 110, 50, 127)

# ======================================================================== I. FACE-OFF (b110-120): both themes at once
big_hit(110, 'D', 127, minor=True)
for bar in range(2):
    b = 110 + bar * 4
    kgf_beat(b, 1.05)
    for x in [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]:
        note(6, b + x, 0.4, 'D2', 110)
    line(13, b, RIFF, 122); line(12, b, RIFF, 115, 12)
    for k in range(16):  # 16th strings
        note(0, b + k * 0.25, 0.2, ['D4', 'D4', 'A4', 'D4'][k % 4], 90)
    ph = THEME[0] if bar == 0 else THEME[1]
    line(2, b, ph, 122); line(15, b, ph, 115)  # Baahubali theme on top
    line(8, b, SHEHNAI[bar], 118, 12)  # KGF tune answers above
    chord(4, b, 4, ['D4', 'A4', 'D5'], 105)
crash(114, 125)
big_hit(114, 'C', 120); big_hit(116, 'D', 125)
timp_roll(118, 120, 'D2', 60, 127); snare_roll(118, 120, 60, 127)
line(0, 118, [(p, 0.25) for p in ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'C#5']], 110)

# ======================================================================== J. INVITE (b120-136): the full anthem
for i, c in enumerate(['D', 'C', 'G', 'D']):
    b = 120 + i * 4
    dhol_bar(b, 1.05)
    drum(b, KICK, 125); drum(b + 2, KICK, 120); drum(b + 1, SNARE, 110); drum(b + 3, SNARE, 110)
    bass, triad = CH[c]
    note(13, b, 4, bass[0], 115); note(12, b, 4, bass[1], 105); note(1, b, 4, bass[1], 100)
    arp = [triad[0], triad[1], triad[2], triad[1]] * 2
    for k, p in enumerate(arp):
        note(0, b + k * 0.5, 0.45, m(p) + 12, 100)
    chord(4, b, 4, [m(p) + 12 for p in triad], 105)
    chord(3, b, 4, triad, 95)
    line(2, b, THEME[i], 125); line(15, b, THEME[i], 120); line(4, b, THEME[i], 100)
    line(7, b, THEME[i], 95, -12)
    note(5, b, 1, 'D2' if c in 'DG' else 'C2', 120)
big_hit(120, 'D', 125)
crash(121, 120); big_hit(122, 'C', 120)
for b in [124, 126, 128]:
    note(11, b, 0.5, 'D4', 110)
big_hit(130, 'D', 127)  # the address (78.0s)

# ======================================================================== K. OUTRO GAGS (b136-142)
big_hit(137, 'D', 127)  # ATTENDANCE IS MANDATORY
chord(2, 137, 2, ['D3', 'F#3', 'A3', 'D4'], 125)
for k in range(4):  # sneaky tiptoe
    note(10, 139 + k * 0.25, 0.2, ['D4', 'C4', 'Bb3', 'A3'][k], 110)
note(11, 140, 0.5, 'Eb4', 120)
line(12, 140.1, [('A3', 0.4), ('Ab3', 0.4), ('G3', 0.4), ('F#3', 1.4)], 125)  # sad trombone: dishwashing duty
snare_roll(142, 143, 40, 127); timp_roll(142, 143, 'D2', 60, 127)

# ======================================================================== L. FINALE (b143-150)
big_hit(143, 'D', 127)
for b in [143, 144.5, 146]:
    crash(b, 120)
line(2, 143, [('F#5', 1), ('E5', 0.5), ('F#5', 0.5), ('A5', 1), ('D5', 3.5)], 127)
line(15, 143, [('F#5', 1), ('E5', 0.5), ('F#5', 0.5), ('A5', 1), ('D5', 3.5)], 120)
for b, c in [(143, 'D'), (145, 'G'), (146, 'A'), (147, 'D')]:
    d = 3 if b == 147 else (2 if b == 143 else 1)
    bass, triad = CH[c]
    chord(4, b, d, [m(p) + 12 for p in triad], 110); chord(3, b, d, triad, 105)
    chord(0, b, d, [m(p) + 12 for p in triad] + [m(triad[0]) + 24], 105)
    note(13, b, d, bass[0], 120); note(12, b, d, bass[1], 110)
for x in [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.5]:
    note(6, 143 + x, 0.4, 'D2', 120); drum(143 + x, LTOM, 100)
timp_roll(147, 149.5, 'D2', 70, 120)
big_hit(147, 'D', 127)

# ---------------------------------------------------------------- write MIDI
mid = mido.MidiFile(ticks_per_beat=TPB)
tr = mido.MidiTrack(); mid.tracks.append(tr)
tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(100), time=0))
ev.sort(key=lambda e: (e[0], e[1] != 3, e[1]))  # program changes first, note-offs before note-ons
last = 0
for beat, kind, ch, a, b in ev:
    tick = int(round(beat * TPB))
    dt = max(0, tick - last); last = max(last, tick)
    if kind == 3:
        tr.append(mido.Message('program_change', channel=ch, program=a, time=dt))
    elif kind == 2:
        tr.append(mido.Message('control_change', channel=ch, control=a, value=b, time=dt))
    elif kind == 1:
        tr.append(mido.Message('note_on', channel=ch, note=max(0, min(127, a)), velocity=max(1, min(127, b)), time=dt))
    else:
        tr.append(mido.Message('note_off', channel=ch, note=max(0, min(127, a)), velocity=0, time=dt))
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
mid.save(os.path.join(HERE, 'out', 'score.mid'))
print('score.mid written,', len(ev), 'events,', round(mid.length, 2), 's')
