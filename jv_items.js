// 「세종의 야망」 아이템 v0.1 (2026-12-17) — 인물 장비 4칸 · 배 장비칸 · 소지품(가지고만 있어도 효과) · 전설 아이템
// 수치는 systems v0.8 4장·5-1장 기준, 새로 정한 값은 ★(J 확인 전). 배 능력 옵션은 5-1 상한으로 자름. 전설 고유 능력은 상한 밖.
(function(){
"use strict";
const A0='assets/';const J=()=>window.JV;const S=()=>J()&&J().S;
const ST=['통솔','무력','지력','매력','체력'];
const SKN={nav:'항해',sur:'측량',gun:'포술',mel:'백병',trd:'교역',dip:'외교',rep:'수리',med:'의술'};
const QN=['보통','좋은','명품','전설'],QM=[1,1.8,3.5,0];
const SLOTN={weapon:'무기',armor:'갑옷',tool:'도구',acc:'장신구',ship:'배 장비',carry:'소지품'};
const SLOTI={weapon:'⚔',armor:'🛡',tool:'🧭',acc:'📿',ship:'⚓',carry:'🎒'};
// 배 능력 옵션 이름·상한(5-1 아이템·장비·직책 합계 상한)
const FXN={cap:'적재',rng:'사거리',acc:'명중',rel:'장전',spd:'속도',hull:'내구',crew:'선원 정원',sup:'보급 소모'};
const CAP={cap:.20,rng:1,acc:.10,rel:.15,spd:.10,hull:.15,crew:.10,sup:-.20};
// 도구·장신구 좋은/명품 옵션 (5-1 ② 표)
const OPT={cap:[.02,.04],acc:[.02,.03],rel:[.03,.05],spd:[.02,.03],sup:[-.03,-.05],hull:[.03,.05]};
// 문화권: 가게에 나오는 물건
const CULT={'수아킨':'ar','에티오피아':'ar','칼마르 연합':'eu','조선':'kr','일본':'jp','명':'cn','류큐':'cn','대월':'se','참파':'se','아유타야':'se','루손':'se','브루나이':'se','믈라카':'se','자바':'se','향료 제도':'se',
 '벵골':'in','남인도':'in','구자라트':'in','호르무즈':'ar','아덴':'ar','맘루크':'ar','스와힐리':'ar','포르투갈':'eu','카스티야':'eu','아라곤':'eu'};
function cult(p){return CULT[J().natOf(p)]||'eu';}
// ---------- 아이템 목록 ----------
// [id, 이름, 칸, 값(냥), 문화권(가게) | 0=상점에 없음, 능력치 st{i:v}, 숙련 sk{}, 배옵션 키(도구·장신구 좋은/명품), 특수 fx{}, 설명, 아이콘 [시트,칸]]
// fx 키: cap rng acc rel spd hull crew sup (배·상한 안) · buy sell(교역 %) · mel(백병 힘 %) · pre(백병 시작 적 선원 %) · mor(백병 시작 사기)
//        storm(폭풍 선원 피해 −%) · fat(피로 쌓임 −%) · wind(맞바람 손해 −%) · oar(바람 약할 때 속도 +%) · gauge(1대1 게이지 %) · fut(★ 미래의 물건)
const L=[
 // 무기 (시트 a 0~9)
 ['hwando','환도','weapon',600,'kr',{1:5},{},'',{},'조선 군사의 허리칼',['a',0]],
 ['jangeom','장검','weapon',1500,'kr',{1:8},{},'',{},'두 손으로 쓰는 긴 칼',['a',1]],
 ['pyeonjeon','편전과 통아','weapon',1800,'kr',{1:3},{gun:3},'',{pre:.03},'짧은 화살을 통에 넣어 멀리 쏨 · 백병전 시작 전 먼저 쏘기',['a',2]],
 ['katana','일본도','weapon',2500,'jp',{1:10},{},'',{},'휘어진 외날 칼',['a',3]],
 ['miaodao','묘도','weapon',1800,'cn',{1:8},{},'',{},'명의 긴 칼',['a',4]],
 ['kris','크리스','weapon',1400,'se',{1:6,3:2},{},'',{},'물결 모양 날의 남양 단검',['a',5]],
 ['jambiya','잠비야','weapon',1200,'ar',{1:6},{},'',{},'휘어진 아랍 단검',['a',6]],
 ['arming','기사 장검','weapon',2600,'eu',{1:9},{},'',{},'유럽 기사의 칼',['a',7]],
 ['seungja','승자총통','weapon',4200,0,{1:4},{gun:4},'',{pre:.05,fut:1575},'손에 드는 작은 총통 · 백병전 첫 공격 강함',['a',8]],
 // J 12-19: 반격 무기 — 1대1에서 공격받을 때 확률로 바로 되받아 침 (ctr 확률, ctrM 피해 배율 = 보통 공격 대비) ★ 아이콘은 비슷한 칼 그림을 빌림
 ['ssanggeom','쌍검','weapon',3200,'kr',{1:7},{},'',{ctr:.18,ctrM:.55},'두 자루 칼 · 1대1에서 공격받을 때 18% 확률로 반격 (피해 55%)',['a',0]],
 ['wakizashi','와키자시','weapon',2600,'jp',{1:7},{},'',{ctr:.12,ctrM:.75},'짧은 칼 · 1대1에서 공격받을 때 12% 확률로 반격 (피해 75%)',['a',3]],
 ['maingauche','막음 단검','weapon',2800,'eu',{1:6,4:2},{},'',{ctr:.15,ctrM:.6},'왼손에 드는 유럽 단검 · 1대1에서 공격받을 때 15% 확률로 반격 (피해 60%)',['a',6]],
 ['matchlock','조총','weapon',5200,0,{1:4},{gun:5},'',{pre:.06,fut:1543},'화승총 · 백병전 첫 공격 매우 강함',['a',9]],
 // 갑옷 (시트 a 10~15)
 ['eomsim','엄심갑','armor',900,'kr',{4:4},{},'',{},'가슴을 가리는 가벼운 갑옷',['a',10]],
 ['dujeong','두정갑','armor',2000,'kr',{4:6},{},'',{mel:.03},'쇠 징을 박은 조선 갑옷 · 백병 힘 +3%',['a',11]],
 ['domaru','도마루','armor',2000,'jp',{4:6},{},'',{mel:.03},'몸에 두르는 일본 갑옷 · 백병 힘 +3%',['a',12]],
 ['myeongap','면갑','armor',1200,'cn',{4:5},{},'',{},'솜을 여러 겹 누빈 명의 갑옷',['a',13]],
 ['chain','사슬 갑옷','armor',2400,'ar',{4:7},{},'',{mel:.03},'쇠고리를 엮은 갑옷 · 백병 힘 +3%',['a',14]],
 ['plate','판금 흉갑','armor',4800,0,{4:9},{},'',{mel:.05,fut:1500},'쇠판 가슴 갑옷 · 백병 힘 +5%',['a',15]],
 // 도구 (시트 b 0~11)
 ['yundo','윤도','tool',800,'kr',{},{nav:5},'spd',{},'지남철 나침반',['b',0]],
 ['sogan','소간의','tool',2500,'kr',{},{sur:10},'spd',{},'세종 때 만든 작은 천문 관측기 · 위도 재기',['b',1]],
 ['astrolabe','아스트롤라베','tool',2200,'ar',{},{sur:8},'spd',{},'별 높이를 재는 둥근 판',['b',2]],
 ['sounding','측심추','tool',400,'cn',{},{nav:3,sur:2},'hull',{},'물 깊이를 재는 납추',['b',3]],
 ['chart','해도','tool',1500,'cn',{},{nav:4,sur:4},'spd',{},'바닷길을 그린 지도',['b',4]],
 ['abacus','주판','tool',600,'cn',{},{trd:5},'cap',{},'셈을 빨리 하는 도구',['b',5]],
 ['medbook','의서 꾸러미','tool',900,'kr',{},{med:8},'sup',{},'약 처방을 적은 책 묶음',['b',6]],
 ['carptools','목공 연장','tool',900,'jp',{},{rep:8},'hull',{},'배 고치는 연장 한 벌',['b',7]],
 ['quadrant','포수 사분의','tool',3600,0,{},{gun:6},'acc',{fut:1537},'포 각도를 재는 도구 · 명품이면 사거리 +1칸',['b',8]],
 ['knotbook','짐 꾸리기 매듭책','tool',1200,'se',{},{trd:3},'cap',{cap:.03},'짐을 빈틈없이 묶는 법 · 적재 +3%',['b',9]],
 ['ladle','화약 국자 세트','tool',1200,'cn',{},{gun:4},'rel',{rel:.04},'화약을 재는 국자 · 장전 +4%',['b',10]],
 ['shoal_notes','여울 항해 수첩','tool',1800,0,{},{sur:6,nav:2},'',{wind:.08},'믈라카 가게. 측량 +6 · 항해 +2 · 맞바람 손해 −8%', ['b',4]],
 ['market_scale','접이식 저울','tool',1600,0,{},{trd:3},'',{cap:.05,spd:-.02},'천주 가게. 교역 +3 · 적재 +5% · 속도 −2%', ['b',5]],
 ['telescope','망원경','tool',5000,0,{},{sur:5},'acc',{fut:1608},'멀리 보는 통 · 측량 +5',['b',11]],
 // 장신구 (시트 b 12~19)
 ['norigae','옥 노리개','acc',700,'kr',{3:3},{},'',{},'옥으로 만든 장식',['b',12]],
 ['beads','염주','acc',500,'jp',{2:2,4:1},{},'',{},'나무 구슬 꿰미',['b',13]],
 ['talisman','부적','acc',600,'cn',{3:1},{},'',{storm:.15},'뱃사람의 부적 · 폭풍 선원 피해 −15%',['b',14]],
 ['hyangnang','향낭','acc',500,'kr',{},{med:3},'sup',{},'향을 넣은 주머니 · 병을 막음',['b',15]],
 ['pearl','진주 목걸이','acc',2500,'se',{3:5},{},'',{},'남양 진주를 꿴 목걸이',['b',16]],
 ['coral','산호 비녀','acc',1800,'in',{3:4},{},'',{},'붉은 산호 비녀',['b',17]],
 ['headband','투지의 머리띠','acc',800,'jp',{1:1},{},'',{gauge:.08},'1대1 게이지 +8%',['b',18]],
 ['tigerband','범 힘줄 팔찌','acc',2200,'cn',{1:2},{},'',{gauge:.15},'1대1 게이지 +15%',['b',19]],
 // 배 장비 (시트 c 0~13)
 ['cargo1','화물칸 확장','ship',3000,'*',{},{},'',{cap:.08},'적재 +8%',['c',0]],
 ['cargo2','화물칸 2단 확장','ship',6000,0,{},{},'',{cap:.12,spd:-.02,fut:1550},'적재 +12%, 속도 −2% · 큰 배(장비칸 6+)',['c',1]],
 ['carriage','바퀴 달린 포대','ship',5000,0,{},{},'',{rel:.08,fut:1600},'장전 +8%',['c',2]],
 ['steady_gunbed','포좌 고정틀','ship',3200,0,{},{},'',{acc:.06,rel:-.05},'부산포 조선소. 명중 +6% · 장전 −5% · 화포 3문 이상', ['c',3]],
 ['highdeck','높은 포대','ship',6000,'*',{},{},'',{rng:1,rel:-.10},'사거리 +1칸, 장전 −10% · 화포 6+ 배',['c',3]],
 ['sight','조준 깃대·거리 표식','ship',2500,'*',{},{},'',{acc:.04},'명중 +4%',['c',4]],
 ['water','물 저장 통','ship',2000,'*',{},{},'',{sup:-.08},'보급 소모 −8%',['c',5]],
 ['planks','두꺼운 선체판','ship',3500,'*',{},{},'',{hull:.08,spd:-.03},'내구 +8%, 속도 −3%',['c',6]],
 ['crewroom','선원실 확장','ship',3000,'*',{},{},'',{crew:.06},'선원 정원 +6%',['c',7]],
 ['cottonsail','면포 돛','ship',3000,'kr cn jp',{},{},'',{spd:.05},'속도 +5%',['c',8]],
 ['lateen','삼각돛','ship',4000,'ar eu in',{},{},'',{wind:.30},'맞바람 손해 −30%',['c',9]],
 ['topsail','위쪽 돛','ship',5000,0,{},{},'',{spd:.08,fut:1500},'속도 +8%',['c',10]],
 ['oars','노 추가','ship',2500,'kr cn eu',{},{},'',{oar:.20},'바람 약할 때 속도 +20%',['c',11]],
 ['anchor','큰 닻','ship',3000,'cn se',{},{},'',{storm:.25},'폭풍 선원 피해 −25%',['c',12]],
 ['sickbay','의무실','ship',3500,'*',{},{},'',{fat:.15},'피로 쌓임 −15%',['c',13]],
 ['crowsnest','높은 망루','ship',4000,'*',{},{},'',{},'돛대 꼭대기에 사람이 서는 망루를 높이 올림 · 기함에 달고 관측수가 있으면 보는 거리 +25%',['c',4]], // J 12-19 (돛대 위 망루는 중세 배부터 있던 것)
 // 소지품 — 창고에 있기만 해도 함대 전체에 효과 (같은 것은 겹치지 않음) (시트 c 14~21)
 ['mapae','왕의 마패','carry',0,0,{},{},'',{},'조선 항구 우호도 오르는 양 +50%',['c',14]],
 ['gamhap','감합 표찰','carry',6000,'cn',{},{},'',{},'명 항구에서 살 때 −3%',['c',15]],
 ['tianfei','천비궁 부적','carry',1200,'cn se',{},{},'',{storm:.20},'폭풍 선원 피해 −20%',['c',16]],
 ['zhchart','정화 항로 조각','carry',4000,'se in',{},{},'',{},'해역 4~12에서 속도 +3%',['c',17]],
 ['flags','신호 깃발 세트','carry',1500,'*',{},{},'',{acc:.02},'해전 명중 +2% (함대 모두)',['c',18]],
 ['medchest','약상자','carry',1000,'*',{},{},'',{fat:.10},'피로 쌓임 −10%',['c',19]],
 ['wine','고향 술 단지','carry',800,'*',{},{},'',{mor:5},'백병전 시작 사기 +5',['c',20]],
 ['sparesail','여분 돛·밧줄','carry',1500,'*',{},{},'',{hull:.03},'내구 +3% (함대 모두)',['c',21]],
 // 전설 (시트 legend 0~19, 붉은 깃 수술은 시트 c 22) — 하나뿐, 팔 수 없음. 고유 능력(uq)은 상한 밖
 ['L_saingeom','사인검','weapon',0,0,{1:12,0:3,3:3},{},'',{uq:'baMel'},'사인(四寅)의 기운: 검은 닻 상대 백병 힘 +20%',['L',0]],
 ['L_angbu','앙부일구','tool',0,0,{2:3},{sur:15,nav:5},'',{uq:'surXp'},'낮이면 위도를 바로 앎: 측량 숙련 오르는 속도 +25%',['L',1]],
 ['L_arashi','아라시마루','weapon',0,0,{1:14,4:3},{mel:5},'',{uq:'stormDuel'},'폭풍을 벤 칼: 1대1 공격 +20% (폭풍 철엔 +30%)',['L',2]],
 ['L_odoshi','오색 미늘 대갑옷','armor',0,0,{4:10,0:3},{},'',{mel:.05,uq:'endure'},'1대1에서 한 번 쓰러질 피해를 버팀',['L',3]],
 ['L_balhae','발해 사신의 옥대','acc',0,0,{3:8,2:2},{dip:10},'',{uq:'affKC'},'명·조선 항구 우호도 오르는 양 2배',['L',4]],
 ['L_ryukyu','류큐 왕의 진주 관','acc',0,0,{3:6},{trd:8,dip:5},'',{uq:'tr47'},'류큐 중계 무역: 해역 4~7 사고팔 값 5% 유리',['L',5]],
 ['L_mazu','마조의 부적','acc',0,0,{4:3},{nav:6,med:5},'',{uq:'mazu'},'폭풍 선원 피해 −50%',['L',6]],
 ['L_seal','시박사의 금인','tool',0,0,{3:4},{trd:12,dip:4},'',{uq:'mingTr'},'명 항구 사고팔 값 5% 유리',['L',7]],
 ['L_bow','상아 장궁','weapon',0,0,{1:10,2:2},{gun:6},'',{pre:.06},'백병전 시작 전 먼저 쏘기 2번(적 선원 −6%)',['L',8]],
 ['L_taming','타밍 사리','weapon',0,0,{1:13,3:4,4:3},{},'',{uq:'evade'},'1대1에서 상대 공격 25% 확률로 빗나감',['L',9]],
 ['L_banda','반다의 금 육두구 상자','tool',0,0,{3:3},{trd:10},'',{cap:.03,uq:'spice'},'향신료 팔 때 +15%',['L',10]],
 ['L_ceylon','실론의 푸른 사파이어','acc',0,0,{3:8,2:3},{dip:4},'',{uq:'allXp'},'모든 숙련 오르는 속도 +10% ★',['L',11]],
 ['L_kamal','이븐 마지드의 카말','tool',0,0,{2:2},{sur:12,nav:8},'',{uq:'kamal'},'밤에도 위도를 앎: 맞바람 손해 −30%',['L',12]],
 ['L_giraffe','말린디 기린의 금목걸이','acc',0,0,{3:5},{dip:6,trd:4},'',{uq:'affAfr'},'정화의 이름: 해역 10~12 항구 우호도 오르는 양 2배',['L',13]],
 ['L_cape','곶의 돌기둥 조각','tool',0,0,{4:4},{sur:10,nav:5},'',{uq:'cape'},'미지의 바다(해역 13·16) 보급 소모 −30%',['L',14]],
 ['L_henrique','엔히크의 천체 관측표','tool',0,0,{2:5},{sur:10,nav:5},'',{uq:'ocean'},'해역 13~16 항해 속도 +5% ★',['L',15]],
 ['L_damascus','다마스쿠스 강철 검','weapon',0,0,{1:15},{mel:5},'',{uq:'pierce'},'1대1에서 상대 체력 방어 보정을 무시',['L',16]],
 ['L_plate','판금 기사 갑옷','armor',0,0,{4:12},{},'',{mel:.08,uq:'guard'},'1대1 받는 피해 −15% ★',['L',17]],
 ['L_mask','태양의 금 가면','acc',0,0,{3:10},{},'',{uq:'fame'},'전투 명성 얻는 양 +50%',['L',18]],
 ['L_hook','검은 닻 총수의 갈고리 칼','weapon',0,0,{1:16,0:4},{},'',{mor:10,uq:'baMel2'},'검은 닻 상대 백병 힘 +15%, 시작 사기 +10',['L',19]],
 ['L_redplume','붉은 깃 수술','acc',0,0,{0:2,1:2},{},'',{gauge:.25,uq:'plume'},'1대1 게이지 +25%, 결투 시작 게이지 20',['c',22]],
 // 전설 보물 소재 36 (J 12-17 유적·옛이야기, 발견 지점에서만 얻음, 아이콘 시트 r·s 6×3) ★
 ["L_r_manpa", "만파식적", "carry", 0, 0, {}, {}, "", {"storm": 0.3, "mor": 5}, "폭풍 선원 피해 −30%, 백병전 시작 사기 +5", ["r", 0]],
 ["L_r_seo", "세오녀의 비단", "carry", 0, 0, {}, {}, "", {"fat": 0.12, "wind": 0.08}, "항해 피로 −12%, 맞바람 손해 −8%", ["r", 1]],
 ["L_r_oktae", "천사옥대", "acc", 0, 0, {"3": 6, "0": 3}, {"dip": 8}, "", {}, "매력 +6, 통솔 +3, 외교 +8", ["r", 2]],
 ["L_r_kusa", "구사나기 검", "weapon", 0, 0, {"1": 11, "0": 3}, {}, "", {"wind": 0.1}, "무력 +11, 통솔 +3, 맞바람 손해 −10%", ["r", 3]],
 ["L_r_tama", "조수 구슬 한 쌍", "carry", 0, 0, {}, {}, "", {"oar": 0.15, "storm": 0.15}, "바람 약할 때 속도 +15%, 폭풍 선원 피해 −15%", ["r", 4]],
 ["L_r_tamate", "우라시마의 옥상자", "carry", 0, 0, {}, {}, "", {"fat": 0.15}, "항해 피로 −15% (상자는 열지 않아요)", ["r", 5]],
 ["L_r_xufu", "서복의 불로초 병", "carry", 0, 0, {}, {}, "", {"sup": -0.08, "fat": 0.05}, "보급 소모 −8%, 항해 피로 −5%", ["r", 6]],
 ["L_r_fan", "종리권의 파초선", "tool", 0, 0, {"2": 3}, {"nav": 8}, "", {"wind": 0.1, "spd": 0.04}, "항해 +8, 맞바람 손해 −10%, 속도 +4%", ["r", 7]],
 ["L_r_jingwei", "정위새의 돌", "acc", 0, 0, {"4": 5, "0": 4}, {}, "", {"mor": 6}, "체력 +5, 통솔 +4, 백병전 시작 사기 +6", ["r", 8]],
 ["L_r_nirai", "니라이카나이의 소라고둥", "carry", 0, 0, {}, {}, "", {"mor": 5, "storm": 0.1}, "백병전 시작 사기 +5, 폭풍 선원 피해 −10%", ["r", 9]],
 ["L_r_goujian", "월왕 구천의 검", "weapon", 0, 0, {"1": 12, "2": 3}, {}, "", {"mel": 0.05}, "무력 +12, 지력 +3, 백병 힘 +5%", ["r", 10]],
 ["L_r_qianli", "천리안의 거울", "tool", 0, 0, {"2": 4}, {"sur": 10}, "", {"acc": 0.03}, "측량 +10, 지력 +4, 포 명중 +3%", ["r", 11]],
 ["L_r_shunfeng", "순풍이의 귀고리", "acc", 0, 0, {"2": 4}, {"nav": 6}, "", {"wind": 0.12}, "지력 +4, 항해 +6, 맞바람 손해 −12%", ["r", 12]],
 ["L_r_nanyue", "남월왕의 옥 도장", "tool", 0, 0, {"3": 5, "0": 3}, {"dip": 8}, "", {}, "매력 +5, 통솔 +3, 외교 +8", ["r", 13]],
 ["L_r_hepu", "합포의 돌아온 구슬", "carry", 0, 0, {}, {}, "", {"sell": 0.03}, "팔 때 +3%", ["r", 14]],
 ["L_r_wuyang", "오양선의 이삭", "carry", 0, 0, {}, {}, "", {"sup": -0.08}, "보급 소모 −8%", ["r", 15]],
 ["L_r_soma", "나가 공주 소마의 반지", "acc", 0, 0, {"3": 6}, {"dip": 6}, "", {"storm": 0.1}, "매력 +6, 외교 +6, 폭풍 선원 피해 −10%", ["r", 16]],
 ["L_r_amrita", "암리타 항아리", "carry", 0, 0, {}, {}, "", {"fat": 0.1, "sup": -0.05}, "항해 피로 −10%, 보급 소모 −5%", ["r", 17]],
 ["L_r_utama", "상 닐라 우타마의 왕관", "acc", 0, 0, {"0": 5, "3": 4}, {}, "", {"storm": 0.15}, "통솔 +5, 매력 +4, 폭풍 선원 피해 −15%", ["s", 0]],
 ["L_r_kidul", "남쪽 바다 여왕의 초록 띠", "acc", 0, 0, {"3": 7}, {}, "", {"oar": 0.1}, "매력 +7, 바람 약할 때 속도 +10%", ["s", 1]],
 ["L_r_paradise", "극락조 깃털 관", "acc", 0, 0, {"3": 7}, {"dip": 6}, "", {}, "매력 +7, 외교 +6", ["s", 2]],
 ["L_r_afo", "아포 정향나무 씨앗", "carry", 0, 0, {}, {}, "", {"buy": 0.02, "sell": 0.02}, "살 때 −2%, 팔 때 +2%", ["s", 3]],
 ["L_r_pushpaka", "푸슈파카의 바퀴 조각", "carry", 0, 0, {}, {}, "", {"spd": 0.05}, "속도 +5%", ["s", 4]],
 ["L_r_ashoka", "아쇼카 왕의 사자 기둥 조각", "tool", 0, 0, {"0": 5, "2": 3}, {"dip": 5}, "", {}, "통솔 +5, 지력 +3, 외교 +5", ["s", 5]],
 ["L_r_brass", "술레이만의 놋쇠 병", "carry", 0, 0, {}, {}, "", {"mor": 6, "storm": 0.1}, "백병전 시작 사기 +6, 폭풍 선원 피해 −10%", ["s", 6]],
 ["L_r_sinbad", "신드바드의 골짜기 다이아몬드", "acc", 0, 0, {"3": 5, "2": 3}, {"trd": 6}, "", {}, "매력 +5, 지력 +3, 교역 +6", ["s", 7]],
 ["L_r_ophir", "오빌의 금", "carry", 0, 0, {}, {}, "", {"sell": 0.03}, "팔 때 +3%", ["s", 8]],
 ["L_r_aepy", "코끼리새 알", "carry", 0, 0, {}, {}, "", {"sup": -0.06}, "보급 소모 −6%", ["s", 9]],
 ["L_r_prester", "프레스터 존의 인장", "tool", 0, 0, {"3": 4, "0": 4}, {"dip": 8}, "", {}, "매력 +4, 통솔 +4, 외교 +8", ["s", 10]],
 ["L_r_mermaid", "인어의 빗", "acc", 0, 0, {"3": 6}, {}, "", {"oar": 0.1}, "매력 +6, 바람 약할 때 속도 +10%", ["s", 11]],
 ["L_r_ys", "이스의 은 열쇠", "carry", 0, 0, {}, {}, "", {"storm": 0.15}, "폭풍 선원 피해 −15%", ["s", 12]],
 ["L_r_brendan", "성 브렌던의 가죽배 노", "carry", 0, 0, {}, {}, "", {"oar": 0.15, "fat": 0.05}, "바람 약할 때 속도 +15%, 항해 피로 −5%", ["s", 13]],
 ["L_r_ariadne", "아리아드네의 실타래", "tool", 0, 0, {"2": 5}, {"nav": 8}, "", {}, "지력 +5, 항해 +8", ["s", 14]],
 ["L_r_argo", "아르고호의 뱃머리 조각", "carry", 0, 0, {}, {}, "", {"wind": 0.1, "spd": 0.03}, "맞바람 손해 −10%, 속도 +3%", ["s", 15]],
 ["L_r_dorado", "엘도라도의 금 뗏목 조각", "acc", 0, 0, {"3": 6}, {"trd": 5}, "", {"sell": 0.02}, "매력 +6, 교역 +5, 팔 때 +2%", ["s", 16]],
 ["L_r_youth", "젊음의 샘 물병", "carry", 0, 0, {}, {}, "", {"fat": 0.15}, "항해 피로 −15%", ["s", 17]],
];
const IT={};L.forEach(r=>{const [id,ko,slot,price,shop,st,sk,opt,fx,desc,ic]=r;IT[id]={id,ko,slot,price,shop,st,sk,opt,fx,desc,ic,leg:id.startsWith('L_')};});
const LEG=L.filter(r=>r[0].startsWith('L_')&&!r[0].startsWith('L_r_')).map(r=>r[0]);
// ---------- 상태 ----------
function st(){const s=S();if(!s.itm)s.itm={n:0,bag:[]};return s.itm;}
function party(){const s=S();return ['hero'].concat((s.party||[]).map(m=>m.id).filter(id=>window.JVCOMP&&JVCOMP.C[id]));}
function nameOf(w){const s=S();if(w==='hero'){const H=J().HEROES.find(h=>h.id===s.hero);return H?H.ko:'주인공';}const c=window.JVCOMP&&JVCOMP.C[w];return c?c.ko:w;}
function fleetKeys(){const s=S();const fl=s.fleet||[{id:s.ship}];fl.forEach(f=>{if(!f.k)f.k='s'+(++st().n);});return fl;}
// 장비 자동장착 잠금은 인물 ID·물리 선박 k에 묶어서 순서가 바뀌어도 유지한다.
function allShipObjects(){const s=S();return [...fleetKeys(),...(s.dock||[]),...(s.fl||[]).flatMap(f=>f.sh||[])];}
function shipSlots(f){
 const n=J().SHIP[f.id]?.slots||3,slots=Array(n).fill(null),pending=[];
 for(const x of st().bag)if(x.on?.k===f.k){
  const i=x.on.s;if(Number.isInteger(i)&&i>=0&&i<n&&!slots[i])slots[i]=x;else pending.push(x);
 }
 // 구형 저장은 bag 순서대로 표시하던 기존 장비 칸 번호를 처음 한 번만 고정.
 for(const x of pending){const i=slots.indexOf(null);if(i<0)continue;x.on.s=i;slots[i]=x;}
 return slots;
}
function slotLocked(kind,id,slot){return st().locks?.[kind]?.[id]?.[slot]===true;}
function lockedItem(x){
 if(x?.on?.w)return slotLocked('people',x.on.w,x.on.s);
 if(x?.on?.k){const f=allShipObjects().find(f=>f.k===x.on.k);if(f)shipSlots(f);return slotLocked('ships',x.on.k,x.on.s);}
 return false;
}
function lockLabel(kind,id,sl){if(kind==='people')return (SLOTN[sl]||'장비')+' 칸';const f=allShipObjects().find(x=>x.k===id);return (J().SHIP[f?.id]?.ko||'배')+' 장비 '+(+sl+1)+'번 칸';}
function lockBtn(kind,id,sl,extra=''){
 const on=slotLocked(kind,id,sl),label=lockLabel(kind,id,sl)+(on?' 잠금 해제':' 잠금');
 return `<button type="button" class="gear-slot-lock${on?' is-locked':''}" data-gearlock="${kind}:${id}:${sl}" aria-label="${label}" aria-pressed="${on}" title="${label}" ${lockWhy()?'disabled':''} ${extra}>${on?'🔒':'🔓'}</button>`;
}
function setSlotLock(kind,id,slot,on){
 if(lockWhy())return false;
 if(kind==='people'){if(!party().includes(id)||!['weapon','armor','tool','acc'].includes(slot))return false;}
 else if(kind==='ships'){const f=allShipObjects().find(f=>f.k===id);if(!f||!Number.isInteger(+slot)||+slot<0||+slot>=(J().SHIP[f.id]?.slots||3))return false;slot=+slot;shipSlots(f);}
 else return false;
 const Q=st();Q.locks=Q.locks||{};const m=Q.locks[kind]=Q.locks[kind]||{};const slots=m[id]=m[id]||{};
 if(on)slots[slot]=true;else{delete slots[slot];if(!Object.keys(slots).length)delete m[id];}
 J().autosave();return true;
}
function firstUnlockedShipSlot(f){return shipSlots(f).findIndex((x,i)=>!x&&!slotLocked('ships',f.k,i));}
function lockedNotice(){return J().toast('🔒 잠긴 장비 칸은 바꿀 수 없어요. 해당 칸의 자물쇠를 먼저 해제해 주세요.',2400);}
let ver=1;
// 끼운 곳이 사라졌으면(동료가 떠남·배를 팖) 창고로
function norm(){const Q=st(),pp=new Set(party()),s0=S(),fk=new Set([...fleetKeys(),...(s0.dock||[]),...(s0.fl||[]).flatMap(f=>f.sh||[])].map(f=>f.k).filter(Boolean));for(const x of Q.bag){if(!x.on)continue;if(x.on.w&&!pp.has(x.on.w))x.on=null;else if(x.on.k&&!fk.has(x.on.k))x.on=null;}
 for(const f of allShipObjects())if(f.k)shipSlots(f);const s=S();s.items=Q.bag.map(x=>x.id);}
const itemQuality=(t,q)=>t.leg?3:(t.slot==='ship'||t.slot==='carry')?0:Math.max(0,Math.min(2,q|0));
function shopPreview(id,quality){
 const t=IT[id];if(!t)return null;
 const q=itemQuality(t,quality),stats={...t.st},skills={...t.sk},fx={...t.fx};
 if(q>0&&q<3){
  const stat=t.slot==='weapon'?1:t.slot==='armor'?4:null;
  if(stat!=null)stats[stat]=(stats[stat]||0)+q*2;
  if(t.slot==='tool')for(const k in skills)skills[k]+=q*2;
  if(t.opt&&OPT[t.opt])fx[t.opt]=(fx[t.opt]||0)+OPT[t.opt][q-1];
  if(id==='quadrant'&&q===2)fx.rng=(fx.rng||0)+1;
 }
 return {id,q,slot:t.slot,slotName:SLOTN[t.slot],grade:t.slot==='ship'||t.slot==='carry'?null:QN[q],stats,skills,fx,desc:t.desc,ic:t.ic};
}
function give(id,q,silent){const t=IT[id];if(!t)return null;const Q=st();if(t.leg&&Q.bag.some(x=>x.id===id))return null;
 const x={u:++Q.n,id,q:itemQuality(t,q)};Q.bag.push(x);ver++;norm();if(!silent)J().toast(`🎁 ${nm(x)}을(를) 얻었어요`,2400);return x;}
function nm(x){const t=IT[x.id];return (x.q===3?'傳 ':x.q?QN[x.q]+' ':'')+t.ko;}
function priceOf(x){const t=IT[x.id];return Math.round(t.price*QM[x.q]);}
// 인물 장비
function eqOf(w){const r={};for(const x of st().bag)if(x.on&&x.on.w===w)r[x.on.s]=x;return r;}
function stB(w){const b=[0,0,0,0,0];const e=eqOf(w);for(const k in e){const x=e[k],t=IT[x.id];for(const i in t.st)b[i]+=t.st[i];if((k==='weapon'||k==='armor')&&x.q&&x.q<3)b[k==='weapon'?1:4]+=x.q*2;}return b;}
function skB(w){const b={};const e=eqOf(w);for(const k in e){const x=e[k],t=IT[x.id];for(const s in t.sk)b[s]=(b[s]||0)+t.sk[s]+((k==='tool'&&x.q&&x.q<3)?x.q*2:0);}return b;}
function worn(){const r=[];for(const x of st().bag)if(x.on&&x.on.w)r.push(x);return r;}
function carried(){const seen=new Set(),r=[];for(const x of st().bag)if(!x.on&&IT[x.id].slot==='carry'&&!seen.has(x.id)){seen.add(x.id);r.push(x);}return r;}
function hasUq(u){return worn().some(x=>IT[x.id].fx.uq===u);}
function heroUq(u){return Object.values(eqOf('hero')).some(x=>IT[x.id].fx.uq===u);}
// ---------- 배 능력 (배마다) ----------
function postShip(w){if(!window.JVPOST)return w==='hero'?0:null;const p=JVPOST.where(w);if(!p)return null;return p.i<0?0:p.i;}
function rawFx(fi){const fl=fleetKeys(),f=fl[fi];const r={};const add=(k,v)=>{r[k]=(r[k]||0)+v;};if(!f)return r;
 for(const x of st().bag){const t=IT[x.id];
  if(x.on&&x.on.k===f.k){for(const k in t.fx)if(FXN[k])add(k,t.fx[k]);}
  else if(x.on&&x.on.w&&postShip(x.on.w)===fi&&(t.slot==='tool'||t.slot==='acc')){for(const k in t.fx)if(FXN[k])add(k,t.fx[k]);if(t.opt&&x.q&&x.q<3)add(t.opt,OPT[t.opt][x.q-1]);if(x.id==='quadrant'&&x.q===2)add('rng',1);}}
 for(const x of carried()){const t=IT[x.id];for(const k in t.fx)if(FXN[k])add(k,t.fx[k]);}
 return r;}
function shipFx(fi){const r=rawFx(fi),o={},raw={};for(const k in FXN){const v=r[k]||0;raw[k]=v;o[k]=k==='sup'?Math.max(CAP.sup,v):Math.min(CAP[k],v);}return {fx:o,raw};}
function sumFx(k){let v=0;for(const x of st().bag){const t=IT[x.id];if(!t.fx[k])continue;if(t.slot==='carry'){if(!x.on&&carried().includes(x))v+=t.fx[k];}else if(x.on&&(!x.on.k||fleetKeys().some(f=>f.k===x.on.k)))v+=t.fx[k];}return v;}
// FS()에 붙이는 함대 수치
let fsCache={v:-1,day:-1,k:''};
function fsMods(){const s=S();if(!s)return null;const fl=fleetKeys();const key=ver+'|'+fl.map(f=>f.k).join(',')+'|'+s.sea+'|'+JSON.stringify(s.fpost||{})+fl.map(f=>JSON.stringify(f.posts||{})).join('');
 if(fsCache.k===key)return fsCache.m;
 const SH=J().SHIP;let cw=0,cc=0,cr=0,crw=0,crewLimit=0,sp=9,su=0;
 fl.forEach((f,i)=>{const sh=SH[f.id];if(!sh)return;const {fx}=shipFx(i);const capv=10+sh.cargo*12,crv=(sh.crew*8+4)*4;cw+=capv;cc+=capv*fx.cap;cr+=crv;crw+=crv*fx.crew;crewLimit+=Math.round(crv*(1+fx.crew));su+=crv*fx.sup;sp=Math.min(sp,fx.spd);});
 let spd=sp===9?0:sp;const rg=s.sea;if(carried().some(x=>x.id==='zhchart')&&rg>=4&&rg<=12)spd+=.03;if(hasUq('ocean')&&rg>=13)spd+=.05;
 let sup=cr?su/cr:0;if(hasUq('cape')&&(rg===13||rg===16))sup-=.30;
 const m={capB:cw?cc/cw:0,crewB:cr?crw/cr:0,crewLimit,spdB:spd,supB:-sup,windB:Math.min(.6,sumFx('wind')+(hasUq('kamal')?.3:0)),oarB:sumFx('oar')};
 fsCache={k:key,m};return m;}
function applyFS(o){const m=fsMods();if(!m)return o;if(!(m.capB||m.crewB||m.spdB||m.supB||m.windB||m.oarB))return o;return Object.assign({},o,m);}
// ---------- 여러 효과 ----------
function stormRed(){return Math.min(.7,sumFx('storm')+(hasUq('mazu')?.5:0));}
function fatRed(){return Math.min(.4,sumFx('fat'));}
function affMul(p){const n=J().natOf(p);let m=1;if(n==='조선'&&carried().some(x=>x.id==='mapae'))m+=.5;if(hasUq('affKC')&&(n==='조선'||n==='명'))m+=1;if(hasUq('affAfr')&&p.region>=10&&p.region<=12)m+=1;return m;}
function fameMul(){return hasUq('fame')?1.5:1;}
function xpMul(w,k){let m=1;if(k==='sur'&&hasUq('surXp'))m+=.25;if(hasUq('allXp'))m+=.1;return m;}
function morB(){return Math.min(20,sumFx('mor'));}
function preB(){return Math.min(.12,sumFx('pre'));}
function melB(foeBA){let v=Math.min(.12,sumFx('mel'));if(foeBA){if(hasUq('baMel'))v+=.2;if(hasUq('baMel2'))v+=.15;}return v;}
const SPICE=/후추|육두구|정향|계피|메이스|소두구|사프란|향신/;
function priceFx(g,p){const r={buy:0,sell:0};if(!S()||!p)return r;const n=J().natOf(p);
 if(n==='명'&&carried().some(x=>x.id==='gamhap'))r.buy+=.03;
 if(hasUq('tr47')&&p.region>=4&&p.region<=7){r.buy+=.05;r.sell+=.05;}
 if(hasUq('mingTr')&&n==='명'){r.buy+=.05;r.sell+=.05;}
 if(hasUq('spice')&&g&&SPICE.test(g.n))r.sell+=.15;r.buy+=Math.min(.05,sumFx('buy'));r.sell+=Math.min(.05,sumFx('sell'));return r;}
function tradeSrc(p){const out=[];if(!p)return out;const n=J().natOf(p);
 if(n==='명'&&carried().some(x=>x.id==='gamhap'))out.push('🎒 감합 표찰 살 때 −3%');
 if(hasUq('tr47')&&p.region>=4&&p.region<=7)out.push('傳 류큐 왕의 진주 관 ±5%');if(hasUq('mingTr')&&n==='명')out.push('傳 시박사의 금인 ±5%');if(hasUq('spice'))out.push('傳 반다의 상자 향신료 팔 때 +15%');return out;}
// 1대1 (주인공)
function duelFx(w){const e=eqOf(w||'hero');const g={gauge:0,start:0,atk:0,endure:0,evade:0,pierce:0,guard:0,ctr:0,ctrM:0,ctrB:0};
 for(const k in e){const t=IT[e[k].id],f=t.fx;if(f.gauge)g.gauge+=f.gauge;const u=f.uq;if(f.ctr){g.ctr+=f.ctr;g.ctrM=Math.max(g.ctrM,f.ctrM||.6);}if(u==='counter')g.ctrB=1;
  if(u==='plume')g.start=Math.max(g.start,20);if(u==='stormDuel'){const s=S();const w=J().windAt(s.sea,s.day);g.atk+=w.storm?.3:.2;}
  if(u==='endure')g.endure=1;if(u==='evade')g.evade=.25;if(u==='pierce')g.pierce=1;if(u==='guard')g.guard=.15;}
  g.ctr=Math.min(g.ctr,.35);return g;}
// ---------- 보상 ----------
function rnd(a){return a[Math.floor(Math.random()*a.length)];}
function reward(kind,q){let x=null;
 if(/^story_/.test(kind)){const h=kind.slice(6);const id={haeram:'L_angbu',akane:'L_arashi',lin:'L_seal'}[h]||'L_saingeom';x=give(id,3,true);if(!x)x=give(rnd(L.filter(r=>r[2]!=='carry'&&r[2]!=='ship'&&!r[0].startsWith('L_')&&!LOCAL_KIT[r[0]]).map(r=>r[0])),2,true);}
 else if(kind==='epic'){const own=new Set(st().bag.map(b=>b.id));const leg=LEG.filter(id=>!own.has(id)&&id!=='L_hook');
  if(leg.length&&Math.random()<.08)x=give(rnd(leg),3,true);
  else if(Math.random()<.25)x=give(rnd(['seungja','matchlock','quadrant','telescope','plate','cargo2','carriage','topsail']),1,true);
  else{const c=q&&q.from!=null&&J().PORTS[q.from]?cult(J().PORTS[q.from]):'kr';const pool=L.filter(r=>r[4]&&(r[4]===c||r[4]==='*'||r[4].split(' ').includes(c))&&r[2]!=='carry'&&r[2]!=='ship').map(r=>r[0]);x=give(rnd(pool.length?pool:['jangeom']),2,true);}}
 else if(IT[kind])x=give(kind,q|0,true);
 if(!x)return null;J().autosave();return nm(x)+` (${x.q===3?'전설 ':''}${SLOTN[IT[x.id].slot]})`;}
// ---------- 가게 ----------
const LOCAL_KIT={steady_gunbed:'부산포',shoal_notes:'믈라카',market_scale:'천주'};
const ownsKit=id=>st().bag.some(x=>x.id===id);
function shopList(p,ship){const s=S();const c=cult(p);const mi=J().monthIdx?J().monthIdx(s.day):Math.floor(s.day/30);
 const pool=L.filter(r=>r[4]&&(ship?r[2]==='ship':r[2]!=='ship')&&(r[4]==='*'||r[4].split(' ').includes(c)));
 const h=k=>{let v=2166136261;for(const ch of k){v^=ch.charCodeAt(0);v=Math.imul(v,16777619);}return (v>>>0)/4294967296;};
 const sorted=pool.map(r=>[h(p.ko+r[0]+mi),r]).sort((a,b)=>a[0]-b[0]).slice(0,ship?5:8).map(([v,r])=>{const t=IT[r[0]];const qq=(t.slot==='carry'||t.slot==='ship')?0:(v<.08?2:v<.3?1:0);return {id:r[0],q:qq};});
 if(ship&&!sorted.some(x=>x.id==='crowsnest'))sorted.push({id:'crowsnest',q:0}); // 높은 망루는 조선소마다 늘 팖
 for(const [id,port] of Object.entries(LOCAL_KIT))if(p.ko===port&&(IT[id].slot==='ship')===ship)sorted.push({id,q:0});
 return sorted;}
function buy(p,id,q){const t=IT[id];if(!t||!p)return;if(LOCAL_KIT[id]&&(p.ko!==LOCAL_KIT[id]||q!==0||ownsKit(id)||soldOut(p,id,q)||(t.slot==='ship'&&J().yardGrade?.(p)<=0)))return J().toast('지금은 이 장비를 살 수 없어요');const pr=Math.round(t.price*QM[q]);const s=S();if(s.gold<pr)return J().toast('돈이 모자라요');
 if(t.slot==='carry'&&st().bag.some(x=>x.id===id))return J().toast('같은 소지품이 이미 있어요');
 s.gold-=pr;const k=p.ko+'|'+id+'|'+q;s.itmSold=s.itmSold||{};s.itmSold[k]=(J().monthIdx?J().monthIdx(s.day):0);give(id,q,true);J().sfx&&J().sfx('town_coins',.7);J().toast(`🛒 ${q?QN[q]+' ':''}${t.ko} · −${J().NY(pr)}`,2200);J().autosave();}
function soldOut(p,id,q){const s=S();const k=p.ko+'|'+id+'|'+q;return s.itmSold&&s.itmSold[k]===(J().monthIdx?J().monthIdx(s.day):0);}
function sell(u){const Q=st();const x=Q.bag.find(b=>b.u===u);if(!x)return;if(lockedItem(x))return lockedNotice();const t=IT[x.id];if(t.leg)return J().toast('전설 아이템은 팔 수 없어요');
 const v=Math.round(priceOf(x)*.5);Q.bag=Q.bag.filter(b=>b!==x);S().gold+=v;ver++;norm();J().toast(`💰 ${nm(x)} 팔기 +${J().NY(v)}`,2000);J().autosave();}
// ---------- 끼우기 ----------
function slotsOf(fi){const f=S().fleet?.[fi];const sh=f&&J().SHIP[f.id];return sh?(sh.slots||3):0;}
function onShip(fi,id){const f=fleetKeys()[fi];return !!(f&&st().bag.some(b=>b.id===id&&b.on&&b.on.k===f.k));}
function canShip(t,fi){const f=S().fleet?.[fi],sh=f&&J().SHIP[f.id];if(!sh)return '이 배를 찾을 수 없어요';if(t.id==='steady_gunbed'&&sh.guns<3)return '화포 3문 이상 배만';if(t.id==='highdeck'&&sh.guns<6)return '화포 6문 이상 배만';if(t.id==='cargo2'&&sh.slots<6)return '장비칸 6칸 이상 배만';return '';}
function equip(u,tgt,replaceU=0,slotIndex=null){const Q=st();const x=Q.bag.find(b=>b.u===u),t=x&&IT[x.id];if(!t||lockWhy())return false;if(lockedItem(x)){lockedNotice();return false;}
 const fail=why=>{J().toast(why);return false;};
 if(t.slot==='ship'){
  // 모든 조건을 확인한 뒤 한 번에 옮겨야 실패했을 때 양쪽 장비가 그대로 남아요.
  const fi=+tgt,f=(S().fleet||[])[fi];if(!f)return false;
  const why=canShip(t,fi);if(why)return fail(why);
  fleetKeys();const slots=shipSlots(f),old=replaceU?Q.bag.find(b=>b.u===replaceU&&b!==x&&b.on?.k===f.k&&IT[b.id]?.slot==='ship'):null;
  if(replaceU&&!old)return fail('이 배의 장비가 바뀌었어요. 다시 골라 주세요');
  if(x.on?.k===f.k)return fail('이미 이 배에 장착되어 있어요');
  const pos=slotIndex==null?(old?old.on.s:firstUnlockedShipSlot(f)):+slotIndex;
  if(!Number.isInteger(pos)||pos<0||pos>=slots.length)return fail('장비칸이 가득 찼거나 빈 장비칸이 잠겨 있어요');
  if(slotLocked('ships',f.k,pos)){lockedNotice();return false;}
  if((slots[pos]||null)!==(old||null))return fail('장비 칸이 바뀌었어요. 다시 골라 주세요');
  if(old&&lockedItem(old)){lockedNotice();return false;}
  if(old)old.on=null;
  x.on={k:f.k,s:pos};
 }else if(t.slot==='carry'||!party().includes(tgt))return false;
 else{const old=Q.bag.find(b=>b.on?.w===tgt&&b.on.s===t.slot);if(slotLocked('people',tgt,t.slot)){lockedNotice();return false;}if(old===x)return false;if(old)old.on=null;x.on={w:tgt,s:t.slot};}
 ver++;norm();J().sfx&&J().sfx('ui_click',.6);J().autosave();return true;}
function unequip(u){const x=st().bag.find(b=>b.u===u);if(!x||lockWhy())return false;if(lockedItem(x)){lockedNotice();return false;}x.on=null;ver++;norm();J().autosave();return true;}
// ---------- 글 ----------
function pct(v){return (v>0?'+':'−')+Math.round(Math.abs(v)*100)+'%';}
function fxText(x){const t=IT[x.id],o=[];for(const i in t.st)o.push(`${ST[i]} +${t.st[i]+((t.slot==='weapon'&&i==1||t.slot==='armor'&&i==4)&&x.q<3?x.q*2:0)}`);
 if((t.slot==='weapon'&&!t.st[1]||t.slot==='armor'&&!t.st[4])&&x.q&&x.q<3)o.push(`${t.slot==='weapon'?'무력':'체력'} +${x.q*2}`);
 for(const k in t.sk)o.push(`${SKN[k]} +${t.sk[k]+(t.slot==='tool'&&x.q<3?x.q*2:0)}`);
 for(const k in t.fx)if(FXN[k])o.push(k==='rng'?`${FXN[k]} +${t.fx[k]}칸`:`${FXN[k]} ${pct(t.fx[k])}`);
 if(t.fx.mel)o.push(`백병 힘 ${pct(t.fx.mel)}`);if(t.fx.ctr)o.push(`<b>1대1 반격 ${Math.round(t.fx.ctr*100)}% (피해 ${Math.round((t.fx.ctrM||.6)*100)}%)</b>`);if(t.fx.fut)o.push(`<i>⌛ ${t.fx.fut}년 무렵 물건</i>`);
 if(t.opt&&x.q&&x.q<3)o.push(`<b>${FXN[t.opt]} ${pct(OPT[t.opt][x.q-1])}</b>`);if(x.id==='quadrant'&&x.q===2)o.push('<b>사거리 +1칸</b>');
 return o.join(' · ');}
function icon(x,big){const t=IT[x.id];const [sh,i]=t.ic;const sz=big?44:34;
 if(window.JVDZIMG&&JVDZIMG[x.id])return `<span class="iic q${x.q}" style="width:${sz}px;height:${sz}px;background:url(${JVDZIMG[x.id]}) center/contain no-repeat"></span>`;
 if(sh==='L')return `<span class="iic${x.q===3?' leg':''}" style="width:${sz}px;height:${sz}px;background-image:url(${A0}ui/jv_item_legend_icons.webp);background-size:${sz*20}px ${sz}px;background-position:${-i*sz}px 0"></span>`;
 if(sheetOk[sh])return `<span class="iic${x.q===3?' leg':''} q${x.q}" style="width:${sz}px;height:${sz}px;background-image:url(${A0}ui/jv_item_icons_${sh}.webp);background-size:${sz*SHN[sh]}px ${sz}px;background-position:${-i*sz}px 0"></span>`;
 return `<span class="iic e q${x.q}" style="width:${sz}px;height:${sz}px;font-size:${sz*.55}px">${SLOTI[t.slot]}</span>`;}
const SHN={a:16,b:20,c:24,r:18,s:18};const sheetOk={};
for(const k in SHN){const im=new Image();im.onload=()=>{sheetOk[k]=1;};im.src=`${A0}ui/jv_item_icons_${k}.webp`;}
function whereBase(x){if(!x.on)return IT[x.id].slot==='carry'?(carried().includes(x)?'🎒 효과 중':'🎒 같은 것 있음'):'창고';if(x.on.w)return `${nameOf(x.on.w)} · ${SLOTN[x.on.s]}`;const fl=fleetKeys();const i=fl.findIndex(f=>f.k===x.on.k);if(i>=0)return `${i+1}번 배 ${J().SHIP[fl[i].id].ko}`;const stored=(S().dock||[]).find(f=>f.k===x.on.k);if(stored)return '보관 중 · '+J().SHIP[stored.id].ko;const delegated=(S().fl||[]).find(f=>(f.sh||[]).some(sh=>sh.k===x.on.k));return delegated?'위임 편대 · '+delegated.n:'창고';}
function where(x){return whereBase(x)+(lockedItem(x)?' · 🔒 잠금':'');}
// ---------- 창 ----------
let box=null,tab='bag',sel=null,pw='hero',port=null,onClose=null;
function css(){if(document.getElementById('jvItmCss'))return;const s=document.createElement('style');s.id='jvItmCss';s.textContent=`
#jvItm{position:fixed;inset:0;z-index:60;background:rgba(20,14,8,.55);display:flex;align-items:center;justify-content:center}
#jvItm .iw{width:min(960px,96vw);height:min(600px,94vh);background:#f4ead6 url(${A0}ui/jv_ui_panel.webp) center/100% 100%;border-radius:12px;display:flex;flex-direction:column;padding:24px 44px;box-shadow:0 6px 30px #0008;color:#2e2216}
#jvItm header{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px}#jvItm header h3{margin:0 8px 0 0;font-size:18px}
#jvItm .ib{flex:1;overflow:auto;padding-right:4px}#jvItm .ix{margin-left:auto}
#jvItm .irow{display:flex;gap:10px;align-items:center;background:#fffaf0cc;border:1px solid #c9b48c;border-radius:8px;padding:6px 8px;margin:4px 0}
#jvItm .irow.leg{border:2px solid #c99a2e;background:#fff4d6}#jvItm .irow .t{flex:1;min-width:0}#jvItm .irow b{font-size:15px}#jvItm .irow small{display:block;font-size:13px;color:#5a4a34}
#jvItm .irow .bt{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;max-width:52%}
#jvItm .iic{display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:8px;background-color:#e8dcc0;border:1px solid #a88d5c;background-repeat:no-repeat}
#jvItm .iic.leg,#jvItm .iic.q2{border:2px solid #c99a2e;box-shadow:0 0 6px #e8b84a}#jvItm .iic.q1{border:2px solid #4f7fb0}
#jvItm .ppl{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}
#jvItm .pc{background:#fffaf0cc;border:1px solid #c9b48c;border-radius:8px;padding:6px}#jvItm .pc.on{outline:3px solid #2c5d8a}
#jvItm .pc h4{margin:0 0 4px;font-size:15px;display:flex;align-items:center;gap:6px}#jvItm .pc h4 img{width:30px;height:30px;border-radius:50%;object-fit:cover}
#jvItm .sl{display:flex;align-items:center;gap:6px;font-size:14px;margin:3px 0;min-height:34px}#jvItm .sl .nm{flex:1;min-width:0}#jvItm .sl .btn{padding:4px 8px;min-height:32px}
#jvItm .capt{font-size:13px;color:#5a4a34}#jvItm .gold{color:#a8740c;font-weight:bold}#jvItm .tag{font-size:12px;padding:1px 5px;border-radius:5px;background:#efe2c4;border:1px solid #b89c64;margin-right:3px}
`;document.head.appendChild(s);}
function open(t,p,cb,w){css();css2();tab=t||'bag';port=p||null;onClose=cb||null;if(w)pw=w;sel=null;norm();if(!box){box=document.createElement('div');box.id='jvItm';document.body.appendChild(box);box.addEventListener('click',click);}box.style.display='flex';draw();}
function close(){if(box)box.style.display='none';if(onClose){const c=onClose;onClose=null;c();}}
function tbtn(k,t){return `<button class="btn sm${tab===k?' main':''}" data-it="${k}">${t}</button>`;}
function draw(keep=false){const scroll=keep?box.querySelector('.ib')?.scrollTop||0:0;const s=S(),Q=st();let h=`<div class="iw"><header><h3>🎒 장비·소지품</h3>${tbtn('bag',`가진 것 ${Q.bag.length}`)}${tbtn('ppl','🧍 인물 장비')}${tbtn('ship','⛵ 배 장비')}${port?tbtn('shop','🏪 가게'):''}${tbtn('legend','🏺 전설 보구')}<span class="capt">돈 <b>${J().NY(s.gold)}</b></span><button class="btn sm ix" data-it="x">✕ 닫기</button></header><div class="ib">`;
 if(tab==='bag')h+=bagHTML();if(tab==='ppl')h+=pplHTML();if(tab==='ship')h+=shipHTML();if(tab==='legend')h+=legendHTML();if(tab==='shop'&&port)h+=shopHTML(port);
 box.innerHTML=h+'</div></div>';if(scroll)box.querySelector('.ib').scrollTop=scroll;}
function row(x,btn,loc=true){const t=IT[x.id];const ik=`${x.u||0}:${x.id}:${x.q}`;return `<div class="irow${x.q===3?' leg':''}"${window.JVLISTSORT?.attrs({name:nm(x),grade:x.q,price:port&&t.price?priceOf(x):null,type:SLOTN[t.slot]})||''}><button class="ii" data-iinfo="${ik}">${icon(x,1)}</button><div class="t"><b>${nm(x)}</b> <span class="tag">${SLOTN[t.slot]}</span><button class="iib" data-iinfo="${ik}" title="자세히">ⓘ</button><small>${t.slot==='carry'||t.slot==='ship'?t.desc+(t.fx.fut?` · <i>⌛ ${t.fx.fut}년 무렵 물건</i>`:''):fxText(x)+(t.fx.uq||t.fx.pre||t.fx.storm||t.fx.gauge?` · <i>${t.desc}</i>`:'')}</small>${loc?`<small>📍 ${where(x)}</small>`:''}</div><div class="bt">${btn||''}</div></div>`;}
function bagHTML(){const Q=st();if(!Q.bag.length)return `<p>아직 아무것도 없어요. 항구 「🏪 가게」에서 사거나, 조합 의뢰(✨에픽)·이야기 의뢰 보상으로 얻어요.</p>`;
 const ord={weapon:0,armor:1,tool:2,acc:3,ship:4,carry:5};const L2=Q.bag.slice().sort((a,b)=>(b.q===3)-(a.q===3)||ord[IT[a.id].slot]-ord[IT[b.id].slot]);
 if(port&&window.JVSHOPGRID?.render){const entries=L2.map(x=>{const t=IT[x.id];let actions='';if(t.slot!=='carry'){
  if(x.on)actions+=`<button class="btn sm" data-ioff="${x.u}">빼기</button>`;
  const choices=t.slot==='ship'?fleetKeys().map((f,i)=>`<button class="btn sm" data-ion="${x.u}:${i}">${i+1}번 ${J().SHIP[f.id].ko}</button>`).join(''):party().map(w=>`<button class="btn sm" data-ion="${x.u}:${w}">${nameOf(w)}</button>`).join('');
  actions+=`<details><summary class="btn sm">${x.on?'옮기기':'끼우기'}</summary><div class="row">${choices}</div></details>`;
 }
 if(!t.leg&&t.price)actions+=`<button class="btn sm" data-isell="${x.u}">팔기 ${J().NY(Math.round(priceOf(x)*.5))}</button>`;
 return {key:'bag:'+x.u,name:nm(x),sort:{grade:x.q,price:t.price?Math.round(priceOf(x)*.5):null,type:SLOTN[t.slot]},icon:icon(x,1),hover:`<small>${SLOTN[t.slot]} · ${where(x)}</small>`,detail:infoHTML(x)+`<div class="db">${actions}</div>`};
 });return JVSHOPGRID.render(entries,{label:'가진 장비와 판매',theme:'gear'});}

 let h=``;
 for(const x of L2){const t=IT[x.id];let b='';
  if(sel===x.u){if(t.slot==='ship')b=fleetKeys().map((f,i)=>`<button class="btn sm main" data-ion="${x.u}:${i}">${i+1}번 ${J().SHIP[f.id].ko}</button>`).join('');else b=party().map(w=>`<button class="btn sm main" data-ion="${x.u}:${w}">${nameOf(w).split(' ')[0]}</button>`).join('');b+=`<button class="btn sm" data-isel="0">취소</button>`;}
  else{if(t.slot!=='carry')b+=(x.on?`<button class="btn sm" data-ioff="${x.u}">빼기</button>`:'')+`<button class="btn sm main" data-isel="${x.u}">${x.on?'옮기기':'끼우기'}</button>`;if(port&&!t.leg&&t.price)b+=`<button class="btn sm" data-isell="${x.u}">팔기 ${J().NY(Math.round(priceOf(x)*.5))}</button>`;}
  h+=row(x,b);}
 return h;}
function legendHTML(){
 const defs=Object.values(IT).filter(t=>t.leg),owned=new Map(st().bag.filter(x=>IT[x.id]?.leg).map(x=>[x.id,x]));
 const rows=defs.filter(t=>owned.has(t.id)).map(t=>row(owned.get(t.id))).join('');
 const other=defs.filter(t=>!owned.has(t.id));
 const unowned=other.map(t=>row({id:t.id,u:0,q:3},'<small class="capt">미획득</small>',false)).join('');
 const times=Object.entries(S().tt||{}).filter(([,day])=>day!=null);
 const timeRows=times.map(([id,day])=>{const person=window.JVCOMP?.C?.[id]?.ko||'관련 인물 미등록',name=window.JVTT?.nameOf(id)||'이름 미등록 보구';return '<div class="sl"><span class="nm"><b>'+name+'</b><br><small class="capt">'+person+' · '+J().dateStr(day)+' 발견</small></span></div>';}).join('');
 return '<div class="pc"><h4>🏺 전설 장비·보물 <small class="capt">보유 '+owned.size+'/'+defs.length+'</small></h4><p class="capt">장착한 인물·배와 창고 위치를 보여줘요. 이름 옆 ⓘ를 누르면 효과를 볼 수 있어요.</p>'+(rows||'<p>아직 얻은 전설 장비·보물이 없어요.</p>')+(other.length?'<details class="legend-more"><summary>미획득 목록 '+other.length+'개</summary>'+unowned+'</details>':'')+'</div><div class="pc"><h4>⏳ 시간의 보구 <small class="capt">발견 '+times.length+'개</small></h4><p class="capt">동료의 인연 이야기에 쓰여요. 장착하거나 팔 수 있는 물건이 아니에요.</p>'+(timeRows||'<p>아직 발견한 시간의 보구가 없어요.</p>')+'</div>';}
function pplHTML(){let h=`<p class="capt">칸을 누르면 그 장비의 능력치·효과가 보여요. 빈 칸을 누르면 물건을 골라요.</p><div class="ppl">`;
 for(const w of party()){const pid=w==='hero'?S().hero:w,person=window.JVCOMP?.C?.[pid],face=window.JVRC?.srcOf?.(person,pid)||`${A0}portraits/jv_pt_${pid}.webp`,faceAttr=window.JVRC?.portraitAttrs?.(person,pid)||'';
  h+=`<div class="pc${pw===w?' on':''}"><h4><img src="${face}" ${faceAttr} onerror="this.style.visibility='hidden'">${nameOf(w)}</h4>${bodyHTML(w)}`;
  if(pick&&pick[0]===w){const L2=st().bag.filter(x=>IT[x.id].slot===pick[1]&&!(x.on&&x.on.w===w));h+=`<div style="margin-top:4px"><small class="capt">${SLOTN[pick[1]]} 고르기:</small> ${L2.length?L2.map(x=>`<button class="btn sm main" style="margin:2px" data-ion="${x.u}:${w}">${nm(x)}${x.on?' · '+nameOf(x.on.w)+' 장착 중':''}</button>`).join(''):`<small>가진 ${SLOTN[pick[1]]}이(가) 없어요</small>`}</div>`;}
  h+='</div>';}
 return h+'</div>';}
// ---------- 몸통 모양 장비판 · 장비 자세히 보기 ----------
const BPOS={acc:[23,28],armor:[77,29],weapon:[23,70],tool:[77,70]};
// Render the actual idle cell of the same illustrated unit used in a duel.
 // Native alpha bounds, read from the existing painted sprite sheets. The
 // square sheet is never distorted and all art outside the idle cell is clipped.
const UNIT_BOXES=Object.freeze({"luqingying":[103,32,113,282],"akane":[49,5,252,314],"choeyeong":[82,20,155,294],"gen_africa":[102,60,116,254],"gen_africa_woman":[97,42,126,272],"gen_america":[104,85,111,229],"gen_america_woman":[104,61,112,253],"gen_arab":[74,19,172,293],"gen_arab_woman":[92,21,119,290],"gen_arctic":[66,92,188,222],"gen_arctic_woman":[53,47,214,267],"gen_euro":[84,38,151,274],"gen_euro_captain":[90,20,125,291],"gen_euro_noble":[79,18,144,293],"gen_euro_woman":[87,17,125,294],"gen_india":[82,18,155,296],"gen_india_woman":[82,19,156,295],"gen_japan":[55,31,210,281],"gen_japan_woman":[67,28,185,284],"gen_joseon":[88,49,143,263],"gen_ming":[80,31,159,281],"gen_ming_woman":[90,22,139,290],"gen_monk":[48,56,223,256],"gen_oceania":[98,65,124,249],"gen_oceania_woman":[100,43,120,271],"gen_old_joseon":[82,19,133,292],"gen_pirate":[59,27,201,285],"gen_scholar":[71,8,177,304],"gen_south":[77,20,165,292],"gen_south_woman":[92,21,119,290],"gen_woman":[42,24,236,288],"gileanes":[91,20,138,294],"graceomalley":[34,36,226,275],"haeram":[71,2,178,313],"hanseol":[76,27,211,289],"jangbogo":[92,49,136,271],"kimjongseo":[45,27,230,293],"laila":[65,28,198,287],"lin":[74,7,161,303],"murakami":[35,29,250,291],"niccolo":[88,20,143,294],"qijiguang":[59,32,201,283],"sari":[64,30,195,286],"soun":[75,33,178,283],"ushi":[84,28,161,287],"yijongmu":[61,17,189,299],"yisunsin":[58,41,221,265],"zhengchenggong":[41,25,217,291]});
function gearUnit(w){
 const id=w==='hero'?S()?.hero:w,rc=window.JVRC;
 const nation=rc?.nationOf?.(id),female=rc?.personSex?.(id)==='f'||id==='seondeok';
 const local=female?rc?.womanSheetForNation?.(nation):rc?.duelSheetForNation?.(nation);
 const exact=Object.hasOwn(UNIT_BOXES,id)&&!/^gen_/.test(id),mapped=rc?.dsheet?.(id);
 const fallback=Object.hasOwn(UNIT_BOXES,local)?local:null;
 const sheet=exact?id:Object.hasOwn(UNIT_BOXES,mapped)?mapped:fallback;
 return {id,exact:sheet===id,sheet,fallback:fallback!==sheet?fallback:null};
}
const unitURL=k=>A0+'duel/jv_duel_'+k+'.webp?v='+(k==='yisunsin'?425:k==='choeyeong'?6:5);
function gearUnitHTML(w){
 const u=gearUnit(w);if(!u.sheet)return '<span class="bunitMissing">유닛 그림 없음</span>';
 const box=UNIT_BOXES[u.sheet].join(' '),url=unitURL(u.sheet);
 // An inner clipped 320px SVG prevents adjoining combat frames from entering
 // the outer, tightly fitted viewbox. No new drawing or fake mannequin.
 return '<svg class="bunit" viewBox="'+box+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true" data-unit-id="'+u.id+'" data-unit-sheet="'+u.sheet+'" data-unit-exact="'+u.exact+'"><svg x="0" y="0" width="320" height="320" viewBox="0 0 320 320" overflow="hidden"><image href="'+url+'" x="0" y="0" width="2880" height="320" data-gearunit-image="1" data-unit-fallback="'+(u.fallback||'')+'"/></svg></svg>'+(!u.exact?'<small class="bunitKind">지역 공용 유닛</small>':'');
}
// An absent source changes only the illustration; keep the real gear button
// nodes intact and never substitute another named person's picture.
document.addEventListener('error',e=>{
 const im=e.target;if(!im?.hasAttribute?.('data-gearunit-image'))return;
 const svg=im.closest('.bunit');if(!svg)return;
 const f=im.getAttribute('data-unit-fallback');
 if(f&&Object.hasOwn(UNIT_BOXES,f)){
  im.removeAttribute('data-unit-fallback');svg.setAttribute('viewBox',UNIT_BOXES[f].join(' '));svg.dataset.unitSheet=f;svg.dataset.unitExact='false';im.setAttribute('href',unitURL(f));
  if(!svg.parentElement.querySelector('.bunitKind'))svg.insertAdjacentHTML('afterend','<small class="bunitKind">지역 공용 유닛</small>');
 }else{
  svg.hidden=true;svg.style.display='none';const label=svg.parentElement.querySelector('.bunitKind');if(label)label.textContent='유닛 그림 없음';else svg.insertAdjacentHTML('afterend','<small class="bunitKind">유닛 그림 없음</small>');
 }
},true);
function bodyFigure(e,w,active){let h=`<div class="bfig unitFigure">${gearUnitHTML(w)}`;
 for(const sl of ['acc','armor','weapon','tool']){const x=e[sl],[l,t]=BPOS[sl], label=SLOTN[sl]+': '+(x?nm(x):'빈 칸'),attrs=active?`data-ivslot="${sl}" aria-pressed="${active===sl}"`:`data-islot="${w}:${sl}"`;
  h+=`<button type="button" class="bsl${x?' f':''}${x&&x.q===3?' leg':''}" style="left:${l}%;top:${t}%" ${attrs} aria-label="${label}" title="${label}">${x?icon(x,1):`<span class="iic e" style="width:44px;height:44px;font-size:22px">${SLOTI[sl]}</span>`}<em>${x?nm(x):SLOTN[sl]+' 빔'}</em></button>${lockBtn('people',w,sl,`style="--gear-lock-x:${l}%;--gear-lock-y:${t}%" data-gear-body=1 data-gear-side="${l<50?'left':'right'}"`)}`;}
 return h+'</div>';
}
function bonusTxt(w){const b=stB(w),k=skB(w);const bs=b.map((v,i)=>v?`${ST[i]} +${v}`:'').filter(Boolean).concat(Object.keys(k).map(s=>`${SKN[s]} +${k[s]}`));return bs.length?bs.join(' · '):'장비 보너스 없음';}
function bodyHTML(w){return `<div class="jvbody">${bodyFigure(eqOf(w),w)}<div class="btot"><b>장비로 오른 능력치</b><br>${bonusTxt(w)}</div></div>`;}
function css2(){if(document.getElementById('jvItmCss2'))return;const s=document.createElement('style');s.id='jvItmCss2';s.textContent=`
.jvbody{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.jvbody .bfig{position:relative;width:230px;height:250px;flex:none;background:radial-gradient(ellipse at 50% 45%,#fff6e0,#ead9b4 70%);border:1px solid #b89c64;border-radius:10px}
.jvbody .bsil{position:absolute;left:15px;top:12px;width:200px;height:220px;opacity:.9}
.jvbody .bsl{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:1px;background:none;border:0;padding:0;cursor:pointer;width:76px}
.jvbody .bsl em{font-style:normal;font-size:11px;line-height:1.15;color:#3b2a14;background:#fffaf0e0;border:1px solid #c9b48c;border-radius:5px;padding:0 3px;max-width:76px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jvbody .bsl:not(.f) em{color:#8a7a60;border-style:dashed}.jvbody .bsl:not(.f) .iic{opacity:.5;border-style:dashed}
.jvbody .bsl:hover .iic,.jvbody .bsl:focus .iic{outline:3px solid #2c5d8a}
.jvbody .btot{flex:1;min-width:120px;font-size:13px;color:#4a3a24}
.jvbody .iic,#jvItd .iic{display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:8px;background-color:#e8dcc0;border:1px solid #a88d5c;background-repeat:no-repeat}
.jvbody .iic.leg,.jvbody .iic.q2,#jvItd .iic.leg,#jvItd .iic.q2{border:2px solid #c99a2e;box-shadow:0 0 6px #e8b84a}.jvbody .iic.q1,#jvItd .iic.q1{border:2px solid #4f7fb0}
#jvItm .legend-more{margin-top:10px}#jvItm .legend-more summary{cursor:pointer;font-weight:700;padding:6px 0}#jvItm .ii{cursor:pointer;border:0;background:none;padding:0}#jvItm .iib{font-size:12px;padding:1px 6px;margin-left:3px;border-radius:50%;border:1px solid #8a6d3e;background:#fff6e0;cursor:pointer}
#jvItd{position:fixed;inset:0;z-index:9000;background:rgba(20,14,8,.5);display:flex;align-items:center;justify-content:center}
#jvItd .dw{width:min(420px,92vw);max-height:90vh;overflow:auto;background:linear-gradient(#f8efda,#ecdcb8);border:2px solid #6b4a22;border-radius:12px;padding:12px 14px;color:#2b1d0e;box-shadow:0 6px 24px #000a}
#jvItd .dh{display:flex;gap:10px;align-items:center}#jvItd .dh b{font-size:17px}#jvItd .dg{font-size:12px;color:#6b5636}
#jvItd ul{margin:8px 0;padding-left:20px;font-size:15px;line-height:1.5}#jvItd .dd{font-size:13px;color:#4a3a24;margin:4px 0}#jvItd .db{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px}
#jvItd.leg .dw{border-color:#c99a2e;box-shadow:0 0 18px #e8b84a}
`;document.head.appendChild(s);}
function infoHTML(x){const t=IT[x.id];const L2=fxText(x).split(' · ').filter(Boolean);const grade=x.q===3?'전설':QN[x.q]||'보통';
 return `<div class="dh">${icon(x,1)}<div><b>${nm(x)}</b><div class="dg">${grade} · ${SLOTN[t.slot]}${t.price&&!t.leg?` · 값 ${J().NY(priceOf(x))}`:''}</div></div></div>
 <ul>${L2.length?L2.map(v=>`<li>${v}</li>`).join(''):'<li>능력치 변화 없음</li>'}</ul>${t.desc?`<p class="dd">${t.desc}</p>`:''}${x.u?`<p class="dd">📍 ${where(x)}</p>`:''}`;}
let ictx=null;
function showInfo(x,ctx){css();css2();ictx=ctx||{};let d=document.getElementById('jvItd');if(!d){d=document.createElement('div');d.id='jvItd';document.body.appendChild(d);
  d.addEventListener('click',e=>{e.stopPropagation();if(e.target===d)return hideInfo();const b=e.target.closest('[data-id]');if(!b)return;const k=b.dataset.id,c=ictx||{};hideInfo();
   if(k==='off'&&c.u){const lk=lockWhy();if(lk)return J().toast('🔒 '+lk,2400);unequip(c.u);}else if(k==='chg'&&c.w){if(box&&box.style.display==='flex'){pw=c.w;pick=[c.w,c.sl];tab='ppl';}else{pick=[c.w,c.sl];open('ppl',S().inPort!=null?J().PORTS[S().inPort]:null,c.back,c.w);pick=[c.w,c.sl];}}
   if(box&&box.style.display==='flex')draw();else if(c.redraw)c.redraw();});}
 d.className=x.q===3?'leg':'';const worn=ctx&&ctx.w&&x.on&&x.on.w===ctx.w;
 d.innerHTML=`<div class="dw">${infoHTML(x)}<div class="db">${worn?`<button class="btn sm" data-id="off">빼기</button><button class="btn sm" data-id="chg">바꾸기</button>`:''}<button class="btn sm main" data-id="x">닫기</button></div></div>`;d.style.display='flex';try{J().sfx&&J().sfx('ui_click',.4);}catch(e){}}
function hideInfo(){const d=document.getElementById('jvItd');if(d)d.style.display='none';}
document.addEventListener('click',e=>{const b=e.target.closest('[data-islot],[data-iinfo]');if(!b||!S())return;e.stopPropagation();e.preventDefault();
 if(b.dataset.iinfo){const [u,id,q]=b.dataset.iinfo.split(':');const x=+u?st().bag.find(v=>v.u===+u):{id,q:+q,u:0};if(x&&IT[x.id])showInfo(x,{});return;}
 const [w,sl]=b.dataset.islot.split(':');const x=eqOf(w)[sl];const inItm=!!b.closest('#jvItm');
 const redraw=()=>{try{const q=document.querySelector('[data-ct="eq"]');if(q)q.click();}catch(z){}};
 // v0.35.17: 칸을 누르면 장비 창(빈 칸 = 장착, 찬 칸 = 교체·해제)
 openInv(w,sl,inItm?(()=>{if(box&&box.style.display==='flex')draw();}):redraw);},true);
let pick=null;
function shipHTML(){const fl=fleetKeys(),SH=J().SHIP;let h='';
 fl.forEach((f,i)=>{h+=`<div class="pc" style="margin:6px 0"><h4><img src="${A0}ships/jv_ship_${f.id}_top.webp" style="border-radius:4px;object-fit:contain;background:#d9e6ee" onerror="this.style.visibility='hidden'">${i+1}번 배 ${SH[f.id].ko}</h4>${shipGearHTML(i)}</div>`;});
 const cr=carried();if(cr.length)h+=`<div class="pc"><h4>🎒 소지 효과 (함대 모두)</h4>${cr.map(x=>`<div class="sl">${icon(x)}<span class="nm">${IT[x.id].ko} — ${IT[x.id].desc}</span></div>`).join('')}</div>`;
 return h;}
function shopHTML(p){const s=S();const yard=J().yardGrade?J().yardGrade(p):1;let h=`<p class="capt">${p.ko} 가게 · 물건은 달마다 바뀌어요 · 사면 그달엔 다시 안 들어와요 · 팔 때는 값의 절반</p>`;
 const sec=(title,L2)=>{h+=`<h4 style="margin:8px 0 2px">${title}</h4>`;if(!L2.length){h+='<small class="capt">없어요</small>';return;}
  const actions=(o,t,pr)=>soldOut(p,o.id,o.q)?'<span class="tag">다 팔림</span>':(t.slot==='carry'||LOCAL_KIT[o.id])&&ownsKit(o.id)?'<span class="tag">이미 있음</span>':`<button class="btn sm main${s.gold<pr?' dis':''}" data-ibuy="${o.id}:${o.q}">사기 ${J().NY(pr)}</button>`;
  if(!window.JVSHOPGRID?.render){for(const o of L2){const x={id:o.id,q:o.q,u:0};h+=row(x,actions(o,IT[o.id],priceOf(x)),false);}return;}
  const entries=L2.map(o=>{const x={id:o.id,q:o.q,u:0},t=IT[o.id],pr=priceOf(x),act=actions(o,t,pr);return {key:'gear:'+o.id+':'+o.q,name:nm(x),sort:{grade:x.q,price:pr,type:SLOTN[t.slot]},icon:icon(x,1),hover:`<small>${SLOTN[t.slot]} · ${J().NY(pr)}</small>`,detail:infoHTML(x)+`<div class="db">${act}</div>`};});
  h+=JVSHOPGRID.render(entries,{label:title,theme:'gear'});
 };
 sec('🧍 인물 장비·🎒 소지품',shopList(p,false));
 if(yard>0)sec(`⚓ 배 장비 (조선소 ${yard}등급)`,shopList(p,true));else h+='<p class="capt">⚓ 배 장비는 조선소가 있는 항구에서 팔아요.</p>';
 return h;}
function click(e){if(e.target===box)return close();const b=e.target.closest('[data-it],[data-isel],[data-ion],[data-ioff],[data-isell],[data-ibuy],[data-ipick]');if(!b)return;const d=b.dataset;
 if((d.ion||d.ioff||d.isel||d.isell)&&lockWhy())return J().toast('🔒 '+lockWhy(),2400);
 if(d.it){if(d.it==='x')return close();tab=d.it;sel=null;pick=null;J().sfx&&J().sfx('ui_page',.5);}
 else if(d.isel!=null)sel=+d.isel||null;
 else if(d.ion){const [u,tg]=d.ion.split(':');equip(+u,tg);sel=null;pick=null;}
 else if(d.ioff)unequip(+d.ioff);
 else if(d.isell)sell(+d.isell);
 else if(d.ibuy){const [id,q]=d.ibuy.split(':');buy(port,id,+q);}
 else if(d.ipick){const [w,sl]=d.ipick.split(':');pw=w;pick=(pick&&pick[0]===w&&pick[1]===sl)?null:[w,sl];}
 draw(!d.it);}
// 항구 「항구」 탭 카드 · 인물 창 칸
function portCard(p){const n=shopList(p,false).length;return `<div class="pcard"><button class="btn main sm" data-items="shop" style="float:right">🏪 가게 · 🎒 장비</button><button class="btn sm" data-items="legend" style="float:right;margin-right:4px">🏺 전설 보구</button><b>🏪 ${p.ko} 가게</b> <small>무기·갑옷·도구·장신구 ${n}가지${(J().yardGrade&&J().yardGrade(p))?' · 배 장비':''}</small></div>`;}
function charHTML(w){css();css2();return `<div class="csec"><span>🎒 장비</span> <small>칸을 누르면 능력치·효과가 보여요 · 보너스는 1대1·백병전·직책 점수에 들어가요</small></div>${bodyHTML(w)}<p style="font-size:13px;margin:4px 0"><button class="btn sm main" data-invw="${w}">🎒 장비·인벤토리</button></p>`;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-invw]');if(!b||!S())return;e.stopPropagation();openInv(b.dataset.invw,null,()=>{try{const q=document.querySelector('[data-ct="eq"]');if(q&&q.closest('#charw.on'))q.click();}catch(x){}});},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-items]');if(!b||!S())return;e.stopPropagation();const t=b.dataset.items;const s=S();const p=s.inPort!=null?J().PORTS[s.inPort]:null;
 const inChar=!!b.closest('#charw');open(t,p,()=>{try{if(inChar){const q=document.querySelector('[data-ct="eq"]');if(q)q.click();}else if(s.inPort!=null&&J().curTab)J().portUI(J().curTab);}catch(x){}},b.dataset.iw);},true);
