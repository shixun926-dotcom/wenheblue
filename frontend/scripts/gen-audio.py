#!/usr/bin/env python3
"""站内演示音乐生成器（纯程序合成，CC0，无第三方录音）。

用法：
    python scripts/gen-audio.py               # 生成全部预设曲目
    python scripts/gen-audio.py still-water   # 只生成指定曲目
    python scripts/gen-audio.py --list        # 列出全部预设

输出：public/audio/<slug>.mp3（22050Hz 单声道 80kbps）

新增一首的流程：在 PRESETS 里加一段配置 → 运行脚本 → 在 content/music.json 加一条。
"""
from __future__ import annotations

import pathlib
import sys

import lameenc
import numpy as np

SR = 22050
BITRATE = 80
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio"


def midi(n: int) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


def osc(freq: float, n: int, kind: str) -> np.ndarray:
    t = np.arange(n) / SR
    if kind == "tri":
        return (2 / np.pi) * np.arcsin(np.sin(2 * np.pi * freq * t))
    if kind == "bell":
        return (
            np.sin(2 * np.pi * freq * t)
            + 0.38 * np.sin(2 * np.pi * freq * 2.01 * t)
            + 0.16 * np.sin(2 * np.pi * freq * 3.02 * t)
        ) / 1.55
    if kind == "pad":
        # 三路微失谐叠加，产生缓慢的拍频，比单正弦更像弓弦
        return (
            np.sin(2 * np.pi * freq * t)
            + 0.55 * np.sin(2 * np.pi * freq * 1.004 * t)
            + 0.35 * np.sin(2 * np.pi * freq * 0.996 * t)
        ) / 1.9
    return np.sin(2 * np.pi * freq * t)


def add_note(
    buf: np.ndarray,
    offset: float,
    note: int | float,
    dur: float,
    amp: float,
    kind: str,
    attack: float = 0.02,
    decay: float = 0.0,
    release: float = 0.4,
) -> None:
    start = int(offset * SR)
    if start >= len(buf):
        return
    n = min(int(dur * SR), len(buf) - start)
    if n <= 8:
        return
    freq = midi(note) if isinstance(note, int) else float(note)
    wave = osc(freq, n, kind)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / max(attack, 1e-3))
    if decay > 0:
        env = env * np.exp(-t * decay)
    tail = min(int(release * SR), n)
    if tail > 2:
        env[-tail:] *= np.linspace(1, 0, tail) ** 1.4
    buf[start : start + n] += amp * env * wave


def apply_space(buf: np.ndarray, taps: tuple[tuple[float, float], ...]) -> np.ndarray:
    """简易多抽头延迟，代替卷积混响，成本极低。"""
    out = buf.copy()
    for delay, gain in taps:
        k = int(delay * SR)
        if 0 < k < len(out):
            out[k:] += gain * buf[:-k]
    return out


def lowpass(buf: np.ndarray, cutoff: float) -> np.ndarray:
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    out = np.empty_like(buf)
    acc = 0.0
    for i, v in enumerate(buf):
        acc += a * (v - acc)
        out[i] = acc
    return out


def render(spec: dict) -> np.ndarray:
    duration = spec["duration"]
    chord_len = duration / len(spec["chords"])
    buf = np.zeros(int(duration * SR))

    for index, (bass, notes) in enumerate(spec["chords"]):
        start = index * chord_len
        add_note(buf, start, bass, chord_len * 0.99, spec["bass_amp"], "pad", attack=0.5, release=1.2)
        add_note(buf, start, bass - 12, chord_len, spec["sub_amp"], "sine", attack=0.9, release=1.5)
        for note in notes[: spec["pad_count"]]:
            add_note(
                buf,
                start,
                note,
                chord_len * 0.97,
                spec["pad_amp"],
                "pad",
                attack=spec["pad_attack"],
                decay=0.02,
                release=1.0,
            )

        step = spec["step"]
        t = 0.0
        k = spec["arp_offset"]
        while t < chord_len - spec["arp_len"] * 0.5:
            note = notes[k % len(notes)]
            add_note(
                buf,
                start + t,
                note,
                spec["arp_len"],
                spec["arp_amp"],
                spec["arp_kind"],
                attack=0.008,
                decay=spec["arp_decay"],
                release=min(0.7, spec["arp_len"]),
            )
            if spec.get("pulse"):
                add_note(buf, start + t, spec["pulse"], 0.22, spec["pulse_amp"], "sine", attack=0.004, decay=9.0)
            t += step
            k += 1

    shaped = lowpass(buf, spec["cutoff"])
    shaped = apply_space(shaped, spec["taps"])

    peak = float(np.max(np.abs(shaped))) or 1.0
    shaped *= spec["loudness"] / peak

    fade_in = int(spec.get("fade_in", 1.6) * SR)
    fade_out = int(spec.get("fade_out", 2.4) * SR)
    if fade_in:
        shaped[:fade_in] *= np.linspace(0, 1, fade_in) ** 1.2
    if fade_out:
        shaped[-fade_out:] *= np.linspace(1, 0, fade_out) ** 1.3
    return shaped


def encode(samples: np.ndarray) -> bytes:
    pcm = (np.clip(samples, -1, 1) * 32000).astype("<i2").tobytes()
    enc = lameenc.Encoder()
    enc.set_bit_rate(BITRATE)
    enc.set_in_sample_rate(SR)
    enc.set_channels(1)
    enc.set_quality(2)
    return enc.encode(pcm) + enc.flush()


