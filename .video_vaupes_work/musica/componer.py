from pathlib import Path
import wave

import numpy as np


SAMPLE_RATE = 48_000
DURATION = 120
BEAT = 60 / 76
BAR = 4 * BEAT
RANDOM = np.random.default_rng(511)

mix = np.zeros((SAMPLE_RATE * DURATION, 2), dtype=np.float32)


def frequency(note):
    return 440 * 2 ** ((note - 69) / 12)


def times(duration):
    return np.arange(round(duration * SAMPLE_RATE), dtype=np.float32) / SAMPLE_RATE


def place(sample, start, level, pan):
    start_sample = round(start * SAMPLE_RATE)
    sample = sample[: len(mix) - start_sample]
    if not len(sample):
        return
    angle = (pan + 1) * np.pi / 4
    gains = np.array([np.cos(angle), np.sin(angle)], dtype=np.float32)
    mix[start_sample : start_sample + len(sample)] += sample[:, None] * gains * level


def piano(note, start, level, pan):
    t = times(3.45)
    pitch = frequency(note)
    fundamental = 2 * np.pi * pitch * t
    attack = 1 - np.exp(-t * 165)
    shape = np.exp(-t * 1.0) * (0.60 + 0.40 * np.exp(-4.5 * t))
    overtones = np.zeros_like(t)
    for harmonic, strength, damping in ((1, 1, 0.0), (2, 0.41, 0.7), (3, 0.20, 1.9),
                                        (4, 0.10, 3.5), (5, 0.045, 6.1), (7, 0.017, 9.0)):
        stretch = (1 + 0.0007 * harmonic * harmonic) ** 0.5
        phase = harmonic * stretch * fundamental
        overtone = np.sin(phase) + 0.19 * np.sin(phase * 1.0016 + 0.24 * harmonic)
        overtones += strength * np.exp(-t * damping) * overtone
    hammer = RANDOM.normal(0, 0.028, size=len(t)) * (1 - np.exp(-t * 480)) * np.exp(-t * 90)
    release = np.clip((3.45 - t) / 0.22, 0, 1)
    place((overtones * attack * shape + hammer) * release, start, level, pan)


def pad(note, start, duration, level, pan):
    t = times(duration)
    phase = 2 * np.pi * frequency(note) * t
    drift = 0.14 * np.sin(2 * np.pi * (0.22 + note / 700) * t + note)
    tone = np.sin(phase + drift) * 0.73 + np.sin(phase * 1.0037 + 1.1) * 0.27
    tone += np.sin(phase * 1.997 - drift) * 0.076 + np.sin(phase * 3.005) * 0.022
    attack = np.sin(np.pi / 2 * np.clip(t / 1.48, 0, 1)) ** 2
    release = np.sin(np.pi / 2 * np.clip((duration - t) / 1.44, 0, 1)) ** 2
    place(tone * attack * release, start, level, pan)


def pluck(note, start, level, pan):
    t = times(2.5)
    phase = 2 * np.pi * frequency(note) * t
    tone = np.sin(phase) + np.sin(phase * 2.013 + 0.13) * 0.145 * np.exp(-t * 4.2)
    envelope = (1 - np.exp(-t * 105)) * np.exp(-t * 2.85) * np.clip((2.5 - t) / 0.30, 0, 1)
    place(tone * envelope, start, level, pan)


def pulse(start, level, pan):
    t = times(0.36)
    phase = 2 * np.pi * (57 * t + 0.62 * (1 - np.exp(-t * 36)))
    tone = np.sin(phase) + 0.09 * np.sin(phase * 2.0)
    envelope = (1 - np.exp(-t * 145)) * np.exp(-t * 20)
    place(tone * envelope, start, level, pan)


chords = {
    "Dadd9": (38, (50, 57, 64, 66), (69, 73, 76)),
    "D/F#": (42, (54, 57, 62, 64), (69, 74, 76)),
    "Dsus2": (38, (50, 57, 62, 64), (69, 74, 81)),
    "Gmaj7": (43, (55, 59, 62, 66), (69, 74, 78)),
    "G6": (43, (55, 59, 64, 67), (71, 76, 79)),
    "Bm7": (47, (54, 57, 59, 62), (66, 69, 74)),
    "Bm9": (47, (54, 57, 62, 66), (69, 73, 78)),
    "Asus4": (45, (52, 57, 62, 64), (69, 74, 76)),
    "Aadd9": (45, (52, 57, 61, 64), (69, 73, 76)),
    "Em7": (40, (52, 55, 59, 62), (67, 71, 74)),
}

progression = [
    "Dadd9", "Gmaj7", "Bm7", "Asus4",
    "D/F#", "G6", "Em7", "Asus4",
    "Bm9", "Gmaj7", "Dadd9", "Aadd9",
    "Bm7", "G6", "D/F#", "Asus4",
    "Em7", "Gmaj7", "Dadd9", "Aadd9",
    "Bm9", "G6", "D/F#", "Asus4",
    "Gmaj7", "Dadd9", "Bm7", "Aadd9",
    "Em7", "Gmaj7", "Dsus2", "Asus4",
    "G6", "D/F#", "Dsus2", "Dadd9",
]