// ---------- v0.35.17 J 12-20: 장비 창(.jv-inv, 시온 시안 구조) — 칸 고르기 → 맞는 물건 → 지금→바뀐 능력치 → 장착·교체·해제 ----------
// 기존 JVITEM 상태(st().bag, x.on)와 equip/unequip만 씀. 시안의 샘플 수치·계산은 쓰지 않음.
const SL4=['weapon','armor','tool','acc'];
function jo(w,a,b){const c=w.charCodeAt(w.length-1);return w+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b);}
function fiKo(fi){return fi===0?'기함':(fi+1)+'번 배';}
function lockWhy(){if(window.JVNAV&&JVNAV.B&&!JVNAV.B.over)return '해전 중에는 장비를 바꿀 수 없어요. 해전이 끝난 뒤 바꿔 주세요';if(window.JVDUEL&&JVDUEL.D&&!JVDUEL.D.result)return '1대1 중에는 장비를 바꿀 수 없어요. 1대1이 끝난 뒤 바꿔 주세요';return '';}
function effSt(w){return window.JVSTAT?JVSTAT.st(w):stB(w).map(v=>60+v);}
// 잠깐 끼운 셈 치고 계산한 뒤 원래대로 (저장·ver 안 바뀜)
function sim(ch,fn){const old=ch.map(([x])=>x.on);try{ch.forEach(([x,on])=>{x.on=on;});return fn();}finally{ch.forEach(([x],i)=>{x.on=old[i];});}}
function gradeKo(w){const g=window.JVCOMP&&JVCOMP.grade?JVCOMP.grade(w):'E';return w==='hero'?'주인공':g==='L'?'전설':g==='N'?'노멀':'에픽';}
let IV=null; // {w,sl,sel,msg,back}
function invCss(){if(document.getElementById('jvInvCss'))return;const s=document.createElement('style');s.id='jvInvCss';s.textContent=`
#jvInv{position:fixed;inset:0;z-index:9100;background:rgba(10,18,16,.6);display:flex;align-items:center;justify-content:center}
.jv-inv{--ink:#152624;--gold:#d9b67b;--paper:#f1e5cd;--text:#2f3028;--soft:#f8efdd;--muted:#625744;--line:#b8a380;color:#2f3028;font-size:15px;line-height:1.45}
#jvInv .jv-inv{width:min(1100px,96vw);max-height:94vh;overflow:auto;border:1px solid #806746;box-shadow:0 20px 65px #0007;background:var(--ink)}
.jv-inv .mast{padding:12px 18px;border-bottom:1px solid #816646;background:radial-gradient(ellipse at 90% 20%,#38554b,transparent 56%),var(--ink);color:var(--paper);display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.jv-inv .mast img{width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:center 15%;border:2px solid var(--gold)}
.jv-inv .mast h2{margin:0;font:800 22px 'Nanum Myeongjo','Batang',serif}.jv-inv .eyebrow{font-size:11px;font-weight:800;letter-spacing:.15em;color:var(--gold)}.jv-inv .mast .sp{flex:1}
.jv-inv .ppl{display:flex;gap:4px;flex-wrap:nowrap;width:100%;overflow-x:auto;padding-bottom:3px}.jv-inv .ppl button{white-space:nowrap;flex:none}.jv-inv .eligible{max-height:min(365px,44vh);overflow:auto;overscroll-behavior:contain;padding:3px}.jv-inv .ppl button{border:1px solid #806746;background:#203532;color:var(--paper);padding:2px 8px;min-height:34px;border-radius:5px;font:inherit;font-size:13px;cursor:pointer}.jv-inv .ppl button.on{background:var(--gold);color:#2b1d0e}
.jv-inv .sheet{padding:12px;display:grid;grid-template-columns:minmax(220px,.9fr) minmax(250px,1.1fr) minmax(210px,.9fr);gap:10px;background:#d7c6a3}
.jv-inv .pane{background:var(--paper);padding:10px;border:1px solid #ae956c;min-width:0}.jv-inv .pane h3{margin:0 0 6px;font:800 18px 'Nanum Myeongjo','Batang',serif}.jv-inv .kicker{font-size:11px;color:var(--muted);font-weight:700}
.jv-inv .slot,.jv-inv .item{width:100%;min-height:54px;display:flex;align-items:center;gap:8px;text-align:left;border:1px solid var(--line);background:var(--soft);color:var(--text);padding:5px 7px;margin:0 0 5px;font:inherit;cursor:pointer;border-radius:4px}
.jv-inv .slot>span:nth-child(2),.jv-inv .item>span:nth-child(2){flex:1;min-width:0}.jv-inv .slot small,.jv-inv .item small{display:block;font-size:12px;color:var(--muted)}
.jv-inv .slot[aria-pressed=true],.jv-inv .item[aria-pressed=true]{outline:2px solid #735224;outline-offset:-2px;background:#f5dbab}.jv-inv .item:disabled{opacity:.6;cursor:default}
.jv-inv .side{font-size:12px;font-weight:700;color:#274a40;white-space:nowrap}.jv-inv .iic{display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:8px;background-color:#e8dcc0;border:1px solid #a88d5c;background-repeat:no-repeat}
.jv-inv .iic.leg,.jv-inv .iic.q2{border:2px solid #c99a2e;box-shadow:0 0 6px #e8b84a}.jv-inv .iic.q1{border:2px solid #4f7fb0}
.jv-inv .cmp div{display:flex;justify-content:space-between;gap:6px;border-bottom:1px solid var(--line);padding:5px 0}.jv-inv .pos{color:#1f614c;font-weight:800}.jv-inv .neg{color:#8a3531;font-weight:800}
.jv-inv .act{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.jv-inv .b{border:1px solid #856d4b;background:#faf0dd;color:#34281d;padding:6px 12px;min-height:44px;font:inherit;cursor:pointer;border-radius:4px}.jv-inv .b.pri{background:#274a40;color:#fff5df;border-color:#183c32;font-weight:800}.jv-inv .b:disabled{opacity:.5;cursor:default}
.jv-inv .lock{color:#8a3531;font-size:13px;margin:6px 0}.jv-inv .fleet{padding:10px 14px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;color:var(--paper)}.jv-inv .status{padding:0 14px 12px;color:#e0d5bd;font-size:13px;min-height:18px}
.jv-inv.sgear{background:var(--paper);border:1px solid #ae956c;padding:8px;margin:6px 10px 10px}.jv-inv.sgear .sgh{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:4px}
.tierb{display:inline-block;font-size:12px;font-weight:800;padding:0 6px;margin-left:4px;border-radius:4px;background:#274a40;color:#fff5df;vertical-align:middle}
@media(max-width:885px){.jv-inv .sheet{grid-template-columns:1fr 1fr}.jv-inv .compare{grid-column:1/-1}}
@media(max-width:560px){.jv-inv .sheet{grid-template-columns:1fr;padding:6px;gap:6px}.jv-inv .mast h2{font-size:18px}}
`;document.head.appendChild(s);}
function ivCmp(w,cur,sel){// 지금 → 고른 것 끼운 뒤 (실제 계산 경로 JVSTAT.st·skB)
 const b0=effSt(w),k0=skB(w);const [b1,k1]=sim(cur?[[cur,null],[sel,{w,s:IV.sl}]]:[[sel,{w,s:IV.sl}]],()=>[effSt(w),skB(w)]);
 const rows=[];b0.forEach((v,i)=>{if(b1[i]!==v)rows.push([ST[i],v,b1[i]]);});const ks=new Set(Object.keys(k0).concat(Object.keys(k1)));for(const k of ks){const a=k0[k]||0,c=k1[k]||0;if(a!==c)rows.push([SKN[k]+' 숙련',a,c]);}
 return rows;}