SPACE_SMALL = ((0.029, 0.30), (0.043, 0.22), (0.067, 0.16), (0.097, 0.11), (0.131, 0.08))
SPACE_LARGE = ((0.041, 0.38), (0.073, 0.30), (0.113, 0.22), (0.167, 0.15), (0.223, 0.10), (0.293, 0.07))

PRESETS: dict[str, dict] = {
    # 夜曲：A 小调，慢速琶音，暗而不闷
    "nocturne-in-a-minor": {
        "duration": 40.0,
        "chords": [
            (45, [57, 60, 64, 69, 72]),
            (41, [53, 57, 60, 65, 69]),
            (36, [60, 64, 67, 72, 76]),
            (43, [55, 59, 62, 67, 71]),
        ],
        "pad_count": 3,
        "pad_amp": 0.07,
        "pad_attack": 1.2,
        "bass_amp": 0.15,
        "sub_amp": 0.09,
        "step": 0.62,
        "arp_len": 2.6,
        "arp_kind": "tri",
        "arp_amp": 0.085,
        "arp_decay": 1.5,
        "arp_offset": 1,
        "cutoff": 2600,
        "loudness": 0.72,
        "taps": SPACE_SMALL,
    },
    # 静水：D 多利亚，极稀疏，钟音
    "still-water": {
        "duration": 48.0,
        "chords": [
            (38, [62, 65, 69, 72, 76]),
            (41, [65, 69, 72, 76, 81]),
            (36, [60, 64, 67, 72, 76]),
            (43, [59, 62, 67, 69, 74]),
        ],
        "pad_count": 4,
        "pad_amp": 0.06,
        "pad_attack": 2.0,
        "bass_amp": 0.13,
        "sub_amp": 0.11,
        "step": 1.55,
        "arp_len": 4.2,
        "arp_kind": "bell",
        "arp_amp": 0.075,
        "arp_decay": 0.85,
        "arp_offset": 2,
        "cutoff": 2000,
        "loudness": 0.70,
        "taps": SPACE_LARGE,
    },
    # 夜行列车：A 小调，密集脉冲，有推进感
    "night-train": {
        "duration": 44.0,
        "chords": [
            (45, [57, 60, 64, 67, 69, 72]),
            (40, [52, 55, 59, 64, 67, 71]),
            (41, [53, 57, 60, 65, 69, 72]),
            (43, [55, 59, 62, 67, 71, 74]),
        ],
        "pad_count": 3,
        "pad_amp": 0.05,
        "pad_attack": 0.8,
        "bass_amp": 0.16,
        "sub_amp": 0.10,
        "step": 0.32,
        "arp_len": 0.5,
        "arp_kind": "sine",
        "arp_amp": 0.10,
        "arp_decay": 5.5,
        "arp_offset": 0,
        "pulse": 33,
        "pulse_amp": 0.09,
        "cutoff": 3400,
        "loudness": 0.74,
        "taps": SPACE_SMALL,
    },
    # 纸灯笼：C 大调五声，明亮轻盈
    "paper-lanterns": {
        "duration": 40.0,
        "chords": [
            (36, [60, 62, 64, 67, 69, 72]),
            (45, [57, 60, 64, 67, 69]),
            (41, [53, 57, 60, 65, 69]),
            (43, [55, 59, 62, 67, 69]),
        ],
        "pad_count": 3,
        "pad_amp": 0.06,
        "pad_attack": 1.0,
        "bass_amp": 0.13,
        "sub_amp": 0.07,
        "step": 0.46,
        "arp_len": 1.1,
        "arp_kind": "tri",
        "arp_amp": 0.085,
        "arp_decay": 2.6,
        "arp_offset": 2,
        "cutoff": 4200,
        "loudness": 0.74,
        "taps": SPACE_SMALL,
    },
    # 长曝光：F# 小调，接近静止的长音
    "long-exposure": {
        "duration": 52.0,
        "chords": [
            (42, [54, 57, 61, 66, 69]),
            (38, [50, 54, 57, 62, 66]),
            (45, [57, 61, 64, 69, 73]),
            (40, [52, 56, 59, 64, 68]),
        ],
        "pad_count": 5,
        "pad_amp": 0.055,
        "pad_attack": 3.2,
        "bass_amp": 0.12,
        "sub_amp": 0.12,
        "step": 2.6,
        "arp_len": 6.0,
        "arp_kind": "bell",
        "arp_amp": 0.06,
        "arp_decay": 0.55,
        "arp_offset": 3,
        "cutoff": 1600,
        "loudness": 0.68,
        "taps": SPACE_LARGE,
    },
}


def human_time(seconds: float) -> str:
    total = int(round(seconds))
    return f"{total // 60}:{total % 60:02d}"


def main(argv: list[str]) -> int:
    if "--list" in argv:
        for slug, spec in PRESETS.items():
            print(f"{slug:22s} {human_time(spec['duration'])}")
        return 0

    targets = [a for a in argv if not a.startswith("-")] or list(PRESETS)
    unknown = [t for t in targets if t not in PRESETS]
    if unknown:
        print(f"未知曲目：{', '.join(unknown)}", file=sys.stderr)
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for slug in targets:
        spec = PRESETS[slug]
        samples = render(spec)
        data = encode(samples)
        target = OUT_DIR / f"{slug}.mp3"
        target.write_bytes(data)
        print(f"{slug:22s} {human_time(spec['duration']):>5s}  {len(data) / 1024:6.0f} KB  -> {target.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
