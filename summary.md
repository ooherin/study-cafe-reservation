#### E2E 테스트 결과

✅ **7개 중 7개 통과**

| 결과 | 테스트 | 시간 |
|---|---|---|
| ✅ | 예약하면 시간표가 바로 바뀌고, 새로고침해도 남아 있다 | 1.0초 |
| ✅ | 드래그로 연속된 시간을 선택하고, 날짜를 바꾸면 초기화된다 | 0.8초 |
| ✅ | 이름과 전화번호 형식이 틀리면 에러를 보여주고 예약하지 않는다 | 0.6초 |
| ✅ | 다른 사람이 먼저 예약했으면 안내하고 시간표를 갱신한다 | 0.6초 |
| ✅ | 지난 날짜와 지난 시간은 선택할 수 없다 | 0.4초 |
| ✅ | API: 같은 시간에 20명이 동시에 예약해도 한 명만 성공한다 | 0.1초 |
| ✅ | API: 지난 날짜의 예약은 거절한다 | 0.0초 |

#### 화면

**✅ 예약하면 시간표가 바로 바뀌고, 새로고침해도 남아 있다**

<img src="IMAGE_BASE_URL/1.png" width="700">

**✅ 드래그로 연속된 시간을 선택하고, 날짜를 바꾸면 초기화된다**

<img src="IMAGE_BASE_URL/2.png" width="700">

**✅ 이름과 전화번호 형식이 틀리면 에러를 보여주고 예약하지 않는다**

<img src="IMAGE_BASE_URL/3.png" width="700">

**✅ 다른 사람이 먼저 예약했으면 안내하고 시간표를 갱신한다**

<img src="IMAGE_BASE_URL/4.png" width="700">

**✅ 지난 날짜와 지난 시간은 선택할 수 없다**

<img src="IMAGE_BASE_URL/5.png" width="700">

📎 [영상 포함 전체 리포트 다운로드](https://github.com/ooherin/study-cafe-reservation/actions/runs/52740420161/artifacts/18236288483) (압축을 풀고 `index.html` 열기, 30일 보관)

[실행 로그](https://github.com/ooherin/study-cafe-reservation/actions/runs/52740420161) · 커밋 9ee15c52516ff996678227f71bea1db513045630