function ivHTML(){const w=IV.w,e=eqOf(w),cur=e[IV.sl];const L=st().bag.filter(x=>IT[x.id].slot===IV.sl&&x!==cur).sort((a,b)=>(!!a.on)-(!!b.on)||(b.q===3)-(a.q===3)||b.q-a.q||a.u-b.u);
 const sel=L.find(x=>x.u===IV.sel)||null;const lk=lockWhy(),currentLocked=slotLocked('people',w,IV.sl),sourceLocked=lockedItem(sel);const pid=w==='hero'?S().hero:w,person=window.JVCOMP?.C?.[pid],face=window.JVRC?.srcOf?.(person,pid)||`${A0}portraits/jv_pt_${pid}.webp`,faceAttr=window.JVRC?.portraitAttrs?.(person,pid)||'';
 let h=`<div class="jv-inv"><header class="mast"><img src="${face}" ${faceAttr} alt="" onerror="this.style.visibility='hidden'"><div><div class="eyebrow">${gradeKo(w)} · ${window.JVPOST?JVPOST.roleOf(w):''}</div><h2>${nameOf(w)}의 장비</h2></div><span class="sp"></span><button class="b" data-ivx="1">✕ 닫기</button>
 <div class="ppl">${party().map(p=>`<button class="${p===w?'on':''}" data-ivw="${p}">${nameOf(p).split(' ')[0]}</button>`).join('')}</div></header><div class="sheet">`;
 h+=`<section class="pane"><div class="kicker">장비 칸</div><h3>${nameOf(w).split(' ')[0]}</h3><div class="jvbody invFigure">${bodyFigure(e,w,IV.sl)}</div>${SL4.map(sl=>{const x=e[sl];return `<div class="gear-slot-row"><button class="slot" data-ivslot="${sl}" aria-pressed="${IV.sl===sl}">${x?icon(x):`<span class="iic e" style="width:34px;height:34px">${SLOTI[sl]}</span>`}<span><small>${SLOTN[sl]}</small><b>${x?nm(x):'빈 칸'}</b>${x?`<small>${fxText(x)}</small>`:''}</span><span class="side">${x?'교체 / 해제':'장착'}</span></button>${lockBtn('people',w,sl)}</div>`;}).join('')}<p class="kicker">해제하거나 바꾼 장비는 창고(공용 보관함)로 돌아가요. 자물쇠를 닫으면 빈 칸도 자동장착에서 제외돼요.</p></section>`;
 h+=`<section class="pane"><div class="kicker">장착 후보</div><h3>${SLOTN[IV.sl]} 고르기</h3><p class="kicker">이 칸에 맞는 장비 ${L.length}개 · 다른 동료의 장비도 옮길 수 있어요</p><div class="eligible" tabindex="0" aria-label="장비 후보 목록">${L.map(x=>`<button class="item"${window.JVLISTSORT?.attrs({name:nm(x),grade:x.q})||''} data-ivitem="${x.u}" aria-pressed="${sel===x}">${icon(x)}<span><b>${nm(x)}</b> <small>${x.q===3?'전설':QN[x.q]}${x.on?.w?' · '+nameOf(x.on.w)+' 장착 중':''}${lockedItem(x)?' · 🔒 잠금':''}</small><small>${fxText(x)||'능력치 변화 없음'}</small></span></button>`).join('')||`<p>가진 ${SLOTN[IV.sl]}이(가) 없어요. 항구 가게에서 사거나 보상으로 얻어요.</p>`}</div></section>`;
 h+=`<section class="pane compare"><div class="kicker">끼우기 전에 미리 보기</div><h3>능력치 비교</h3><p class="kicker">${cur?nm(cur):'빈 칸'}${sel?' → '+nm(sel):' · 가운데에서 장비를 고르세요'}</p>`;
 if(sel?.on?.w)h+=`<p class="kicker">이 장비는 ${nameOf(sel.on.w)}에게서 가져와요.${cur?' 지금 장비는 창고로 돌아가요.':''}</p>`;
 if(sel){const rows=ivCmp(w,cur,sel);h+=`<div class="cmp">${rows.map(([k,a,b])=>`<div><b>${k}</b><span>${a} → <b>${b}</b> <span class="${b>a?'pos':b<a?'neg':''}">${b>a?'+':''}${b-a}</span></span></div>`).join('')||'<div><span>숫자로 바뀌는 능력치는 없어요 (특수 효과만)</span></div>'}</div>`;}
 h+=lk?`<p class="lock">🔒 ${lk}</p>`:currentLocked?'<p class="lock">🔒 이 칸은 잠겨 있어요. 먼저 자물쇠를 여세요.</p>':sourceLocked?'<p class="lock">🔒 원래 장비 칸의 자물쇠를 먼저 여세요.</p>':'';
 h+=`<div class="act">${sel?`<button class="b pri" data-ivdo="eq" ${lk||currentLocked||sourceLocked?'disabled':''}>${sel.on?'옮겨 장착':cur?'교체':'장착'}</button>`:''}${cur?`<button class="b" data-ivdo="off" ${lk||currentLocked?'disabled':''}>해제</button>`:''}</div></section></div>`;
 h+=`<section class="fleet"><b>빈 칸 자동장착</b> <span class="kicker" style="color:#e0d5bd">대상 장수 등급:</span><button class="b" data-ivauto="L" ${lk?'disabled':''}>전설만</button><button class="b" data-ivauto="E" ${lk?'disabled':''}>에픽만</button><button class="b" data-ivauto="LE" ${lk?'disabled':''}>전설 + 에픽</button><span style="width:10px"></span><button class="b" data-ivauto="ship" ${lk?'disabled':''}>⚓ 배 빈 칸 자동장착</button><small style="color:#e0d5bd">이미 낀 장비와 잠긴 칸은 그대로 두고, 아무도 안 쓰는 장비만 열린 빈 칸에 넣어요. 장수 등급 기준이고 장비 등급으로 거르지 않아요 (주인공은 에픽에 들어가요).</small></section>`;
 return h+`<p class="status" role="status" aria-live="polite">${IV.msg||''}</p></div>`;}
