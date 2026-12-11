# usage: python tts.py lines.json outdir  -> writes <key>.wav and durations.json
import sys, os, json, hashlib, subprocess, warnings
warnings.filterwarnings("ignore")
sys.path.insert(0, os.environ.get("MELO_DIR", "MeloTTS"))  # MeloTTS 소스 폴더
lines = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
cache = os.path.join(os.path.dirname(os.path.abspath(out)), "tts-cache"); os.makedirs(cache, exist_ok=True)
model = None
durs = {}
PITCH = 1.06
for ln in lines:
    speed = ln.get("speed", 1.08)
    h = hashlib.sha1(f"{ln['text']}|{speed}|{PITCH}".encode()).hexdigest()[:16]
    c = os.path.join(cache, h + ".wav")
    if not os.path.exists(c):
        if model is None:
            from melo.api import TTS
            model = TTS(language="KR", device="cpu")
        raw = c + ".raw.wav"
        model.tts_to_file(ln["text"], model.hps.data.spk2id["KR"], raw, speed=speed, quiet=True)
        # 살짝 높은 목소리 + 앞뒤 무음 정리 + 음량 맞춤
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
            f"asetrate=44100*{PITCH},aresample=44100,atempo={1/PITCH:.5f},"
            "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
            "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100", "-ac", "1", c], check=True)
        os.remove(raw)
    dst = os.path.join(out, ln["key"] + ".wav")
    subprocess.run(["cp", c, dst], check=True)
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst]).decode())
    durs[ln["key"]] = round(d, 3)
    print(ln["key"], round(d, 2), ln["text"], flush=True)
json.dump(durs, open(os.path.join(out, "durations.json"), "w"), ensure_ascii=False, indent=1)
