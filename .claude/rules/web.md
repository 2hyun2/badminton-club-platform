---
paths:
  - "web/**"
---

# web 세부 규칙

## Next.js 16 (Cache Components 켜짐)
- 쓰기 전에 `web/node_modules/next/dist/docs/`의 해당 문서를 확인한다
- `params`·`searchParams`·`cookies()`·`headers()`는 `<Suspense>` 안의 컴포넌트에서 읽는다. 페이지 맨 위에서 바로 await하지 않는다
- 정적 시안에는 필요 없는 `Suspense`를 넣지 않는다
- 동적 주소 페이지는 `generateStaticParams`를 둔다. 제목은 `generateMetadata` + 레이아웃의 title template
- 화면 주소 타입은 전역 `PageProps<"/경로">` · `LayoutProps<"/경로">`를 쓴다. 주소를 추가·이동하면 `npx next typegen`
- 스트리밍 뒤 `notFound()`는 HTTP 200 + noindex가 된다 (UNDEF-48, 알고 쓴다)
- 페이지 전체를 `"use client"`로 만들지 않는다. 상태가 필요한 부분만 따로 뺀다

## 주소와 route group (DECIDE-23)
- `(public)`: 로그인 없이 공개 (`/clubs/[clubSlug]/…` 동호회 홈페이지)
- `(onboarding)`: `/onboarding`
- `(member)`: 로그인 필요 (`/clubs` 찾아보기, `/clubs/new` 개설, `/me/…` "나"의 화면, `/club/[clubSlug]/…` 회원용 동호회 내부·운영진)
- `/clubs/`(복수) = 공개 홈페이지, `/club/`(단수) = 로그인 필요한 동호회 내부. 둘을 섞지 않는다 (2026-12-03 수정)
- 데이터는 공용, 화면은 관점별이다 (14 "데이터는 공용, 화면은 관점별"). 새 화면 주소는 "누구 입장에서 보는가"로 정한다: 나 → `/me`, 그 동호회 안 → `/club/[slug]`, 바깥 방문자 → `/clubs/[slug]`. 관점별 가공 함수는 `features/me/` · `features/club/` · `features/club-site/`에 두고, 데이터 모양(`types/`)은 함께 쓴다
- route group은 코드를 나누는 묶음일 뿐 권한을 주지 않는다. 권한은 서버에서 다시 확인한다
- `/me`는 항상 목록이다. 마지막으로 본 동호회로 자동 진입하지 않는다
- 돌아갈 주소(`next`)는 `/`로 시작하고 `//`가 아닌 사이트 안 상대 경로만 허용한다
- 동호회 slug는 `features/club/slug.ts`의 예약어 검사를 거친다

## 폴더 역할
- `types/`: 화면에서 쓰는 타입 (실제 값)
- `lib/`: 도메인과 무관한 도구 (예: `regions.ts` 법정동코드 시·도 2자리 / 시·군·구 5자리)
- `features/<도메인>/`: 그 도메인의 상수·계산 함수 (예: `club/constants.ts` 급수 목록, `me/constants.ts` 권한 이름)
- `components/ui/`·`components/layout/`·`components/editor/`: 여러 화면이 함께 쓰는 부품
- `mocks/`: 더미 데이터만. 실제 모듈을 다시 내보내는(re-export) 것은 괜찮다
- 페이지 전용 부품은 그 페이지 폴더 안에 둔다 (예: `clubs/[clubSlug]/ClubSiteNav.tsx`)

## 정해진 값
- 급수: `CLUB_SKILL_LEVEL_OPTIONS` (초심·D조·C조·B조·A조·준자강·자강). 다른 목록을 새로 만들지 않는다
- 권한: `admin` · `manager` · `member` 3개. 화면에는 직책을 보여 주고, 권한 이름은 내 페이지·회원 페이지에서만 (DECIDE-26·27)
- 사는 곳·동호회 지역은 `lib/regions.ts`의 법정동코드 체계를 쓴다

## 접근성 (DECIDE-14, 최소 ARIA)
- 쓰는 것: 폼 오류(`aria-invalid` + `aria-describedby`), 모달(`aria-modal`, `aria-labelledby`), 상태 알림(`aria-live`), 현재 메뉴(`aria-current`), 아이콘만 있는 버튼의 이름, 장식 아이콘의 `aria-hidden`
- 쓰지 않는 것: `nav`·`section` 같은 영역에 붙이는 `aria-label`. 기본 HTML로 뜻이 전달되면 ARIA를 더하지 않는다

## 뒤로가기
- `BackLink`(`components/layout/PageTop.tsx`)는 항상 `href`와 `label`을 직접 넣는다. `router.back()`을 쓰지 않는다
- 어디로 돌아가는지는 문서 02의 뒤로가기 표를 따른다. 표에 없는 화면이면 NOTES에 기록하고 묻는다

## 글 편집기 (DECIDE-22)
- Tiptap 3.33.1로 버전을 고정한다. 확장 기능을 더하려면 승인을 받는다
- 본문은 JSON(`JSONContent`)으로 저장하고, 화면에 보이기 전에 `features/editor/rich-text.ts`의 `sanitizeRichText`를 거친다
- 사진 주소는 https 또는 같은 사이트만 허용한다. `blob:`은 미리보기에서만

## 주석
- 한국어로 "왜"를 적는다. 근거가 되는 문서 번호·DECIDE 번호를 붙인다
- 임시 값은 `TEMP: UNDEF-번호 — 내용`, 할 일은 `TODO: 내용`으로 쓴다
