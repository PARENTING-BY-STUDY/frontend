# PARENTING BY STUDY - Frontend 개발 규칙

## 1. 범위

- React 19, Vite, JavaScript(JSX)를 사용한다. 서버 데이터는 TanStack Query, 화면 간 공유 상태만 Zustand로 관리한다.
- Spring Boot(`VITE_API_BASE_URL`)만 호출한다. FastAPI와 `/internal/**`은 호출하지 않는다.
- `VITE_` 값은 브라우저에 공개되므로 비밀값을 넣지 않는다.
- 스탯·보상·정답·엔딩은 계산하지 않고 서버 응답을 표시한다.

## 2. 작업 방식

- AI는 요청받은 화면 범위에서 `frontend/` 파일을 직접 만들고 수정한다.
- 화면 하나 또는 API 하나 단위로 작업한다. 쓰지 않는 파일을 미리 만들지 않는다.
- `backend/`와 `ai/`는 읽기만 한다. 의존성 추가·변경은 먼저 확인받는다.
- 브랜치 생성, 커밋, push, PR은 사용자가 한다.
- 명세와 backend의 Controller·DTO를 확인하고, 둘이 다르면 구현 전에 알린다.
- 없는 API와 필드를 지어내지 않는다. 미구현 API의 목 데이터는 `src/features/{기능}/api`에 두고 `TODO(API ID)`를 남긴다.

## 3. 구조

| 위치 | 역할 |
| --- | --- |
| `src/app` | 라우터, QueryClient, Provider |
| `src/api` | axios 인스턴스, 인증 헤더, 공통 오류 변환 |
| `src/features/{기능}` | 기능별 `api`, `hooks`, `components`, `pages` |
| `src/components` | 두 기능 이상에서 쓰는 UI |
| `src/styles` | 색·글자·간격 토큰 |

- 호출 순서는 page → hook → api다. 컴포넌트에서 axios를 직접 호출하지 않는다.
- 다른 feature의 내부 파일을 직접 import하지 않는다.

## 4. API 연동

- 인증은 `Authorization: Bearer {accessToken}`을 사용한다. 쿠키와 refresh API는 사용하지 않는다.
- 토큰은 `sessionStorage`에 저장한다. 새로고침해도 유지되고 탭을 닫으면 지워진다.
- 오류는 `businessCode`로 구분한다. 형식은 `{ statusCode, businessCode, message, fieldErrors? }`다.
- `AUTHENTICATION_REQUIRED`, `AUTH_TOKEN_INVALID`, `AUTH_TOKEN_EXPIRED`, `SESSION_REPLACED`를 받으면 토큰을 지우고 로그인으로 이동한다.
- `INVALID_CREDENTIALS`도 401이지만 로그인 폼 오류로 표시한다.
- 로그인 후 이동은 `GET /v1/members/me/entry`의 `nextScreen`을 따른다.
- `Idempotency-Key`가 필요한 요청은 사용자 행동 1회마다 UUID를 만들고, 같은 요청을 재시도할 때 재사용한다.
- 자료 상태가 `QUEUED`, `PROCESSING`이면 다시 조회하고 `READY`, `FAILED`이면 멈춘다.
- ID는 문자열로 다룬다. backend CORS는 `PATCH`를 허용하지 않는다.

## 5. 화면과 디자인

- 첫 화면을 만들기 전에 `design/`에 색, 글꼴, 레이아웃 원칙을 정하고 `src/styles` 토큰으로 옮긴다.
- 토큰에 없는 색과 글자 크기를 임의로 추가하지 않는다.
- 데이터를 불러오는 화면은 로딩, 빈 상태, 오류, 성공을 모두 구현한다.
- 화면은 1920×1140 무대를 기준으로 만들고 모바일 폭은 지원하지 않는다.
- 키보드 포커스와 모션 감소 설정을 지원한다.
- 버튼은 "제출"보다 "딸 만나기"처럼 결과가 보이는 말로 쓴다.

## 6. 완료 기준

- `npm run lint`와 `npm run build`가 통과한다.
- 실제 backend로 성공 1건과 실패 1건을 확인한다. 목 데이터로만 확인했으면 그렇게 보고한다.
- 변경 파일, 확인 결과, 남은 목 데이터를 보고한다.
