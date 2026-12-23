"""Sintetiza os sons provisórios do jogo em public/audio/. Só usa a biblioteca padrão.

Uso: python3 art/sounds.py
"""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).resolve().parent.parent / "public" / "audio"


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


def leaves():
    buf = silence(0.22)
    for _ in range(14):
        noise_grain(buf, random.uniform(0, 0.12), random.uniform(0.02, 0.07),
                    random.uniform(0.3, 0.8), 0.15, 0.9)
    tone(buf, 0, 0.07, 0.25, random.uniform(150, 190), 90)
    return buf


def bags():
    buf = silence(0.28)
    for _ in range(40):
        noise_grain(buf, random.uniform(0, 0.18), random.uniform(0.004, 0.018),
                    random.uniform(0.2, 0.9), 0.3, 0.75)
    tone(buf, 0, 0.14, 0.55, random.uniform(105, 135), 55)
    return buf


def bottles():
    buf = silence(0.25)
    for i in range(7):
        start = random.uniform(0, 0.12)
        freq = random.uniform(900, 2400)
        tone(buf, start, 0.09, random.uniform(0.2, 0.5), freq, freq * 0.96)
        noise_grain(buf, start, 0.012, 0.6, 0.4, 0.95)
    tone(buf, 0, 0.1, 0.3, random.uniform(170, 220), 120)
    return buf


def mud():
    buf = silence(0.4)
    for _ in range(22):
        noise_grain(buf, random.uniform(0, 0.26), random.uniform(0.02, 0.06),
                    random.uniform(0.3, 0.8), 0.02, 0.18)
    tone(buf, 0.02, 0.22, 0.7, random.uniform(130, 160), 45)
    tone(buf, 0.2, 0.08, 0.35, 180, 420)
    return buf


def wood():
    buf = silence(0.3)
    for start in (0, random.uniform(0.04, 0.09)):
        noise_grain(buf, start, 0.03, 1.0, 0.25, 0.95)
        tone(buf, start, 0.06, 0.5, random.uniform(380, 520), 240)
    for _ in range(8):
        noise_grain(buf, random.uniform(0.05, 0.2), 0.01, random.uniform(0.2, 0.5), 0.3, 0.9)
    return buf


def tires():
    buf = silence(0.55)
    tone(buf, 0, 0.18, 0.3, random.uniform(280, 340), 620)
    noise_grain(buf, 0.02, 0.14, 0.25, 0.1, 0.4)
    for start, gain in ((0.22, 0.9), (0.4, 0.5)):
        tone(buf, start, 0.14, gain, random.uniform(95, 120), 50)
    return buf


def metal():
    buf = silence(0.45)
    base = random.uniform(520, 700)
    for ratio, gain in ((1, 0.5), (2.76, 0.35), (5.4, 0.2)):
        tone(buf, 0, 0.4, gain, base * ratio, base * ratio * 0.99)
    noise_grain(buf, 0, 0.02, 0.8, 0.4, 0.95)
    return buf


def concrete():
    buf = silence(0.4)
    for _ in range(18):
        noise_grain(buf, random.uniform(0, 0.2), random.uniform(0.01, 0.05),
                    random.uniform(0.3, 0.9), 0.05, 0.45)
    tone(buf, 0, 0.2, 0.9, random.uniform(75, 95), 35)
    return buf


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


def full():
    buf = silence(0.3)
    tone(buf, 0, 0.11, 0.5, 220, 220)
    tone(buf, 0.14, 0.14, 0.5, 165, 165)
    return buf


def drop():
    buf = silence(0.2)
    noise_grain(buf, 0, 0.08, 0.7, 0.04, 0.35)
    tone(buf, 0, 0.16, 0.8, random.uniform(90, 120), 45)
    return buf


def coin():
    buf = silence(0.45)
    for start, freq in ((0, 1318), (0.09, 1760)):
        tone(buf, start, 0.34, 0.45, freq, freq)
        tone(buf, start, 0.2, 0.2, freq * 2.7, freq * 2.7)
    return buf


def buy():
    buf = silence(0.5)
    for start, freq in ((0, 523), (0.08, 659), (0.16, 784), (0.24, 1046)):
        tone(buf, start, 0.24, 0.4, freq, freq)
    return buf


def pad(buf, start, length, gain, freq):
    """Nota longa e suave; o que passa do fim volta ao começo, para repetir sem corte."""
    total = int(RATE * length)
    for i in range(total):
        at = (int(RATE * start) + i) % len(buf)
        envelope = math.sin(math.pi * i / total)
        buf[at] += math.sin(2 * math.pi * freq * i / RATE) * gain * envelope


def music():
    buf = silence(16)
    chords = ((261.6, 329.6, 392.0), (220.0, 261.6, 329.6), (174.6, 261.6, 349.2), (196.0, 246.9, 392.0))
    melody = (523.3, 659.3, 784.0, 659.3, 587.3, 523.3, 440.0, 523.3)
    for i, chord in enumerate(chords):
        for freq in chord:
            pad(buf, i * 4, 5, 0.16, freq)
    for i, freq in enumerate(melody * 2):
        pad(buf, i + 0.02, 0.6, 0.14, freq)
    return buf


def ambience():
    buf = silence(12)
    slow = 0.0
    for i in range(len(buf)):
        slow += 0.02 * (random.uniform(-1, 1) - slow)
        buf[i] = slow * (0.8 + 0.2 * math.sin(2 * math.pi * i / len(buf) * 3))
    for start in (1.3, 1.55, 4.8, 7.9, 8.1, 8.3):
        tone(buf, start, 0.12, 0.08, random.uniform(2600, 3200), random.uniform(3400, 4200))
    return buf


def save(name, buf):
    peak = max(abs(v) for v in buf) or 1
    data = b"".join(struct.pack("<h", int(v / peak * 0.8 * 32767)) for v in buf)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(RATE)
        out.writeframes(data)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    random.seed(7)
    for i in range(1, 5):
        save(f"pull-leaves-{i}", leaves())
        save(f"pull-bags-{i}", bags())
    save("backpack-full", full())
    for i in range(1, 5):
        save(f"drop-{i}", drop())
    save("coin", coin())
    save("buy", buy())
    save("music", music())
    save("ambience", ambience())
    # Sons novos entram no fim: antes, mudariam o sorteio dos que já existem.
    for i in range(1, 5):
        save(f"pull-bottles-{i}", bottles())
        save(f"pull-mud-{i}", mud())
    for i in range(1, 5):
        save(f"pull-wood-{i}", wood())
        save(f"pull-tires-{i}", tires())
    for i in range(1, 5):
        save(f"pull-metal-{i}", metal())
        save(f"pull-concrete-{i}", concrete())
    save("hose", stream(0.08, 0.8, 0))
    save("suction", stream(0.01, 0.3, 90))


if __name__ == "__main__":
    main()
