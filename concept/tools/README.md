# 또박이 개념 영상 만들기

각 영상 페이지(`../<id>.html`)의 대사(`say`)를 무료 AI 한국어 목소리 **MeloTTS**로 읽어서

1. `../voice/<id>.js` — 대사별 목소리 길이 (페이지가 이 길이에 맞춰 장면 시간을 정해요)
2. `../voice/<id>.mp3` — 장면 시각에 맞춰 이어 붙인 목소리 + 배경음악 + 효과음 (웹 페이지에서 재생)
3. `../<id>.mp4` — 화면 + 소리(목소리·배경음악·효과음)를 합친 세로 영상 (720×1280, 30fps)

을 만들어요. 표지 그림(`../poster/<id>.jpg`)은 `poster.js`로 만들어요.

## 준비 (한 번만)

- Node.js, Playwright(Chromium), ffmpeg
- Python 3.11 가상환경에 MeloTTS 소스와 필요한 패키지
  - `git clone https://github.com/myshell-ai/MeloTTS`
  - `pip install torch torchaudio "transformers==4.27.4" "num2words==0.5.12" "jamo==0.4.1" g2pkk anyascii "librosa==0.9.1" soundfile txtsplit cached_path tqdm loguru "numpy<2" scipy "setuptools<70" python-mecab-ko cmudict`
  - 한국어만 쓰도록 고친 곳 (다른 언어 모듈이 없어도 되게):
    - `melo/text/cleaner.py`: `from . import korean`, `language_module_map = {"KR": korean}`
    - `melo/text/__init__.py`의 `get_bert`: 한국어(`kr_bert`)만 불러오기
    - `g2pkk/g2pkk.py`: `from nltk.corpus import cmudict` → `import cmudict`, 그 아래 `nltk.download` 부분 지우기
  - 처음 실행할 때 huggingface.co 에서 모델(`myshell-ai/MeloTTS-Korean`, `kykim/bert-kor-base`)을 받아요. 받은 뒤에는 `HF_HUB_OFFLINE=1` 로 실행해도 돼요.

## 실행

```bash
MELO_PY=/path/to/venv/bin/python MELO_DIR=/path/to/MeloTTS node build.js slope
```

```bash
node poster.js integer lineq ineq system slope factor quad
```

- `--no-video` 를 붙이면 목소리만 만들어요 (대사를 고치고 길이만 확인할 때).
- 같은 대사는 `tts-cache`에 저장해 두어서 다시 만들지 않아요.
- 목소리: 속도 1.08, 살짝 높게(1.06배), 음량 맞춤(loudnorm).
- 배경음악·효과음: `sounds.py`가 직접 합성해요 (외부 음원을 쓰지 않아 저작권 걱정이 없어요).
  - 배경음악: 96BPM 잔잔한 피아노 아르페지오 20초, 끊김 없이 반복. 목소리가 나올 때는 자동으로 작아져요(사이드체인).
  - 효과음: pop(뽁), swish(슥), whoosh(장면 전환), tick(카운트다운), ding(정답), sparkle(반짝), correct(확인), wrong(틀림).
  - 장면마다 효과음 시각은 각 페이지 장면의 `sfx`에 적어요. 첫 장면·퀴즈는 `TB.introSfx`, `TB.quizSfx`.

## 영상 종류

- 개념 영상: `<id>.html` (18편). 장면 순서: 인사 → 개념 장면들 → 자주 하는 실수(`T.oops`) → 핵심 정리(`T.summary`) → 퀴즈.
- 유형 풀이 영상: `<id>-sol.html` (7편, `kind: "sol"`, `of: <개념 영상 id>`). 장면 순서: 인사 → 문제 읽기(`T.problem`) → 풀이 단계 → 자주 하는 실수 → 핵심 정리 → 퀴즈.
- 새 영상을 만든 뒤: `node poster.js <id>` (표지), `node durations.js` (목록 페이지 길이).
