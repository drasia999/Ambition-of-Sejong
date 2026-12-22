// 「세종의 야망」 초기 동료 v0.1 — 시작 항구 안 간단한 의뢰 2개 + 근처 항구 1명 (companions v0.2)
(function(){
"use strict";
const A0='assets/';
// id, 이름, 주인공, 자리, [통솔,무력,지력,매력,체력], 나이·성, 한 줄, 고유 능력, 처음 호감도
const C={
 harada_sakichi:{ko:'하라다 사키치',role:'측량사',st:[55,42,82,57,67],who:'일본 · 남 39 · 동쪽 연안의 수심을 재는 뱃사람',skill:'특기 측량·항해',aff:60,line:'먼저 물 깊이를 잽시다. 돌아오는 배도 이 길을 쓸 수 있게요.'},
 madoseok:{ko:'마두석',hero:'haeram',role:'갑판장',st:[62,80,42,46,70],who:'남 46 · 경강 뱃사공, 대마도 정벌에 갔던 수군',skill:'「대마도의 기억」 백병전 선원 피해 −15%',aff:70},
 choiyeon:{ko:'최연',hero:'haeram',role:'포수',st:[47,54,80,51,68],who:'여 27 · 화통도감 화약 장인 집안(최무선의 친손녀)',skill:'「총통 손질」 화포 장전 +1단계, 불발 없음',aff:65},
 hyeonildo:{ko:'현일도',hero:'haeram',role:'기함 교역상',st:[50,35,78,82,55],who:'남 34 · 개성 송상',skill:'「송상 장부」 시세 급등·급락을 미리 앎, 교역 조언 75점',aff:65},
 kurobe:{ko:'쿠로베 겐지로',hero:'akane',role:'항해사',st:[57,50,82,50,61],who:'남 55 · 아마노 가문의 늙은 항해사',skill:'「세토의 물길」 일본 해역 항해 속도 +10%, 좌초 없음',aff:75},
 dogen:{ko:'도겐',hero:'akane',role:'기함 선의',st:[45,70,75,60,50],who:'남 38 · 떠돌이 승려 의원, 옛 무사',skill:'「약사여래의 손」 전투 뒤 잃은 선원 20% 되살림',aff:65},
 oritsu:{ko:'오리츠',hero:'akane',role:'기함 교역상',st:[42,32,84,77,65],who:'여 31 · 하카타 큰 상가의 회계',skill:'「빼돌린 장부」 하카타 상단 항구 값 깎기, 누명 단서, 교역 조언 75점',aff:60},
 cailong:{ko:'차이 룽',hero:'lin',role:'갑판장',st:[65,82,45,40,68],who:'남 40 · 정화 함대 해병 출신 부두 경호꾼',skill:'「보선 해병」 나포 +15%, 1대1 첫 합 선공',aff:70},
 hasan:{ko:'하산',hero:'lin',role:'기함 외교관',st:[50,32,82,82,54],who:'남 50 · 천주 회족 향료 상인',skill:'「천주의 모스크」 아라비아·인도 항구 첫 거래 값 +, 이슬람 항구 우호 +',aff:70},
 pengxiulan:{ko:'펑 슈란',hero:'lin',role:'항해사',st:[52,48,74,55,71],who:'여 33 · 단민(배 위 어민), 복건 앞바다 물길잡이',skill:'「단민의 바닷길」 얕은 바다 지름길, 관헌 배에 잘 안 잡힘',aff:60},
 diogo:{tk:['tk5',1],ko:'디오구',hero:'gileanes',role:'갑판장',st:[60,72,48,50,68],who:'남 41 · 리스본 부두의 뱃사람, 보자도르 앞에서 두 번 돌아선 갑판장',skill:'「돌아선 자의 오기」 폭풍·좌초 때 선원 잃는 수 −15%',aff:65},
 beatriz:{tk:['tk5',2],ko:'베아트리스',hero:'gileanes',role:'측량사',st:[48,36,86,62,62],who:'여 29 · 마요르카 지도 공방 집안의 딸',skill:'「빈칸 채우기」 측량 +10%, 처음 가는 바다 지도 칸 더 넓게',aff:60},
 afonso:{tk:['tk5',0],ko:'아폰수',hero:'gileanes',role:'항해사',st:[55,40,82,52,64],who:'남 58 · 엔리케 왕자의 늙은 도선사',skill:'「왕자의 해도」 서아프리카 바다 항해 속도 +10%',aff:70},
 zainab:{tk:['tk5',3],ko:'자이납',hero:'niccolo',role:'기함 교역상',st:[45,35,80,84,56],who:'여 32 · 아덴 출신 아랍 상인, 콘티의 오랜 장사 동료',skill:'「아덴의 장부」 아라비아·인도 항구 시세를 미리 앎, 교역 조언 75점',aff:70},
 vijayan:{tk:['tk5',5],ko:'비자얀',hero:'niccolo',role:'항해사',st:[52,55,74,50,66],who:'남 36 · 말라바르 해안 어민 출신 물길잡이',skill:'「계절풍 읽기」 인도 바다 바람을 하루 먼저 앎',aff:60},
 yusuf:{tk:['tk5',4],ko:'유수프',hero:'niccolo',role:'갑판장',st:[62,80,40,42,70],who:'남 38 · 예멘 출신 다우 호위 무사',skill:'「다우의 칼」 백병전 첫 턴 아군 무력 +5%',aff:65},
 tibbot:{tk:['tk5',6],ko:'티보트',hero:'graceomalley',role:'갑판장',st:[62,76,42,48,70],who:'남 44 · 오말리 가문의 갤리 갑판장, 아버지 대부터 탐',skill:'「노 젓기 구령」 갤리 속도 +5%, 노꾼 지침 줄임',aff:75},
 maeve:{tk:['tk5',7],ko:'메브',hero:'graceomalley',role:'항해사',st:[50,55,72,56,66],who:'여 24 · 클루 만 어부의 딸, 북쪽 바다 물길잡이',skill:'「바위 사이 물길」 북해·대서양 바위 해안 좌초 없음',aff:65},
 hugh:{tk:['tk5',8],ko:'휴',hero:'graceomalley',role:'포수',st:[50,60,72,48,66],who:'남 33 · 웨일스 궁수였다가 브뤼허 대포 공방에서 일한 포수',skill:'「궁수의 눈」 화포 명중 +5%',aff:60}
};
// 전설·실존·가상 동료 (ref/jv_people_v0.1.json에서 생성, 주인공·왕 뺌). 지금은 관리자 「인물 얻기」로만 합류 — 영입 이야기는 나중에
const LEG={
 luqingying:{ko:'육청영',role:'선장',st:[80,84,62,60,78],who:'명 · 여 29 · 복건 위소 수군 여장수 · 특기 백병·통솔',skill:'특기 백병·통솔',aff:60,leg:1,fc:['ep1',0],tk:['tk1',0],line:'창은 바다 위에서도 똑같이 찌릅니다.'},
 tsukishimarei:{ko:'쓰키시마 레이',role:'갑판장',st:[62,88,58,55,72],who:'일본 · 여 26 · 세토의 떠돌이 검객 · 특기 백병',skill:'특기 백병',aff:60,leg:1,fc:['ep1',1],tk:['tk1',1],line:'내 칼을 이긴 사람의 배라면 타 주지.'},
 yeomunhui:{ko:'여문희',role:'기함 외교관',st:[55,30,86,84,60],who:'조선 · 여 24 · 사역원 역관 집안 · 특기 외교·통역',skill:'특기 외교·통역',aff:60,leg:1,fc:['ep1',2],tk:['tk1',2],line:'왜말, 한어, 여진말까지 옮겨 드릴게요.'},
 suyao:{ko:'쑤야오',role:'기함 교역상',st:[58,35,78,90,62],who:'명 · 여 25 · 남경 비단 상단의 딸 · 특기 교역',skill:'특기 교역',aff:60,leg:1,fc:['ep1',3],tk:['tk1',3],line:'값은 제가 깎을게요. 대신 이익은 나눠요.'},
 yunharin:{ko:'윤하린',role:'측량사',st:[52,38,92,70,64],who:'조선 · 여 31 · 서운관에서 별을 보던 관원 · 특기 측량·천문',skill:'특기 측량·천문',aff:60,leg:1,fc:['ep1',4],tk:['tk1',4],line:'바다 위에서 별 높이를 재 보고 싶었어요.'},
 // 에픽 2차 5명 (J 12-17, 드라이브 「프로필」 사진에서 고름) ★ 능력치·설정 J 확인 전
 goeunhae:{ko:'고은해',role:'갑판장',st:[68,78,52,70,92],who:'조선 · 여 26 · 제주 해녀 출신 뱃사람 · 특기 백병·수영',skill:'특기 백병·수영',aff:60,leg:1,fc:['ep2',0],tk:['tk3',0],line:'물속에서 숨 참는 건 제가 제일 길어요. 배 위 일도 마찬가지고요.'},
 hansodam:{ko:'한소담',role:'기함 선의',st:[55,32,90,82,70],who:'조선 · 여 28 · 내의원 의녀 · 특기 의술',skill:'특기 의술',aff:60,leg:1,fc:['ep2',1],tk:['tk3',1],line:'다친 사람이 있으면 먼저 저를 부르세요. 바다 위에서도 똑같아요.'},
 minaseshino:{ko:'미나세 시노',role:'기함 군사',st:[82,60,92,60,64],who:'일본 · 여 24 · 무가 병법가 집안 · 특기 전술',skill:'특기 전술',aff:60,leg:1,fc:['ep2',2],tk:['tk3',2],line:'이길 수 있는 싸움만 고르면 됩니다. 그걸 고르는 게 제 일이고요.'},
 nakandakarichiru:{ko:'나칸다카리 치루',role:'항해사',st:[60,40,84,82,70],who:'류큐 · 여 27 · 별과 바람을 읽는 노로(신녀) · 특기 항해·천문',skill:'특기 항해·천문',aff:60,leg:1,fc:['ep2',3],tk:['tk3',3],line:'오늘 밤 바람은 남쪽에서 와요. 별이 그렇게 말해요.'},
 tranthihoa:{ko:'쩐 티 호아',role:'포수',st:[62,80,74,58,76],who:'대월 · 여 25 · 수군 화약 장인의 딸 · 특기 포술·화약',skill:'특기 포술·화약',aff:60,leg:1,fc:['ep2',4],tk:['tk3',4],line:'화약은 섞는 비율이 전부예요. 제 대포는 한 번도 터진 적 없어요.'},
 // v3.3 새 인물 24 (J 12-18): 전설 11 · 실존 에픽 3 · 가상 에픽 10 ★
 gajahmada:{ko:'가자 마다',role:'선장',st:[95, 82, 82, 75, 61],who:'남양 · 마자파힛 재상 · ⌛ 옛 인물',skill:'특기 해전·통솔',aff:60,leg:1,fc:['n20',0],tk:['tk6',0],line:'남쪽 바다를 하나로 묶겠다는 맹세는 아직 끝나지 않았소.'},
 cheokjungyeong:{ko:'척준경',role:'선장',st:[85, 100, 78, 90, 100],who:'조선 · 고려 장수 · ⌛ 옛 인물(젊은 모습)',skill:'특기 백병·돌격',aff:60,leg:1,fc:['n20',24],tk:['tk6',24],line:'물러서라. 저 배의 장수는 내가 맡는다.'},
 // v4.8 새 동료 7 (J 12-19): 전설 4 · 에픽 3 ★ 그림 오기 전 임시 초상(pt)
 kanggamchan:{ko:'강감찬',role:'기함 군사',st:[95,70,96,80,72],who:'조선 · 고려 문신·장수 · ⌛ 옛 인물',skill:'특기 병법·수공',aff:60,leg:1,fc:['n20',25],tk:['tk6',25],line:'싸움은 칼보다 꾀가 먼저요. 물길 하나도 무기가 되오.'},
 euljimundeok:{ko:'을지문덕',role:'선장',st:[94,78,97,82,75],who:'조선 · 고구려 장수 · ⌛ 옛 인물',skill:'특기 병법·유인',aff:60,leg:1,fc:['n20',26],tk:['tk6',26],line:'그대 공은 이미 높으니, 이쯤에서 그치는 게 어떻소?'},
 kimyusin:{ko:'김유신',role:'선장',st:[97,92,85,84,85],who:'조선 · 신라 장수 · ⌛ 옛 인물',skill:'특기 통솔·백병',aff:60,leg:1,fc:['n20',27],tk:['tk6',27],line:'길흉은 정해진 게 아니오. 사람이 부르는 것이오.'},
 yeongaesomun:{ko:'연개소문',role:'갑판장',st:[92,95,80,70,88],who:'조선 · 고구려 막리지 · ⌛ 옛 인물',skill:'특기 백병·위압',aff:55,leg:1,fc:['n20',28],tk:['tk6',28],line:'칼은 다섯 자루요. 하나씩 다 써 보겠소.'},
 gyebaek:{ko:'계백',role:'갑판장',st:[86,93,68,72,85],who:'조선 · 백제 장군 · ⌛ 옛 인물',skill:'특기 백병·결사',aff:60,leg:1,fc:['n20',29],tk:['tk6',29],line:'오천으로도 물러서지 않았소. 바다에서도 그렇게 하겠소.'},
 seondeok:{sex:'f',ko:'선덕여왕',role:'항해사',st:[80,30,94,95,55],who:'조선 · 신라 여왕 · ⌛ 옛 인물',skill:'특기 천문·외교',aff:60,leg:1,fc:['n20',30],tk:['tk6',30],line:'작은 것을 보면 큰 것을 알 수 있소. 바다도 그렇게 읽으면 되오.'},
 bidam:{ko:'비담',role:'선장',st:[82,84,76,70,78],who:'조선 · 신라 상대등 · ⌛ 옛 인물',skill:'특기 백병·통솔',aff:45,leg:1,fc:['n20',31],tk:['tk6',31],line:'한 번 칼을 잘못 들었소. 이번에는 이 배를 지키는 데 들겠소.'},
 choeyeong:{ko:'최영',role:'선장',st:[92, 90, 70, 68, 75],who:'조선 · 고려 장군 · ⌛ 옛 인물',skill:'특기 백병·해전',aff:60,leg:1,fc:['n20',1],tk:['tk6',1],line:'황금 보기를 돌같이 하라. 왜구는 내가 막겠소.'},
 turgutreis:{ko:'투르구트 레이스',role:'선장',st:[90, 88, 76, 60, 76],who:'지중해 · 오스만 제독 · ⌛ 미래 인물',skill:'특기 해전·포술',aff:60,leg:1,fc:['n20',2],tk:['tk6',2],line:'지중해의 바람은 내가 잘 아오. 따라오시오.'},
 yudayou:{ko:'유대유',role:'선장',st:[90, 88, 78, 60, 69],who:'명 · 왜구를 막은 장수 · ⌛ 미래 인물',skill:'특기 백병·병법',aff:60,leg:1,fc:['n20',3],tk:['tk6',3],line:'왜구는 바다에서 막아야 하오. 배를 빌려 주시오.'},
 albuquerque:{ko:'아폰수 드 알부케르크',role:'선장',st:[90, 82, 85, 55, 73],who:'유럽 · 포르투갈 인도양 제독 · ⌛ 미래 인물',skill:'특기 해전·축성',aff:60,leg:1,fc:['n20',4],tk:['tk6',4],line:'바다의 문을 쥔 자가 바다를 쥐오.'},
 shohashi:{ko:'쇼하시',role:'선장',st:[88, 72, 80, 82, 58],who:'류큐 · 삼산을 하나로 만든 왕',skill:'특기 통솔·외교',aff:60,leg:1,fc:['n20',5],tk:['tk6',5],line:'류큐는 작지만, 바닷길의 한가운데에 있소.'},
 kunjali:{ko:'쿤잘리 마라카르',role:'선장',st:[85, 88, 75, 62, 70],who:'남양 · 캘리컷 해군 제독 · ⌛ 미래 인물',skill:'특기 해전·백병',aff:60,leg:1,fc:['n20',6],tk:['tk6',6],line:'캘리컷 바다를 노리는 배는 내가 먼저 막소.'},
 kukiyoshitaka:{ko:'구키 요시타카',role:'선장',st:[88, 84, 75, 58, 70],who:'일본 · 철갑선 수군 대장 · ⌛ 미래 인물',skill:'특기 해전·조선',aff:60,leg:1,fc:['n20',7],tk:['tk6',7],line:'쇠로 덮은 배를 본 적 있소? 내가 보여 주지.'},
 magellan:{ko:'페르디난드 마젤란',role:'항해사',st:[85, 72, 82, 52, 64],who:'유럽 · 포르투갈 항해가 · ⌛ 미래 인물',skill:'특기 항해·대양',aff:60,leg:1,fc:['n20',8],tk:['tk6',8],line:'바다는 둥글게 이어져 있소. 끝까지 가 봅시다.'},
 stortebeker:{ko:'클라우스 슈퇴르테베커',role:'갑판장',st:[78, 88, 60, 72, 57],who:'유럽 · 발트해의 이름난 해적 · ⌛ 옛 인물',skill:'특기 백병·약탈',aff:60,leg:1,fc:['n20',9],tk:['tk6',9],line:'가진 자 것을 나누는 게 내 방식이지.'},
 choemuseon:{ko:'최무선',role:'포수',st:[70, 60, 99, 62, 70],who:'조선 · 고려 화약 장인 · ⌛ 옛 인물(젊어진 모습)',skill:'특기 화약·포술',aff:60,leg:1,fc:['n20',10],tk:['tk6',10],line:'손녀야, 이 화통은 내가 손보마. 화약은 내가 제일 잘 안다.'},
 henrique:{ko:'엔리케 왕자',role:'선장',st:[70, 48, 92, 85, 50],who:'유럽 · 포르투갈 왕자, 항해 후원자',skill:'특기 측량·후원',aff:60,leg:1,fc:['n20',11],tk:['tk6',11],line:'배와 지도와 사람을 모으면 바다는 열리오.'},
 pirireis:{ko:'피리 레이스',role:'측량사',st:[62, 55, 95, 63, 63],who:'지중해 · 오스만 제독, 세계지도를 그림 · ⌛ 미래 인물',skill:'특기 측량·지도',aff:60,leg:1,fc:['n20',12],tk:['tk6',12],line:'당신이 본 바다를 내 지도에 그려 넣고 싶소.'},
 yiye:{ko:'이예',role:'기함 외교관',st:[62, 45, 82, 88, 51],who:'조선 · 일본을 40번 넘게 오간 통신사',skill:'특기 외교·교섭',aff:60,leg:1,fc:['n20',13],tk:['tk6',13],line:'왜와 말이 통해야 바다가 조용해집니다.'},
 parkmujin:{ko:'박무진',role:'갑판장',st:[68, 82, 55, 62, 80],who:'조선 · 남 32 · 조운선 사공 출신 · 특기 백병·노 젓기',skill:'특기 백병·노 젓기',aff:60,leg:1,fc:['n20',14],tk:['tk6',14],line:'쌀 배 털던 놈들, 내 손으로 다 쫓아냈소.'},
 danbi:{ko:'단비',role:'포수',st:[60, 74, 72, 66, 68],who:'조선 · 여 23 · 경상좌수영 활 장인의 딸 · 특기 활·포술',skill:'특기 활·포술',aff:60,leg:1,fc:['n20',15],tk:['tk6',15],line:'화살이든 총통이든, 맞히는 건 자신 있어요.'},
 iwaisosuke:{ko:'이와이 소스케',role:'기함 교역상',st:[60, 48, 80, 82, 62],who:'일본 · 남 35 · 사카이 상인 · 특기 교역·장부',skill:'특기 교역·장부',aff:60,leg:1,fc:['n20',16],tk:['tk6',16],line:'장부가 맞으면 배도 잘 굴러갑니다.'},
 xulan:{ko:'쉬란',role:'기함 선의',st:[55, 40, 88, 78, 62],who:'명 · 여 30 · 광주의 여의원 · 특기 의술·약재',skill:'특기 의술·약재',aff:60,leg:1,fc:['n20',17],tk:['tk6',17],line:'남양 약재라면 저한테 물어보세요.'},
 lequang:{ko:'레 반 꽝',role:'항해사',st:[70, 66, 78, 58, 72],who:'대월 · 남 38 · 운둔 앞바다 물길잡이 · 특기 항해·물때',skill:'특기 항해·물때',aff:60,leg:1,fc:['n20',18],tk:['tk6',18],line:'바람과 물때는 거짓말을 안 하지요.'},
 nuraini:{ko:'누르 아이니',role:'기함 외교관',st:[58, 50, 82, 88, 60],who:'남양 · 여 26 · 믈라카 궁정 역관 · 특기 통역·외교',skill:'특기 통역·외교',aff:60,leg:1,fc:['n20',19],tk:['tk6',19],line:'말레이어, 관화, 아랍어. 어느 항구든 말은 제가 맡을게요.'},
 vikram:{ko:'비크람',role:'포수',st:[66, 78, 74, 56, 72],who:'남양 · 남 34 · 캘리컷 해안 수비대 포수 · 특기 포술',skill:'특기 포술',aff:60,leg:1,fc:['n20',20],tk:['tk6',20],line:'대포는 손에 익은 대로 쏘는 거요.'},
 amina:{ko:'아미나',role:'기함 교역상',st:[60, 52, 80, 86, 64],who:'아라비아 · 여 29 · 킬와 상인 집안 딸 · 특기 교역·금',skill:'특기 교역·금',aff:60,leg:1,fc:['n20',21],tk:['tk6',21],line:'금과 상아 값은 제가 제일 잘 알아요.'},
 elenabardi:{ko:'엘레나 바르디',role:'기함 교역상',st:[62, 40, 90, 84, 58],who:'지중해 · 여 27 · 피렌체 은행가 집안 회계 · 특기 교역·환어음',skill:'특기 교역·환어음',aff:60,leg:1,fc:['n20',22],tk:['tk6',22],line:'돈은 종이 한 장으로도 바다를 건너요.'},
 ingrid:{ko:'잉그리드',role:'항해사',st:[72, 70, 72, 60, 74],who:'유럽 · 여 31 · 베르겐 어부의 딸 · 특기 항해·추운 바다',skill:'특기 항해·추운 바다',aff:60,leg:1,fc:['n20',23],tk:['tk6',23],line:'북쪽 바다 물길은 제가 눈 감고도 알아요.'},
 hanseol:{sex:'f',ko:'한설',role:'갑판장',st:[45,75,48,62,90],who:'조선 · 특기 백병·수리',skill:'특기 백병·수리',aff:60,leg:1},
 ushi:{sex:'f',ko:'우시',role:'항해사',st:[60,40,80,82,58],who:'류큐 · 특기 항해·외교',skill:'특기 항해·외교',aff:60,leg:1},
 soun:{sex:'f',ko:'소운',role:'포수',st:[62,58,86,50,64],who:'명 · 특기 포술·수리',skill:'특기 포술·수리',aff:60,leg:1},
 sari:{sex:'f',ko:'사리',role:'기함 교역상',st:[52,45,72,93,58],who:'남양 · 특기 교역·통역',skill:'특기 교역·통역',aff:60,leg:1},
 laila:{sex:'f',ko:'라일라',role:'기함 선의',st:[50,40,92,75,63],who:'아라비아 · 특기 의술·측량',skill:'특기 의술·측량',aff:60,leg:1},
 jangyeongsil:{ko:'장영실',role:'갑판장',st:[52,40,99,60,69],who:'조선 · 실존 · 특기 수리·측량',skill:'특기 수리·측량',aff:60,leg:1},
 icheon:{tk:['tk4',12],ko:'이천',role:'포수',st:[75,70,85,55,65],who:'조선 · 실존 · 특기 포술·수리',skill:'특기 포술·수리',aff:60,leg:1},
 yisunji:{ko:'이순지',role:'측량사',st:[60,40,95,62,63],who:'조선 · 실존 · 특기 측량·항해',skill:'특기 측량·항해',aff:60,leg:1},
 yijongmu:{ko:'이종무',role:'선장',st:[88,80,65,60,55],who:'조선 · 실존 · 특기 해전·백병',skill:'특기 해전·백병',aff:60,leg:1},
 jeonginji:{tk:['tk4',14],ko:'정인지',role:'기함 외교관',st:[60,35,96,75,54],who:'조선 · 실존 · 특기 외교·통역',skill:'특기 외교·통역',aff:60,leg:1},
 kimjongseo:{tk:['tk4',15],ko:'김종서',role:'갑판장',st:[90,82,80,55,70],who:'조선 · 실존 · 특기 백병·통솔',skill:'특기 백병·통솔',aff:60,leg:1},
 sosadamori:{tk:['tk4',17],ko:'소 사다모리',role:'기함 교역상',st:[70,55,78,72,60],who:'일본 · 실존 · 특기 교역·외교',skill:'특기 교역·외교',aff:60,leg:1},
 zhenghe:{tk:['tk2',2],ko:'정화',role:'항해사',st:[97,70,88,90,60],who:'명 · 실존 · 특기 항해·통솔',skill:'특기 항해·통솔',aff:60,leg:1},
 mahuan:{tk:['tk4',16],ko:'마환',role:'기함 외교관',st:[50,35,88,82,65],who:'명 · 실존 · 특기 통역·측량',skill:'특기 통역·측량',aff:60,leg:1},
 wangjinghong:{ko:'왕경홍',role:'항해사',st:[82,65,72,60,65],who:'명 · 실존 · 특기 항해·포술',skill:'특기 항해·포술',aff:60,leg:1},
 yisunsin:{tk:['tk2',0],ko:'이순신',role:'선장',st:[99,92,92,80,90],who:'조선 · ⌛ 미래 인물 · 특기 해전·포술',skill:'특기 해전·포술 · 거북선·판옥선·열두 척 승선 시 해당 배 속도 +2',aff:60,leg:1},
 jangbogo:{tk:['tk2',1],ko:'장보고',role:'기함 교역상',st:[90,80,78,88,75],who:'조선 · 옛 인물 · 특기 교역·해전',skill:'특기 교역·해전',aff:60,leg:1},
 qijiguang:{tk:['tk2',3],ko:'척계광',role:'갑판장',st:[93,88,85,65,75],who:'명 · ⌛ 미래 인물 · 특기 백병·통솔',skill:'특기 백병·통솔',aff:60,leg:1},
 zhengchenggong:{tk:['tk2',4],ko:'정성공',role:'선장',st:[90,80,78,75,70],who:'명 · ⌛ 미래 인물 · 특기 해전·포술',skill:'특기 해전·포술',aff:60,leg:1},
 murakami:{tk:['tk2',5],ko:'무라카미 다케요시',role:'항해사',st:[85,80,75,60,70],who:'일본 · ⌛ 미래 인물 · 특기 항해·해전',skill:'특기 항해·해전',aff:60,leg:1},
 gileanes:{tk:['tk4',9],ko:'질 이아네스',role:'항해사',st:[62,58,70,60,72],who:'유럽 · 유럽 주인공 · 특기 항해·측량',skill:'특기 항해·측량',aff:60,leg:1},
 niccolo:{tk:['tk4',8],ko:'니콜로 데 콘티',role:'기함 교역상',st:[55,42,82,83,63],who:'유럽 · 유럽 주인공 · 특기 교역·통역',skill:'특기 교역·통역',aff:60,leg:1},
 graceomalley:{tk:['tk2',6],ko:'그레이스 오말리',role:'갑판장',st:[85,82,70,78,80],who:'유럽 · 유럽 주인공 · 특기 백병·항해',skill:'특기 백병·항해',aff:60,leg:1},
 columbus:{tk:['tk4',7],ko:'콜럼버스',role:'항해사',st:[72,50,80,70,65],who:'유럽 · ⌛ 미래 인물 · 특기 항해·측량',skill:'특기 항해·측량',aff:60,leg:1},
 ibnmajid:{tk:['tk4',2],ko:'이븐 마지드',role:'항해사',st:[65,42,95,65,58],who:'아라비아 · ⌛ 미래 인물 · 특기 항해·측량',skill:'특기 항해·측량',aff:60,leg:1},
 ibnbattuta:{tk:['tk4',1],ko:'이븐 바투타',role:'기함 외교관',st:[45,40,82,90,70],who:'아라비아 · 옛 인물 · 특기 통역·외교',skill:'특기 통역·외교',aff:60,leg:1},
 parameswara:{tk:['tk4',0],ko:'파라메스와라',role:'기함 교역상',st:[85,70,75,85,60],who:'남양 · 옛 인물 · 특기 교역·외교',skill:'특기 교역·외교',aff:60,leg:1},
 vascodagama:{tk:['tk4',6],ko:'바스쿠 다가마',role:'선장',st:[82,78,72,45,72],who:'유럽 · ⌛ 미래 인물 · 특기 해전·항해',skill:'특기 해전·항해',aff:60,leg:1},
 drake:{tk:['tk4',5],ko:'프랜시스 드레이크',role:'선장',st:[88,82,80,75,72],who:'유럽 · ⌛ 미래 인물 · 특기 해전·항해',skill:'특기 해전·항해',aff:60,leg:1},
 davinci:{tk:['tk4',4],ko:'레오나르도 다 빈치',role:'갑판장',st:[40,42,100,83,60],who:'유럽 · ⌛ 미래 인물 · 특기 수리·설계',skill:'특기 수리·설계',aff:60,leg:1},
 matteoricci:{tk:['tk4',3],ko:'마테오 리치',role:'기함 외교관',st:[48,30,95,88,59],who:'유럽 · ⌛ 미래 인물 · 특기 통역·측량',skill:'특기 통역·측량',aff:60,leg:1},
 chenzuyi:{tk:['tk4',10],ko:'진조의',role:'갑판장',st:[80,82,62,50,78],who:'남양 · 옛 인물 · 적 · 특기 해적·백병',skill:'특기 해적·백병',aff:60,leg:1},
 wangzhi:{tk:['tk4',13],ko:'왕직',role:'기함 교역상',st:[85,70,82,78,65],who:'명 · ⌛ 미래 인물 · 적 · 특기 교역·해전',skill:'특기 교역·해전',aff:60,leg:1},
 barbarossa:{tk:['tk4',11],ko:'하이레딘 바르바로사',role:'선장',st:[92,88,80,70,75],who:'지중해 · ⌛ 미래 인물 · 적 · 특기 해전·백병',skill:'특기 해전·백병',aff:60,leg:1}};
for(const k in LEG)if(!C[k])C[k]=LEG[k];
// 의뢰: id(=동료), 항구, 탭, 제목, 이야기, 조건, 단추
const Q={
 haeram:[
  {id:'madoseok',port:'한양(경강)',tab:'inn',t:'경강 나루의 주먹',
   d:'주막에서 왈패들이 뱃사람들 품삯을 뜯고 있어요. 늙은 뱃사공 마두석이 혼자 맞서는데 수가 많아요.',
   how:'왈패와 1대1로 겨뤄 이기세요.',
   acts:[['duel:thug','⚔ 왈패와 겨루기']],
   line:'나루에서 노만 젓는 것도 지겨웠소. 이 늙은이가 노는 저어 드리지.'},
  {id:'choiyeon',port:'한양(경강)',tab:'market',t:'화약 장인의 딸',
   d:'시장 한쪽에서 최연이 낡은 총통을 손보다가 말해요. "심지 만들 한지가 모자라요. 한지 5장만 있으면 이 총통, 배에서 쏠 수 있게 고쳐 드리죠."',
   how:'이 시장에서 한지 5개를 사서 건네주세요.',
   acts:[['give:한지:5','✅ 완료 — 한지 5개 건네기']],
   line:'여자라 화통도감엔 못 들어갔지만, 포는 내가 더 잘 쏴요. 데려가요.'},
  {id:'hyeonildo',port:'강화',tab:'main',near:1,need:'errand_ganghwa',t:'송상의 셈',
   d:'강화 포구에서 개성 상인 현일도가 화문석을 쌓아 두고 기다려요. "나리가 재는 새 항구 이야기, 그게 곧 돈이오. 짐칸 한쪽을 내게 주시면 장사는 내가 맡지요."',
   how:'「참성단 심부름」으로 강화에 가면 포구에서 만나요(한양에서 가까워요).',
   acts:[['talk:65','🤝 받아들이기'],['talk:70:int','🧮 조건 깎기 (지력 판정)']],
   line:'남는 돈은 나누면 되지요. 셈은 내가 맡겠소.'}],
 akane:[
  {id:'kurobe',port:'아카마가세키',tab:'main',t:'한쪽 눈의 항해사',
   d:'포구에서 그물을 깁던 늙은 항해사 쿠로베 겐지로가 아카네를 알아봐요. "아가씨 배라면 따라가지요. 단, 식량과 물을 가득 채운 배여야 합니다. 먼 바다에서 식량이 떨어지면 끝이에요."',
   how:'「보급」 탭(또는 아래 ⚡ 자동 보급)으로 식량·물을 가득 채운 뒤 보여 주세요.',
   acts:[['full','⛵ 가득 채운 배 보여 주기']],
   line:'키는 제가 잡지요. 아버님 마지막 항해 이야기도 해 드리겠습니다.'},
  {id:'dogen',port:'아카마가세키',tab:'inn',t:'칼을 버린 스님',
   d:'주막에서 떠돌이 검객이 행패를 부리고, 다친 사람을 스님 도겐이 돌보고 있어요. "저 칼을 멈춰 주시면, 이 중이 배에서 사람을 살리겠소."',
   how:'떠돌이 검객과 겨뤄 이기세요.',
   acts:[['duel:ronin','⚔ 떠돌이 검객과 겨루기']],
   line:'다친 사람은 이 중이 치료하겠소.'},
  {id:'oritsu',port:'하카타',tab:'main',near:1,t:'장부를 든 여자',
   d:'하카타 포구에서 쫓기던 여자가 배로 뛰어들어요. 하카타 상단의 회계 오리츠 — 상단이 왜구와 손잡고 아마노 가문에 누명을 씌운 장부를 들고 도망쳤대요.',
   how:'아카마가세키에서 서쪽 하카타로 가면 만나요(가까워요).',
   acts:[['talk:70','🛡 숨겨 주기'],['talk:45','📕 장부만 받기']],
   line:'이 장부면 아가씨 가문의 누명을 벗길 수 있어요. 대신 저를 지켜 주세요.'}],
 gileanes:[
  {id:'afonso',port:'리스본',tab:'main',t:'왕자의 늙은 도선사',
   d:'부두에서 늙은 도선사 아폰수가 카라벨을 살펴요. "곶 너머로 간다고? 그럼 식량과 물부터 가득 채우시오. 곶 남쪽엔 물 길을 데가 없소."',
   how:'「보급」 탭(또는 아래 ⚡ 자동 보급)으로 식량·물을 가득 채운 뒤 보여 주세요.',
   acts:[['full','⛵ 가득 채운 배 보여 주기']],
   line:'왕자님 해도는 내가 읽지요. 보자도르 앞까지는 눈 감고도 가오.'},
  {id:'diogo',port:'세비야',tab:'inn',near:1,t:'두 번 돌아선 갑판장',
   d:'주막에서 부두 건달들이 디오구를 놀려요. "곶 앞에서 두 번이나 도망친 겁쟁이!" 디오구는 술잔만 꽉 쥐고 있어요.',
   how:'리스본에서 남동쪽 세비야로 가면 만나요(가까워요). 부두 건달과 1대1로 겨뤄 이기세요.',
   acts:[['duel:brawler','⚔ 부두 건달과 겨루기']],
   line:'세 번째엔 돌아서지 않겠소. 대신 돌아오면 내 이름을 지도에 적어 주시오.'},
  {id:'beatriz',port:'리스본',tab:'market',t:'지도 공방의 딸',
   d:'리스본 시장에서 베아트리스가 빈칸 많은 해도를 팔고 있어요. "곶 아래 빈칸을 채우러 간다고요? 그럼 저를 데려가요. 직접 보지 않은 해안은 그리지 않아요."',
   how:'리스본 시장에서 지도 이야기를 나누거나 해도 값을 치르세요.',
   acts:[['talk:65:int','🗺 지도 빈칸 이야기 나누기'],['pay:120','💰 해도 값 120냥']],
   line:'빈칸은 제가 채울게요. 선장님은 배만 거기까지 데려가 주세요.'}],
 niccolo:[
  {id:'zainab',port:'캘리컷',tab:'market',t:'아덴의 여상인',
   d:'시장에서 자이납이 콘티를 불러 세워요. "압둘라, 이번엔 서쪽으로 간다며? 장사 솜씨가 녹슬지 않았는지 보여 줘. 그럼 내 장부를 들고 따라가지."',
   how:'캘리컷 시장에서 물건을 한 번 사거나 팔아 보세요.',
   acts:[['trade','📦 거래했어요 — 이야기 듣기']],
   line:'장부는 내가 맡을게. 당신은 이름이나 잘 숨기라고.'},
  {id:'yusuf',port:'캘리컷',tab:'inn',t:'다우의 칼',
   d:'주막에서 해안 약탈꾼이 다우 선원들을 협박해요. 예멘 출신 호위 무사 유수프가 앞을 막아서요. "상인 양반, 칼을 쓸 줄 아시오? 모르면 돈이라도."',
   how:'해안 약탈꾼과 겨뤄 이기세요.',
   acts:[['duel:raider','⚔ 약탈꾼과 겨루기']],
   line:'당신 다우는 이제 내 칼이 지키오.'},
  {id:'vijayan',port:'코친',tab:'main',near:1,t:'말라바르의 물길잡이',
   d:'코친 앞바다에서 어민 비자얀이 작은 배로 다가와요. "다음 달 바람이 바뀌어요. 아랍 사람들은 모르는 해안 물길을 내가 알아요."',
   how:'캘리컷에서 남쪽 코친으로 가면 만나요(가까워요).',
   acts:[['talkpay:100:55','💰 품삯 100냥으로 고용'],['talkpay:60:75','🍚 어민 마을에 쌀 60냥어치 나누기']],
   line:'바람은 내가 읽을게요. 바다가 화날 날은 미리 알려 드리죠.'}],
 graceomalley:[
  {id:'tibbot',port:'런던',tab:'main',t:'아버지 대의 갑판장',
   d:'갤리 옆에서 갑판장 티보트가 팔짱을 끼고 있어요. "선장, 리스본 배를 쫓으려면 먼 바다요. 식량과 물부터 가득 채우시오. 노꾼은 배가 고프면 노를 놓소."',
   how:'「보급」 탭(또는 아래 ⚡ 자동 보급)으로 식량·물을 가득 채운 뒤 보여 주세요.',
   acts:[['full','⛵ 가득 채운 배 보여 주기']],
   line:'아버님 때부터 이 갤리 노는 내가 맞췄소. 선장 구령만 기다리겠소.'},
  {id:'maeve',port:'런던',tab:'inn',t:'클루 만의 딸',
   d:'주막에서 부두 건달이 아일랜드 처녀 메브의 품삯을 빼앗으려 해요. "아일랜드 년이 런던에서 일을 해?"',
   how:'부두 건달과 겨뤄 이기세요.',
   acts:[['duel:brawler','⚔ 부두 건달과 겨루기']],
   line:'클루 만 바위 사이 물길은 제가 다 알아요. 오말리 배라면 어디든 따라가요.'},
  {id:'hugh',port:'브뤼허',tab:'market',near:1,t:'대포 공방의 웨일스 사람',
   d:'브뤼허 대포 공방에서 일하던 휴가 쫓겨났대요. "공방 주인이 리스본 상인한테 대포를 팔아요. 그 대포로 사람 실은 배를 지킨대요. 그래서 그만둔다고 했죠."',
   how:'런던에서 동쪽 브뤼허로 가면 만나요(가까워요). 이야기를 들어 주거나 공방 빚을 갚아 주세요.',
   acts:[['talk:55','🗨 이야기 들어 주기'],['talkpay:150:75','💰 공방 빚 150냥 갚아 주기']],
   line:'활은 놓았지만 눈은 그대로예요. 포는 제가 쏠게요.'}],
 lin:[
  {id:'cailong',port:'천주',tab:'inn',t:'부두의 철갑',
   d:'관헌 졸개가 해금을 핑계로 린의 항로 기록을 빼앗으려 해요. 부두 경호꾼 차이 룽이 막아서며 말해요. "대인, 저놈부터 눕히시오. 뒤는 내가 막겠소."',
   how:'주막 왈패(관헌 졸개)와 겨뤄 이기세요.',
   acts:[['duel:thug','⚔ 졸개와 겨루기']],
   line:'그 기록은 대인이 남기신 거요. 같이 배 탄 정도 있고.'},
  {id:'hasan',port:'천주',tab:'market',t:'향료 상인의 빚',
   d:'회족 상인 하산이 시장에서 린을 알아봐요. "정화 대인 함대에서 진 빚을 갚고 싶소. 먼저 이 시장에서 거래하는 솜씨를 보여 주시오."',
   how:'천주 시장에서 물건을 한 번 사거나 팔아 보세요.',
   acts:[['trade','📦 거래했어요 — 이야기 듣기']],
   line:'아라비아 말, 페르시아 말은 내가 하오. 대신 남양에서 돌아오지 않는 내 아들 배를 함께 찾아 주시오.'},
  {id:'pengxiulan',port:'장주',tab:'main',near:1,t:'물 위의 사람들',
   d:'장주 앞바다에서 단민(배 위에 사는 어민) 펑 슈란이 관헌 배를 피하는 물길을 알려 줘요. 단민은 뭍에 오르지 못하게 차별받는 사람들이에요.',
   how:'천주에서 남서쪽 장주로 가면 만나요(가까워요).',
   acts:[['talkpay:100:55','💰 품삯 100냥으로 고용'],['talkpay:60:75','🍚 단민 마을에 쌀 60냥어치 나누기']],
   line:'뭍사람은 모르는 물길, 내가 다 알아요.'}]};
function S(){return JV.S;}
function party(){const s=S();if(!s.party)s.party=[];return s.party;}
function has(id){return party().some(c=>c.id===id);}
function qs(){return Q[S().hero]||[];}
function needOk(q){const s=S();return !q.need||!!((s.story||{}).f||{})[q.need];}
function curPort(){const s=S();return s.inPort!=null?JV.PORTS[s.inPort]:null;}
function ok(q){const s=S();if(q.acts[0][0]==='trade')return (s.traded||0)>0&&(s.tradedAt===q.port);return true;}
function card(q,full){const s=S();const c=C[q.id];
 let h=`<div class="pcard cq"><div class="cqh"><img class="g${grade(q.id)}" src="${portraitCard(q.id)}" ${portraitAttr(q.id)} alt=""><div><b>📜 동료 의뢰 — ${q.t}</b><small>${c.ko} · ${c.role} · ${c.who}</small></div></div><p>${q.d}</p><p class="cqhow">👉 ${q.how}</p><div class="cqb">`;
 for(const [k,lab] of q.acts){let dis='';const a=k.split(':');
  if(a[0]==='pay'||a[0]==='talkpay'){if(s.gold<+a[1])dis=' dis';}
  if(a[0]==='give'){const hv=s.cargo[a[1]]?s.cargo[a[1]].n:0;if(hv<+a[2])dis=' dis';}
  if(a[0]==='full'){if(s.food<JV.supMax()-0.5||s.water<JV.supMax()-0.5)dis=' dis';}
  if(a[0]==='trade'&&!((s.traded||0)>0))dis=' dis';
  h+=`<button class="btn sm${dis?'':' main'}${dis}" data-cq="${q.id}|${k}">${lab}</button>`;}
 if(q.acts[0][0].startsWith('give')){const a=q.acts[0][0].split(':');const hv=s.cargo[a[1]]?s.cargo[a[1]].n:0;h+=`<small>가진 ${a[1]} ${hv}/${a[2]}개</small>`;}
 return h+'</div></div>';}
// 초반 동료 수와 튜토리얼은 그대로 두고, 먼바다 동료 의뢰는 현지에만 연다.
const EAST_RECRUIT={id:'harada_sakichi',port:'wx_japan_east_1',tab:'main',t:'다음 배도 쓰는 해도',
 d:'사키치는 바깥모래 포구의 수심을 기록해 오는 배에 알려 줍니다. 바깥 물길도 직접 재 보고 싶어 하지만 오래 탈 배가 없습니다.',
 how:'측량 준비금 650냥을 내면 바로 합류해요. 어느 주인공이든 영입할 수 있어요.',acts:[['pay:650','측량 준비금 650냥으로 영입']]};
const eastHere=p=>p?.key===EAST_RECRUIT.port;
function cards(p,tab){const s=S();if(!s||!JV.HEROES)return '';let h='';const list=qs();
 if(tab===EAST_RECRUIT.tab&&eastHere(p)&&!has(EAST_RECRUIT.id))h+=card(EAST_RECRUIT);
 // 이 항구·이 탭의 의뢰
 for(const q of list){if(has(q.id)||q.port!==p.ko||!needOk(q))continue;if(q.tab===tab)h+=card(q);}
 // 항구 첫 탭: 동료 할 일 요약
 if(tab==='main'&&list.length){const done=list.filter(q=>has(q.id)).length;
  if(done<list.length){h+=`<div class="pcard cqsum"><b>👥 처음 동료 ${done}/3</b>`+list.map(q=>{const c=C[q.id];const d=has(q.id);const here=q.port===p.ko;
   const where=!needOk(q)?'이야기를 따라가면 만나요':here?(q.tab==='main'?'이 화면':`「${{inn:'주막',train:'수련소',save:'저장',market:'시장',supply:'보급'}[q.tab]}」 탭`):`「${q.port}」 항구${q.near?' (가까움)':''}`;
   return `<div class="cqs${d?' ok':''}"><img class="g${grade(q.id)}" src="${portraitCard(q.id)}" ${portraitAttr(q.id)} alt=""><span><b>${c.ko}</b>${grTag(q.id)} <small>${c.role}</small><br><small>${d?'✅ 합류':`📍 ${where} — ${q.t}`}</small></span>${!d&&here&&q.tab!=='main'?`<button class="btn sm" data-tab="${q.tab}">가기</button>`:''}</div>`;}).join('')+'</div>';}}
 return h;}
// J 12-19: 합류할 때 장비를 들고 옴 — 에픽 1개(앞의 것), 전설 2개 (인물·시대·직책에 맞춰 고름, 망원경은 주지 않음)
const JGEAR={harada_sakichi:['sounding'],madoseok:['dujeong','hwando'],choiyeon:['pyeonjeon'],hyeonildo:['abacus'],goeunhae:['eomsim'],hansodam:['medbook'],yunharin:['sogan'],parkmujin:['hwando'],danbi:['pyeonjeon'],hanseol:['ssanggeom'],yeomunhui:['norigae'],
 jangyeongsil:['sogan','hyangnang'],icheon:['sogan','dujeong'],yisunji:['sogan','hyangnang'],jeonginji:['norigae','sogan'],yijongmu:['dujeong','hwando'],kimjongseo:['jangeom','dujeong'],yisunsin:['ssanggeom','dujeong'],
 jangbogo:['jangeom','abacus'],kanggamchan:['chart','dujeong'],euljimundeok:['jangeom','dujeong'],kimyusin:['jangeom','eomsim'],yeongaesomun:['ssanggeom','dujeong'],gyebaek:['jangeom','eomsim'],seondeok:['sogan','norigae'],bidam:['jangeom','eomsim'],
 choeyeong:['jangeom','dujeong'],choemuseon:['ladle','eomsim'],yiye:['chart','norigae'],cheokjungyeong:['jangeom','dujeong'],
 kurobe:['sounding'],dogen:['medbook'],oritsu:['abacus'],tsukishimarei:['wakizashi'],minaseshino:['katana'],iwaisosuke:['abacus'],murakami:['katana','domaru'],sosadamori:['beads','abacus'],kukiyoshitaka:['katana','domaru'],
 nakandakarichiru:['chart'],shohashi:['pearl','abacus'],ushi:['talisman'],soun:['ladle'],
 cailong:['miaodao'],pengxiulan:['sounding'],suyao:['abacus'],luqingying:['miaodao'],xulan:['hyangnang'],zhenghe:['chart','talisman'],mahuan:['chart','pearl'],wangjinghong:['sounding','talisman'],qijiguang:['miaodao','myeongap'],
 zhengchenggong:['katana','myeongap'],yudayou:['miaodao','myeongap'],chenzuyi:['miaodao','tigerband'],wangzhi:['abacus','wakizashi'],matteoricci:['chart','beads'],
 tranthihoa:['ladle'],lequang:['sounding'],gajahmada:['kris','pearl'],parameswara:['kris','pearl'],sari:['knotbook'],nuraini:['pearl'],
 ibnbattuta:['chart','jambiya'],ibnmajid:['astrolabe','jambiya'],laila:['medbook'],hasan:['coral'],zainab:['abacus'],yusuf:['jambiya'],amina:['knotbook'],vikram:['ladle'],vijayan:['sounding'],
 kunjali:['jambiya','chain'],turgutreis:['jambiya','chain'],barbarossa:['jambiya','chain'],pirireis:['chart','jambiya'],
 diogo:['arming'],beatriz:['astrolabe'],afonso:['chart'],tibbot:['maingauche'],maeve:['talisman'],hugh:['ladle'],elenabardi:['abacus'],ingrid:['sounding'],
 gileanes:['astrolabe','arming'],niccolo:['abacus','pearl'],graceomalley:['arming','pearl'],columbus:['astrolabe','arming'],vascodagama:['astrolabe','arming'],drake:['arming','chart'],davinci:['carptools','arming'],
 albuquerque:['arming','chain'],magellan:['astrolabe','arming'],stortebeker:['arming','talisman'],henrique:['chart','arming']};
function joinGear(id){try{const c=C[id];if(!c||c.gr==='N'||!window.JVITEM)return '';const S0=S();S0.jgear=S0.jgear||{};if(S0.jgear[id])return '';S0.jgear[id]=1;
 const L=(JGEAR[id]||[]).slice(0,grade(id)==='L'?2:1);const got=[];for(const it of L){const x=JVITEM.give(it,0,1);if(!x)continue;JVITEM.equip(x.u,id);got.push((JVITEM.IT[it]||{}).ko||it);}
 return got.length?`🎒 들고 온 장비: ${got.join(', ')} (이미 끼고 있어요)`:'';}catch(e){return '';}}
function join(id,aff,extra,rewardKey){try{window.JV&&JV.sfx&&JV.sfx('join_party',.8);}catch(e){}if(has(id))return;const state=S(),go=()=>S()===state&&join0(id,aff,extra,rewardKey);if(window.JVSTORY&&!/관리자/.test(extra||''))JVSTORY.joinScene(id,go);else go();}
function portraitCard(id){const c=C[id];return window.JVRC?.srcOf?.(c,id)||A0+'portraits/jv_pt_'+(c?.pt||id)+'.webp';}
function portraitAttr(id){return window.JVRC?.portraitAttrs?.(C[id],id)||'';}
function join0(id,aff,extra,rewardKey,save=true,quiet=false){const c=C[id];if(!c||has(id)||id===S().hero)return false;if(window.JVSTORY)aff=Math.max(20,Math.min(100,aff+JVSTORY.preAff(id)));party().push({id,aff});{const s=S(),sk=window.JVAMRECRUITS?.initialSkills?.(id);if(sk&&s.cskill?.[id]==null)(s.cskill??={})[id]=sk;}{const g=joinGear(id);if(g)extra=(extra?extra+'<br>':'')+g;}if(rewardKey){const rw=window.JVQTOKEN?.grant(rewardKey,id);if(rw)extra=(extra?extra+'<br>':'')+rw;}if(!quiet)JV.sfx('ui_levelup',.8);if(save)JV.autosave();if(quiet)return true;
 const o=document.getElementById('cjoin');o.innerHTML=`<div class="cjbox"><img class="g${grade(id)}" src="${portraitCard(id)}" ${portraitAttr(id)} alt=""><div><small>동료 합류</small><h3>${c.ko}</h3><p class="cjr">${c.role} · ${c.who}</p><p class="cjl">「${C[id].line||Qline(id)||'잘 부탁하오. 함께 바다로 나가 봅시다.'}」</p>${extra?`<p class="cjx">${extra}</p>`:''}<p class="cjs">통솔 ${c.st[0]} · 무력 ${c.st[1]} · 지력 ${c.st[2]} · 매력 ${c.st[3]} · 체력 ${c.st[4]} (합 ${c.st.reduce((a,b)=>a+b,0)})<br>${c.skill}<br>호감도 ${aff}</p><button class="btn main" data-cjok="1">좋아요</button></div></div>`;o.style.display='flex';return true;}
function Qline(id){for(const h in Q)for(const q of Q[h])if(q.id===id)return q.line;return '';}
function act(key){const s=S();const [id,k]=key.split('|');const extra=id===EAST_RECRUIT.id;const q=extra?EAST_RECRUIT:qs().find(x=>x.id===id);if(!q||has(id)||extra&&(!eastHere(curPort())||JV.curTab!==q.tab||!q.acts.some(a=>a[0]===k)))return;const a=k.split(':');const c=C[id],rewardKey='recruit:'+id;if(!needOk(q)||!q.acts.some(z=>z[0]===k)||!extra&&q.port!==curPort()?.ko)return;
 if(a[0]==='duel'){s.cqDuel=id;JVDUEL.start(a[1],window.JVTUT&&JVTUT.guiding&&JVTUT.guiding()?{tut:1}:undefined);return;}
 if(a[0]==='pay'){const v=+a[1];if(s.gold<v)return JV.toast('돈이 모자라요');s.gold-=v;JV.sfx('port_coins');join(id,c.aff,`${JV.NY(v)}을 냈어요.`,rewardKey);return JV.portUI(JV.curTab);}
 if(a[0]==='give'){const hv=s.cargo[a[1]]?s.cargo[a[1]].n:0;const n=+a[2];if(hv<n)return JV.toast(`${a[1]}이 ${n-hv}개 더 있어야 해요. 이 시장에서 살 수 있어요.`);s.cargo[a[1]].n-=n;if(!s.cargo[a[1]].n)delete s.cargo[a[1]];join(id,c.aff+5,`${a[1]} ${n}개를 건넸어요.`,rewardKey);return JV.portUI(JV.curTab);}
 if(a[0]==='full'){if(s.food<JV.supMax()-0.5||s.water<JV.supMax()-0.5)return JV.toast('식량·물이 아직 가득하지 않아요. ⚡ 자동 보급을 눌러 보세요.');join(id,c.aff,'',rewardKey);return JV.portUI(JV.curTab);}
 if(a[0]==='trade'){if(!((s.traded||0)>0))return JV.toast('먼저 이 시장에서 물건을 사거나 팔아 보세요.');join(id,c.aff,'',rewardKey);return JV.portUI(JV.curTab);}
 if(a[0]==='talk'){let aff=+a[1],ex='';if(a[2]==='int'){const st=(JVDUEL.DH[s.hero]||{}).st||[60,60,60,60,60];if(st[2]>=80){aff+=5;ex='조건을 깎는 데 성공했어요! (지력 '+st[2]+')';}else{aff-=10;ex='깎다가 기분이 상했어요… (지력 '+st[2]+')';}}join(id,aff,ex,rewardKey);return JV.portUI(JV.curTab);}
 if(a[0]==='talkpay'){const v=+a[1];if(s.gold<v)return JV.toast('돈이 모자라요');s.gold-=v;JV.sfx('port_coins');join(id,+a[2],`${JV.NY(v)}을 썼어요.`,rewardKey);return JV.portUI(JV.curTab);}}
function onDuelEnd(foe,win){const s=S();const id=s.cqDuel;if(!id)return;s.cqDuel=null;if(!win){JV.toast('졌어요… 주막에서 다시 겨룰 수 있어요.',2600);return;}
 if(!has(id)){join(id,C[id].aff+5,'겨루기에서 이겼어요!','recruit:'+id);}}
// 시장 거래 표시 (어느 항구에서 거래했는지)
const css=`.cq{border:2px solid #9b2d20;background:#fff6e6}.cqh{display:flex;gap:8px;align-items:center}.cqh img{width:54px;height:72px;object-fit:cover;border:1.5px solid #2b2118;border-radius:4px}.cqh small{display:block;font-size:12px;color:#6a5a44}
.cq p{margin:5px 0;font-size:14px}.cq .cqhow{font-weight:700;color:#1f3f66}.cqb{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.cqb .btn{margin:0}
.cqsum .cqs{display:flex;gap:8px;align-items:center;margin-top:5px;font-size:14px}.cqsum .cqs img{width:36px;height:48px;object-fit:cover;border:1.5px solid #2b2118;border-radius:3px}.cqsum .cqs span{flex:1}.cqsum .cqs.ok{opacity:.65}.cqsum .btn{margin:0}
#cjoin{position:fixed;inset:0;z-index:60;background:#0009;display:none;align-items:center;justify-content:center;padding:10px}
.cjbox{display:flex;gap:14px;max-width:640px;width:100%;max-height:100%;overflow:auto;background:#efe4c8;border:3px solid #2b2118;border-radius:10px;padding:12px;box-shadow:0 10px 40px #000}
.cjbox img{width:min(32%,200px);aspect-ratio:3/4;object-fit:cover;border:2px solid #2b2118;border-radius:6px;align-self:flex-start}
.cjbox h3{margin:0;font:900 24px "Nanum Myeongjo",serif}.cjbox small{color:#9b2d20;font-weight:900}.cjbox p{margin:5px 0;font-size:14px}.cjl{font-style:italic}.cjx{color:#1f5f2c;font-weight:700}.cjs{font-size:13px!important;color:#4a3c2a}.cjbox .btn{margin-top:6px}
@media (max-height:460px){.cjbox img{width:110px}.cjbox p{font-size:13px;margin:3px 0}.cjbox h3{font-size:20px}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const o=document.createElement('div');o.id='cjoin';document.body.appendChild(o);
o.addEventListener('click',e=>{if(e.target.closest('[data-cjok]')){o.style.display='none';JV.sfx('ui_click',.5);const s=S();if(s&&s.inPort!=null&&window.JVSTORY)setTimeout(()=>JVSTORY.onPort(s.inPort),400);}});
JV.onDuelEnd=onDuelEnd;
// J 12-18: 에픽을 둘로 — 전설(이벤트·임무·이야기로만 영입) / 에픽(호감으로도 영입)
const LEGEND=new Set(['kanggamchan','euljimundeok','kimyusin','yeongaesomun','cheokjungyeong','yisunsin','jangbogo','yijongmu','kimjongseo','yisunji','jangyeongsil','icheon','jeonginji','sosadamori','murakami','zhenghe','mahuan','wangjinghong','qijiguang','zhengchenggong','parameswara','ibnbattuta','ibnmajid','niccolo','gileanes','graceomalley','vascodagama','columbus','drake','davinci','matteoricci','chenzuyi','wangzhi','barbarossa','gajahmada','choeyeong','turgutreis','yudayou','albuquerque','shohashi','kunjali','kukiyoshitaka','magellan','stortebeker','choemuseon','henrique','pirireis','yiye']); // 실존 인물 = 전설, 가상 인물 = 에픽 (J 12-18)
const LEG_MIN=350; // J 12-18: 실존 인물이라도 능력치 합 350 아래는 에픽 ★
function grade(id){if(id==='hero')return 'E';const c=C[id];if(c&&c.gr==='N')return 'N';return LEGEND.has(id)&&c&&c.st.reduce((a,b)=>a+b,0)>=LEG_MIN?'L':'E';}
function grTag(id){const g=grade(id);if(g!=='L')return '';/* J 12-18: 노멀·에픽 글자 설명은 뺌(초상 테두리·글자로 구분) */return `<span class="grl ${g}"><i class="grb">${g==='L'?'★':g==='E'?'◆':'◇'}</i>${g==='L'?'전설':g==='E'?'에픽':'노멀'}</span>`;}
(function(){const st=document.createElement('style');st.textContent=`
/* 동료 등급 테두리: 에픽 = 굵은 이중선(금), 노멀 = 가는 점선(회) — 흑백에서도 구분 */
.gE{outline:4px double #a87b12!important;outline-offset:1px}.gN{outline:1.5px dashed #555!important;outline-offset:1px}
.grl{display:inline-block;font-size:11px;font-weight:800;padding:0 5px;margin-left:4px;border-radius:3px;vertical-align:middle}.grl.E{border:2px double #a87b12;color:#7a5608}.grl.N{border:1px dashed #555;color:#444}
.grl.L{border:2px solid #9b2d20;color:#fff;background:linear-gradient(#c0392b,#8e2418);box-shadow:0 0 0 1px #e8c25a}
.gL{outline:4px double #c0392b!important;outline-offset:1px;box-shadow:0 0 0 7px #e8c25a66,0 0 10px #e8c25a!important}
`;(document.head||document.documentElement).appendChild(st);})();
window.JVCOMP={C,Q,cards,act,join,joinImmediate:(id,aff,extra)=>join0(id,aff,extra,null,false),joinSilent:(id,aff)=>join0(id,aff,null,null,false,true),party,has,grade,grTag,qs,needOk,LEGEND};
})();
