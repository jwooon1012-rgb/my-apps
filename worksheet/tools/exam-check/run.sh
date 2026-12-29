#!/bin/sh
# 모의고사 정답 재검산: 문제 글만 읽고 답을 따로 계산해 표시된 정답과 비교해요.
# 사용: sh worksheet/tools/exam-check/run.sh [유형마다 뽑을 문제 수, 기본 300]
cd "$(dirname "$0")" && for t in prime intq expr lineq coord basic cong plane solid rep freq dec calc ineq sys func tri para sim pyth case prob sqrt mult factor quad parab trig circ disp corr; do node $t.js ${1:-300} | grep -v '^✓'; done
