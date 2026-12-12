# Production state

| 항목 | 상태 |
|---|---|
| 단계 | 플레이어블 캠페인 슬라이스 |
| 빌드 | 0.1.0 |
| 캠페인 | 6구역 × 3블록 = 18블록 + 폭풍 보스 |
| 언어 | ko-KR, en |
| 플랫폼 | 데스크톱, 태블릿(가로·세로), 휴대폰 세로 |
| 스타일 | 밤의 종이 마을 (코드 드로잉 SVG) |
| 사운드 | WebAudio 합성 (외부 파일 없음) |
| 저장 | localStorage v2 |

## 완료

- 18레벨 회로 데이터와 해답·오개념 자동 테스트 (`qa/levels-test.mjs`, 18/18).
- 회로 해석기: 닫힌 회로, 직렬·병렬, 도체·부도체, 합선·퓨즈, 전압·과전압, 전력 예산.
- 도판 입력: 단자 두 번 탭, 구리/고무, 스위치, 퓨즈 교체, 합선 끊기, 프로브, 되돌리기.
- 마을: 6구역 장면, 창문 점등, 퀘스트 마커, 하늘·찜릿 반응, 폭풍.
- 메타: 별 3개, 코인, 배지 13종, 전기 신문, 고스트 회로, 지도, 꾸미기 9종, 랭크.
- 다국어: ko-KR/en 297키, 실행 중 전환.
- 에이전트: `window.__GA__`, informed 베이스라인, 18레벨 승리 확인.
- 배포: https://wbmaker2.github.io/current-town/ (`gh-pages` 브랜치, GitHub Pages).
- 에이전트 실사용자 플레이 테스트와 수정: 스위치/퓨즈 필수화, 되돌리기 예산, 합선 전선 히트, 폭풍 실제 절단, 태블릿 여백, 달 위치, 드래그 연결. 기록 `qa/playtest-notes.md`.
- 좁은 화면 마을 시야 수정: 마을 패널이 가로로 넓을 때 배경을 확장한 넓은 viewBox를 쓰고, 달·집·영웅이 잘리지 않게 함. 세로 화면은 한 칸 배치로 전환. `game/js/art.js`, `game/js/main.js`, `game/css/style.css`.

## 검증 결과

- `ga validate`: 8/8 PASS.
- `ga verify` 통과: launch, render, input, determinism, restart, readability, onboarding, world,
  i18n, feel, life, notext, anim, ux, copy, dominance, assets, art staging.
- 수정 후 플레이어 검사 10개(i18n, onboarding, readability, copy, world, feel, notext, anim, life, ux) 재통과.
- 2026-12-12 좁은 화면 수정 후: `node qa/levels-test.mjs` 18/18, 390·640·768·860·900·1024·1080·1280 브라우저와
  1024×1366·1080×1920 세로 확인. `ga` CLI가 환경에서 제거되어 `ga validate`/`ga verify`는 재실행하지 못했다.
- 대기/범위 밖: art A2 (DOM 실시간 캔버스 검사), outcome (무작위 8% > 5% 튜토리얼 밸런스),
  difficulty (캠페인 압박 체크포인트), groundTruth (오개념 에이전트 기회), spec (소유자 리뷰),
  env/coverage/mastery (전체 학습 환경 브리지), firstlook/blind (독립 새내기 리뷰).

## 확인 대기 (사람)

- 소유자 플레이 세션과 발언 기록 (스타일·그레이박스·슬라이스).
- 초등 5~6학년 블라인드 플레이테스트 5명.
- 현직 초등 과학 교사의 회로 모델·안전 문구 검수.
- 독립 아트 리뷰와 요구사항 리뷰.
- 학습 전이 과제(게임 밖) 측정. 게임 안에서는 채점하지 않는다.

## 알려진 한계

- 회로는 이상 소자 근사다. 실제 전선 저항·발열·퓨즈 시간-전류 곡선은 모델링하지 않는다.
- 6구역 보스의 폭풍은 턴제 이벤트다. 실시간 압박은 없다.
- 음성 연기, 클라우드 저장, 멀티플레이는 범위 밖이다.
