# AIS (ALL IN SHUTTLECOCK) — Claude 작업 규칙

여러 배드민턴 동호회를 위한 플랫폼. 사용자가 결정하고, Claude가 문서·코드 작성과 검수를 맡는다.

@web/AGENTS.md

## 구조
- 루트 `00~18 *.md`: 설계 문서 (기준 문서). 코드보다 문서가 먼저다
- `web/`: Next.js 16 · React 19 · Tailwind v4 · TypeScript (strict). 루트에는 package.json이 없다
- `web/src/app/draft/NOTES.md`: UNDEF(미정) · DECIDE(결정 필요) · DOC(문서 충돌) 기록. Git 제외
- `web/src/mocks/`: 더미 데이터. Git 제외. 실제 코드(types·lib·features·components)는 mocks를 import하지 않는다
- 경로별 세부 규칙은 `.claude/rules/` (web, design)

## 대화
- 한국어로 답한다. 영어 용어에는 한국어 뜻을 붙인다. 예: features(기능들)
- 요청받은 것만 한다. 요청 밖의 아이디어는 문서·코드에 넣지 않고 NOTES의 UNDEF/DECIDE에 기록한 뒤 알린다
- 새 기능은 설계 문서 → 작성할 내용 1회 승인 → 구현. 단순 수정은 승인 없이 진행한다
- 해석이 갈리는 지시는 추측하지 말고 확인한다

## Git
- 커밋·푸시는 사용자가 요청할 때만
- 파일은 경로를 하나씩 지정해서 올린다
- 금지: `git add .` · `git add -A` · `git add -f` · `git clean -fdx` · force push
- 수정 금지: `web/AGENTS.md`, 추적 대상 `.gitignore`. Git 제외가 필요하면 `.git/info/exclude`에 넣는다
- 커밋하지 않는 것: `.claude/logs/`, `.claude/launch.json`, `.claude/settings.local.json`, draft, mocks

## 코드 공통
- 사용 금지: `new Date()`, `Date.now()`, `Math.random()`, `crypto.randomUUID()`
  - 같은 일을 하는 다른 방법(dayjs() 등 현재 시각·난수를 읽는 라이브러리)도 금지
  - 이유: Next.js 16 캐시 컴포넌트(`cacheComponents`) 환경에서 렌더할 때마다 값이 달라져, 미리 만들어 두는 페이지 생성이 실패하거나 서버·브라우저 화면이 어긋난다
  - 대안: 목업은 고정된 문자열(날짜·시간·ID)을 쓴다. 실제 기능은 서버(API·DB)가 만든 값을 받는다
  - 라이브러리 내부에서 쓰는 경우(예: Tiptap 편집기)는 그 부품을 브라우저 전용(`next/dynamic`, `ssr: false`)으로 불러온다
- 프로젝트 경로에 한글·공백이 있다. 명령과 경로는 항상 따옴표로 감싼다
- npm 명령은 `web/` 폴더에서 실행한다: `cd "web" && npm run typecheck`
- 개인정보(사용자 이메일 등)는 외부 서비스 요청에 넣지 않는다

## 디자인 요약 (자세한 내용은 rules/design)
- 색은 `globals.css`의 @theme 토큰만 쓴다. slate 등 토큰 밖의 색은 새로 쓰지 않는다
- 간격·모서리·브레이크포인트는 Tailwind 기본값을 허용한다
- 임의 값(`[...]`)은 새 코드에서 금지. 예외: 카카오·구글 로그인 공식 색, safe-area, 화면 높이 calc. 기존 임의 값은 그 파일을 고칠 때 정리한다
- 글자: 본문 최소 14px. `text-caption`(12px)은 날짜·배지 같은 보조 정보에만 쓴다

## 검수 (Claude가 직접, 다른 검증자 없음)
- 코드를 고치면 Stop Hook이 `npm run typecheck` + `npm run lint`를 자동으로 실행한다. 실패하면 고친다
- 3회 재시도 후에도 실패하면 더 고치지 말고, 미해결 오류를 검수 결과 보고 형식으로 정리해 알린다
- 기능 완성·커밋 전: `npm run build`
- UI를 바꿨을 때: dev 서버(`.claude/launch.json`의 "web") 실행 후 Playwright로 320 / 768 / 1280px 확인 (가로 스크롤 없음, 레이아웃 정상)
- 문서를 바꿨을 때: 관련 문서와 대조, 참조한 DECIDE/UNDEF 번호가 NOTES에 있는지, 예전 용어가 남았는지
- 검수 결과 보고 형식: `파일:줄 — 문제 — 근거 — 제안`. 마지막에 커밋 가능 여부 · 파일 목록 · 커밋 메시지 제안