function ivDraw(){let d=document.getElementById('jvInv');if(!d){invCss();css2();d=document.createElement('div');d.id='jvInv';document.body.appendChild(d);d.addEventListener('click',ivClick);}const old=d.style.display==='none'?null:d.querySelector('.jv-inv'),y=old?.scrollTop||0,l=old?.querySelector('.eligible')?.scrollTop||0,x=old?.querySelector('.ppl')?.scrollLeft||0;
 const leave=old?.dataset.slot===IV.sl;
 d.innerHTML=ivHTML();d.style.display='flex';
 const view=d.querySelector('.jv-inv');view.dataset.slot=IV.sl;view.scrollTop=y;
 const list=view.querySelector('.eligible');if(list&&leave)list.scrollTop=l;
 const people=view.querySelector('.ppl');if(people)people.scrollLeft=x;
}
function openInv(w,sl,back){norm();if(!party().includes(w))w='hero';const e=eqOf(w);IV={w,sl:sl||SL4.find(s=>!e[s])||'weapon',sel:null,msg:'',back:back||null};ivDraw();try{J().sfx&&J().sfx('ui_page',.5);}catch(x){}}
function closeInv(){const d=document.getElementById('jvInv');if(d)d.style.display='none';const b=IV&&IV.back;IV=null;if(b)try{b();}catch(x){}}
function ivClick(e){e.stopPropagation();const d=document.getElementById('jvInv');if(e.target===d)return closeInv();const b=e.target.closest('[data-ivx],[data-ivw],[data-ivslot],[data-ivitem],[data-ivdo],[data-ivauto]');if(!b||b.disabled||!IV)return;const t=b.dataset;
 if(t.ivx)return closeInv();
 if(t.ivw){IV.w=t.ivw;IV.sel=null;IV.msg='';}
 else if(t.ivslot){IV.sl=t.ivslot;IV.sel=null;}
 else if(t.ivitem){IV.sel=+t.ivitem;}
 else if(t.ivdo){const lk=lockWhy();if(lk)IV.msg='🔒 '+lk;else{const w=IV.w,cur=eqOf(w)[IV.sl];
   if(t.ivdo==='off'){if(cur&&unequip(cur.u))IV.msg=`${nm(cur)} 해제 · 창고로 돌아갔어요`;}
   else{const x=st().bag.find(v=>v.u===IV.sel);
    if(!x)IV.msg='그 장비가 없어요';else if(IT[x.id]?.slot!==IV.sl)IV.msg='이 칸에 맞지 않는 장비예요';else if(!party().includes(w))IV.msg='지금 일행이 아니에요';
    else{const from=x.on?.w&&nameOf(x.on.w);
     if(equip(x.u,w))IV.msg=`${nm(x)} ${from?from+'에게서 옮겨 장착':cur?'교체':'장착'}${cur?` · ${jo(nm(cur),'은','는')} 창고로`:''}`;
     else IV.msg='그 장비를 지금 끼울 수 없어요';}}
   IV.sel=null;try{J().FS&&J().FS();}catch(z){}}}
 else if(t.ivauto){const lk=lockWhy();if(lk)IV.msg='🔒 '+lk;else if(t.ivauto==='ship'){const r=autoShips();IV.msg=r.length?'⚓ '+r.map(([fi,x])=>`${fiKo(fi)} ${J().SHIP[fleetKeys()[fi].id].ko}: ${nm(x)}`).join(' · '):'⚓ 넣을 배 장비가 없거나 빈 칸이 없어요 (바뀐 것 없음)';}
  else{const r=autoPeople(t.ivauto);IV.msg=r.length?'🧍 '+r.map(([w,x])=>`${nameOf(w).split(' ')[0]}: ${SLOTN[IT[x.id].slot]} ${nm(x)}`).join(' · '):'🧍 바뀐 것 없음 — 빈 칸에 맞는 안 쓰는 장비가 없어요';}}
 ivDraw();}
