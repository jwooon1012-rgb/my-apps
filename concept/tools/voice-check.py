# 목소리 검사: 만든 목소리를 받아쓰기(음성 인식) 프로그램 두 개로 받아 적어서 대본과 비교해요.
# Claude는 소리를 들을 수 없어서, 두 프로그램이 "같은 자리에서 둘 다" 다르게 들은 곳을 발음이 이상한 곳으로 봐요.
#
# usage: python voice-check.py <WORK_DIR> id...        (build.js를 돌린 뒤, 같은 WORK_DIR)
#        python voice-check.py --lint-only <WORK_DIR> id...   (모델 없이 대본 글만 검사)
# 필요: pip install sherpa-onnx soundfile numpy
#       ASR_DIR 폴더에 아래 두 모델을 풀어 두기 (GitHub의 k2-fsa/sherpa-onnx releases, asr-models)
#         sherpa-onnx-zipformer-korean-2024-06-24 , sherpa-onnx-whisper-small
import sys, os, re, json, difflib

args = sys.argv[1:]; lint_only = "--lint-only" in args; args = [a for a in args if a != "--lint-only"]
WORK, ids = args[0], args[1:]

# ---------- 1) 대본 글 검사 (소리가 같아 숫자가 헷갈리는 곳) ----------
NUM = "일|이|삼|사|오|육|칠|팔|구|십|백"
RULES = [
    (r"(^|[\s,])(?:마이너스 |플러스 )?(?:[" + "일이삼사오육칠팔구" + "]?십)?(?:" + NUM + ")(이를|일을)", "숫자+이를/일을: '이를'과 '일을'은 소리가 같아요 (2↔1, 12↔11). '이는', '이가', '이도'처럼 바꾸기"),
    (r"퀴즈", "'퀴'를 이 목소리가 잘 못 읽어요 ('피즈'·'히즈'로 들림). '문제!'로 바꾸기"),
    (r"(?:육|(?:^|[\s,])일)[!.?,]", "'육'·'일'이 쉼표나 문장 끝 바로 앞에 오면 받침이 약해 '유·요', '이'로 들려요. '육이야', '일이야', '육이고'처럼 뒤에 말을 붙이기"),
    (r"답은 (?:" + NUM + ")야", "'답은 오야'는 '답은 뭐야'로 들려요. '답은 플러스 오야', '답은 오가 돼'처럼"),
]
def lint(text):
    return [msg for pat, msg in RULES if re.search(pat, text)]

# ---------- 2) 받아쓰기 비교 ----------
U = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구']; DIG = dict(zip('0123456789', ['영'] + U[1:]))
def kn(n):
    n = int(n)
    if n == 0: return '영'
    out = ''
    for v, name in ((10000, '만'), (1000, '천'), (100, '백'), (10, '십'), (1, '')):
        q = n // v; n %= v
        if q: out += ('' if q == 1 and name else U[q]) + name
    return out
LAT = {'x': '엑스', 'y': '와이', 'a': '에이', 'b': '비', 'c': '씨', 'q': '큐', 'p': '피', 'e': '이'}
NAT = {'한': '일', '두': '이', '세': '삼', '네': '사'}
def norm(s, asr=False):
    s = s.lower()
    if asr:
        s = re.sub(r'(\d+)/(\d+)', lambda m: kn(m.group(2)) + '분의' + kn(m.group(1)), s)
        s = re.sub(r'-\s*(?=\d|[a-z])', '마이너스', s).replace('+', '더하기').replace('×', '곱하기')
        s = re.sub(r'[a-z]', lambda m: LAT.get(m.group(), ''), s)
    s = re.sub(r'(\d+)\.(\d+)', lambda m: kn(m.group(1)) + '점' + ''.join(DIG[c] for c in m.group(2)), s)
    s = re.sub(r'\d+', lambda m: kn(m.group()), s)
    s = re.sub(r'(한|두|세|네)\s*(?=배|개|번|자리|가지|칸)', lambda m: NAT[m.group(1)], s)
    return re.sub(r'[^\uac00-\ud7a3]', '', s)
def bad(ref, hyp):
    b = set()
    for t, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_opcodes():
        if t in ('replace', 'delete'): b.update(range(i1, i2))
    return b

recs = None
if not lint_only:
    import numpy as np, soundfile as sf, sherpa_onnx
    A = os.environ.get("ASR_DIR", "asr")
    Z = A + "/sherpa-onnx-zipformer-korean-2024-06-24"; W = A + "/sherpa-onnx-whisper-small"
    recs = [("z", sherpa_onnx.OfflineRecognizer.from_transducer(encoder=Z + "/encoder-epoch-99-avg-1.int8.onnx", decoder=Z + "/decoder-epoch-99-avg-1.onnx",
                                                                   joiner=Z + "/joiner-epoch-99-avg-1.int8.onnx", tokens=Z + "/tokens.txt", num_threads=4)),
            ("w", sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W + "/small-encoder.int8.onnx", decoder=W + "/small-decoder.int8.onnx",
                                                               tokens=W + "/small-tokens.txt", language="ko", num_threads=4))]
    def hear(wav):
        a, sr = sf.read(wav, dtype="float32")
        if a.ndim > 1: a = a.mean(1)
        x = np.linspace(0, len(a) - 1, int(len(a) * 16000 / sr)); a = np.interp(x, np.arange(len(a)), a).astype("float32")
        out = []
        for name, rc in recs:
            s = rc.create_stream()
            if name == "w": s.set_option("max_tokens_per_second", "40")  # 한국어는 글자가 많아서 기본값이면 뒤가 잘려요
            s.accept_waveform(16000, a); rc.decode_stream(s); out.append(s.result.text.strip())
        return out

total = flagged = 0
for vid in ids:
    O = os.path.join(WORK, "out_" + vid)
    for ln in json.load(open(os.path.join(O, "lines.json"))):
        total += 1; text = ln["text"]; notes = lint(text); heard = ""
        if recs:
            z, w = hear(os.path.join(O, ln["key"] + ".wav"))
            t = norm(text); both = bad(t, norm(z, True)) & bad(t, norm(w, True))
            if len(both) / max(1, len(t)) > .12:
                notes.append("두 받아쓰기가 함께 다르게 들은 비율 %.0f%%" % (100 * len(both) / len(t)))
                heard = f"\n     받아쓰기1: {z}\n     받아쓰기2: {w[:160]}"
        if notes:
            flagged += 1
            print(f"[{vid} {ln['key']}] {text}\n   - " + "\n   - ".join(notes) + heard)
print(f"\n{total}줄 중 {flagged}줄 확인 필요")
print("참고: 받아쓰기는 '좌표→자표', '곱하기→고파기'처럼 실제 발음대로 적기도 하고, 이 목소리는 '팔'·'빼기'·'끼리'의 소리(ㅍ·ㅃ·ㄲ)가 약해요. 숫자가 바뀌어 들리는 곳을 먼저 고치기.")
