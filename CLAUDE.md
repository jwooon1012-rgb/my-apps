# 작업 규칙 (Claude용)

이 저장소는 작은 공부방에서 실제로 쓰는 웹 앱 모음이에요. 선생님(사용자)은 개발자가 아니에요.

## 말하는 방식
- 설명은 **쉬운 한국어**로 짧게. 전문 용어는 꼭 필요할 때만, 쓰면 한 줄로 풀어 주기.
- 끝나면 "무엇을 했는지 / 선생님이 확인할 것 / 다음에 할 수 있는 것"을 짧게 알려 주기.
- 소리(목소리 발음, 음악 느낌)는 Claude가 들을 수 없으니 선생님께 확인을 부탁하기.

## 폴더
- `classnote/` 수업 노트, `worksheet/` 보충 문제지(실전·도전 문제 틀은 `worksheet/problems-pro.js`, 교재 문제를 베끼지 않고 같은 유형으로 새로 만듦), `concept/` 또박이 개념 영상.
- 문제지 단원 19개 (이름 → 영상 id). 모두 개념 영상이 있음.
  - 처음 7개: 정수의 계산 → integer(문제지 id: int), 일차방정식 → lineq, 일차부등식 → ineq,
    연립방정식 → system(문제지 id: sys), 일차함수의 기울기 → slope, 인수분해 → factor, 이차방정식 → quad.
  - 새 7개(`worksheet/problems-more.js`): 문자와 식 → expr, 정비례와 반비례 → prop, 유리수와 순환소수 → decimal,
    지수법칙 → expo, 제곱근 → sqrt, 곱셈 공식 → mult, 이차함수의 그래프 → parab. (문제지 id = 영상 id)
  - 문장제 5개(`worksheet/problems-word.js`, 문제지 id 끝에 w): 일차방정식의 활용 → lineqw, 연립방정식의 활용 → sysw,
    일차부등식의 활용 → ineqw, 일차함수의 활용 → slopew, 이차방정식의 활용 → quadw. 영상은 원래 단원 것(lineq, system, ineq, slope, quad)을 씀.
    문장제는 기본에서도 풀이 칸이 넓은 모양(한 장에 10문제).
- 유형 풀이 영상: 처음 7개 단원만 `<영상 id>-sol` (예: system-sol). 문제지 문제 장에는 개념 영상 QR,
  정답 장에는 유형 풀이 QR(풀이 영상이 없는 새 7개 단원은 개념 영상 QR, 문장제 중 lineqw·ineqw·quadw는 lineq-sol·ineq-sol·quad-sol, sysw·slopew는 개념 영상)이 찍힘.
- **실전 모의고사**(`worksheet/exam.html`, 중1·중2·중3, 화면 위에서 학년 고름): 학교 시험처럼 기본 객관식 18문항(70점) + 서술형 5문항(30점), 45분(문항 수는 객관식 0~30, 서술형 0~10에서 고를 수 있고 배점·시간이 맞춰 바뀜, 주소에 `&mc=12&sr=3`), 2단 A4, OMR 답안지, 정답·해설(서술형 채점 기준 포함).
  - 문제 틀: `exam-core.js`(보기 만들기·배점·시험지 짜기) + 학년별 단원(범위는 한 학년 안에서만, 활용 포함):
    - 중1 `exam-g1a.js`(소인수분해 prime, 정수와 유리수 intq, 문자와 식 expr), `exam-g1b.js`(일차방정식 lineq, 좌표평면과 그래프 coord — 정비례·반비례 포함)
    - 중2 `exam-g2a.js`(유리수와 순환소수 dec, 식의 계산 calc), `exam-g2b.js`(일차부등식 ineq, 연립방정식 sys, 일차함수 func)
    - 중3 `exam-g3a.js`(제곱근과 실수 sqrt, 다항식의 곱셈 mult), `exam-g3b.js`(인수분해 factor, 이차방정식 quad, 이차함수 parab)
    - 기하(도형)·통계 단원은 아직 없음.
  - 오답 보기는 학생들이 실제로 하는 실수에서 만들고, 수 보기는 작은 수부터 차례로. 정답 번호는 시험지마다 고르게(각 3~4번).
  - 주소 예: `exam.html#range=sys,func&seed=1234` (같은 seed면 같은 시험지, 학년은 범위로 정해짐).
  - 정답 재검산: `sh worksheet/tools/exam-check/run.sh 1000` (문제 글만 읽고 답을 따로 계산해 비교, 425유형 = 중1 136 + 중2 161 + 중3 128, 다항식 전개 도우미 `pol.js`). 문제 유형을 고치거나 새로 만들면 검산기도 함께 고치고 꼭 돌리기.