// 자동장착 — 장수 등급(전설 L·에픽 E, 주인공은 E) 기준. 빈 칸만, 아무도 안 쓰는 장비만. 순서·동점 처리 고정이라 다시 눌러도 바뀌지 않음
const ROLESK={'항해사':'nav','측량사':'sur','관측수':'sur','포수':'gun','갑판장':'mel','교역상':'trd','외교관':'dip','목수':'rep','선의':'med','의원':'med','군사':'mel','선장':'nav'};
function fit(w,x){const t=IT[x.id],s=effSt(w);let v=1;for(const i in t.st)v+=t.st[i]*(1+s[i]/100);
 const r1=window.JVPOST?JVPOST.baseRole(w).replace('기함 ',''):'',r2=w==='hero'?'선장':((window.JVCOMP&&JVCOMP.C[w])||{}).role||'';const rk=ROLESK[r1]||ROLESK[r2];
 for(const k in t.sk)v+=t.sk[k]*(k===rk?2:1);if(x.q&&x.q<3)v+=x.q*2;if(t.fx.mel)v+=t.fx.mel*20;if(t.fx.pre)v+=t.fx.pre*50;if(t.fx.ctr)v+=5;if(x.q===3)v+=3;for(const k in t.fx)if(FXN[k])v+=Math.abs(t.fx[k])*40;return v;}