melody = {
    0: ((1.50, 76), (2.78, 73)), 1: ((0.90, 74), (2.54, 69)),
    2: ((1.20, 71),), 3: ((2.46, 69),),
    4: ((0.78, 76), (2.64, 78)), 5: ((0.36, 76), (2.22, 71)),
    6: ((1.07, 74), (2.74, 71)), 7: ((1.29, 69),),
    8: ((0.56, 78), (1.59, 76), (2.63, 73)), 9: ((0.40, 74), (2.40, 69)),
    10: ((0.79, 76), (2.54, 78)), 11: ((0.45, 76), (2.71, 73)),
    12: ((1.84, 74),), 13: ((0.34, 76), (1.60, 71)),
    14: ((1.47, 74), (2.69, 76)), 15: ((1.18, 69),),
    16: ((0.84, 79), (2.47, 76)), 17: ((0.37, 78), (2.65, 74)),
    18: ((1.34, 76), (2.57, 81)), 19: ((0.32, 76), (2.38, 73)),
    20: ((0.63, 78), (1.59, 76), (2.55, 73)), 21: ((0.33, 76), (2.34, 71)),
    22: ((1.24, 74), (2.67, 78)), 23: ((0.44, 76), (2.50, 69)),
    24: ((0.88, 78), (2.56, 74)), 25: ((0.40, 76), (1.62, 74), (2.78, 69)),
    26: ((1.18, 71), (2.60, 74)), 27: ((1.53, 73),),
    28: ((0.74, 76), (2.06, 74)), 29: ((0.37, 78), (2.25, 74)),
    30: ((1.36, 76), (2.62, 78)), 31: ((0.57, 76), (2.61, 69)),
    32: ((0.88, 76), (2.67, 74)), 33: ((0.54, 74),),
    34: ((0.75, 76), (2.55, 73)), 35: ((1.30, 74),),
}

for bar_index, chord in enumerate(progression):
    start = 0.7 + bar_index * BAR
    root, voicing, upper = chords[chord]
    energy = np.interp(bar_index, (0, 5, 12, 18, 25, 30, 35), (0.65, 0.76, 0.88, 0.83, 1, 0.85, 0.62))
    last = bar_index == len(progression) - 1
    pad_duration = BAR * (2.12 if last else 1.45)

    pad(root, start, pad_duration, 0.093 * energy, 0.00)
    for index, note in enumerate((voicing[1], voicing[2], voicing[3], upper[1])):
        pad(note, start + 0.07 * index, pad_duration, (0.024 - 0.004 * index) * energy,
            (-0.62, 0.52, -0.35, 0.64)[index])

    piano(root + 12, start + 0.09, 0.17 * energy, -0.31)
    positions = (0.50, 1.28, 2.01, 2.94) if bar_index % 2 else (0.53, 1.23, 2.24, 3.12)
    for index, (position, note) in enumerate(zip(positions, voicing)):
        if last and index == 3:
            break
        human_timing = RANDOM.uniform(-0.025, 0.025)
        level = (0.108, 0.123, 0.098, 0.079)[index] * energy
        piano(note, start + position * BEAT + human_timing, level, (-0.37, -0.13, 0.17, 0.29)[index])

    for index, (position, note) in enumerate(melody.get(bar_index, ())):
        level = (0.148 if index == 0 else 0.106) * energy
        piano(note, start + position * BEAT + 0.016, level, 0.21)

    if 5 <= bar_index <= 32:
        for index, position in enumerate((1.75, 3.53) if bar_index % 2 else (0.90, 2.75)):
            pluck(upper[(bar_index + index) % len(upper)] - 12, start + position * BEAT,
                  (0.027 if index == 0 else 0.019) * energy, (-0.56, 0.48)[index])
    if 9 <= bar_index <= 30:
        pulse(start + 0.028, 0.091 * energy, 0.01)
        pulse(start + 2.56 * BEAT, 0.044 * energy, -0.05)

# Blend the dry instruments with short asymmetric reflections and a filtered echo tail.
dry = mix.copy()
room = 0.64 * dry + 0.36 * dry[:, ::-1]
for milliseconds, gain, opposite in ((19, 0.060, 1), (33, 0.067, 0), (47, 0.054, 1),
                                      (72, 0.052, 0), (97, 0.044, 1), (129, 0.039, 0),
                                      (171, 0.037, 1), (222, 0.031, 0), (298, 0.022, 1),
                                      (384, 0.020, 0), (471, 0.016, 1), (575, 0.011, 0),
                                      (681, 0.008, 1), (825, 0.005, 0)):
    delay = round(SAMPLE_RATE * milliseconds / 1000)
    reflection = room[: -delay - 6, ::-1] if opposite else room[: -delay - 6]
    softer = room[6:-delay, ::-1] if opposite else room[6:-delay]
    mix[delay + 6 :] += gain * (0.55 * reflection + 0.45 * softer)

t = times(DURATION)
fade_in = np.clip(t / 1.6, 0, 1)
fade_out = np.clip((DURATION - t) / 4.2, 0, 1)
mix *= (fade_in * fade_out)[:, None]
mix -= mix.mean(axis=0)
mix *= 10 ** (-5 / 20) / np.max(np.abs(mix))

output = Path(__file__).with_name("Vaupes_musica_original.wav")
with wave.open(str(output), "wb") as wav:
    wav.setnchannels(2)
    wav.setsampwidth(2)
    wav.setframerate(SAMPLE_RATE)
    wav.writeframes(np.rint(mix * 32767).astype("<i2").tobytes())
