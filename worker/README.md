# 실시간 중계 서버 (Cloudflare Worker)

`opensky-relay.js`는 OpenSky Network에서 한국 상공 비행기 자료를 받아 Tiny ICN 페이지에 전해 주는 중계 서버예요.
방문자가 여럿이어도 OpenSky에는 22초에 한 번만 요청해요.

## 설치 (Cloudflare 웹 화면에서)

1. https://dash.cloudflare.com 에 로그인 → 왼쪽 **Compute (Workers)** → **Workers & Pages** → **Create** → **Create Worker** (Hello World)
2. 이름을 `tiny-icn-live`로 정하고 **Deploy**
3. **Edit code** → 편집기 내용을 모두 지우고 `opensky-relay.js` 내용을 붙여 넣기 → **Deploy**
4. Worker의 **Settings → Variables and Secrets → Add**
   - `OPENSKY_CLIENT_ID` (Type: Secret) — OpenSky의 client_id
   - `OPENSKY_CLIENT_SECRET` (Type: Secret) — OpenSky의 client_secret
5. 주소 `https://tiny-icn-live.<계정이름>.workers.dev/korea` 를 열어 `{"t":...,"s":[...],"auth":true}`가 나오면 성공

## OpenSky API 클라이언트 만들기

1. https://opensky-network.org 회원 가입 후 로그인
2. **Account** 페이지 → **API Client** → 새 클라이언트 만들기 → client_id와 client_secret 확인
   (비밀값은 Cloudflare 설정에만 넣고, 페이지나 저장소에는 넣지 마세요)

## 페이지 연결

`index.html`의 `const LAPI='';`에 Worker 주소(`https://tiny-icn-live.<계정이름>.workers.dev`)를 넣으면 약 20초 간격 실시간으로 바뀌어요.
Worker가 응답하지 않으면 페이지는 GitHub에 저장된 5~10분 간격 자료로 돌아가요.