function autoPeople(mode){if(lockWhy())return [];norm();const G=w=>window.JVCOMP&&JVCOMP.grade?JVCOMP.grade(w):'E';const sum=w=>effSt(w).reduce((a,b)=>a+b,0);
 const grp=g=>party().filter(w=>G(w)===g).sort((a,b)=>sum(b)-sum(a)||nameOf(a).localeCompare(nameOf(b),'ko'));
 const tg=mode==='L'?grp('L'):mode==='E'?grp('E'):grp('L').concat(grp('E'));const out=[];
 for(const w of tg){const e=eqOf(w);for(const sl of SL4){if(e[sl]||slotLocked('people',w,sl))continue;const c=st().bag.filter(x=>!x.on&&IT[x.id].slot===sl);if(!c.length)continue;c.sort((a,b)=>fit(w,b)-fit(w,a)||b.q-a.q||a.u-b.u);const x=c[0];x.on={w,s:sl};out.push([w,x]);}}
 if(out.length){ver++;norm();J().autosave();}return out;}
const RW={'군':{rng:1.5,acc:1.5,rel:1.5,hull:1.3},'상':{cap:1.6,sup:1.3,crew:1.1},'탐':{spd:1.6,sup:1.2},'균':{}};
function gainShip(fi,x){const f=fleetKeys()[fi],t=IT[x.id];const b=shipFx(fi).fx;const a=sim([[x,{k:f.k}]],()=>shipFx(fi).fx);const W=RW[J().SHIP[f.id].role]||{};let g=0;
 for(const k in FXN){const d=(a[k]-b[k])/Math.abs(CAP[k]);g+=(k==='sup'?-d:d)*(W[k]||1);}
 if(!onShip(fi,x.id)){for(const k in t.fx)if(!FXN[k])g+=.3;if(x.id==='crowsnest'&&fi===0)g+=.5;}return g;}
