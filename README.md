# 전기가 흐르는 마을

정전이 일어난 밤의 마을에서, 어린 전기 기사가 전선을 잇고 회로를 시험하며 축제의 불을 밝히는
전기 회로 퍼즐. 브라우저에서 바로 실행되는 정적 웹 게임입니다.

## 배포

- 게임: **https://wbmaker2.github.io/current-town/**
- 소스: **https://github.com/WBmaker2/current-town**
- `main`은 소스·문서, `gh-pages`는 게임 빌드(정적 파일)입니다. GitHub Pages는 `gh-pages` 루트를 제공합니다.

## 실행

```bash
ga serve .
```

터미널에 표시된 주소를 엽니다. `?lang=en` 또는 `?lang=ko-KR`로 언어를 고를 수 있습니다.
`?seed=N`으로 시드를 고정합니다. 오프라인에서도 동작하며 외부 네트워크를 쓰지 않습니다.

## 조작

- 도판의 단자 두 개를 차례로 탭해 전선을 놓습니다. 같은 두 단자를 다시 탭하면 전선이 빠집니다.
- 구리/고무로 전선 재질을 바꿉니다. 고무는 전기를 막습니다.
- 스위치를 탭해 열고 닫습니다. 퓨즈가 나가면 탭해 갈아 끼웁니다.
- 빨간 합선 전선을 탭해 끊습니다.
- **시험**을 누르면 회로가 계산됩니다. 해 지기 1칸을 씁니다.
- 단자를 고르고 **프로브**를 누르면 전압을 잽니다. 해 지기 1칸을 씁니다.
- 키보드: `Tab` 이동, `Enter` 선택, `Z` 되돌리기, `Space` 시험, `M` 소리, `H` 힌트, `Esc` 취소.

## 구조

```
game/
  index.html
  ga-kernel.js      # Game-Anything 커널 (헤드리스 환경이 읽는 경로)
  rules.js          # 레벨 데이터 + 회로 해석 + 상태 전이 (DOM 없음)
  css/style.css
  js/board.js       # 회로 도판 SVG + 배선
  js/art.js         # 밤의 종이 마을 SVG
  js/ui.js          # HUD, 지도, 작업실, 신문, 결과
  js/campaign.js    # 별·코인·배지·저장
  js/audio.js       # WebAudio 합성음
  js/i18n.js        # ko-KR/en 실시간 전환
  js/main.js        # 부트와 흐름
agents/informed.mjs # informed 베이스라인
design/             # 지식 지도, 레벨 계획, 아트 바이블
docs/               # 설계, 구현 계획, 업데이트 내역
qa/                 # 레벨/정책 테스트, 로케일/매니페스트 생성기
```

## 테스트

```bash
node qa/levels-test.mjs     # 18레벨 해답·오개념 (18/18)
ga spec-check . --lint
ga validate .               # 실행·렌더·입력·재시작·읽기·온보딩·월드
ga verify .                 # 여섯 플레이어 검사 + 스펙
```

`ga validate`는 8개 항목 모두 통과합니다. `ga verify`에서는 실행·새내기 안내·느낌·생명감·
텍스트 숨김·모션·UX·복사·다국어·결정성·지배 전략·에셋·스테이징이 통과하고, 아트 실시간
캡처(A2), 캠페인 압박, 오개념 에이전트, 소유자 리뷰, 전체 학습 환경 브리지는 대기 또는
범위 밖으로 기록되어 있습니다. 자세한 내용은 `production/STATE.md`와 `qa/verification.json`을
보세요.

## 안전

이 게임의 회로는 안전한 가상 회로입니다. 실제 전기는 위험합니다. 집에서는 어른과 함께
전기를 다루세요.

## 저작

코드·글·SVG·소리는 이 프로젝트에서 새로 만들었습니다. Game-Anything 커널과 하네스는
해당 라이선스를 따릅니다. 외부 이미지·음원 파일을 쓰지 않습니다.
