"""Peças de montar um som: silêncio, ruído filtrado, tom e ruído contínuo."""
import math
import random

RATE = 22050


def silence(seconds):
    return [0.0] * int(RATE * seconds)


def noise_grain(buf, start, length, gain, low, high):
    """Ruído filtrado com ataque rápido e queda exponencial."""
    slow = fast = 0.0
    for i in range(int(RATE * length)):
        at = int(RATE * start) + i
        if at >= len(buf):
            break
        x = random.uniform(-1, 1)
        fast += high * (x - fast)
        slow += low * (x - slow)
        buf[at] += (fast - slow) * gain * math.exp(-5 * i / (RATE * length)) * min(1, i / 40)


def tone(buf, start, length, gain, freq, freq_end):
    phase = 0.0
    total = int(RATE * length)
    for i in range(total):
        at = int(RATE * start) + i
        if at >= len(buf):
            break
        phase += 2 * math.pi * (freq + (freq_end - freq) * i / total) / RATE
        buf[at] += math.sin(phase) * gain * math.exp(-4 * i / total) * min(1, i / 60)


def stream(low, high, hum):
    """Ruído contínuo de 1 s; o começo é misturado com o fim para repetir sem emenda."""
    total = RATE
    fade = RATE // 10
    slow = fast = 0.0
    raw = []
    for i in range(total + fade):
        x = random.uniform(-1, 1)
        fast += high * (x - fast)
        slow += low * (x - slow)
        raw.append(fast - slow + math.sin(2 * math.pi * hum * i / RATE) * 0.25)
    for i in range(fade):
        mix = i / fade
        raw[i] = raw[i] * mix + raw[total + i] * (1 - mix)
    return raw[:total]
