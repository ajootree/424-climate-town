export const VERSION=1;
export const ENERGY={attack:10,skill:25,charge:20};
export const HAIRSTYLES=['짧은 삐침','일자 단발','둥근 곱슬','가르마 묶음'];
export const HAIR_COLORS=['갈색','검정','금색','남색'];
export const CHARTS={
 "assessment": {
  "id": "assessment",
  "title": "○○시의 폭염 일수",
  "labels": [
   "2014",
   "2015",
   "2016",
   "2017",
   "2018",
   "2019",
   "2020",
   "2021",
   "2022",
   "2023"
  ],
  "series": [
   {
    "name": "연습 자료",
    "values": [
     7.5,
     8.5,
     20.5,
     8.8,
     31.2,
     14.2,
     3.5,
     15,
     6.7,
     13
    ],
    "color": "#bf694b"
   }
  ],
  "unit": "일",
  "yMax": 35,
  "tick": 5,
  "scope": "2014~2023년 · 평가지 연습 자료",
  "source": {
   "label": "제공된 단원평가지 15~16번",
   "kind": "exercise",
   "detail": "지역명이 없는 학습 자료이며 기상청 실측으로 확인한 자료가 아님"
  },
  "baseline": {
   "value": 8.5,
   "label": "평년 8.5일"
  },
  "normalPeriod": "1991~2020년",
  "note": "일수의 소수도 그대로 비교해요."
 },
 "heatAnnual": {
  "id": "heatAnnual",
  "title": "전국 연간 폭염 일수",
  "labels": [
   "2018",
   "2019",
   "2020",
   "2021",
   "2022",
   "2023",
   "2024"
  ],
  "series": [
   {
    "name": "관측값",
    "values": [
     31,
     13.1,
     7.7,
     11.8,
     10.6,
     14.2,
     30.1
    ],
    "color": "#bf694b"
   }
  ],
  "unit": "일",
  "yMax": 35,
  "tick": 5,
  "scope": "2018~2024년 · 전국 관측 지점 평균",
  "source": {
   "label": "기상청 · 2025년 9월 기후특성",
   "kind": "observed",
   "url": "https://www.weather.go.kr/kma/servlet/NeoboardProcess?bid=press&fno=3&k=ATC202510021108063_cb89a714-27fb-4600-8cbf-1b1305a660bb.pdf&mode=download&num=1194555&ses=USERSESSION",
   "date": "2025-10-02",
   "detail": "붙임 6, 12쪽: 연도별 전국 평균 폭염일수 중 2018~2024년 연간 값"
  },
  "baseline": {
   "value": 11,
   "label": "평년 11.0일"
  },
  "normalPeriod": "1991~2020년",
  "note": "소수 일수는 여러 관측 지점의 평균이에요."
 },
 "heatMonth": {
  "id": "heatMonth",
  "title": "2024년 월별 폭염 일수",
  "labels": [
   "5월",
   "6월",
   "7월",
   "8월",
   "9월"
  ],
  "series": [
   {
    "name": "2024년",
    "values": [
     0,
     2.8,
     4.3,
     16.9,
     6
    ],
    "color": "#bf694b"
   },
   {
    "name": "평년",
    "values": [
     0.1,
     0.7,
     4.1,
     5.9,
     0.2
    ],
    "color": "#799986"
   }
  ],
  "unit": "일",
  "yMax": 20,
  "tick": 5,
  "scope": "2024년 5~9월 · 전국 관측 지점 평균",
  "source": {
   "label": "기상청 · 2025년 9월 기후특성",
   "kind": "observed",
   "url": "https://www.weather.go.kr/kma/servlet/NeoboardProcess?bid=press&fno=3&k=ATC202510021108063_cb89a714-27fb-4600-8cbf-1b1305a660bb.pdf&mode=download&num=1194555&ses=USERSESSION",
   "date": "2025-10-02",
   "detail": "붙임 6, 12쪽: 2024년과 평년의 월별 폭염일수"
  },
  "normalPeriod": "1991~2020년",
  "note": "같은 달의 관측값과 평년을 비교해요."
 },
 "coldWinter": {
  "id": "coldWinter",
  "title": "겨울철 전국 한파 일수",
  "labels": [
   "2022/23",
   "2023/24",
   "2024/25"
  ],
  "series": [
   {
    "name": "관측값",
    "values": [
     7,
     3.1,
     4.3
    ],
    "color": "#bf694b"
   }
  ],
  "unit": "일",
  "yMax": 8,
  "tick": 2,
  "scope": "12월~다음 해 2월 · 전국 62개 지점 평균",
  "source": {
   "label": "기상청 · 겨울철 기후특성",
   "kind": "observed",
   "url": "https://www.kma.go.kr/kma/flexer/html/press/2025/03/05/ATC202503051608232_efdb598c-48f5-47f3-aeb8-8f021da046b5.hwp.files/Sections1.html",
   "date": "2025-03-06",
   "detail": "2024/25년 보도자료 22쪽 및 2023년 보도자료 평년대비 표",
   "additionalUrl": "https://www.kma.go.kr/kma/flexer/html/press/2024/03/07/ATC202403070815211_cbca8a57-1622-4e31-92dd-bbf53a214057.hwp.files/Sections1.html"
  },
  "baseline": {
   "value": 6.4,
   "label": "평년 6.4일"
  },
  "normalPeriod": "1991~2020년",
  "note": "2024/25는 2024년 12월~2025년 2월이에요."
 },
 "coldSnow": {
  "id": "coldSnow",
  "title": "한파와 눈, 같은 변화일까?",
  "labels": [
   "한파 일수",
   "눈일수"
  ],
  "series": [
   {
    "name": "2024/25년",
    "values": [
     4.3,
     21.9
    ],
    "color": "#bf694b"
   },
   {
    "name": "평년",
    "values": [
     6.4,
     15.9
    ],
    "color": "#799986"
   }
  ],
  "unit": "일",
  "yMax": 25,
  "tick": 5,
  "scope": "2024/25년 겨울 · 각 요소별 전국 평균",
  "source": {
   "label": "기상청 · 2024/25년 겨울철 기후특성",
   "kind": "observed",
   "url": "https://www.kma.go.kr/kma/flexer/html/press/2025/03/05/ATC202503051608232_efdb598c-48f5-47f3-aeb8-8f021da046b5.hwp.files/Sections1.html",
   "date": "2025-03-06",
   "detail": "22쪽 평년대비 표. 한파 62개, 눈일수 13개 관측 지점"
  },
  "normalPeriod": "1991~2020년",
  "note": "한파 62지점·눈 13지점 평균. 같은 요소끼리 비교해요."
 }
};
export const QUESTS=[
 {"title":"텅 빈 광장의 비밀","goal":"반짝이는 단서 3곳 찾기","fact":"폭염은 지나친 더위예요.","reward":30},
 {"title":"배달원의 멈춘 수레","goal":"몬스터를 물리치고 상자 배달","fact":"폭염에는 밖에서 활동하기 힘들어요.","reward":50},
 {"title":"쉼터에 필요한 물품","goal":"쉼터 물품 3개 모으기","fact":"폭염은 건강에도 피해를 줘요.","reward":60},
 {"title":"관측 기록을 되찾아라","goal":"관측 기록 3장 모으기","fact":"약 30년처럼 오랜 기록을 비교해요.","reward":60},
 {"title":"큰 나무 아래의 수호석","goal":"보스를 이기고 마을 돕기","fact":"지금 대비하고, 꾸준히 실천해요.","reward":100}
];
export const QUESTIONS=[
 {"level":0,"q":"맑은 날과 폭염을 구별할 핵심 단서는?","a":["지나친 더위로 생활이 불편한가","구름이 거의 없는가","여름에 해당하는 날인가"],"correct":0,"hint":"더위의 정도와 생활의 불편을 함께 살펴봐.","art":"hero"},
 {"level":0,"q":"폭염과 가뭄의 설명이 맞는 것은?","a":["폭염은 비가 적음, 가뭄은 지나친 더위","폭염은 지나친 더위, 가뭄은 비나 눈이 지나치게 적음","두 현상 모두 비가 많이 내린다는 뜻"],"correct":1,"hint":"더위와 비·눈의 양은 서로 다른 단서야.","art":"chief"},
 {"level":0,"q":"기후변화를 알아볼 자료는?","a":["오늘 오전과 오후의 기온 차이만","한 해의 가장 더웠던 하루만","일반적인 기후와 비교할 오랜 날씨 기록"],"correct":2,"hint":"기후변화는 오랜 기간의 변화를 살펴야 해.","art":"caretaker"},
 {"level":1,"q":"폭염 때 냉방을 더 사용하면 무엇이 늘 수 있을까?","a":["야외에서 일하는 시간만","전기를 사용하는 양","난방에 쓰는 에너지의 양만"],"correct":1,"hint":"냉방 사용 증가는 전력 수요와 연결돼.","art":"courier"},
 {"level":1,"q":"폭염에 대비해 야외 작업을 바꾸는 방법은?","a":["옷만 바꾸고 한낮에 몰아서 일하기","일을 모두 마친 뒤에만 쉬기","덜 더운 시간으로 나누어 쉬며 일하기"],"correct":2,"hint":"일하는 시간과 장소를 함께 조정해.","art":"crate"},
 {"level":1,"q":"폭염이 사람의 건강에 주는 영향은?","a":["더위로 어지럽고 몸이 힘들 수 있다","수도관이 얼어 터질 수 있다","논과 밭이 강물에 잠길 수 있다"],"correct":0,"hint":"몸의 이상은 건강 피해의 예야.","art":"hero"},
 {"level":2,"q":"물과 그늘을 함께 준비하는 까닭은?","a":["물을 마시고 더위를 피해 쉬기 위해","배달 시간을 한낮으로 모으기 위해","옷차림만 바꾸고 계속 일하기 위해"],"correct":0,"hint":"더위 피해를 줄이려면 휴식과 물이 필요해.","art":"caretaker"},
 {"level":2,"q":"어지러운 친구에게 먼저 필요한 행동은?","a":["물을 마시고 바로 활동 재개","활동 중단과 시원한 곳, 어른의 도움","활동을 마친 뒤 한꺼번에 휴식"],"correct":1,"hint":"몸이 힘들면 먼저 멈추고 도움받아.","art":"caretaker"},
 {"level":2,"q":"천으로 쉼터를 만들 때는?","a":["옆면을 빈틈없이 막아 바람을 막는다","천을 여러 겹 몸에 둘러 햇볕을 막는다","햇볕을 가리고 바람은 통하게 한다"],"correct":2,"hint":"그늘을 만들되 통풍도 생각해.","art":"water"},
 {"level":3,"q":"평년은 어떤 자료로 구할까?","a":["가장 더운 한 해의 기록","30년 정도의 같은 지역 기록","최근 한 달의 최고기온만"],"correct":1,"hint":"평년은 오랜 기간의 평균이야.","art":"record"},
 {"level":3,"q":"연도별 일수가 오르내릴 때 읽는 방법은?","a":["가장 큰 한 해로만 판단한다","가장 작은 한 해로만 판단한다","평년과 여러 해를 함께 비교한다"],"correct":2,"hint":"한 해만 골라 판단하지 않아.","art":"record"},
 {"level":3,"q":"전국 평균 폭염 일수가 11.0일인 까닭은?","a":["여러 관측 지점의 일수를 평균한 값이라서","전국의 모든 지점에서 정확히 11일이어서","가장 더운 지점의 일수만 골랐기 때문에"],"correct":0,"hint":"전국 평균은 지점별 일수가 서로 달라도 구할 수 있어.","art":"observer"},
 {"level":4,"q":"자원 절약에 알맞은 선택은?","a":["같은 물건도 사용할 때마다 새로 산다","분리배출 대신 한꺼번에 담아 버린다","쓸 수 있는 물건을 다시 사용한다"],"correct":2,"hint":"재사용과 분리배출을 생활에서 이어가.","art":"water"},
 {"level":4,"q":"학교에서 일회용품을 줄이려면?","a":["개인 컵을 씻어 다시 쓴다","종이컵을 사용할 때마다 두 개씩 쓴다","한 번 쓴 개인 컵을 매번 버린다"],"correct":0,"hint":"개인 컵을 여러 번 쓰면 일회용품이 줄어.","art":"caretaker"},
 {"level":4,"q":"가까운 거리를 이동하며 실천할 일은?","a":["짧은 거리도 늘 자동차를 이용한다","걷거나 자전거를 이용한다","빈 차도 시동을 켜 둔 채 기다린다"],"correct":1,"hint":"생활 속에서 에너지 사용을 줄일 수 있어.","art":"water"}
];
export const LESSONS=[
 {"title":"더위의 단서와 기후변화","role":"촌장님","art":"chief","source":"광장의 단서 세 곳","summary":["폭염은 지나친 더위로 생활이 불편한 현상이에요.","맑은 날이나 비가 적은 날과 구별해요."],"cards":[["caretaker","지나친 더위"],["platform","생활의 불편"]],"practice":[{"id":"heat-clues","task":"빈 광장의 까닭 고르기","q":"세 단서를 함께 설명하는 말은?","a":["지나친 더위로 야외 활동이 불편해졌다","맑은 날에는 언제나 야외 활동이 불편하다","비가 적게 내려 모든 주민이 물을 못 쓴다"],"correct":0,"art":"caretaker","why":"얇은 옷을 입어도 덥고 주민이 그늘을 찾는 모습이 공통 단서야."},{"id":"heat-name","task":"날씨의 모습 구분하기","q":"폭염과 한파를 나누는 기준은?","a":["지나친 더위인지 추위인지","비가 내리는지 내리지 않는지","밖에 사람이 많은지 적은지"],"correct":0,"art":"record","why":"두 현상 모두 활동이 불편하지만, 지나친 더위와 추위로 구분해."},{"id":"heat-label","task":"현상 이름 고르기","q":"얇은 옷을 입어도 지나치게 더워 활동이 불편한 현상은?","a":["폭염","가뭄","홍수"],"correct":0,"art":"chief","why":"폭염은 지나친 더위, 가뭄은 비나 눈이 지나치게 적어 불편한 현상이야."},{"id":"heat-transfer","task":"맑은 날 상황 판단하기","q":"덥고 비도 적었던 날, 폭염을 판단할 핵심 단서는?","a":["비가 오지 않은 날이 하루라도 있는가","지나친 더위 때문에 생활이 불편한가","하늘에 구름이 거의 없는가"],"correct":1,"art":"hero","why":"덥다는 단서와 비가 적다는 단서를 구별해. 맑은 하루만으로 폭염은 아니야."}]},
 {"title":"사람의 활동에 주는 영향","role":"배달원","art":"courier","source":"배달 시간표와 보급 상자","summary":["폭염에는 야외에서 일하기 힘들어요.","활동하는 시간과 장소를 조정해요."],"cards":[["courier","야외 활동이 힘듦"],["crate","활동 계획 바꾸기"]],"practice":[{"id":"delivery-time","task":"배달 시간 정하기","q":"더위에 야외 일을 줄이려는 배달 계획은?","a":["같은 한낮에 일을 한꺼번에 마친 뒤 쉰다","덜 더운 시간에 나누고 중간에 쉰다","배달 시간은 두고 옷만 얇게 바꾼다"],"correct":1,"art":"courier","why":"옷만 바꾸기보다 더운 시간의 작업을 줄이고 나누어 쉬는 계획이 알맞아."},{"id":"delivery-impact","task":"일터의 어려움 확인하기","q":"배달원이 얇은 옷을 입어도 힘든 까닭은?","a":["지나친 더위가 야외 활동을 어렵게 해서","한낮 배달을 이른 아침으로 옮겨서","야외 작업을 줄이고 실내 작업을 늘려서"],"correct":0,"art":"crate","why":"기후변화 현상은 옷차림뿐 아니라 일하는 시간과 장소에도 영향을 줘."},{"id":"delivery-transfer","task":"집에서의 변화 확인하기","q":"폭염이 이어져 냉방 사용이 늘면 예상할 일은?","a":["난방에 쓰는 전기만 늘어난다","전기를 사용하는 양이 늘 수 있다","옷이 얇아져 냉방 전기는 줄어든다"],"correct":1,"art":"crate","why":"냉방 사용이 늘면 전력 수요도 커질 수 있어. 집 생활에도 영향이 생겨."}]},
 {"title":"건강 피해와 쉼터","role":"쉼터 선생님","art":"caretaker","source":"물·컵·쉼터 천을 쓰는 까닭","summary":["지나친 더위는 건강에도 피해를 줘요.","쉬고 물을 마시며, 힘들면 도움받아요."],"cards":[["water","물 마시기"],["shadeAction","그늘에서 쉬기"],["helpAction","어른에게 도움"]],"practice":[{"id":"shelter-water","task":"물 놓을 곳 고르기","q":"물을 마시며 더위를 피할 쉼터 자리는?","a":["그늘에 물과 컵을 함께 둔 자리","그늘은 있지만 물은 배달 뒤 나눠 주는 자리","물은 있지만 햇볕 아래에 오래 서는 자리"],"correct":0,"art":"water","why":"물을 마실 수 있고 더위를 피하며 쉴 수 있는 곳이 필요해."},{"id":"shelter-help","task":"친구 도울 방법 고르기","q":"컵을 나르던 친구가 어지럽대. 먼저 할 일은?","a":["물 한 컵을 마신 뒤 바로 운반을 계속한다","배달을 모두 마친 다음 한꺼번에 쉰다","운반을 멈추고 시원한 곳에서 어른에게 알린다"],"correct":2,"art":"caretaker","why":"더위로 건강 피해가 생길 수 있으니 활동을 멈추고 어른의 도움을 받아."},{"id":"shelter-shade","task":"천으로 그늘 만들기","q":"햇볕을 가리면서 바람도 통하게 하려면?","a":["천으로 위쪽을 가려 그늘 만들기","천으로 옆면까지 막아 바람 막기","천을 몸에 여러 겹 둘러 햇볕 막기"],"correct":0,"art":"clothShade","why":"그늘을 만들되 바람이 통하게 해. 천으로 사방을 막거나 몸을 감싸면 더울 수 있어.","choiceArts":["clothShade","clothClosed","clothLayers"]}]},
 {"title":"평년과 여러 해의 기록","role":"관측소 선생님","art":"observer","source":"평가지 자료로 관측 연습","summary":["평년은 30년 정도의 자료로 구한 평균이에요.","최근 여러 해를 평년과 비교해요.","해마다 늘어야만 변화가 있는 것은 아니에요."],"cards":[["record","오늘의 날씨"],["observer","오랜 기간의 기후"]],"practice":[{"id":"records-period","task":"관측 기간 고르기","q":"평년 폭염 일수는 어떤 값일까?","a":["가장 더웠던 한 해의 폭염 일수","같은 지역의 30년 정도 자료로 구한 평균","올해 지나간 달의 폭염 일수를 합한 값"],"correct":1,"art":"record","why":"평년은 오랜 기간의 평균이야. 올해나 가장 더운 한 해와 구별해."},{"id":"records-compare","task":"관측 그래프 비교하기","q":"평년 8.5일보다 모두 많은 해의 묶음은?","a":["2014·2018·2020년","2016·2018·2021년","2015·2020·2022년"],"correct":1,"art":"record","why":"20.5·31.2·15.0일은 모두 8.5일보다 많아. 2015년은 평년과 같아.","diagram":{"id":"assessment","title":"○○시의 폭염 일수","labels":["2014","2015","2016","2017","2018","2019","2020","2021","2022","2023"],"series":[{"name":"연습 자료","values":[7.5,8.5,20.5,8.8,31.2,14.2,3.5,15,6.7,13],"color":"#bf694b"}],"unit":"일","yMax":35,"tick":5,"scope":"2014~2023년 · 평가지 연습 자료","source":{"label":"제공된 단원평가지 15~16번","kind":"exercise","detail":"지역명이 없는 학습 자료이며 기상청 실측으로 확인한 자료가 아님"},"baseline":{"value":8.5,"label":"평년 8.5일"},"normalPeriod":"1991~2020년","note":"일수의 소수도 그대로 비교해요."}},{"id":"records-transfer","task":"날씨와 기후 구분하기","q":"자료에서 일수가 줄어든 해도 있어. 알맞은 해석은?","a":["해마다 다르므로 평년과 여러 해를 함께 본다","한 해 줄었으므로 최근의 변화도 없다고 본다","가장 큰 값 하나만으로 다음 해를 정한다"],"correct":0,"art":"observer","why":"여러 해의 변화와 평년을 함께 비교해야 해. 한 해만으로 긴 변화를 정하지 않아."}]},
 {"title":"지금의 대비와 꾸준한 실천","role":"촌장님","art":"chief","source":"수호석 앞에서 고른 마을 대응","summary":["쉼터와 물은 지금의 피해에 대비해요.","자원과 에너지를 아끼는 실천도 이어가요."],"cards":[["shadeAction","지금 피해 줄이기"],["recycleBadge","자원·에너지 아끼기"]],"practice":[{"id":"response-now","task":"쉼터의 도움 확인하기","q":"그늘 쉼터와 개인 컵 사용의 역할은?","a":["쉼터는 더위 피해 대비, 개인 컵은 일회용품 줄이기","쉼터는 일회용품 줄이기, 개인 컵은 기온 낮추기","두 방법 모두 그날의 기온을 직접 낮추기"],"correct":0,"art":"shadeAction","why":"지금의 피해에 대비하는 행동과 자원 사용을 줄이는 실천을 함께 해."},{"id":"response-long","task":"꾸준한 실천 고르기","q":"물건을 다시 쓰는 실천이 도움 되는 까닭은?","a":["새 물건에 드는 자원과 에너지를 아낄 수 있어서","쓸 수 있는 물건도 더 자주 버리게 되어서","새 물건을 만드는 데 자원이 더 필요해져서"],"correct":0,"art":"recycleBadge","why":"재사용은 새 물건 생산과 버리는 양을 줄이는 데 도움을 줘."},{"id":"response-transfer","task":"게임과 현실 구분하기","q":"기후변화 대응 계획을 바르게 고친 것은?","a":["가까운 거리 걷기 → 짧은 거리도 자동차 타기","종이컵을 자주 쓰기 → 개인 컵을 씻어 다시 쓰기","분리배출하기 → 모든 쓰레기를 한 봉지에 담기"],"correct":1,"art":"stone","why":"생활 속에서 자원을 아끼고 일회용품 사용을 줄이는 실천을 이어가자."}]}
];
export const FINAL_TEST=[
 {"id":"test-heat","topic":0,"q":"날씨와 기후변화를 구별한 설명은?","a":["기후변화는 오늘 오전과 오후의 기온이 다른 것","기후변화는 일반적인 기후와 다른 상태가 오랫동안 나타나는 것","기후변화는 여름과 겨울이 정해진 순서로 바뀌는 것"],"correct":1,"art":"hero","why":"하루의 변화나 계절의 되풀이와 오랜 기후의 변화를 구별해."},
 {"id":"test-activity","topic":1,"q":"폭염이 길어질 때 집과 일터에 예상되는 영향은?","a":["야외 작업이 힘들어지고 냉방 전력 사용이 늘 수 있다","야외 작업은 쉬워지고 난방 전력 사용이 늘 수 있다","야외 작업만 달라지고 집의 전기 사용은 달라지지 않는다"],"correct":0,"art":"courier","why":"폭염은 의생활·집 생활·야외 활동에 함께 영향을 줄 수 있어."},
 {"id":"test-health","topic":2,"q":"다음 중 폭염으로 인한 건강 피해에 해당하는 것은?","a":["냉방 사용이 늘어 전력 수요가 커졌다","밭의 농작물이 더위로 상해 수확이 줄었다","야외 작업 중 더위로 어지러움을 느꼈다"],"correct":2,"art":"caretaker","why":"어지러움은 사람의 건강, 전력과 농작물의 변화는 생활·재산의 영향이야."},
 {"id":"test-records","topic":3,"q":"전국 자료에서 확인할 수 있는 사실은?","a":["2020년은 평년보다 적고 2024년은 더 많다","2024년은 2018년보다 더 많다","2018년부터 2024년까지 해마다 늘었다"],"correct":0,"art":"record","why":"7.7일은 11.0일보다 적고 30.1일은 더 많아. 연도별 오르내림도 확인해.","diagram":{"id":"heatAnnual","title":"전국 연간 폭염 일수","labels":["2018","2019","2020","2021","2022","2023","2024"],"series":[{"name":"관측값","values":[31,13.1,7.7,11.8,10.6,14.2,30.1],"color":"#bf694b"}],"unit":"일","yMax":35,"tick":5,"scope":"2018~2024년 · 전국 관측 지점 평균","source":{"label":"기상청 · 2025년 9월 기후특성","kind":"observed","url":"https://www.weather.go.kr/kma/servlet/NeoboardProcess?bid=press&fno=3&k=ATC202510021108063_cb89a714-27fb-4600-8cbf-1b1305a660bb.pdf&mode=download&num=1194555&ses=USERSESSION","date":"2025-10-02","detail":"붙임 6, 12쪽: 연도별 전국 평균 폭염일수 중 2018~2024년 연간 값"},"baseline":{"value":11,"label":"평년 11.0일"},"normalPeriod":"1991~2020년","note":"소수 일수는 여러 관측 지점의 평균이에요."}},
 {"id":"test-action","topic":4,"q":"학교에서 꾸준히 실천할 대응 방법과 까닭이 맞는 것은?","a":["종이컵을 매번 새로 써서 자원을 아낀다","개인 컵을 다시 써서 일회용품 쓰레기를 줄인다","가까운 거리도 자동차를 타서 에너지를 아낀다"],"correct":1,"art":"recycleBadge","why":"개인 컵을 씻어 재사용하면 일회용품 사용과 쓰레기를 줄일 수 있어."}
];
export const REVIEW_TEST=[
 {"id":"review-heat","topic":0,"q":"어제보다 오늘 기온이 높았어. 이것만으로 기후변화일까?","a":["오랜 기간의 평소 기후와 비교할 기록이 더 필요하다","하루의 기온 차가 있으면 기후변화라고 정한다","여름에 기온이 높으면 그 해 기후가 달라졌다고 정한다"],"correct":0,"art":"hero","why":"기후변화는 오랜 기록으로 살펴봐. 짧은 날씨 변화를 구별해."},
 {"id":"review-activity","topic":1,"q":"공연장이 폭염 때문에 공연을 저녁으로 옮겼어. 어떤 영향일까?","a":["비가 적게 내려 사용할 물이 늘어난 것","지나친 더위가 사람의 활동 계획을 바꾼 것","눈이 많이 내려 도로가 막힌 것"],"correct":1,"art":"courier","why":"폭염은 야외 공연처럼 일과 여가의 시간·장소에도 영향을 줘."},
 {"id":"review-health","topic":2,"q":"더위로 지친 친구를 도울 계획 중 먼저 할 일은?","a":["물을 건넨 뒤 같은 일을 바로 다시 시킨다","일을 끝낸 뒤 한꺼번에 쉬도록 한다","활동을 멈추고 시원한 곳에서 어른에게 알린다"],"correct":2,"art":"helpAction","why":"더위로 몸이 힘들면 먼저 활동을 중단하고 도움을 받아."},
 {"id":"review-records","topic":3,"q":"평년보다 폭염이 적은 해도 있다는 자료를 읽는 방법은?","a":["여러 해의 값을 평년과 비교하고 연도별 차이도 본다","가장 적은 한 해만 골라 최근의 변화를 정한다","가장 큰 한 해가 다음 해에도 반복된다고 본다"],"correct":0,"art":"record","why":"평년 비교와 여러 해의 기록이 필요해. 골라낸 한 해로만 판단하지 않아."},
 {"id":"review-action","topic":4,"q":"마트에서 일회용품을 줄이는 방법은?","a":["물건마다 새 비닐봉지에 따로 담는다","장바구니를 가져가 여러 번 사용한다","한 번 쓴 장바구니를 매번 새것으로 바꾼다"],"correct":1,"art":"recycleBadge","why":"다시 쓰는 장바구니는 일회용 비닐봉지 사용을 줄여 줘."}
];
export const COLD={
 "name": "온샘마을",
 "stone": "서리의 수호석",
 "nextName": "푸른들마을",
 "deliveryId": "cold-delivery-time",
 "bossName": "온기를 가둔 서리 덩굴",
 "quests": [
  {
   "title": "얼어붙은 장터",
   "goal": "장터의 단서 3곳 찾기",
   "fact": "한파는 지나친 추위로 생활이 불편한 현상이에요.",
   "reward": 30
  },
  {
   "title": "배달원의 차가운 짐",
   "goal": "안전한 배달과 보급 상자",
   "fact": "한파에는 두꺼운 옷을 입어도 야외 작업이 힘들어요.",
   "reward": 50
  },
  {
   "title": "따뜻한 쉼터 만들기",
   "goal": "방한 물품 3개 모으기",
   "fact": "외투·장갑으로 몸을, 보온재로 수도관을 보호해요.",
   "reward": 60
  },
  {
   "title": "얼어붙은 생활의 기록",
   "goal": "피해 기록 3장 모으기",
   "fact": "한파는 건강·재산에 피해를 주고 생활을 불편하게 해요.",
   "reward": 60
  },
  {
   "title": "서리 덩굴의 수호석",
   "goal": "보스를 이기고 마을 돕기",
   "fact": "추위 피해에 대비하고 안전하게 에너지 낭비를 줄여요.",
   "reward": 100
  }
 ],
 "lessons": [
  {
   "title": "추위의 단서와 이름",
   "role": "촌장님",
   "art": "chief",
   "source": "얼어붙은 장터 세 곳",
   "summary": [
    "지나친 추위로 생활이 불편해져요.",
    "눈의 양과 추위의 정도를 구분해요."
   ],
   "cards": [
    [
     "coldThin",
     "추위에 떨고 있어요"
    ],
    [
     "coldPipe",
     "물이 얼었어요"
    ]
   ],
   "practice": [
    {
     "id": "cold-clues",
     "q": "장터의 수도관이 얼고 주민이 두꺼운 옷을 입어도 춥대. 공통 원인은?",
     "a": [
      "지나친 추위로 생활이 불편해졌다",
      "눈이 많이 쌓여 모든 수도관이 얼었다",
      "비가 적게 내려 기온이 내려갔다"
     ],
     "correct": 0,
     "why": "눈의 양이 아니라 지나친 추위가 여러 불편을 일으킨 단서야.",
     "art": "coldThin",
     "task": "장터의 까닭 고르기"
    },
    {
     "id": "cold-state",
     "q": "눈은 거의 없지만 심한 추위로 외출이 힘들어. 어떤 모습일까?",
     "a": [
      "눈이 지나치게 많이 내려 불편한 모습",
      "지나친 추위로 생활이 불편한 모습",
      "비나 눈이 적어 사용할 물이 부족한 모습"
     ],
     "correct": 1,
     "why": "한파와 폭설은 같지 않아. 눈이 많이 내리지 않아도 한파가 있을 수 있어.",
     "art": "chief",
     "task": "날씨의 모습 구분하기"
    },
    {
     "id": "cold-label",
     "q": "두꺼운 옷을 입어도 지나친 추위로 활동이 불편한 현상은?",
     "a": [
      "폭설",
      "가뭄",
      "한파"
     ],
     "correct": 2,
     "why": "한파는 지나친 추위, 폭설은 지나치게 많은 눈이 핵심이야.",
     "art": "chief",
     "task": "현상 이름 고르기"
    },
    {
     "id": "cold-transfer",
     "q": "추위 속 야외 배달을 줄이는 계획은?",
     "a": [
      "외투만 더 입고 같은 시간 동안 밖에서 일한다",
      "실내에서 쉬며 배달을 여러 번으로 나눈다",
      "배달을 몰아서 마친 뒤 실내에서 오래 쉰다"
     ],
     "correct": 1,
     "why": "두꺼운 옷을 입어도 야외 활동이 힘들 수 있어. 시간과 장소를 조정해.",
     "art": "coldPipe",
     "task": "눈과 추위 구분하기"
    }
   ]
  },
  {
   "title": "추위가 바깥일과 집에 주는 영향",
   "role": "배달원",
   "art": "courier",
   "source": "멈춘 배달과 두 보급 상자",
   "summary": [
    "한파에는 두꺼운 옷을 입어도 바깥일이 힘들어요.",
    "집에서는 난방을 더 사용하기도 해요."
   ],
   "cards": [
    [
     "courier",
     "야외 작업의 어려움"
    ],
    [
     "coldIndoor",
     "난방 사용의 변화"
    ]
   ],
   "practice": [
    {
     "id": "cold-delivery-time",
     "q": "외투를 입은 배달원도 추워한다는 사실이 알려주는 것은?",
     "a": [
      "한파의 피해는 옷을 얇게 입은 사람에게만 생긴다",
      "한파는 옷을 두껍게 입어도 활동을 불편하게 한다",
      "눈이 내릴 때에만 추위가 야외 활동에 영향을 준다"
     ],
     "correct": 1,
     "why": "옷은 몸을 보호하지만 지나친 추위의 영향을 모두 없애 주지는 않아.",
     "art": "courier",
     "task": "안전한 배달 계획 정하기"
    },
    {
     "id": "cold-delivery-impact",
     "q": "한파 때 집의 생활이 달라지는 예는?",
     "a": [
      "냉방 사용이 늘고 더위 질환이 늘 수 있다",
      "강물이 넘쳐 집과 밭이 잠길 수 있다",
      "난방 사용이 늘고 수도관이 얼 수 있다"
     ],
     "correct": 2,
     "why": "한파는 야외 활동뿐 아니라 난방과 물 사용 등 집 생활에도 영향을 줘.",
     "art": "courier",
     "task": "일터의 영향 확인하기"
    },
    {
     "id": "cold-home",
     "q": "외투를 나누며 한파의 건강 피해를 줄이려면?",
     "a": [
      "몸을 따뜻하게 하고 추우면 실내에서 쉰다",
      "외투를 입었으니 야외 작업 시간은 그대로 둔다",
      "외투 대신 손만 자주 비비며 야외에 머문다"
     ],
     "correct": 0,
     "why": "방한과 실내 휴식이 함께 필요해. 외투를 입었다고 오래 버티지 않아.",
     "art": "coldIndoor",
     "task": "집의 영향 확인하기"
    }
   ]
  },
  {
   "title": "방한과 따뜻한 쉼터",
   "role": "쉼터 선생님",
   "art": "caretaker",
   "source": "방한 외투·장갑·수도관 보온재",
   "summary": [
    "따뜻한 옷과 장갑으로 몸을 보호해요.",
    "추위로 힘들면 실내로 가서 어른에게 알려요.",
    "수도관 보온은 어른과 함께 준비해요."
   ],
   "cards": [
    [
     "coldCoat",
     "몸 보호하기"
    ],
    [
     "coldGloves",
     "손 보호하기"
    ],
    [
     "coldWrap",
     "수도관 보호하기"
    ]
   ],
   "practice": [
    {
     "id": "cold-coat",
     "q": "장갑을 옮기던 친구가 손이 아프고 심하게 떨려. 먼저 할 일은?",
     "a": [
      "활동을 멈추고 따뜻한 실내로 가서 어른에게 알린다",
      "손만 비빈 뒤 남은 물품을 모두 나른다",
      "물을 마시고 같은 자리에 서서 더 기다린다"
     ],
     "correct": 0,
     "why": "몸이 힘들다는 신호가 있으면 활동을 멈추고 어른의 도움을 받아.",
     "art": "coldCoat",
     "task": "외투 쓰임 고르기"
    },
    {
     "id": "cold-help",
     "q": "수도관 보온재는 어떤 피해에 대비할까?",
     "a": [
      "눈 무게로 지붕이 무너지는 피해",
      "물이 얼어 수도관이 손상되는 피해",
      "비가 많이 와 집이 물에 잠기는 피해"
     ],
     "correct": 1,
     "why": "보온재는 수도관이 어는 피해를 줄이기 위한 물품이야. 다른 재해의 피해와 구별해.",
     "art": "coldGloves",
     "task": "친구 돕기"
    },
    {
     "id": "cold-pipe",
     "q": "수도관과 농작물이 얼어 상했다. 어떤 영향일까?",
     "a": [
      "야외 옷차림만 달라지고 집 생활은 그대로다",
      "교통에만 영향이 있고 농사에는 영향이 없다",
      "물 사용이 불편하고 재산에도 피해가 생긴다"
     ],
     "correct": 2,
     "why": "기후변화 현상은 건강뿐 아니라 물 사용과 농작물 같은 생활·재산에도 영향을 줘.",
     "art": "coldWrap",
     "task": "보온재 쓰임 고르기"
    }
   ]
  },
  {
   "title": "한파 기록과 평년 비교",
   "role": "관측소 선생님",
   "art": "observer",
   "source": "기상청 겨울철 관측 자료",
   "summary": [
    "겨울은 12월부터 다음 해 2월까지로 비교해요.",
    "평년보다 적어도 한파가 발생할 수 있어요.",
    "한파와 눈의 기록은 따로 살펴요."
   ],
   "cards": [
    [
     "coldPipe",
     "수도관 동파"
    ],
    [
     "coldCrop",
     "농작물 피해"
    ],
    [
     "record",
     "오랜 기록 비교"
    ]
   ],
   "practice": [
    {
     "id": "cold-damage",
     "q": "평년 6.4일보다 한파 일수가 적은 겨울끼리 묶으면?",
     "a": [
      "2022/23·2024/25년",
      "2023/24·2024/25년",
      "2022/23·2023/24년"
     ],
     "correct": 1,
     "why": "3.1일과 4.3일은 6.4일보다 적고, 7.0일은 더 많아.",
     "art": "coldCrop",
     "task": "생활·재산 피해 구분하기"
    },
    {
     "id": "cold-records",
     "q": "평년보다 적은 겨울에도 한파 대비가 필요한 까닭은?",
     "a": [
      "평년보다 적다는 말은 한파가 없다는 뜻이어서",
      "한파 일수와 내린 눈의 양이 같은 값이어서",
      "평균보다 적어도 한파가 발생한 날은 있어서"
     ],
     "correct": 2,
     "why": "평년보다 적다는 것과 0일이라는 것은 달라. 실제 추운 날의 피해에 대비해.",
     "art": "record",
     "task": "한파 기록 비교하기",
     "diagram": {
      "id": "coldWinter",
      "title": "겨울철 전국 한파 일수",
      "labels": [
       "2022/23",
       "2023/24",
       "2024/25"
      ],
      "series": [
       {
        "name": "관측값",
        "values": [
         7,
         3.1,
         4.3
        ],
        "color": "#bf694b"
       }
      ],
      "unit": "일",
      "yMax": 8,
      "tick": 2,
      "scope": "12월~다음 해 2월 · 전국 62개 지점 평균",
      "source": {
       "label": "기상청 · 겨울철 기후특성",
       "kind": "observed",
       "url": "https://www.kma.go.kr/kma/flexer/html/press/2025/03/05/ATC202503051608232_efdb598c-48f5-47f3-aeb8-8f021da046b5.hwp.files/Sections1.html",
       "date": "2025-03-06",
       "detail": "2024/25년 보도자료 22쪽 및 2023년 보도자료 평년대비 표",
       "additionalUrl": "https://www.kma.go.kr/kma/flexer/html/press/2024/03/07/ATC202403070815211_cbca8a57-1622-4e31-92dd-bbf53a214057.hwp.files/Sections1.html"
      },
      "baseline": {
       "value": 6.4,
       "label": "평년 6.4일"
      },
      "normalPeriod": "1991~2020년",
      "note": "2024/25는 2024년 12월~2025년 2월이에요."
     }
    },
    {
     "id": "cold-climate",
     "q": "수도관 보온과 난방 온도 조절의 역할은?",
     "a": [
      "얼어 생기는 피해에 대비하고 에너지 낭비도 줄인다",
      "시설만 보호하면 실내 휴식은 필요하지 않다",
      "옷차림만 달라지고 재산에는 영향이 없다"
     ],
     "correct": 0,
     "why": "필요한 난방은 하되 적정 온도를 유지하고 시설도 보호해.",
     "art": "observer",
     "task": "하루 날씨와 기후 구분하기"
    }
   ]
  },
  {
   "title": "추위에 대비하고 꾸준히 실천하기",
   "role": "촌장님",
   "art": "chief",
   "source": "수호석 앞의 마을 대응",
   "summary": [
    "방한·수도관 보온·농작물 보호로 피해에 대비해요.",
    "난방이 필요할 때는 몸을 따뜻하게 해요.",
    "쓰지 않는 에너지와 자원 낭비를 줄여요."
   ],
   "cards": [
    [
     "coldCoat",
     "지금 몸 보호"
    ],
    [
     "coldPipe",
     "시설 보호"
    ],
    [
     "recycleBadge",
     "꾸준한 절약"
    ]
   ],
   "practice": [
    {
     "id": "cold-response-now",
     "q": "따뜻한 교실에서 에너지 낭비를 줄이는 방법은?",
     "a": [
      "창문을 닫고 필요한 만큼 난방한다",
      "창문을 연 채 난방 온도를 더 높인다",
      "빈 교실도 같은 온도로 계속 난방한다"
     ],
     "correct": 0,
     "why": "난방이 필요한 사람의 안전은 지키면서 불필요한 에너지 사용을 줄여.",
     "art": "coldCrop",
     "task": "지금의 대비 확인하기"
    },
    {
     "id": "cold-response-long",
     "q": "겨울철 실천 계획을 알맞게 고친 것은?",
     "a": [
      "쓰지 않는 조명 끄기 → 빈 방도 계속 켜두기",
      "난방을 높이기만 하기 → 적정 온도와 옷차림 함께 조절",
      "재사용할 물건 모으기 → 사용할 때마다 새것 사기"
     ],
     "correct": 1,
     "why": "기후변화 대응은 건강을 지키면서 자원·에너지 낭비를 줄이는 꾸준한 실천이야.",
     "art": "coldIndoor",
     "task": "안전한 절약 고르기"
    },
    {
     "id": "cold-response-transfer",
     "q": "수호석을 모으면 현실에서도 끝일까?",
     "a": [
      "추위 피해에는 대비할 필요 없음",
      "현실 날씨도 곧바로 바뀜",
      "생활에서 대비와 꾸준한 실천을 이어가야 해"
     ],
     "correct": 2,
     "why": "수호석은 게임 이야기야. 현실에서는 피해에 대비하고 꾸준히 실천해야 해.",
     "art": "stone",
     "task": "이야기와 현실 연결하기"
    }
   ]
  }
 ],
 "final": [
  {
   "id": "cold-test-name",
   "q": "일주일 동안 두꺼운 옷을 입어도 추워 활동이 불편했대. 알맞은 판단은?",
   "a": [
    "지나친 추위의 모습인 한파를 살펴본다",
    "눈의 양을 보지 않아도 폭설이라고 정한다",
    "비가 오지 않았으므로 가뭄이라고 정한다"
   ],
   "correct": 0,
   "why": "지나친 추위가 핵심 단서야. 눈의 양, 비가 적은 기간과 구별해.",
   "art": "courier",
   "topic": 0
  },
  {
   "id": "cold-test-activity",
   "q": "한파의 영향으로 옳게 연결한 것은?",
   "a": [
    "야외 활동이 불편하고 냉방 사용이 늘 수 있다",
    "야외 활동이 불편하고 난방 사용이 늘 수 있다",
    "옷차림만 바뀌고 물 사용에는 영향이 없다"
   ],
   "correct": 1,
   "why": "한파에는 두꺼운 옷을 입어도 활동이 힘들고 집의 난방·수도관에도 영향이 있어.",
   "art": "courier",
   "topic": 1
  },
  {
   "id": "cold-test-health",
   "q": "한파의 재산 피해에 해당하는 것은?",
   "a": [
    "밖에서 손이 시리고 몸이 떨렸다",
    "두꺼운 외투를 입고 실내에서 쉬었다",
    "수도관이 얼어 터지고 농작물이 상했다"
   ],
   "correct": 2,
   "why": "수도관과 농작물의 손상은 재산 피해야. 몸의 증상이나 대응 행동과 구별해.",
   "art": "caretaker",
   "topic": 2
  },
  {
   "id": "cold-test-records",
   "q": "각 요소를 평년과 비교한 설명으로 맞는 것은?",
   "a": [
    "한파 일수는 더 적고 눈일수는 더 많다",
    "한파 일수와 눈일수가 모두 더 많다",
    "한파 일수와 눈일수가 모두 더 적다"
   ],
   "correct": 0,
   "why": "한파는 4.3<6.4, 눈일수는 21.9>15.9야. 두 요소의 변화가 같지는 않아.",
   "art": "record",
   "topic": 3,
   "diagram": {
    "id": "coldSnow",
    "title": "한파와 눈, 같은 변화일까?",
    "labels": [
     "한파 일수",
     "눈일수"
    ],
    "series": [
     {
      "name": "2024/25년",
      "values": [
       4.3,
       21.9
      ],
      "color": "#bf694b"
     },
     {
      "name": "평년",
      "values": [
       6.4,
       15.9
      ],
      "color": "#799986"
     }
    ],
    "unit": "일",
    "yMax": 25,
    "tick": 5,
    "scope": "2024/25년 겨울 · 각 요소별 전국 평균",
    "source": {
     "label": "기상청 · 2024/25년 겨울철 기후특성",
     "kind": "observed",
     "url": "https://www.kma.go.kr/kma/flexer/html/press/2025/03/05/ATC202503051608232_efdb598c-48f5-47f3-aeb8-8f021da046b5.hwp.files/Sections1.html",
     "date": "2025-03-06",
     "detail": "22쪽 평년대비 표. 한파 62개, 눈일수 13개 관측 지점"
    },
    "normalPeriod": "1991~2020년",
    "note": "한파 62지점·눈 13지점 평균. 같은 요소끼리 비교해요."
   }
  },
  {
   "id": "cold-test-action",
   "q": "한파 때 건강과 에너지 절약을 함께 생각한 계획은?",
   "a": [
    "난방을 모두 끄고 두꺼운 옷만으로 버틴다",
    "필요한 난방은 하되 적정 온도와 옷차림을 조절한다",
    "창문을 열어 둔 채 난방을 더 세게 한다"
   ],
   "correct": 1,
   "why": "에너지 절약은 추위를 참는 일이 아니야. 건강을 지키며 낭비를 줄여.",
   "art": "coldIndoor",
   "topic": 4
  }
 ],
 "review": [
  {
   "id": "cold-review-name",
   "q": "눈이 길에 많이 쌓였지만 심한 추위 이야기는 없어. 먼저 살필 현상은?",
   "a": [
    "눈이 지나치게 많은 폭설",
    "지나친 추위인 한파",
    "비나 눈이 적은 가뭄"
   ],
   "correct": 0,
   "why": "눈이 많다는 단서는 폭설이야. 한파는 지나친 추위가 핵심이야.",
   "art": "record",
   "topic": 0
  },
  {
   "id": "cold-review-activity",
   "q": "농부가 한파 때 일을 나누고 실내에서 쉬는 까닭은?",
   "a": [
    "두꺼운 옷이면 추위를 모두 막을 수 있어서",
    "두꺼운 옷을 입어도 야외 활동이 불편할 수 있어서",
    "눈이 쌓인 날에만 야외 활동이 불편해서"
   ],
   "correct": 1,
   "why": "방한 옷만으로 충분하다고 보지 않고 활동 시간과 장소도 조절해.",
   "art": "coldCrop",
   "topic": 1
  },
  {
   "id": "cold-review-health",
   "q": "수도관 보온재와 외투의 쓰임을 바르게 연결하면?",
   "a": [
    "보온재는 눈 치우기, 외투는 수도관 수리",
    "보온재와 외투 모두 내리는 눈의 양 줄이기",
    "보온재는 시설 피해 대비, 외투는 몸 보호"
   ],
   "correct": 2,
   "why": "시설의 손상을 줄이는 물품과 몸을 따뜻하게 하는 물품을 구별해.",
   "art": "coldCoat",
   "topic": 2
  },
  {
   "id": "cold-review-records",
   "q": "한파 일수가 평년보다 적다는 말의 뜻은?",
   "a": [
    "평년보다 적게 발생했지만 0일인지는 수치를 봐야 한다",
    "어느 지역에서도 한파가 없었다는 뜻이다",
    "앞으로도 한파가 발생하지 않는다는 뜻이다"
   ],
   "correct": 0,
   "why": "평년보다 적음, 발생하지 않음, 앞으로의 예측은 서로 다른 말이야.",
   "art": "observer",
   "topic": 3
  },
  {
   "id": "cold-review-action",
   "q": "겨울철 분리배출과 난방 계획이 모두 알맞은 것은?",
   "a": [
    "재활용품을 섞어 버리고 난방만 줄인다",
    "재활용품을 분리하고 난방은 적정 온도로 쓴다",
    "재활용품은 분리하되 빈 방도 계속 난방한다"
   ],
   "correct": 1,
   "why": "자원 절약과 에너지 절약을 함께 이어가되 필요한 난방은 해.",
   "art": "coldCoat",
   "topic": 4
  }
 ],
 "questions": [
  {
   "level": 0,
   "q": "눈이 없는데도 지나치게 추워 활동이 불편해. 어떤 현상일까?",
   "a": [
    "한파",
    "폭설",
    "가뭄"
   ],
   "correct": 0,
   "hint": "한파는 지나친 추위가 핵심이야.",
   "art": "coldThin"
  },
  {
   "level": 0,
   "q": "한파와 폭설을 구별할 단서는?",
   "a": [
    "비의 양과 바람의 방향",
    "지나친 추위와 지나치게 많은 눈",
    "낮의 길이와 실내 온도"
   ],
   "correct": 1,
   "hint": "추위와 눈의 양을 따로 살펴.",
   "art": "chief"
  },
  {
   "level": 0,
   "q": "기후변화는 어떤 변화일까?",
   "a": [
    "아침과 낮의 기온이 달라짐",
    "해마다 봄 다음 여름이 옴",
    "평소의 기후와 다른 상태가 오랫동안 나타남"
   ],
   "correct": 2,
   "hint": "하루 날씨나 계절의 되풀이와 구별해.",
   "art": "chief"
  },
  {
   "level": 1,
   "q": "한파가 집 생활에 주는 영향은?",
   "a": [
    "냉방 사용만 늘 수 있다",
    "난방 사용이 늘 수 있다",
    "난방과 물 사용은 그대로다"
   ],
   "correct": 1,
   "hint": "한파는 집의 난방에도 영향을 줘.",
   "art": "courier"
  },
  {
   "level": 1,
   "q": "외투를 입어도 야외 일이 힘들면?",
   "a": [
    "옷을 입었으니 같은 시간만큼 버틴다",
    "일을 모두 끝낸 뒤에만 쉰다",
    "일을 나누고 실내에서 쉰다"
   ],
   "correct": 2,
   "hint": "옷차림과 함께 활동 계획을 조정해.",
   "art": "courier"
  },
  {
   "level": 1,
   "q": "수도관이 얼어 터지는 것은 어떤 영향일까?",
   "a": [
    "생활의 불편과 재산 피해",
    "교통의 불편만 생기는 영향",
    "사람의 옷차림만 달라지는 영향"
   ],
   "correct": 0,
   "hint": "물이 나오지 않고 수리가 필요할 수 있어.",
   "art": "coldIndoor"
  },
  {
   "level": 2,
   "q": "몸이 심하게 떨리는 친구에게 먼저 할 일은?",
   "a": [
    "실내로 가서 쉬고 어른에게 알린다",
    "물을 마시고 바깥일을 계속한다",
    "일을 모두 끝낸 뒤에 쉬게 한다"
   ],
   "correct": 0,
   "hint": "몸이 힘들면 활동부터 멈추고 도움받아.",
   "art": "coldCoat"
  },
  {
   "level": 2,
   "q": "수도관 보온재의 쓰임은?",
   "a": [
    "눈 무게로 생기는 지붕 손상에 대비",
    "물이 얼어 생기는 손상에 대비",
    "비가 넘쳐 생기는 침수에 대비"
   ],
   "correct": 1,
   "hint": "시설이 어는 피해에 대비하는 물품이야.",
   "art": "coldGloves"
  },
  {
   "level": 2,
   "q": "한파 때 몸 보호와 함께 필요한 것은?",
   "a": [
    "방한 옷만 믿고 긴 야외 작업",
    "창문을 열고 난방을 더 높이기",
    "안전한 실내 휴식과 적절한 난방"
   ],
   "correct": 2,
   "hint": "필요한 난방은 하면서 낭비를 줄여.",
   "art": "coldWrap"
  },
  {
   "level": 3,
   "q": "평년보다 한파가 적다는 뜻은?",
   "a": [
    "한파가 한 번도 없었다는 뜻이다",
    "평균보다 적다는 뜻이며 발생 여부는 값을 본다",
    "앞으로 한파가 없다는 뜻이다"
   ],
   "correct": 1,
   "hint": "평년보다 적음과 0일은 달라.",
   "art": "coldCrop"
  },
  {
   "level": 3,
   "q": "눈일수는 무엇을 센 값일까?",
   "a": [
    "쌓인 눈의 높이를 합한 값",
    "아침 기온이 낮은 날의 수",
    "눈이 관측된 날의 수"
   ],
   "correct": 2,
   "hint": "눈의 날 수, 눈의 양, 추위의 날 수를 구별해.",
   "art": "record"
  },
  {
   "level": 3,
   "q": "한파 일수로 눈의 양도 알 수 있을까?",
   "a": [
    "눈과 추위는 다른 자료로 확인해야 한다",
    "한파 일수만큼 눈 높이도 늘어난다",
    "한파 일수가 적으면 눈도 내리지 않는다"
   ],
   "correct": 0,
   "hint": "서로 다른 기상 요소는 따로 살펴봐.",
   "art": "observer"
  },
  {
   "level": 4,
   "q": "겨울철 에너지를 아끼는 방법은?",
   "a": [
    "필요한 난방을 적정 온도로 사용한다",
    "빈 교실도 같은 온도로 계속 난방한다",
    "창문을 열어 둔 채 난방을 높인다"
   ],
   "correct": 0,
   "hint": "건강을 지키면서 에너지 낭비를 줄여.",
   "art": "coldCrop"
  },
  {
   "level": 4,
   "q": "쓰레기를 줄이는 실천은?",
   "a": [
    "쓸 수 있어도 새것으로 자주 바꾼다",
    "재사용할 물건을 골라 다시 쓴다",
    "물건을 종류와 관계없이 모두 섞어 버린다"
   ],
   "correct": 1,
   "hint": "재사용과 분리배출은 자원 절약에 도움 돼.",
   "art": "coldIndoor"
  },
  {
   "level": 4,
   "q": "한파 때 시설 보호와 자원 절약을 함께 하려면?",
   "a": [
    "수도관 보온을 빼고 난방만 높인다",
    "빈 방 난방을 계속하고 새 물건을 산다",
    "수도관을 보온하고 물건도 다시 쓴다"
   ],
   "correct": 2,
   "hint": "지금의 피해 대비와 꾸준한 실천을 함께 이어가.",
   "art": "stone"
  }
 ]
};
export const RESEARCH=[
 [
  {
   "id": "heat-annual",
   "title": "평년선을 넘은 해를 찾아라",
   "x": 3650,
   "chart": "heatAnnual",
   "offer": [
    "기상청에서 여러 해의 폭염 기록을 보내 왔어.",
    "평년보다 많았던 해와 적었던 해를 구별해 줄래?"
   ],
   "report": [
    "평년보다 많은 해도, 적은 해도 있구나.",
    "한 해만 골라 보지 않은 점이 좋았어!"
   ],
   "questions": [
    {
     "id": "heat-annual-read",
     "q": "평년 11.0일보다 적은 해끼리 묶으면?",
     "a": [
      "2019·2021년",
      "2020·2022년",
      "2021·2023년"
     ],
     "correct": 1,
     "why": "7.7일과 10.6일은 11.0일보다 적어. 두 막대가 평년선 아래인지 확인해.",
     "topic": 3,
     "art": "record"
    },
    {
     "id": "heat-annual-count",
     "q": "표시된 7개 해 중 평년보다 많은 해는 몇 개일까?",
     "a": [
      "4개",
      "6개",
      "5개"
     ],
     "correct": 2,
     "why": "2018·2019·2021·2023·2024년, 다섯 막대가 평년선을 넘어.",
     "topic": 3,
     "art": "record"
    },
    {
     "id": "heat-annual-infer",
     "q": "이 자료에 근거한 보고는?",
     "a": [
      "여러 해가 평년보다 많지만 해마다 늘지는 않았다",
      "2018년부터 해마다 같은 만큼 늘어났다",
      "2020년에 줄었으므로 최근 폭염은 평년보다 적다"
     ],
     "correct": 0,
     "why": "평년보다 많은 해가 여럿이고 오르내림도 있어. 두 사실을 함께 보고해.",
     "topic": 3,
     "art": "record"
    }
   ]
  },
  {
   "id": "heat-month",
   "title": "쉼터를 언제까지 열까?",
   "x": 3920,
   "chart": "heatMonth",
   "offer": [
    "이번에는 월별 기록으로 쉼터 계획을 세워 보자.",
    "8월이 지나면 닫아도 될지 자료부터 확인해 줘."
   ],
   "report": [
    "9월에도 평년보다 많은 폭염이 있었네.",
    "월별 기록과 예보를 살피며 쉼터를 준비하자!"
   ],
   "questions": [
    {
     "id": "heat-month-read",
     "q": "2024년에 폭염 일수가 가장 많았던 달은?",
     "a": [
      "7월",
      "8월",
      "9월"
     ],
     "correct": 1,
     "why": "8월의 16.9일 막대가 가장 높아. 9월 6.0일과도 비교해.",
     "topic": 3,
     "art": "record"
    },
    {
     "id": "heat-month-compare",
     "q": "9월 기록을 평년과 비교하면?",
     "a": [
      "6.0일로 평년 0.2일보다 많다",
      "0.2일로 평년 6.0일보다 적다",
      "6.0일로 평년 6.0일과 같다"
     ],
     "correct": 0,
     "why": "9월은 관측값 6.0일, 평년 0.2일이야. 범례의 두 색을 바꾸어 읽지 않아.",
     "topic": 3,
     "art": "record"
    },
    {
     "id": "heat-month-plan",
     "q": "자료를 활용한 쉼터 계획은?",
     "a": [
      "8월이 가장 더우니 9월에는 바로 닫는다",
      "9월도 더우니 다음 해 모든 달을 폭염으로 정한다",
      "9월도 더울 수 있으니 예보를 살피며 운영한다"
     ],
     "correct": 2,
     "why": "9월 기록은 대비를 이어갈 근거야. 과거 자료만으로 다음 해 날씨를 정하지는 않아.",
     "topic": 3,
     "art": "record"
    }
   ]
  }
 ],
 [
  {
   "id": "cold-winter",
   "title": "적게 발생해도 대비해야 할까?",
   "x": 3650,
   "chart": "coldWinter",
   "offer": [
    "기상청의 겨울철 한파 기록을 읽어 보자.",
    "평년보다 적은 겨울에도 대비가 필요한지 알려줄래?"
   ],
   "report": [
    "평년보다 적어도 한파가 있었던 날은 남아 있네.",
    "숫자를 읽고 대비해야 하는 이유까지 잘 연결했어!"
   ],
   "questions": [
    {
     "id": "cold-winter-read",
     "q": "한파 일수가 평년 6.4일보다 많은 겨울은?",
     "a": [
      "2022/23년",
      "2023/24년",
      "2024/25년"
     ],
     "correct": 0,
     "why": "2022/23년의 7.0일만 평년 6.4일 선 위에 있어.",
     "topic": 3,
     "art": "record"
    },
    {
     "id": "cold-winter-change",
     "q": "최근 두 겨울을 비교한 보고는?",
     "a": [
      "3.1일에서 4.3일로 줄었고 둘 다 평년보다 많다",
      "4.3일은 평년보다 많으므로 세 겨울이 모두 늘었다",
      "3.1일에서 4.3일로 늘었지만 둘 다 평년보다 적다"
     ],
     "correct": 2,
     "why": "해가 바뀐 변화와 평년 비교는 따로 읽어. 4.3일도 6.4일보다 적어.",
     "topic": 3,
     "art": "record"
    },
    {
     "id": "cold-winter-plan",
     "q": "2024/25년 기록을 읽고 세울 계획은?",
     "a": [
      "평년보다 적으므로 수도관 보온을 모두 없앤다",
      "한파가 있었으므로 방한과 시설 보호를 준비한다",
      "평년보다 적으므로 다음 겨울의 한파도 없다고 정한다"
     ],
     "correct": 1,
     "why": "평년보다 적어도 4.3일은 0일이 아니야. 실제 추위의 피해에 대비해.",
     "topic": 3,
     "art": "record"
    }
   ]
  },
  {
   "id": "cold-snow",
   "title": "눈 기록과 추위 기록을 나누자",
   "x": 3920,
   "chart": "coldSnow",
   "offer": [
    "배달원이 눈 오는 날과 추운 날을 같은 기록으로 셌대.",
    "두 자료를 나누어 읽고 준비할 일을 알려줄래?"
   ],
   "report": [
    "눈일수와 한파 일수의 변화가 서로 다르구나.",
    "눈의 양도 별도로 살펴 안전하게 이동하자!"
   ],
   "questions": [
    {
     "id": "cold-snow-compare",
     "q": "각 요소를 평년과 비교하면?",
     "a": [
      "한파와 눈일수가 모두 많다",
      "한파는 적고 눈일수는 많다",
      "한파와 눈일수가 모두 적다"
     ],
     "correct": 1,
     "why": "한파 4.3<6.4, 눈일수 21.9>15.9야. 같은 요소끼리 두 막대를 비교해.",
     "topic": 3,
     "art": "record"
    },
    {
     "id": "cold-snow-limits",
     "q": "눈일수가 21.9일이라는 자료로 알 수 있는 것은?",
     "a": [
      "눈이 관측된 날의 수의 평균",
      "쌓인 눈의 높이가 21.9cm라는 것",
      "한파가 21.9일 발생했다는 것"
     ],
     "correct": 0,
     "why": "단위가 일인 눈일수는 날의 수야. 눈의 높이나 한파 일수는 다른 기록이야.",
     "topic": 3,
     "art": "record"
    },
    {
     "id": "cold-snow-plan",
     "q": "두 자료를 보고 준비할 일은?",
     "a": [
      "눈일수가 많으므로 수도관 보호를 대신해 눈만 치운다",
      "한파가 적으므로 눈길 이동도 평소와 같게 계획한다",
      "방한·수도관 보호와 눈길 교통 정보를 각각 확인한다"
     ],
     "correct": 2,
     "why": "추위 피해 대비와 눈길 이동 준비를 구별하고, 오늘의 예보도 함께 확인해.",
     "topic": 3,
     "art": "record"
    }
   ]
  }
 ]
];
export const REQUESTS=[null,{"npc":"courier","role":"배달원","enemy":"dust","count":4,"collection":"crates","items":2,"battleTitle":"배달 길의 몬스터","coldBattleTitle":"배달 길의 서리 몬스터","followTitle":"배달 상자 두 개","acceptLabel":"상자 배달 돕기"},{"npc":"caretaker","role":"쉼터 선생님","enemy":"thorn","count":3,"collection":"supplies","items":3,"battleTitle":"쉼터 앞 가시 몬스터","coldBattleTitle":"쉼터 앞 얼음 가시","followTitle":"쉼터 물품 모으기","acceptLabel":"쉼터 물품 부탁받기"},null,{"npc":"chief","role":"촌장님","enemy":"boss","count":1,"collection":"plans","items":3,"battleTitle":"수호석을 지키는 덩굴","coldBattleTitle":"온기를 가둔 서리 덩굴","followTitle":"수호석과 마을의 약속","acceptLabel":"수호석 회복 부탁받기"}];
COLD.requests=REQUESTS;COLD.charts=CHARTS;COLD.research=RESEARCH[1];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function initialState(){return {version:VERSION,chapter:0,stones:[],reflected:[],blessings:[],journeys:[],researchAccepted:[],researchAnswers:[],researchDone:[],researchFirst:[],assessmentEdition:2,taskPhases:{},quest:0,accepted:false,completed:[],clues:[],killed:[],crates:[],supplies:[],records:[],plans:[],bossDead:false,finished:false,xp:0,hp:6,energy:100,x:230,checkpoint:230,learned:0,introSeen:false,sound:false,firstCharge:false,hair:0,color:0,styleVersion:0,appearanceReady:false,playerName:'',profileReady:false,lessonSeen:[],practiceDone:[],practiceFirst:[],testAnswers:[],testReviewed:[]};}
export class Adventure {
 constructor(saved){this.s=initialState();if(saved&&saved.version===VERSION){for(const key of Object.keys(this.s))if(key in saved&&typeof saved[key]===typeof this.s[key])this.s[key]=saved[key];this.s.quest=clamp(Math.floor(this.s.quest)||0,0,4);this.s.hp=clamp(this.s.hp,1,6);this.s.chapter=this.s.chapter===1?1:0;this.s.x=clamp(this.s.x,150,5100);this.s.hair=Number.isInteger(this.s.hair)&&this.s.hair>=0&&this.s.hair<4?this.s.hair:0;this.s.color=Number.isInteger(this.s.color)&&this.s.color>=0&&this.s.color<4?this.s.color:0;if(!('hair'in saved))this.s.hair=saved.avatar==='female'?3:0;this.s.playerName=Array.from(this.s.playerName.trim()).slice(0,8).join('');this.s.profileReady=!!this.s.playerName&&this.s.profileReady;for(const k of ['stones','reflected','blessings','completed','clues','killed','crates','supplies','records','plans','lessonSeen','practiceDone','practiceFirst','testReviewed','researchAccepted','researchAnswers','researchDone','researchFirst'])this.s[k]=[...new Set((Array.isArray(this.s[k])?this.s[k]:[]).filter(x=>typeof x==='string'||typeof x==='number'))];for(const key of ['stones','reflected','blessings'])this.s[key]=this.s[key].filter(x=>x===0||x===1);this.s.journeys=Array.isArray(this.s.journeys)?this.s.journeys.filter(x=>x&&typeof x==='object'&&x.chapter===0).slice(0,1):[];if(this.s.finished&&!this.s.stones.includes(this.s.chapter))this.s.stones.push(this.s.chapter);this.s.energy=clamp(Number.isFinite(this.s.energy)?this.s.energy:100,0,this.maxEnergy());if(!('assessmentEdition'in saved)&&this.s.testAnswers?.length)this.s.assessmentEdition=1;const phases=this.s.taskPhases;this.s.taskPhases={};for(let q=0;q<5;q++){if(!this.request(q))continue;const v=phases&&!Array.isArray(phases)?phases[q]:undefined;if(Number.isInteger(v)&&v>=0&&v<=2)this.s.taskPhases[q]=v;else if(!('taskPhases'in saved)&&this.s[this.request(q).collection].length)this.s.taskPhases[q]=2;}const answers=Array.isArray(this.s.testAnswers)?this.s.testAnswers:[];this.s.testAnswers=[];for(const a of answers.slice(0,5)){if(!Number.isInteger(a)||a<0||a>2)break;this.s.testAnswers.push(a);}}}
 content(){return this.s.chapter===1?COLD:{name:'햇살마을',stone:'녹음의 수호석',nextName:'온샘마을',deliveryId:'delivery-time',bossName:'그늘을 삼킨 덩굴',charts:CHARTS,research:RESEARCH[0],requests:REQUESTS,quests:QUESTS,lessons:LESSONS,questions:QUESTIONS,final:FINAL_TEST,review:REVIEW_TEST};}
 request(q=this.s.quest){return this.content().requests?.[q]||null;}
 taskPhase(q=this.s.quest){return this.s.taskPhases[q]||0;}
 battleReady(q=this.s.quest){const r=this.request(q);return !!r&&(r.enemy==='boss'?this.s.bossDead:this.s.killed.filter(id=>String(id).startsWith(r.enemy+'-')).length>=r.count);}
 reportBattle(){if(!this.s.accepted||this.s.finished||!this.battleReady()||this.taskPhase()!==0)return false;this.s.taskPhases[this.s.quest]=1;return true;}
 acceptFollowUp(){if(!this.s.accepted||this.s.finished||!this.battleReady()||this.taskPhase()!==1)return false;this.s.taskPhases[this.s.quest]=2;return true;}
 researchReady(){return this.s.quest===3&&this.evidenceReady()&&this.lessonComplete(3);}
 nextResearch(){return this.content().research.find(r=>!this.s.researchDone.includes(r.id))||null;}
 acceptResearch(id){const r=this.nextResearch();if(!this.researchReady()||r?.id!==id||this.s.researchAccepted.includes(id))return false;this.s.researchAccepted.push(id);return true;}
 researchSolved(id){const r=this.content().research.find(r=>r.id===id);return !!r&&r.questions.every(q=>this.s.researchAnswers.includes(q.id));}
 recordResearch(id,answer){const r=this.nextResearch(),q=r?.questions.find(q=>q.id===id);if(!this.researchReady()||!q||!this.s.researchAccepted.includes(r.id)||!Number.isInteger(answer)||answer<0||answer>2)return false;if(!this.s.researchFirst.some(v=>String(v).startsWith(id+':')))this.s.researchFirst.push(id+':'+answer);const correct=answer===q.correct;if(correct&&!this.s.researchAnswers.includes(id))this.s.researchAnswers.push(id);return correct;}
 finishResearch(id){if(!this.researchReady()||this.nextResearch()?.id!==id||!this.s.researchAccepted.includes(id)||!this.researchSolved(id))return false;this.s.researchDone.push(id);this.s.xp+=25;return true;}
 maxEnergy(){return 100+this.s.blessings.length*20;}
 reflect(){if(!this.s.finished||!this.s.stones.includes(this.s.chapter)||this.s.reflected.includes(this.s.chapter))return false;this.s.reflected.push(this.s.chapter);return true;}
 bless(){if(!this.s.finished||!this.s.reflected.includes(this.s.chapter)||this.s.blessings.includes(this.s.chapter))return false;this.s.blessings.push(this.s.chapter);this.s.energy=this.maxEnergy();this.s.hp=6;return true;}
 advanceVillage(){
  if(this.s.chapter!==0||!this.s.finished||!this.s.blessings.includes(0))return false;
  const archive={chapter:0,assessmentEdition:this.s.assessmentEdition,taskPhases:{...this.s.taskPhases}};for(const key of ['completed','clues','killed','crates','supplies','records','plans','lessonSeen','practiceDone','practiceFirst','testAnswers','testReviewed','researchAccepted','researchAnswers','researchDone','researchFirst'])archive[key]=[...this.s[key]];
  this.s.journeys=[archive];const keep={};for(const key of ['hair','color','styleVersion','playerName','profileReady','appearanceReady','xp','sound','introSeen','stones','reflected','blessings','journeys'])keep[key]=this.s[key];
  Object.assign(this.s,initialState(),keep,{chapter:1});this.s.energy=this.maxEnergy();return true;
 }
 setProfile(hair,color,name){const clean=Array.from(String(name).trim().replace(/\s+/g,' ')).slice(0,8).join('');if(!clean||!Number.isInteger(hair)||!Number.isInteger(color)||hair<0||hair>=4||color<0||color>=4)return false;this.s.hair=hair;this.s.color=color;this.s.styleVersion=2;this.s.appearanceReady=true;this.s.playerName=clean;this.s.profileReady=true;return true;}
 accept(){if(this.s.finished)return false;this.s.accepted=true;this.s.learned=Math.max(this.s.learned,this.s.quest);return true;}
 collect(type,id){if(!this.s.accepted||!['clues','crates','supplies','records','plans'].includes(type))return false;const valid={clues:0,crates:1,supplies:2,records:3,plans:4};if(this.request()?.collection===type&&(this.taskPhase()<2||!this.battleReady()))return false;if(this.s.quest!==valid[type]||this.s[type].includes(id))return false;this.s[type].push(id);return true;}
 kill(id){if(!this.s.killed.includes(id))this.s.killed.push(id);}
 evidenceReady(){const s=this.s;if(!s.accepted||s.finished||this.request()&&(this.taskPhase()<2||!this.battleReady()))return false;return [s.clues.length>=3,s.crates.length>=2&&s.killed.filter(x=>String(x).startsWith('dust-')).length>=4,s.supplies.length>=3&&s.killed.filter(x=>String(x).startsWith('thorn-')).length>=3,s.records.length>=3,s.bossDead&&s.plans.length>=3][s.quest];}
 lessonComplete(q=this.s.quest){return this.content().lessons[q].practice.every(p=>this.s.practiceDone.includes(p.id));}
 recordPractice(id,correct){const topic=this.content().lessons.findIndex(l=>l.practice.some(q=>q.id===id));if(topic<0||topic>this.s.learned)return false;if(!this.s.practiceFirst.some(a=>String(a).startsWith(id+':')))this.s.practiceFirst.push(id+':'+(correct?1:0));if(correct&&!this.s.practiceDone.includes(id))this.s.practiceDone.push(id);return !!correct;}
 recordTestAnswer(index,answer){if((this.s.quest<4&&!this.s.finished)||!this.lessonComplete(4)||index!==this.s.testAnswers.length||index>=5||!Number.isInteger(answer)||answer<0||answer>2)return false;this.s.testAnswers.push(answer);return true;}
 testScore(){return this.s.testAnswers.filter((a,i)=>a===this.content().final[i]?.correct).length;}
 recordReview(topic,correct){if(this.s.testAnswers.length!==5||!this.testGaps().includes(topic)||!correct)return false;if(!this.s.testReviewed.includes(topic))this.s.testReviewed.push(topic);return true;}
 testGaps(){return this.s.testAnswers.length===5?this.content().final.filter((q,i)=>this.s.testAnswers[i]!==q.correct).map(q=>q.topic):[];}
 hasPassedTest(){return this.s.testAnswers.length===5&&this.testGaps().every(topic=>this.s.testReviewed.includes(topic));}
 canComplete(){return this.evidenceReady()&&this.lessonComplete()&&(this.s.quest<4||this.hasPassedTest())&&(this.s.quest!==3||!this.nextResearch());}
 complete(){if(!this.canComplete())return false;const q=this.s.quest;this.s.completed.push(q);this.s.xp+=this.content().quests[q].reward;this.s.hp=6;this.s.energy=this.maxEnergy();this.s.accepted=false;if(q===4){this.s.finished=true;if(!this.s.stones.includes(this.s.chapter))this.s.stones.push(this.s.chapter);}else this.s.quest++;return true;}
 spend(amount){if(this.s.energy<amount)return false;this.s.energy-=amount;return true;}
 charge(correct){if(correct)this.s.energy=Math.min(this.maxEnergy(),this.s.energy+ENERGY.charge);return this.s.energy;}
 hurt(){this.s.hp=Math.max(0,this.s.hp-1);return this.s.hp;}
 respawn(){this.s.hp=6;this.s.energy=this.maxEnergy();this.s.x=this.s.checkpoint;}
 quizPool(){return this.content().questions.filter(q=>q.level<=this.s.learned);}
 serialize(){return JSON.stringify(this.s);}
}
