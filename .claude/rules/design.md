---
paths:
  - "web/**"
---

# 디자인 세부 규칙

기준 파일: `web/src/app/css/globals.css`. 원래 색은 `:root` 변수, Tailwind 이름은 `@theme`에서 연결한다.
토큰을 더하거나 값을 바꾸려면 승인을 받는다 (01 디자인 시스템, 15 CSS 기반 규칙).

## 색 토큰

| 클래스 이름 | 값 | 용도 |
| --- | --- | --- |
| `brand` | #2563EB | 브랜드, 주요 동작, 링크, 선택 표시 |
| `brand-hover` | #1D4ED8 | 주요 버튼 눌림·hover |
| `brand-bg` | #DBEAFE | 선택된 항목 배경 |
| `brand-subtle` | #EFF6FF | 연한 강조 배경, 카드·버튼 hover |
| `app-bg` | #F8FAFC | 앱 전체 배경 |
| `surface` | #FFFFFF | 카드·입력칸 배경 |
| `text-main` | #0F172A | 기본 글자 |
| `text-muted` | #64748B | 보조 글자, 설명 |
| `border-main` | #E2E8F0 | 카드·구분선 테두리 |
| `border-strong` | #94A3B8 | 입력칸·컨트롤 테두리 |
| `danger` / `danger-hover` | #DC2626 / #B91C1C | 오류, 삭제 |
| `success` | #16A34A | 성공 |
| `warning` | #D97706 | 주의, 승인 대기 |

- 상태 배지처럼 연한 배경이 필요하면 토큰에 투명도를 붙인다. 예: `bg-warning/10`
- 흰 글자는 `text-white`를 쓴다 (주요·위험 버튼 위)

## 글자 토큰

| 클래스 | 크기 / 줄 높이 / 굵기 | 용도 |
| --- | --- | --- |
| `text-display` | 28px / 1.25 / 700 | 로그인·랜딩의 큰 제목 |
| `text-heading-1` | 24px / 1.3 / 700 | 화면 제목 (한 화면에 하나) |
| `text-heading-2` | 20px / 1.35 / 700 | 섹션 제목 |
| `text-heading-3` | 18px / 1.4 / 600 | 카드·목록 제목 |
| `text-body` | 16px / 1.5 / 400 | 기본 본문 |
| `text-body-sm` | 14px / 1.45 / 400 | 카드 설명, 표 본문, 버튼·라벨 |
| `text-caption` | 12px / 1.4 / 400 | 날짜·배지 같은 보조 정보만 |

- 글꼴은 Pretendard 하나다 (`font-sans`). 다른 글꼴을 더하지 않는다
- 굵기만 바꿀 때는 `font-semibold`처럼 Tailwind 기본 클래스를 덧붙인다

## 공통 클래스 (`@layer components`)

### page-container
- 화면 본문의 가로 폭과 좌우 여백: 최대 64rem, 좌우 16px(모바일) / 24px(768px 이상)
- 페이지의 `<main>`에 붙인다. 예: `<main className="page-container py-6 md:py-8">`

### card
- `card`: 테두리 + 흰 배경 + 둥근 모서리(lg) + 안쪽 여백 16px
- `card card-lg`: 큰 카드. 모서리 xl, 여백 20px
- `card card-link`: 눌러서 이동하는 카드. hover 때 테두리 `brand`, 배경 `brand-subtle`. `<Link>`에 붙인다

### btn
- 항상 `btn` + 종류 하나를 함께 쓴다. 높이 40px, 글자 `text-body-sm` 굵게
- `btn-primary`: 화면의 주된 동작 하나 (제출, 저장)
- `btn-secondary`: 보조 동작 (찾아보기, 취소가 아닌 다른 길)
- `btn-ghost`: 덜 중요한 동작 (취소, 닫기, 목록으로)
- `btn-danger`: 삭제·탈퇴처럼 되돌리기 어려운 동작
- 비활성은 `disabled` 속성만 준다. 색은 `.btn:disabled`가 처리하므로 따로 칠하지 않는다
- 이동은 `<Link className="btn …">`, 동작은 `<button type="button|submit" className="btn …">`

### input · label
- `<label className="label" htmlFor={id}>` + `<input className="input" id={id}>` 짝으로 쓴다
- 오류일 때는 `aria-invalid="true"`만 주면 빨간 테두리가 된다. 오류 문구는 `aria-describedby`로 잇는다
- 체크박스·라디오는 `components/ui/controls.tsx`의 `CheckboxInput` · `RadioInput`을 쓴다

### 그 밖의 부품
- 상태 배지: `components/ui/StatusBadge.tsx`. 색은 토큰 3개를 맞춰서 넘긴다. 예: `border-brand bg-brand-subtle text-brand`, `border-warning bg-warning/10 text-warning`
- 제목 영역: `components/layout/PageTop.tsx`의 `PageHeading`

## 반응형
- 기준 폭: 320px(가장 좁은 휴대폰), `md` 768px, `lg` 1024px
- 휴대폰 기준으로 먼저 쓰고, `md:`·`lg:`로 넓힌다
- 카드 목록 기본형: `grid gap-3 md:grid-cols-2 lg:grid-cols-3`

## 새 코드에서 허용하는 임의 값

| 구분 | 허용 값 | 쓰는 곳 |
| --- | --- | --- |
| 카카오 로그인 공식 색 | `#FEE500`(배경·테두리), `#FADA0A`(hover), `text-black` | `app/intro/SocialLoginButtons.tsx` |
| 구글 로그인 공식 색 | `#747775`(테두리), `#1F1F1F`(글자), `bg-white`, hover `#F8FAFC`, 로고 `#4285F4` `#34A853` `#FBBC05` `#EA4335` | 같은 파일 |
| safe-area | `pb-[env(safe-area-inset-bottom)]` | 화면 아래에 붙는 시트·바 |
| 화면 높이 calc | `max-h-[calc(100dvh-1.5rem)]`, `md:max-h-[calc(100dvh-3rem)]` | 모달 (`components/ui/Modal.tsx`) |

- 새 코드에서 위 표에 없는 임의 값이 필요하면 쓰지 말고 NOTES에 기록한 뒤 묻는다
- 기존 코드에는 표 밖의 값이 남아 있다. 모두 정리 대상이며, 그 파일을 고칠 때 Tailwind 기본값이나 토큰으로 바꾼다. 예:
  - `app/intro/SocialLoginButtons.tsx`: `h-[46px]`, `outline-blue-600`, Apple 로그인 색(`#767676` 테두리, `hover:bg-[#F5F5F7]`). Apple 색을 카카오·구글처럼 예외로 둘지는 사용자 결정 전
  - `components/ui/Modal.tsx`: 딤 `bg-slate-900/50`(TEMP: UNDEF-11), `duration-[…ms]` 애니메이션 시간, `md:max-w-[40rem]`
  - 그 밖: `max-w-[40rem]`, `grid-cols-[7rem_1fr]` 등 폭·칸 너비
