# 실시간 중계 서버 (Cloudflare Worker)

`live-relay.js`는 adsb.lol(ODbL)에서 한국 주변 비행기 자료를 받아 Tiny ICN 페이지에 전해 주는 중계 서버예요.
배포 주소: https://tiny-icn-live.chsm0219-bb2.workers.dev/korea
받은 자료는 20초 동안 같은 Cloudflare 지점의 방문자끼리 나눠 써요.

## 고치는 방법

Cloudflare 대시보드 → Workers 및 Pages → `tiny-icn-live` → 코드 편집 → `live-relay.js` 내용을 붙여 넣고 → 배포.

## 참고

- 처음에는 OpenSky Network를 쓰려 했지만, Cloudflare Worker에서 OpenSky로 연결하면 522(연결 시간 초과)가 나서 adsb.lol로 바꿨어요.
- OpenSky 자료는 GitHub Actions(`.github/workflows/live.yml`)가 5분마다 `live-data` 브랜치에 저장하고, Worker가 응답하지 않을 때 페이지가 대신 씁니다.
