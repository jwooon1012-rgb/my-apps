# 또박이 영상용 배경음악·효과음을 직접 합성해요 (외부 음원 없음 → 저작권 걱정 없음)
# usage: python sounds.py outdir   -> bgm.wav (끊김 없이 반복되는 20초), pop/swish/whoosh/tick/ding/sparkle/correct/wrong.wav
import sys, os, wave
import numpy as np

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else "sounds"
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def save(name, x, peak=0.9):
    x = np.asarray(x, dtype=np.float64)
    m = np.max(np.abs(x)) or 1.0
    x = x / m * peak
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def t_(dur):
    return np.arange(int(SR * dur)) / SR


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def lowpass(x, k):
    """간단한 이동 평균 저역 통과 (k: 창 크기)"""
    if k <= 1:
        return x
    c = np.cumsum(np.concatenate([np.zeros(k), x]))
    return (c[k:] - c[:-k]) / k


def keys(f, dur, vel=1.0):
    """부드러운 전자피아노 느낌: 사인 + 약한 배음, 빠른 어택, 지수 감쇠"""
    t = t_(dur)
    env = np.minimum(t / 0.008, 1) * np.exp(-t * 3.2)
    tone = np.sin(2 * np.pi * f * t) + 0.28 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6) + 0.08 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 9)
    return vel * env * tone


def bass(f, dur, vel=1.0):
    t = t_(dur)
    env = np.minimum(t / 0.01, 1) * np.exp(-t * 2.2)
    return vel * env * (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t))


def shaker(dur=0.09, vel=1.0):
    t = t_(dur)
    n = rng.standard_normal(len(t))
    n = n - lowpass(n, 6)  # 높은 소리만
    return vel * n * np.exp(-t * 45)


def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]


# ---------------- 배경음악: 96BPM, 8마디, C - Am - F - G (두 번) ----------------
BPM = 96
beat = 60 / BPM
bars = 8
L = bars * 4 * beat
total = int(SR * L)
bgm = np.zeros(total + SR * 3)  # 꼬리는 앞으로 감아 붙여요
chords = [  # (근음, 화음 구성음) midi
    (48, [60, 64, 67, 72]), (45, [57, 60, 64, 69]), (41, [57, 60, 65, 69]), (43, [55, 59, 62, 67]),
    (48, [60, 64, 67, 72]), (45, [57, 60, 64, 69]), (41, [57, 60, 65, 69]), (43, [55, 59, 62, 67]),
]
arp = [0, 1, 2, 3, 2, 1, 2, 1]  # 8분음표 아르페지오 순서
melody = [  # 두 번째 4마디에만 아주 단순한 멜로디 (박, midi, 길이)
    (16, 76, 1.5), (17.5, 74, .5), (18, 72, 2), (20, 72, 1.5), (21.5, 74, .5), (22, 76, 2),
    (24, 77, 1.5), (25.5, 76, .5), (26, 74, 2), (28, 74, 1), (29, 76, 1), (30, 79, 2),
]
for b, (root, notes) in enumerate(chords):
    t0 = b * 4 * beat
    add(bgm, bass(hz(root), beat * 1.8, .55), t0)
    add(bgm, bass(hz(root), beat * 1.2, .35), t0 + 2.5 * beat)
    for k, idx in enumerate(arp):
        v = .32 if k % 2 == 0 else .22
        add(bgm, keys(hz(notes[idx]), beat * 1.4, v), t0 + k * beat / 2)
    for k in range(8):
        add(bgm, shaker(vel=.05 if k % 2 else .025), t0 + k * beat / 2 + (beat / 4 if k % 2 else 0))
for at, m, d in melody:
    add(bgm, keys(hz(m), beat * d + .4, .26), at * beat)
loop = bgm[:total].copy()
loop[: len(bgm) - total] += bgm[total:]  # 끝에서 넘친 소리를 앞에 더해 끊김 없이
save("bgm", loop, .8)

# ---------------- 효과음 ----------------
# pop: 짧게 올라가는 '뽁'
t = t_(.11)
f = 420 + 900 * (t / .11)
save("pop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 32) * np.minimum(t / .004, 1))

# swish: 선 그릴 때 '슥'
t = t_(.32)
n = lowpass(rng.standard_normal(len(t)), 4) - lowpass(rng.standard_normal(len(t)), 40) * .3
env = np.sin(np.pi * np.clip(t / .32, 0, 1)) ** 2
save("swish", n * env, .7)

# whoosh: 장면 넘어갈 때 부드러운 '휙'
t = t_(.5)
n = lowpass(rng.standard_normal(len(t)), 14)
env = (t / .5) ** 1.5 * np.exp(-((t - .34) / .12) ** 2 * .5) * np.exp(-np.maximum(t - .34, 0) * 10)
save("whoosh", n * env, .6)

# tick: 카운트다운 '똑'
t = t_(.12)
save("tick", (np.sin(2 * np.pi * 1320 * t) + .5 * np.sin(2 * np.pi * 2640 * t)) * np.exp(-t * 55))


def bell(f, dur, v=1.0):
    t = t_(dur)
    parts = [(1, 1), (2.01, .45), (3.02, .2), (4.2, .08)]
    return v * sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * (2.6 + r)) for r, a in parts) * np.minimum(t / .003, 1)


# ding: 답이 나올 때 '딩동'
x = np.zeros(int(SR * 1.6)); add(x, bell(hz(84), 1.2), 0); add(x, bell(hz(91), 1.3, .9), .14)
save("ding", x)

# sparkle: 반짝 (도미솔도 빠른 아르페지오)
x = np.zeros(int(SR * 1.0))
for i, m in enumerate([84, 88, 91, 96, 100]):
    add(x, bell(hz(m), .6, .7 - i * .08), i * .055)
save("sparkle", x, .7)

# correct: 확인 체크 '띠링'
x = np.zeros(int(SR * .9)); add(x, bell(hz(79), .6, .8), 0); add(x, bell(hz(86), .8), .1)
save("correct", x, .8)

# wrong: 틀린 후보 '뚜'
t = t_(.28)
save("wrong", (np.sin(2 * np.pi * 196 * t) + .4 * np.sin(2 * np.pi * 294 * t)) * np.exp(-t * 9) * np.minimum(t / .01, 1), .6)
print("sounds ->", OUT)