- 새 문제 유형을 고친 뒤에는 생성 문제를 많이 뽑아 NaN·"1x"·"+ −"·조사 오류 등을 검사하고, 샘플을 직접 읽어 확인하기.

## 자주 하는 일
- **문제지 PDF**: `node worksheet/tools/make-pdf.js jobs.json 출력폴더`
  - jobs.json 예: `[{"class":"중2A","unit":"연립방정식","count":10,"level":0,"who":""}]`
  - 모의고사: `{"class":"중2A","type":"모의고사","range":"중2 연립방정식, 중2 일차함수","who":"","mc":18,"sr":5}` (mc·sr은 비우면 18·5, 범위 앞의 "중2 "는 있어도 없어도 됨, 학년이 섞이면 실패) → 문제지+답안지 PDF와 `_정답해설` PDF(선생님용) 두 개.
  - count는 10/16/20, level 0(기본)=계산 연습, 1(실전)=교재 B단계 유형, 2(도전)=C단계 응용. "기본"/"실전"/"도전" 글자도 됨. 문제 1장 + 정답·풀이 1장이 나옴. 결과는 출력폴더의 `summary.json`.
- **개념 영상**: `concept/tools/README.md` 참고 (MeloTTS 목소리 → 배경음악·효과음 → mp4).
  - 영상 목록은 `concept/player.js`의 LIST. 새 영상을 넣으면 `concept/index.html`의 INFO에 한 줄 소개를 쓰고 `node concept/tools/durations.js`로 길이를 적음.
  - 장면 도우미: `T.problem`(문제 카드), `T.oops`(자주 하는 실수), `T.summary`(핵심 정리), `T.brace`, `T.sqrt`, `T.fnOn`, `T.m`(위첨자 `x^{2}`).
- 개념 영상 주소: `https://jwooon1012-rgb.github.io/my-apps/concept/<id>.html`
  (GitHub Pages가 꺼져 있으면 404. 켜는 것은 저장소 주인이 Settings → Pages에서 해야 함.)

## 주간 문제지 공장 (매주 목요일 밤 9시쯤 자동, 예약 작업 trig_01RpCELdb7H5SXBxkivPnyjK)
- 구글 시트 「이번 주 수업 계획」(ID `1URoW5RgzgNSt_WSv5Cd0zmGNO4U0GeRDnNCipcIcZDk`, 탭 `계획`, 열: 반 | 단원 | 문제 수 | 난이도 | 학생 이름)
  탭 `모의고사`(열: 반 | 범위1 | 범위2 | 범위3 | 학생 이름 | 객관식 문항 수 | 서술형 문항 수, 범위 드롭다운은 "중1 소인수분해"처럼 학년이 붙은 15개 단원(학년별 색), 한 줄은 같은 학년으로, 문항 수는 비우면 18·5)
  시트의 단원·범위·문제 수·난이도·문항 수 칸은 모두 드롭다운(클릭해서 고름)
- 구글 계정: jungwon1012 (Claude 커넥터도 이 계정에 연결). GitHub 계정은 jwooon1012-rgb.
- 결과 폴더: 구글 드라이브 「또박이 주간 문제지」(ID `1PN265-TvpbKwcr3aA3GsJytS03YqJjn_`) 안에 날짜 폴더(예: `2026-12-17 문제지`)를 만들어 PDF를 올림.
- 학생·학부모에게 보내는 일은 **선생님이 직접** 함. Claude는 만들고 올리기까지만.

## 코드 바꿀 때
- 작업 브랜치에서 커밋 → PR → 선생님이 원하면 머지. 머지된 뒤에는 브랜치를 main에서 다시 시작.
- 학생 이름 같은 개인 정보는 저장소에 커밋하지 않기.
- 선생님 확인이 필요한 것: 저장소 설정 변경, 외부로 보내는 일(메일·공유), 파일 삭제.
