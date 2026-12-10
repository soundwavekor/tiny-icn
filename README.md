# Tiny ICN

국내 공항 15곳의 실제 비행기 움직임을 실시간으로 보여 줍니다. `실제 운항` 버튼을 끄면 미니어처 시뮬레이션이 나옵니다.

공항 배치도(`airports/`)는 © OpenStreetMap 기여자(ODbL) 자료를 `tools/airports.pl`로 줄인 것입니다. 비행기 위치는 자원봉사 수신기(adsb.lol) 자료라, 수신기가 먼 공항에서는 지상과 낮은 고도의 비행기가 안 보일 수 있어요.

https://soundwavekor.github.io/tiny-icn/

화면 위 '공항' 선택 상자로 국내 공항 15곳을 볼 수 있어요: 인천, 김포, 김해, 제주, 청주, 대구, 광주, 무안, 울산, 여수, 사천, 포항경주, 군산, 원주, 양양.
주소 뒤에 `?ap=공항코드`를 붙여도 돼요 (예: `?ap=CJU`).

'항로 지도' 버튼을 누르면 이륙한 비행기가 도착 공항까지 날아가는 모습을 지도에서 볼 수 있어요.
항로 지도 바탕은 Natural Earth 자료(world-atlas)를 씁니다.

'실제 운항'을 켠 채 '항로 지도'를 누르면 한국 상공의 실제 비행기 위치를 약 20초 간격으로 볼 수 있어요 (adsb.lol, ODbL · Cloudflare Worker 중계: `worker/`).
실제 운항에서 비행기를 누르면 그 기체의 실제 사진을 Planespotters.net(없으면 airport-data.com)에서 찾아 찍은 사람 이름과 함께 보여 줘요.

검색 칸에 도착 도시·공항 이름(한글·영문)·공항 코드·나라를 넣으면 그곳으로 가는 비행기의 편명, 지금 위치, 진행률, 남은 거리·시간을 보여 줘요.

실제 운항에서는 편명으로 adsbdb.com(api.adsbdb.com)에서 출발·도착 공항을 찾아 보여 주고, 지금 보이는 비행기들이 오가는 해외 공항을 주황 점으로 지도에 표시해요.

중계가 안 될 때는 GitHub Actions가 The OpenSky Network(opensky-network.org)에서 받아 `live-data` 브랜치에 저장한 자료를 씁니다. 5분마다 예약돼 있지만 GitHub 사정으로 1~2시간씩 늦기도 해서, 10분 넘은 자료는 쓰지 않습니다 (`.github/workflows/live.yml`).
