"""Os sons do tópico 37: peça soltando, ferramentas, água, passos, interface e prêmios."""
import math
import random

from synth import RATE, noise_grain, silence, stream, tone


def release(material):
    """O estalo de quando a peça solta, no timbre do material."""
    low, high, thud, ring = {
        "leaves": (0.15, 0.9, 140, 0), "bags": (0.3, 0.75, 110, 0),
        "bottles": (0.4, 0.95, 180, 1400), "mud": (0.02, 0.18, 90, 0),
        "wood": (0.25, 0.9, 300, 0), "tires": (0.05, 0.3, 85, 0),
        "metal": (0.4, 0.95, 200, 900), "concrete": (0.04, 0.45, 70, 0),
    }[material]
    buf = silence(0.2)
    noise_grain(buf, 0, 0.09, 0.8, low, high)
    tone(buf, 0, 0.12, 0.6, thud * random.uniform(0.9, 1.1), thud * 0.5)
    tone(buf, 0.04, 0.08, 0.25, thud * 2.2, thud * 3.2)
    if ring:
        tone(buf, 0.01, 0.16, 0.25, ring * random.uniform(0.9, 1.15), ring * 0.98)
    return buf


def hand():
    buf = silence(0.12)
    noise_grain(buf, 0, 0.1, 0.6, 0.02, 0.2)
    return buf


def shovel():
    buf = silence(0.2)
    noise_grain(buf, 0, 0.14, 0.7, 0.2, 0.6)
    tone(buf, 0.02, 0.14, 0.2, 620, 560)
    return buf


def hook():
    buf = silence(0.22)
    tone(buf, 0, 0.18, 0.35, 1150, 1100)
    tone(buf, 0, 0.12, 0.2, 2900, 2850)
    noise_grain(buf, 0, 0.03, 0.6, 0.4, 0.95)
    return buf


def water_still():
    return stream(0.003, 0.03, 0)


def water_draining():
    return stream(0.02, 0.2, 0)


def water_whirl():
    buf = stream(0.008, 0.12, 55)
    return [v * (0.7 + 0.3 * math.sin(2 * math.pi * 3 * i / RATE)) for i, v in enumerate(buf)]


def step_stone():
    buf = silence(0.1)
    noise_grain(buf, 0, 0.07, 0.8, 0.1, 0.5)
    return buf


def step_wood():
    buf = silence(0.14)
    noise_grain(buf, 0, 0.03, 0.5, 0.15, 0.6)
    tone(buf, 0, 0.11, 0.7, random.uniform(150, 180), 100)
    return buf


def button():
    buf = silence(0.07)
    tone(buf, 0, 0.06, 0.6, 700, 900)
    return buf


def no_money():
    buf = silence(0.22)
    tone(buf, 0, 0.09, 0.5, 200, 180)
    tone(buf, 0.11, 0.1, 0.5, 160, 140)
    return buf


def notes(seconds, sequence, length, shimmer=0.0):
    buf = silence(seconds)
    for start, freq in sequence:
        tone(buf, start, length, 0.45, freq, freq)
        if shimmer:
            tone(buf, start, length * 0.6, shimmer, freq * 2.01, freq * 2.01)
    return buf


def prizes():
    scale = (523, 659, 784, 1046, 1318, 1568)
    return {
        "rare": notes(0.8, [(i * 0.07, f) for i, f in enumerate(scale[2:])], 0.4, 0.25),
        "layer": notes(1.2, [(0, 196), (0, 262), (0.18, 330), (0.36, 392), (0.54, 523)], 0.6),
        "tool": notes(0.8, [(0, 392), (0.12, 523), (0.24, 784)], 0.45, 0.2),
        "achievement": notes(0.7, [(0, 880), (0.14, 1318)], 0.45, 0.2),
        "count": notes(1.8, [(i * 0.12, f) for i, f in enumerate(scale + (2093,))], 0.8, 0.15),
    }