function autoShips(){if(lockWhy())return [];norm();const fl=fleetKeys(),out=[];const free=fi=>firstUnlockedShipSlot(fl[fi]);
 const items=()=>st().bag.filter(x=>!x.on&&IT[x.id].slot==='ship').sort((a,b)=>IT[b.id].price-IT[a.id].price||a.u-b.u);
 // 1) 기함의 맞는 빈 칸부터
 while(fl[0]&&free(0)>=0){let best=null,bg=0;for(const x of items()){if(canShip(IT[x.id],0))continue;const g=gainShip(0,x);if(g>bg+1e-9){bg=g;best=x;}}if(!best)break;best.on={k:fl[0].k,s:free(0)};out.push([0,best]);}
 // 2) 남은 물건마다 실제 이득(효과×배 역할)이 가장 큰 배로 (같으면 앞 번호 배)
 for(const x of items()){let bf=-1,bg=0;for(let fi=1;fi<fl.length;fi++){if(free(fi)<0||canShip(IT[x.id],fi))continue;const g=gainShip(fi,x);if(g>bg+1e-9){bg=g;bf=fi;}}if(bf>0){x.on={k:fl[bf].k,s:free(bf)};out.push([bf,x]);}}
 if(out.length){ver++;norm();J().autosave();}return out;}
