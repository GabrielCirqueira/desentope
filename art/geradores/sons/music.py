"""As cinco músicas do jogo, sintetizadas: a mesma melodia, cada vez mais cheia.

Todas têm 120 batidas por minuto (compasso de 2 s). O que passa do fim volta ao começo,
então repetem sem emenda.
"""
import math
import random

from synth import RATE

BAR = 2.0
C, AM, F, G = (261.6, 329.6, 392.0), (220.0, 261.6, 329.6), (174.6, 261.6, 349.2), (196.0, 246.9, 392.0)
CHORDS = (C, C, AM, AM, F, F, G, G, C, C, AM, AM, F, G, C, G)
MELODY = (523, 659, 784, 659, 523, 659, 880, 784, 698, 880, 1046, 880, 784, 988, 1175, 988,
          523, 784, 659, 523, 440, 523, 659, 523, 698, 880, 784, 988, 1046, 784, 659, 587)


def note(buf, start, length, gain, freq, attack, decay):
    total = int(RATE * length)
    first = int(RATE * start)
    step = 2 * math.pi * freq / RATE
    for i in range(total):
        envelope = min(1, i / (RATE * attack)) * math.exp(-decay * i / total)
        if i > total - 200:
            envelope *= (total - i) / 200
        buf[(first + i) % len(buf)] += math.sin(step * i) * gain * envelope


def chords(buf, gain):
    for bar, chord in enumerate(CHORDS):
        for freq in chord:
            note(buf, bar * BAR, BAR * 1.2, gain, freq, 0.25, 1.5)


def guitar(buf, gain):
    """Dedilhado: uma nota do acorde a cada meio tempo."""
    for bar, chord in enumerate(CHORDS):
        for beat, index in enumerate((0, 1, 2, 1, 0, 2, 1, 2)):
            note(buf, bar * BAR + beat * BAR / 8, 0.6, gain, chord[index], 0.005, 4)
            note(buf, bar * BAR + beat * BAR / 8, 0.3, gain * 0.3, chord[index] * 2, 0.005, 6)


def melody(buf, gain, octave=1.0):
    for i, freq in enumerate(MELODY):
        note(buf, i * BAR / 2, 0.8, gain, freq * octave, 0.02, 3)


def bass(buf, gain):
    for bar, chord in enumerate(CHORDS):
        for beat in (0, 2, 3):
            note(buf, bar * BAR + beat * BAR / 4, 0.4, gain, chord[0] / 2, 0.01, 2.5)


def drums(buf, gain):
    for beat in range(len(CHORDS) * 4):
        start = beat * BAR / 4
        if beat % 2 == 0:
            note(buf, start, 0.16, gain, 70, 0.002, 4)
        first = int(RATE * (start + BAR / 8))
        for i in range(900):
            buf[(first + i) % len(buf)] += random.uniform(-1, 1) * gain * 0.25 * math.exp(-i / 180)


def track(*layers):
    buf = [0.0] * int(RATE * BAR * len(CHORDS))
    for layer, *args in layers:
        layer(buf, *args)
    return buf


def tracks():
    final = track((chords, 0.2), (melody, 0.16), (melody, 0.07, 2.0), (bass, 0.2), (drums, 0.2))
    final = final + final[: int(RATE * 24)]
    fade = RATE * 4
    for i in range(fade):
        final[len(final) - 1 - i] *= i / fade
    return {
        "menu": track((guitar, 0.16), (chords, 0.05)),
        "game-calm": track((chords, 0.14), (melody, 0.12)),
        "game-percussion": track((chords, 0.13), (melody, 0.12), (drums, 0.18)),
        "game-full": track((chords, 0.12), (guitar, 0.08), (melody, 0.12), (melody, 0.05, 2.0),
                           (bass, 0.2), (drums, 0.2)),
        "finale": final,
    }