// 배 정보: 아이콘 칸과 별도 작은 장비 선택 창. 장비를 옮기는 기존 창은 그대로 유지.
let SG=null, sgHold=null, sgSuppressed=0;
function fxDiff(fi,ch){const b=shipFx(fi).fx,a=sim(ch,()=>shipFx(fi).fx);const r=[];for(const k in FXN){if(Math.abs(a[k]-b[k])<1e-9)continue;const f=v=>k==='rng'?'+'+v+'칸':pct(v||0).replace('−0%','0%');r.push(`${FXN[k]} ${b[k]?f(b[k]):'0'} → <b>${a[k]?f(a[k]):'0'}</b>`);}return r.join(' · ');}
function sgCss(){if(document.getElementById('jvSgCss'))return;const s=document.createElement('style');s.id='jvSgCss';s.textContent=`
.jv-inv.sgear{margin:6px 0;padding:8px;min-width:0}.sgear .sggrid,#jvSg .sggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:5px}.sgear .sgtile,#jvSg .sgtile{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:60px;min-width:0;gap:2px;color:var(--text);background:#fcf2dd;border:1px solid #b8a380;border-radius:6px;padding:4px 2px;font:inherit;cursor:pointer;touch-action:manipulation}.sgtile small{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:10px;color:#514432}.sgtile:focus-visible,.sgtile:hover{outline:2px solid #987238;outline-offset:-2px}.sgtile.empty{border-style:dashed;background:#e7d8bd}.sgtile.empty .iic{opacity:.65}.sgtile:disabled{opacity:.55;cursor:default}.sgear .sgsum{margin-top:5px;display:block;font-size:11px;color:#675439}
#jvSg{position:fixed;inset:0;z-index:9200;background:#17130c55;display:flex;align-items:center;justify-content:center;overscroll-behavior:contain}#jvSg .sgbox{width:min(460px,92vw);max-height:88dvh;overflow:auto;padding:10px 12px;background:#f1e5cd url(${A0}ui/jv_ui_panel.webp) center/100% 100%;border:2px solid #866940;border-radius:10px;box-shadow:0 8px 30px #0008;box-sizing:border-box}#jvSg .sghead{display:flex;gap:6px;align-items:center;margin-bottom:8px}#jvSg .sghead b{flex:1}#jvSg .sgico{border:1px solid #9e835b;border-radius:5px;color:#3b2914;background:#f8edda;min-width:36px;min-height:36px;font-size:19px;cursor:pointer}
#jvSgTip{position:fixed;z-index:9400;width:min(300px,90vw);box-sizing:border-box;max-height:85dvh;overflow:auto;color:#fff1d7;background:#23362f;border:1px solid #bd9e65;border-radius:7px;padding:9px 12px;font:13px/1.45 sans-serif;box-shadow:0 5px 20px #0007;pointer-events:none}#jvSgTip b{color:#f6d48a}#jvSgTip .sgtipclose{display:none}#jvSgTip.held{pointer-events:auto;touch-action:pan-y}#jvSgTip.held .sgtipclose{display:block;margin:4px 0 0 auto;border:1px solid #bc9d64;padding:5px 12px;border-radius:4px;background:#efe3c9;color:#392a1a}
@media(max-width:650px){.sgear .sggrid,#jvSg .sggrid{grid-template-columns:repeat(auto-fill,minmax(60px,1fr))}.sgear .sgtile,#jvSg .sgtile{min-height:54px}}
`;document.head.appendChild(s);}
function shipGearHTML(fi){invCss();sgCss();const fl=fleetKeys(),f=fl[fi];if(!f)return '';const sh=J().SHIP[f.id];const on=shipSlots(f);const n=on.length;const lk=lockWhy();
 let h=`<div class="jv-inv sgear" data-sgfi="${fi}" data-sgkey="${f.k}"><div class="sgh"><b>⚓ 배 장비</b> <small>${on.filter(Boolean).length}/${n}칸 · ${fi===0?'기함':(fi+1)+'번 배'}</small></div><div class="sggrid">`;
 for(let i=0;i<n;i++){const x=on[i],lab=x?nm(x):'빈 칸';
 h+=`<div class="gear-ship-slot"><button type="button" class="sgtile ${x?'':'empty'}" data-sgpick="${fi}:${i}" data-sginfo="${x?x.u:0}" aria-label="${i+1}번 장비 칸: ${lab}" ${lk?'disabled':''}>${x?icon(x,1):'<span class="iic e" style="width:44px;height:44px;font-size:24px">＋</span>'}<small>${lab}</small></button>${lockBtn('ships',f.k,i)}</div>`;}
 const {fx,raw}=shipFx(fi);const parts=Object.keys(FXN).filter(k=>raw[k]).map(k=>`${FXN[k]} ${k==='rng'?'+'+fx[k]+'칸':pct(fx[k])}`);
 return h+`</div>${lk?`<p class="lock">🔒 ${lk}</p>`:''}<small class="sgsum">이 배 합계: ${parts.length?parts.join(' · '):'없음'}</small><small class="gear-lock-hint">🔒 잠긴 칸은 자동장착에서 제외돼요. 직접 바꾸려면 먼저 열어 주세요.</small></div>`;}
function sgRedraw(fi){for(const c of document.querySelectorAll(`.jv-inv.sgear[data-sgfi="${fi}"]`))c.outerHTML=shipGearHTML(fi);}
function sgClose(){const d=document.getElementById('jvSg');if(d)d.remove();SG=null;sgTipHide();}
function sgOpen(fi,i){const f=fleetKeys()[fi];if(!f||lockWhy())return;const x=shipSlots(f)[i],locked=slotLocked('ships',f.k,i);SG={fi,k:f.k,ou:x?.u||0,slot:i};
 const L=st().bag.filter(y=>!y.on&&IT[y.id].slot==='ship'&&!canShip(IT[y.id],fi)).sort((a,b)=>IT[b.id].price-IT[a.id].price||a.u-b.u);
 let d=document.getElementById('jvSg');if(!d){d=document.createElement('div');d.id='jvSg';d.className='jv-inv';document.body.appendChild(d);}
 d.innerHTML=`<div class="sgbox" role="dialog" aria-label="배 장비 선택"><div class="sghead"><b>${i+1}번 칸 · ${x?nm(x):'빈 칸'}</b>${lockBtn('ships',f.k,i)}${x?`<button type="button" class="sgico" data-sgoff="1" aria-label="장비 해제" title="장비 해제" ${locked?'disabled':''}>↧</button>`:''}<button type="button" class="sgico" data-sgclose="1" aria-label="닫기">×</button></div><small class="kicker">${locked?'🔒 잠긴 칸이에요. 자물쇠를 열면 장비를 바꿀 수 있어요.':'미장착 장비 · 선택하면 즉시 장착'}</small><div class="sggrid">${L.map(y=>`<button type="button" class="sgtile"${window.JVLISTSORT?.attrs({name:nm(y),grade:y.q,price:IT[y.id].price})||''} data-sgeq="${y.u}" data-sginfo="${y.u}" aria-label="${nm(y)}" ${locked?'disabled':''}>${icon(y,1)}<small>${nm(y)}</small></button>`).join('')||'<p class="kicker">장착 가능한 미장착 장비가 없어요.</p>'}</div></div>`;
}
function sgTipHide(){document.getElementById('jvSgTip')?.remove();}
function sgTip(b,held){sgTipHide();const x=st().bag.find(v=>v.u===+b.dataset.sginfo),d=document.createElement('div');d.id='jvSgTip';d.className=held?'held':'';
 let cmp='';if(x&&SG&&b.dataset.sgeq){const old=st().bag.find(v=>v.u===SG.ou),ch=old?[[old,null],[x,{k:SG.k}]]:[[x,{k:SG.k}]];cmp=fxDiff(SG.fi,ch);}
 d.innerHTML=x?`<b>${nm(x)}</b><div>${fxText(x)||'능력치 변화 없음'}</div><div>${IT[x.id].desc||''}</div>${cmp?`<div>장착 후: ${cmp}</div>`:''}`:'<b>빈 장비 칸</b><div>누르면 장착할 수 있는 장비가 나와요.</div>';
 if(held)d.innerHTML+='<button class="sgtipclose" type="button" data-sgtipclose="1">닫기</button>';document.body.appendChild(d);const r=b.getBoundingClientRect(),w=d.offsetWidth,h=d.offsetHeight;
 d.style.left=Math.max(4,Math.min(innerWidth-w-4,r.left+(r.width-w)/2))+'px';d.style.top=Math.max(4,r.top>=h+8?r.top-h-5:Math.min(innerHeight-h-4,r.bottom+5))+'px';}
document.addEventListener('pointerover',e=>{const b=e.target.closest('[data-sginfo]');if(b&&e.pointerType==='mouse'&&!b.contains(e.relatedTarget))sgTip(b,false);});
document.addEventListener('pointerout',e=>{const b=e.target.closest('[data-sginfo]');if(b&&e.pointerType==='mouse'&&!b.contains(e.relatedTarget)&&!document.querySelector('#jvSgTip.held'))sgTipHide();});
function sgCancelHold(){if(sgHold){if(sgHold.held)sgSuppressed=Date.now()+800;clearTimeout(sgHold.t);sgHold=null;}}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-sginfo]');if(!b){if(!e.target.closest('#jvSgTip'))sgTipHide();return;}if(e.pointerType==='mouse')return;sgCancelHold();sgHold={x:e.clientX,y:e.clientY,t:setTimeout(()=>{if(sgHold)sgHold.held=true;sgSuppressed=Date.now()+800;sgTip(b,true);},480)};});
document.addEventListener('pointermove',e=>{if(sgHold&&Math.hypot(e.clientX-sgHold.x,e.clientY-sgHold.y)>10)sgCancelHold();});
document.addEventListener('pointerup',sgCancelHold);document.addEventListener('pointercancel',sgCancelHold);
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-sginfo]'))e.preventDefault();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SG){e.stopPropagation();sgClose();}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-sgpick],[data-sgeq],[data-sgoff],[data-sgclose],[data-sgtipclose]');if(e.target.id==='jvSg'){e.stopPropagation();return sgClose();}if(!b||!S())return;e.stopPropagation();e.preventDefault();if(b.disabled)return;const d=b.dataset;
 if(d.sgtipclose)return sgTipHide();if(Date.now()<sgSuppressed&&b.hasAttribute('data-sginfo'))return;
 if(d.sgclose)return sgClose();if(d.sgpick){sgTipHide();const [fi,i]=d.sgpick.split(':').map(Number);const panel=b.closest('[data-sgfi]');if(!panel||S().fleet?.[fi]?.k!==panel.dataset.sgkey)return sgRedraw(fi);return sgOpen(fi,i);}
 if(!SG)return;const {fi,k,ou,slot}=SG,f=S().fleet?.[fi],old=st().bag.find(v=>v.u===ou);if(!f||f.k!==k||lockWhy()||slotLocked('ships',k,slot)||(ou&&old?.on?.k!==k)){sgClose();return sgRedraw(fi);}
 if(d.sgoff){if(old&&unequip(ou))J().toast(nm(old)+' 해제 · 창고로',1800);}
 else if(d.sgeq){const x=st().bag.find(v=>v.u===+d.sgeq);if(!x||x.on||IT[x.id]?.slot!=='ship'||canShip(IT[x.id],fi))return sgClose();if(!equip(x.u,fi,ou,slot))return sgClose();J().toast(nm(x)+(old?' 교체 · 이전 장비는 창고로':' 장착'),1800);}
 sgClose();try{J().FS();}catch(z){}sgRedraw(fi);},true);
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-gearlock]');if(!b||!S())return;e.preventDefault();e.stopPropagation();if(b.disabled)return;
 const [kind,id,sl]=b.dataset.gearlock.split(':'),on=!slotLocked(kind,id,sl);
 if(!setSlotLock(kind,id,sl,on))return;
 if(kind==='ships'){
  const fi=fleetKeys().findIndex(f=>f.k===id);
  if(fi>=0){sgRedraw(fi);if(SG&&SG.k===id)sgOpen(fi,SG.slot);}
 }else if(b.closest('#jvInv')&&IV)ivDraw();
 else if(b.closest('#jvItm')&&box?.style.display==='flex')draw(true);
 else {for(const x of document.querySelectorAll('[data-gearlock]'))if(x.dataset.gearlock===b.dataset.gearlock){x.setAttribute('aria-pressed',String(on));x.classList.toggle('is-locked',on);x.textContent=on?'🔒':'🔓';x.title=lockLabel(kind,id,sl)+(on?' 잠금 해제':' 잠금');x.setAttribute('aria-label',x.title);}}
 J().toast((on?'🔒 잠금: ':'잠금 해제: ')+lockLabel(kind,id,sl),1400);
},true);
try{invCss();}catch(e){}
window.JVITEM={gearUnit,icon,slotLocked,setSlotLock,shipSlots,lockedItem,shopPreview,fleetKeys,openInv,closeInv,autoPeople,autoShips,shipGearHTML,lockWhy,fit,gainShip,IT,onShip,L,give,reward,stB,skB,eqOf,shipFx,applyFS,stormRed,fatRed,affMul,fameMul,xpMul,morB,preB,melB,priceFx,tradeSrc,duelFx,open,close,portCard,charHTML,showInfo,hideInfo,bodyHTML,shopList,buy,sell,equip,unequip,norm,carried,get ver(){return ver}};
})();
