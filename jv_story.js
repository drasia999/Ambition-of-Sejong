// 「세종의 야망」 이야기 장면 v0.1 (12-16) — 배경 + 반신 좌우 + 대사 + 선택지
// 그림이 없으면: 배경은 비슷한 기존 그림, 인물은 초상화 액자, 그것도 없으면 이름만.
(function(){
"use strict";
const A='assets/';
// ---------- 인물 ----------
const CH={
 haeram:{ko:'서해람',tk:1},akane:{ko:'아마노 아카네',tk:1},lin:{ko:'린 웨이',tk:1},
 sejong:{ko:'세종'},yisunji:{ko:'이순지'},jangyeongsil:{ko:'장영실'},hwanghui:{ko:'황희'},
 haesol:{ko:'서해솔',np:1},mother:{ko:'어머니 윤씨',np:1},naegwan:{ko:'내관',np:1},pogwan:{ko:'포구 관리',np:1,tk:'pogwan'},thug:{ko:'왈패 우두머리',np:1},
 choiyeon:{ko:'최연'},madoseok:{ko:'마두석'},hyeonildo:{ko:'현일도'},
 osuzu:{ko:'오스즈',np:1},samurai:{ko:'수군 무사',pt:'n_japan_captain'},kurobe:{ko:'쿠로베 겐지로'},ouchi:{ko:'오우치 모치요'},dogen:{ko:'도겐'},oritsu:{ko:'오리츠'},ronin:{ko:'떠돌이 검객',np:1},
 wangjinghong:{ko:'왕경홍'},linmei:{ko:'린 메이',np:1},linmother:{ko:'린의 어머니',np:1},eunuch:{ko:'시박사 태감',pt:'ming_eunuch'},guard:{ko:'관헌 졸개',np:1},
 cailong:{ko:'차이 룽'},hasan:{ko:'하산'},pengxiulan:{ko:'펑 슈란'},
 escortcap:{ko:'호위 군관 강진',np:1,tk:'joseon_marine'},diogo:{ko:'디오구'},beatriz:{ko:'베아트리스'},afonso:{ko:'아폰수'},
 zainab:{ko:'자이납'},yusuf:{ko:'유수프'},vijayan:{ko:'비자얀'},
 tibbot:{ko:'티보트'},maeve:{ko:'메브'},hugh:{ko:'휴'},
 brawler:{ko:'부두 건달',np:1,pt:'n_west_boatswain'},raider:{ko:'해안 약탈꾼',np:1,pt:'n_arab_captain'}};
// ---------- 배경 (새 그림 jv_sc_<key> → 없으면 기존 그림, f = 밤·어둠 필터) ----------
const BG={
 gwansang:['town/jv_bg_court_joseon','brightness(.35) saturate(.6) hue-rotate(200deg)'],
 haeram_home:['ports/jv_port_hanyang',''],gongbang:['quarters/jv_bg_quarters_joseon',''],
 sajeongjeon:['town/jv_bg_court_joseon',''],lisbon_court:['town/jv_bg_court_lisbon',''],venice_court:['town/jv_bg_court_venice',''],london_court:['town/jv_bg_court_london',''],gwanghwamun:['ports/jv_port_hanyang','sepia(.2)'],
 gyeonggang:['ports/jv_port_hanyang','brightness(.75) sepia(.35)'],tavern_joseon:['town/jv_bg_tavern_joseon',''],
 ganghwa:['ports/jv_port_ganghwa',''],
 amano_ruin:['town/jv_bg_court_japan','brightness(.3) saturate(.4)'],akama_dock:['ports/jv_port_akamagaseki',''],
 ouchi_hall:['town/jv_bg_court_japan',''],sekibune_night:['scene/jv_bg_deck_night',''],tavern_japan:['town/jv_bg_tavern_japan',''],
 hakata:['ports/jv_port_hakata',''],
 treasure_deck:['scene/jv_bg_deck_day','sepia(.35) brightness(.85)'],spice_shop:['quarters/jv_bg_quarters_ming',''],
 shibosi:['town/jv_bg_court_ming',''],quanzhou_dock:['ports/jv_port_quanzhou',''],tavern_ming:['town/jv_bg_tavern_ming',''],
 zhangzhou:['ports/jv_port_zhangzhou',''],
deck_day:['scene/jv_bg_deck_day',''],
 tavern_europe:['town/jv_bg_tavern_europe',''],tavern_arab:['town/jv_bg_tavern_arab',''],
 lisbon:['ports/jv_port_lisbon',''],seville:['ports/jv_port_seville',''],calicut:['ports/jv_port_calicut',''],cochin:['ports/jv_port_cochin',''],
 london:['ports/jv_port_london',''],bruges:['ports/jv_port_bruges','']};
// ---------- 이야기 ----------
// 걸음: '서술' | ['인물:표정','대사'] | {title,sub} {bg} {bgm} {sfx} {cg} {cgoff} {ch:[{t,fx,r:[걸음…],end}]} {fx}
const SC={
// ===== 서해람 =====
op_haeram_1:{bg:'gwansang',bgm:'quarters',s:[
 {title:'서장',sub:'천하를 재는 자 · 세종 14년(1432) 봄, 한양'},
 '경복궁 서쪽, 짓다 만 간의대 위. 밤바람이 차다.',
 '청동 간의 옆에서 한 젊은이가 붓을 물고 북쪽 하늘을 올려다본다.',
 ['haeram','북극성이 땅에서 서른여덟 도 높이…… 하고 반. 아니, 삼분의 일 도인가.'],
 ['haeram:w','(꾸벅) ……스물. 아니, 서른여덟.'],
 ['yisunji','졸면서 재니 숫자가 그 모양이지. 정신 차려라.'],
 ['haeram:s','나, 나리! 안 졸았습니다. 잠깐 눈만 감았습니다.'],
 ['yisunji','그렇게 잰 건 장부에 못 적는다. 다시 재라.'],
 '서해람, 스물넷. 관상감에서 별의 높이를 재는 젊은 관원이다. 어릴 때부터 바다 이야기를 좋아했다.',
 '북극성이 얼마나 높이 떠 있는지 재면, 지금 있는 곳이 남북으로 어디쯤인지 알 수 있다. 오늘날 말하는 「위도」다.',
 ['yisunji','오늘 낮에 네 글을 읽었다. 「바다 위에서 북극성 높이를 재는 법」.'],
 ['haeram','……보셨습니까?'],
 ['yisunji','흔들리는 배 위에서 간의를 어찌 세우느냐. 허황하다고 써 두었다.'],
 ['haeram:w','……'],
 ['yisunji','그런데 그 글을 전하께서도 읽으셨다. 허황하다는 말은 내가 붙였고, 전하께서는 밑줄을 그으셨더구나. 세 군데나.'],
 ['haeram:s','예?!'],
 {ch:[{t:'「밑줄이 어디였습니까?」',r:[['yisunji','그건 전하께 직접 여쭤라. 곧 그럴 일이 생길 것 같으니.']]},
      {t:'「허황하다는 말은 지워 주십시오.」',fx:{flag:'yisunji_bet'},r:[['yisunji','(웃음) 바다에서 재어 오면, 내 손으로 지우마.']]},
      {t:'(말없이 다시 별을 잰다)',r:[['yisunji','……그래, 일단 재는 게 먼저지.']]}]},
 '열두 해 전, 관상감 천문관이던 아버지 서문겸은 제주에서 북극성 높이를 재러 바다로 나갔다가 풍랑 속에 사라졌다. 남은 것은 손때 묻은 지남철 하나.',
 ['haeram:w','(아버지는 그 바다 어디쯤에서 돌아오지 못하셨을까.)']]},
op_haeram_2:{bg:'haeram_home',bgm:'port_joseon',s:[
 '이튿날 아침. 마포 나루 옆 작은 기와집.',
 ['haesol','오라버니! 또 관상감에서 밤새웠지? 갓에 이슬이 맺혔어.'],
 ['haeram:s','해솔아, 소리 좀 낮춰. 밤새 별만 봤더니 머리가 멍해.'],
 '여동생 서해솔, 스물. 나루 객주의 장부를 맡아 보는 야무진 아가씨다.',
 ['haesol','어제 장영실 나리 댁에서 사람이 왔다 갔어. 오라버니한테 줄 게 있대. 무슨 쇳덩이라던데?'],
 ['mother','밥부터 먹어라. 밤새 굶었을 거 아니냐.'],
 '어머니 윤씨. 남편을 바다에서 잃은 뒤 삯바느질로 남매를 키웠다. 지금도 바다 이야기가 나오면 표정이 어두워진다.',
 ['haeram','어머니. 혹시…… 제가 먼 길을 가게 되면요.'],
 ['mother','……네 아버지도 꼭 그렇게 말을 꺼냈지.'],
 {ch:[{t:'「아버지가 하시던 일을 제가 마치고 싶어요.」',fx:{flag:'mom_bless'},r:[['mother','(바늘을 내려놓는다) 그 사람 지남철, 네가 가지고 가거라. 그리고 꼭 살아서 돌아와라.'],['haeram:w','……예. 꼭.']]},
      {t:'「아직 정해진 건 없어요. 그냥 해 본 말이에요.」',r:[['mother','거짓말할 때 귀가 빨개지는 것도 제 아비를 닮았구나.']]},
      {t:'「해솔이한테 비단 사다 줄게요.」 (웃으며 넘기기)',r:[['haesol','진짜? 붉은 비단! 명나라 거 말고, 더 먼 데 거!'],['mother','(작게 웃는다) 둘 다 똑같구나.']]}]},
 ['haesol','근데 오라버니, 진짜 어디 가?'],
 ['haeram','글쎄. 오늘 장영실 나리부터 뵙고.']]},
op_haeram_3:{bg:'gongbang',bgm:'quarters',s:[
 '궐 안 공방. 망치 소리와 쇳가루 냄새.',
 ['jangyeongsil','왔구나, 별쟁이. 이리 와서 이걸 들어 봐라.'],
 ['haeram','……무겁습니다. 간의를 반으로 접어 놓은 것 같은데요?'],
 ['jangyeongsil','접은 게 아니라 줄인 거다. 소간의. 배에 싣는 간의지. 네 허황한 글을 보고 만들었다.'],
 ['haeram:w','허황하다는 말, 나리도 들으셨습니까……'],
 ['jangyeongsil','궐 안에 소문 안 나는 게 없다. 추를 달아 배가 흔들려도 똑바로 서게 했지. 열에 일곱은 맞을 거다.'],
 ['haeram','나머지 셋은요?'],
 ['jangyeongsil','바다에서 써 보고 고칠 데를 적어 와라. 나는 배를 안 탄다. 멀미가 심해서.'],
 {ch:[{t:'「열에 열을 맞추게 고쳐 오겠습니다.」',r:[['jangyeongsil','그래. 고칠 데를 그림으로 그려 오면 내가 다시 만들어 주마.']]},
      {t:'「멀미약도 만드시지 그러셨습니까.」',fx:{flag:'seasick_joke'},r:[['jangyeongsil','(껄껄) 그런 약이 있으면 나도 좀 사 오너라.']]}]},
 {sfx:'port_gate'},'그때, 공방 문이 벌컥 열렸다.',
 ['naegwan','서해람 나으리 계시오! 전하께서 찾으십니다. 사정전으로, 어서!'],
 ['jangyeongsil','……네 글 때문인 모양이다. 어서 가 봐라.']]},
op_haeram_4:{bg:'sajeongjeon',bgm:'court_joseon',s:[
 {sfx:'town_courtdrum'},'사정전. 촛불 아래 커다란 지도가 펼쳐져 있다. 혼일강리역대국도지도.',
 {cg:'sejong_map'},
 ['sejong','가까이 오너라. 눈이 침침해 멀리 있는 얼굴은 잘 안 보인다.'],
 ['haeram','전하, 신 서해람……'],
 ['sejong','인사는 됐다. 이 지도를 보아라. 무엇이 보이느냐.'],
 {ch:[{t:'「조선이 너무 크게 그려져 있습니다.」',r:[['sejong','(웃음) 그렇지. 우리가 그렸으니 우리 땅을 크게 그렸겠지.']]},
      {t:'「동쪽과 남쪽 바다가 비어 있습니다.」',r:[['sejong','그래. 바로 그것이다.']]},
      {t:'「틀린 곳이 많습니다. 북극성 높이로 위치를 재 보면……」',r:[['sejong','(눈을 가늘게 뜬다) 그래, 네 글에서 나도 그 대목에 밑줄을 그었다.']]}]},
 {cgoff:1},
 ['sejong','하늘은 관상감이 간의와 자격루로 꾸준히 재고 있다. 그런데 바다는 제대로 잰 사람이 없다.'],
 ['sejong','쌀도 소금도 약재도, 왜구도 모두 바다로 온다. 그런데 우리는 그 바다가 어떻게 생겼는지도 잘 모른다.'],
 ['sejong','서해람. 배를 타고 나가 바닷길과 포구를 재어 오너라. 이 지도의 빈 곳을 채우고 싶다. 갈 수 있는 데까지 가 보거라.'],
 ['haeram:w','신이…… 말입니까? 신은 배를 몰아 본 적도……'],
 ['sejong','배 모는 건 뱃사람을 쓰면 된다. 나는 재는 사람이 필요하다. 네 아비도 그 일을 했다.'],
 ['haeram:w','……아버지를 아십니까?'],
 ['sejong','서문겸. 제주에서 잰 북극성 높이를 적어 보내겠다던 사람. 그 장계는 끝내 오지 않았지. 나는 지금도 그 사람을 기억한다.'],
 '촛불이 잠시 흔들렸다.',
 ['sejong','내탕고에서 4,000냥을 내주마. 경강에 빠른 협선 한 척을 대 두었다. 사람은 네가 골라라.'],
 ['hwanghui','전하, 젊은 관원 하나에 나라의 은을 맡기시기엔……'],
 ['sejong','황 정승, 젊은 사람이라야 먼 바다에 나가 버틸 수 있소. 걱정은 알겠으나 맡겨 봅시다.'],
 {ch:[{t:'「목숨을 걸고 재어 오겠습니다.」',fx:{flag:'oath_life'},r:[['sejong','목숨은 걸지 마라. 살아 돌아와야 잰 것을 내게 보여 줄 것 아니냐.']]},
      {t:'「아버지가 못 다 쓴 장계를, 제가 올리겠습니다.」',fx:{flag:'oath_father'},r:[['sejong','(고개를 끄덕인다) 그 장계, 내가 가장 먼저 읽으마.']]},
      {t:'「……4,000냥이면 쌀은 몇 섬이나 싣습니까?」',fx:{flag:'oath_coin'},r:[['sejong','(크게 웃는다) 벌써 셈부터 하는구나! 그래, 먼 길엔 그런 셈이 중요하지.'],['hwanghui','(헛기침)']]}]},
 {sfx:'town_seal'},'모아 둔 녹봉 1,000냥과 합쳐 5,000냥. 어명이 적힌 두루마리가 해람의 손에 쥐어졌다.']},
op_haeram_5:{bg:'gwanghwamun',bgm:'port_joseon',s:[
 '광화문을 나서는 길. 두루마리를 품에 안고 걷는데 머릿속이 복잡하다.',
 ['haeram:s','(어명이라니…… 아직도 실감이 안 난다. 우선 배부터 보자.)'],
 {bg:'gyeonggang'},{sfx:'sea_waves'},'경강 나루. 어명으로 내준 협선 한 척이 매여 있다. 작고 빠른 배다.',
 ['haeram:w','(생각보다 작네. 이걸로 먼 바다까지 갈 수 있을까.)'],
 '뱃머리에 낡은 총통이 하나 묶여 있다. 덮개를 걷어 보니 약실이 붉게 녹슬었고, 포신에는 가는 금이 가 있다. 심지 구멍도 막혀 있다.',
 ['haeram:s','(이대로 쏘면 포가 터지겠어. 해적을 만나면 맞서 볼 수도 없겠다.)'],
 ['haeram','(포를 고칠 줄 아는 사람을 찾아야 해. 시장 쪽에 대장간이 있었지.)'],
 {sfx:'port_sack'},{cg:'choiyeon_crash'},'나루 시장 골목을 돌아서는데, 쿵! 달려오던 누군가와 정면으로 부딪쳤다. 검은 가루가 하늘로 흩날린다.',
 ['choiyeon','……야!! 눈은 어디 두고 다녀요?!'],{cgoff:1},
 '그을린 앞치마, 손등엔 화상 자국. 바닥에 흩어진 건 화약이었다.',
 ['haeram:w','화, 화약? 사람 많은 시장에서 화약을 들고 뛰면 어떡합니까!'],
 ['choiyeon','화통도감에 시험 쏘러 가던 거예요. 석 달 모은 염초라고요. 당신이 다 엎었어!'],
 {ch:[{t:'「제 잘못입니다. 물어 드리겠습니다.」',fx:{aff:{choiyeon:5}},r:[['choiyeon','……말은 곱네요. 돈으론 안 돼요. 이건 심지가 문제라.']]},
      {t:'「시장에서 화약 들고 뛴 쪽도 잘못입니다.」',fx:{aff:{choiyeon:-5}},r:[['choiyeon','하! 관복 입었다고 말이 많네. 좋아요, 반반이라 쳐요. 대신 반은 꼭 물어내요.']]},
      {t:'(흩어진 화약을 맨손으로 쓸어 담는다)',fx:{aff:{choiyeon:8}},r:[['choiyeon','……아니, 맨손으로 그러면 다쳐요! 비켜요, 내가 해요.']]}]},
 ['choiyeon','최연. 최무선 할아버지 집안이에요. 여자라고 화통도감 문턱도 못 넘지만, 포는 거기 있는 누구보다 잘 쏴요.'],
 ['haeram','서해람입니다. 관상감…… 아니, 오늘부터는 항해관입니다.'],
 ['haeram:s','……포를 잘 쏜다고요? 마침 잘됐습니다. 방금 제 배 총통을 봤는데, 약실이 녹슬고 포신에 금이 갔어요.'],
 ['choiyeon','(눈이 반짝) 금이 갔다고요? 어디 봐요.'],
 '최연은 화약 자루를 내려놓고 나루까지 따라와 총통을 손가락으로 두드려 본다.',
 ['choiyeon','이건 쏘면 터져요. 그래도 버릴 정도는 아니에요. 내가 고쳐 줄게요.'],
 ['choiyeon','대신 심지 만들 한지 다섯 장. 경강 시장에서 사 와요. 그럼 엎은 화약은 없던 걸로 해 줄게요.'],
 '최연은 남은 화약 자루를 끌어안고 골목으로 사라졌다. 「시장에서 기다릴게요!」']},
op_haeram_6:{bg:'gyeonggang',bgm:'tavern_east',s:[
 {sfx:'sea_waves'},'해 질 녘, 경강 나루. 배에 실을 것들을 셈하며 걷는다.',
 {bg:'tavern_joseon'},{sfx:'melee_clash'},'나루 주막에서 고함이 터졌다. 사발 깨지는 소리.',
 ['thug','품삯의 반은 나루 자릿세다! 안 내면 내일부터 노 못 젓는다!'],
 ['madoseok','자릿세? 이 나루는 나라 거다. 네놈 할아비 거냐.'],
 '백발이 섞인 늙은 뱃사공이 혼자 왈패 다섯을 막아섰다. 팔뚝에 대마도 정벌 때 얻은 칼자국이 허옇다.',
 {cg:'madoseok_fight'},'왈패의 몽둥이가 노인의 이마를 갈랐다. 피가 눈썹을 타고 흘렀다. 그래도 노인은 물러서지 않는다.',
 ['haeram:a','멈춰라!'],{cgoff:1},
 ['thug','뭐야, 관복이네? 관상감 나리는 별이나 볼 것이지.'],
 ['madoseok','……나리, 물러나시오. 이건 뱃놈들 일이오.'],
 ['haeram:a','내 배에서 노 저을 사람들이오. 그럼 내 일이지.'],
 {ch:[{t:'⚔ 왈패 우두머리와 겨룬다',end:'act:madoseok|duel:thug'}]}]},
// ----- 해람 동료 합류 -----
join_madoseok:{bg:'tavern_joseon',bgm:'tavern_east',s:[
 ['madoseok','(이마의 피를 소매로 훔친다) 하, 관상감 나리가 생각보다 배짱이 있구려.'],
 ['madoseok','마두석이오. 열세 해 전, 이종무 장군을 따라 대마도에 갔던 수군이었지.'],
 ['madoseok','거기서 동료들을 많이 잃었소. 그 뒤론 이 나루에서 노나 저었지.'],
 ['haeram','제 배는 작습니다. 멀리 갑니다. 돌아온다는 약속도 못 합니다.'],
 ['madoseok','(웃음) 괜찮소. 나루에서 노만 젓는 것도 지겨웠소. 이 늙은이가 노는 저어 드리지.']]},
join_choiyeon:{bg:'gyeonggang',bgm:'port_joseon',s:[
 ['choiyeon','한지 다섯 장, 진짜 사 왔네요. 관리는 말만 하는 줄 알았는데.'],
 ['choiyeon','(총통을 툭툭 두드린다) 당신 말대로네요. 약실이 녹슬고 금까지 갔어요. 이대로 쐈으면 배가 먼저 부서졌을 거예요.'],
 ['haeram:s','……그래서 포수가 필요했나 봅니다.'],
 ['choiyeon','심지 새로 말고, 약실 긁어내고, 거리 재는 눈금 새기고. 사흘이면 돼요.'],
 ['choiyeon','여자라 화통도감엔 못 들어갔지만, 포는 내가 더 잘 쏴요. 데려가요. 싫다 해도 짐칸에 숨어 탈 거예요.']]},
join_hyeonildo:{bg:'ganghwa',bgm:'port_joseon',s:[
 {sfx:'sea_waves'},'강화 포구. 마니산에서 내려온 참성단 심부름꾼이 배를 기다리고 있었다.',
 ['haeram','참성단 제관께 전해 주세요. 관상감에서 보낸 별자리 기록입니다. 오늘 밤 북극성 높이도 재어 두겠다고 여쭈어 주세요.'],
 '심부름꾼이 두루마리를 받아 산 쪽으로 올라간다. 돌아서는데 부두 끝이 시끄럽다.',
 ['pogwan','허가 문서도 없이 화문석을 싣겠다고? 개성 상인은 여기서 물건 못 내가오.'],
 ['hyeonildo','문서는 한양 경시서에 냈소. 사흘이면 나온다 했소. 그동안 배를 묶어 두면 화문석이 다 젖는단 말이오.'],
 ['haeram:s','(저 상인, 화문석을 백 장은 넘게 쌓아 두었네.)'],
 {ch:[{t:'「어명을 받은 배요. 그 짐은 내 배로 옮겨 실으면 되겠소.」',fx:{aff:{hyeonildo:6}},r:[['pogwan','……어명 배라면야. 알겠습니다, 나리.']]},
      {t:'「문서가 나올 때까지 관상감 항해관인 내가 보증하겠소.」',fx:{aff:{hyeonildo:4}},r:[['pogwan','나리께서 보증하시면 할 말 없지요. 이름 적어 갑니다.']]},
      {t:'(말없이 지켜본다)',r:[['pogwan','……됐소, 오늘만이오. 내일은 안 되오.'],'관리가 혀를 차며 물러간다. 상인이 이쪽을 돌아본다.']}]},
 ['hyeonildo','(주판을 튕기며) 개성 사람 현일도요. 저 배에 어명 깃발이 달렸던데, 먼 바다로 나간다는 그 배요?'],
 ['haeram','예. 처음 가는 항구들을 재고 지도로 남길 겁니다.'],
 ['hyeonildo','처음 가는 항구엔 처음 보는 물건과 값이 있지요. 장사꾼한텐 큰 기회요.'],
 ['hyeonildo','짐칸 한쪽만 내주시오. 장사는 내가 맡고 남는 돈은 나누지요. 지금까지 셈을 틀린 적은 없소.'],
 ['haeram','이문이 안 나면요?'],
 ['hyeonildo','그럼 내가 손해 보는 거지요. 화문석부터 실읍시다. 한양에 가져가면 값이 두 배요.'],
 {fx:{flag:'errand_ganghwa_done',fame:10,gold:100,join:'hyeonildo',note:'강화 포구에서 만난 개성 상인 · 참성단 심부름 사례 100냥'}},
 '참성단 심부름을 마쳤다. 관상감 사례로 100냥을 받았다.']},
errand_ganghwa:{bg:'gyeonggang',bgm:'port_joseon',s:[
 {sfx:'port_bell'},'경강 나루. 궐에서 나온 내관이 배 앞에서 기다리고 있었다.',
 ['naegwan','서 항해관. 관상감 이순지 영감께서 보내신 것이오.'],
 '내관이 기름종이에 싼 두루마리를 내민다. 별자리를 옮겨 적은 관측 기록이다.',
 ['naegwan','강화 마니산 참성단 제관에게 이 기록을 전하라 하셨소. 그리고 강화에서 북극성 높이를 재어 한양 값과 맞춰 보라 하셨소.'],
 ['haeram:s','강화라면 하루 거리네요. 배를 시험해 보기에도 좋겠습니다.'],
 ['naegwan','최연이라는 아이가 총통을 고친다지요? 그동안 다녀오면 되겠구려.'],
 {fx:{flag:'errand_ganghwa'}},
 '📜 새 이야기 의뢰 — 「참성단 심부름」: 강화 포구로 가세요. (한양에서 서쪽 바닷길, 가까워요)']},
// ----- 세종 보고 -----
sejong_2:{bg:'sajeongjeon',bgm:'court_joseon',s:[
 {sfx:'town_courtdrum'},'오랜만의 사정전. 해람의 얼굴은 바닷바람에 까맣게 그을렸다.',
 ['sejong','왔구나! 가까이, 더 가까이. 그래, 그을린 얼굴이 좋다.'],
 ['haeram','전하, 그동안 재어 온 포구와 바닷길입니다.'],
 {sfx:'explore_mapunroll'},['sejong','(지도를 손끝으로 더듬는다) 이 섬이 이렇게 남쪽에 있단 말이냐. 강리도가 틀렸구나.'],
 ['yisunji','전하, 이자가 적어 온 북극성 높이를 관상감 기록과 맞춰 보니 거의 맞습니다. ……허황하다는 말은, 신이 지우겠습니다.'],
 ['haeram:s','(이순지 나리가 웃는 건 처음 본다.)'],
 ['sejong','상을 내리마. 2,000냥. 그리고 다음 명이다. 남쪽으로 가라. 류큐와 명의 바다를 지나 남양까지.'],
 ['sejong','그곳엔 향료가 나는 섬이 있고, 정화라는 명나라 사람이 큰 배로 다녀간 길이 있다 들었다.'],
 {fx:{gold:2000,fame:30}},
 ['haeram','명 받들겠습니다.'],
 '💰 2,000냥 · 🏅 상업 명성 +30']},
sejong_3:{bg:'sajeongjeon',bgm:'court_joseon',s:[
 '사정전. 지도 옆에 새로 엮은 장부가 쌓여 있다.',
 ['sejong','네가 보내온 기록이 많아서 따로 장부를 만들었다.'],
 ['sejong','이순지를 네 배에 붙여 주마. 둘이 같이 재면 더 정확하겠지.'],
 ['yisunji','전하, 신은 배를 타 본 적이……'],
 ['sejong','장영실은 멀미 때문에 못 간다니, 자네가 가 주게.'],
 ['yisunji','……멀미약은 해람이 구해 온다 하였습니다.'],
 ['haeram:s','(그 농담이 벌써 궐에 다 퍼졌구나.)'],
 {fx:{join:'yisunji'}}]},
// ===== 아마노 아카네 =====
op_akane_1:{bg:'amano_ruin',bgm:'event_sad',s:[
 {title:'서장',sub:'붉은 돛의 여선장 · 1432년 봄, 세토내해'},
 {sfx:'sea_rain'},'세토내해의 작은 섬. 불에 탄 저택 터에 봄비가 내린다.',
 '석 달 전, 아마노 가문의 당주와 맏아들은 「왜구와 내통했다」는 죄로 목이 잘렸다. 두 머리는 아카마가세키 포구 장대에 사흘 동안 걸려 있었다.',
 ['akane:w','……아버님, 오라버니. 오늘로 백 일입니다.'],
 '아마노 아카네, 스물셋. 가문에 남은 마지막 사람. 다섯 살에 노를 잡았고 열 살에 칼을 잡았다. 오라버니 하야토는 늘 「바다에선 네가 나보다 낫다」며 웃었다.',
 ['akane:w','(그런 오라버니가 그렇게 죽을 줄은 몰랐다.)'],
 ['osuzu','아가씨…… 또 여기 계셨어요. 비 맞으시면 안 돼요.'],
 '오스즈, 스물. 저택이 불탄 뒤에도 떠나지 않은 단 하나의 하녀.',
 ['osuzu','마을에서 쌀을 조금 얻어 왔어요. 주먹밥 두 개. 하나는 아가씨 거, 하나는 쿠로베 할아버지 거예요.'],
 {ch:[{t:'「둘 다 할아버지께 드려. 나는 괜찮아.」',r:[['osuzu','안 돼요! 아가씨가 쓰러지면 아마노는 끝이에요.'],['akane:s','……알았어. 반만.']]},
      {t:'「너도 먹어. 셋이 나누자.」',fx:{flag:'osuzu_share'},r:[['osuzu','(눈물이 그렁그렁) ……네.']]},
      {t:'(말없이 주먹밥을 받아 든다)',r:[['osuzu','다 드셔야 해요. 오늘은 영주님 저택에 가셔야 하잖아요.']]}]}]},
op_akane_2:{bg:'akama_dock',bgm:'port_japan',s:[
 {sfx:'sea_gulls'},'아카마가세키 포구. 아버지의 머리가 걸려 있던 그 장대가 아직 서 있다.',
 ['samurai','어이, 아마노의 계집이다. 왜구 집안 딸이 아직도 바다 냄새를 맡고 다니나?'],
 '오우치 가문의 수군 무사 셋. 대낮부터 술 냄새가 난다.',
 ['samurai','배도 없는 선장 아가씨. 차라리 유곽에 가지 그래? 거기선 아마노 이름도 값을 쳐 줄 텐데.'],
 ['akane:a','……방금 그 말, 한 번만 더 해 봐.'],
 ['samurai','하! 칼은 차고 다니네. 뽑을 줄은 아나?'],
 '무사가 웃으며 다가와 아카네의 턱을 잡으려 했다.',
 {sfx:'melee_clash'},{cg:'akane_dock'},'다음 순간, 그의 손목이 이상한 방향으로 꺾였다. 칼집째 휘두른 칼이 두 번째 무사의 관자놀이를 때렸고, 세 번째는 칼을 뽑기도 전에 바닷물로 떨어졌다.',
 ['akane:a','배는 없어도, 선장이야.'],{cgoff:1},
 '구경하던 어부들 사이에서 누군가 휘파람을 불었다. 그물을 깁던 한쪽 눈의 노인이었다.',
 ['kurobe','(껄껄) 다섯 살 때 노 젓는 법을 가르쳤더니, 손목 꺾는 법까지 배우셨구려.'],
 ['akane:s','쿠로베 할아버지! 보고 있었으면 좀 거들지.'],
 ['kurobe','아가씨 혼자서도 충분해 보였소. 늙은이가 끼면 오히려 방해지.'],
 ['akane:w','바다…… 배가 있어야 바다에 나가지.'],
 ['kurobe','그러니 오늘 영주님을 뵈러 가시는 것 아니오. 다녀오시오. 이 늙은이는 그물이나 기우며 기다리리다.']]},
op_akane_3:{bg:'ouchi_hall',bgm:'court_east',s:[
 '오우치 가문의 저택. 다다미 너머로 향 냄새가 난다.',
 ['ouchi','아마노의 딸. 오늘 포구에서 내 무사 셋이 다쳤다고 들었다.'],
 ['akane','먼저 가문을 욕보였습니다. 벌을 내리신다면 받겠습니다.'],
 ['ouchi','벌? (부채를 접는다) 아니. 혼자서 셋을 이길 정도라면 맡길 일이 있다.'],
 '오우치 모치요. 서일본의 바다와 무역을 쥔 영주. 조선과 명에 사신선을 보내는 사람이다.',
 ['ouchi','네 아비가 왜구와 내통했다고? 나는 믿지 않는다. 아마노는 서른 해 동안 왜구를 베어 온 집안이다.'],
 ['akane:a','……그런데 왜 아버님의 목을 치셨습니까.'],
 ['ouchi','하카타의 큰 상단이 증좌를 들고 왔다. 막부에도 이미 보고가 올라간 뒤였지. 영주라도 막부가 정한 일은 따를 수밖에 없었다.'],
 {ch:[{t:'「그 상단의 이름을 말씀해 주십시오.」',r:[['ouchi','성급하구나. 이름보다 먼저 필요한 건 증좌다.']]},
      {t:'「……막부를 따르신 대가로 무엇을 받으셨습니까.」',fx:{flag:'ouchi_doubt'},r:[['ouchi','(잠시 침묵) ……날카롭구나. 그래서 너를 부른 것이다.']]},
      {t:'(이를 악물고 고개를 숙인다)',r:[['ouchi','참을 줄도 아는구나. 좋다.']]}]},
 ['ouchi','명을 내리겠다. 하카타 상단에는 그 증좌를 꾸민 장부가 있다. 그것을 가져와라. 그러면 아마노의 이름을 되살려 주마.'],
 ['akane:w','배가 없습니다.'],
 ['ouchi','그믐밤, 하카타 상단의 호위 군함 세키부네가 이 포구에 닻을 내린다. 감시꾼은 셋.'],
 ['akane:a','……빼앗으라는 말씀이십니까.'],
 ['ouchi','나는 아무 말도 하지 않았다. 너는 오늘 여기 오지도 않았고.'],
 '부채가 다시 펼쳐졌다. 이야기는 끝났다.']},
op_akane_4:{bg:'sekibune_night',bgm:'event_tense',s:[
 '그믐밤. 달이 없다. 낡은 고바야가 소리 없이 세키부네 옆으로 미끄러진다.',
 ['kurobe','아가씨, 바람이 북쪽으로 돕니다. 반 시진이오.'],
 ['akane','고바야엔 기름을 부어 둬. 신호하면 불을 붙여 떠내려 보내.'],
 ['osuzu','아가씨…… 꼭 돌아오세요.'],
 {cg:'akane_seize'},
 {sfx:'melee_spear'},'갑판의 첫 감시꾼은 소리 낼 틈도 없었다. 목을 가른 칼끝에서 피가 검게 떨어졌다.',
 '두 번째는 돛대 뒤에서 창을 들었다. 아카네는 창대를 타고 파고들어 그의 배를 찔렀다. 피가 손목까지 흘렀다.',
 {sfx:'melee_hook'},'세 번째가 종을 치려는 순간, 쿠로베가 던진 갈고리가 그의 팔을 끌어당겼다.',
 ['akane:a','닻줄 끊어! 돛 올려!'],{cgoff:1},
 {sfx:'cannon_burn'},'고바야가 불길에 휩싸여 포구 쪽으로 떠내려간다. 모두의 눈이 그 불에 쏠린 사이, 세키부네는 어둠 속으로 빠져나갔다.',
 ['kurobe','(키를 잡고) 좋은 배요. 아버님 배보다 빠르오.'],
 {sfx:'explore_chest'},'선실 궤짝에는 상단의 은이 있었다. 4,200냥. 가지고 있던 800냥과 합쳐 5,000냥.',
 ['akane:w','……장부는 없어. 은만 있어.'],
 ['kurobe','장부는 상단 본가에 있겠지요. 하카타.'],
 ['akane:s','그럼 하카타로 간다. 오늘부터 이 배 돛은 붉은색이야. 아마노의 색.'],
 ['kurobe','출항 전에 식량과 물부터 가득 채우시오. 먼 바다에서 떨어지면 끝이오.'],
 '이제 아카네는 상단의 배를 훔친 사람으로 쫓기게 되었다.']},
op_akane_5:{bg:'tavern_japan',bgm:'tavern_east',s:[
 '출항 전 마지막 밤. 포구 주막.',
 {sfx:'melee_clash'},'떠돌이 검객 하나가 술값 대신 칼을 뽑아 주인을 겨누고 있다. 그 발치에서 승려 하나가 베인 손님의 팔을 꿰매고 있다.',
 ['ronin','술맛이 개똥이야. 돈 대신 네 손가락으로 계산하지.'],
 ['akane:a','(칼자루를 쥔다)'],
 ['dogen','멈추시오, 아가씨. 여기서 칼을 뽑으면 누가 죽어도 죽소.'],
 ['akane:a','저놈이 먼저 죽이려 하잖아. 중은 빠져.'],
 ['dogen','그럼 이기되 죽이지는 마시오. 그럴 수 있겠소?'],
 ['akane','……중이 칼 쓰는 법을 아는 것처럼 말하네.'],
 ['dogen','(희미하게 웃는다) 예전엔 나도 칼을 썼소.'],
 {ch:[{t:'⚔ 떠돌이 검객과 겨룬다 (베지 않고)',end:'act:dogen|duel:ronin'}]}]},
join_kurobe:{bg:'akama_dock',bgm:'port_japan',s:[
 ['kurobe','식량, 물, 가득. 이제야 배 같구려.'],
 ['kurobe','아가씨, 출항 전에 하나 말씀드리지요. 아버님 마지막 항해 때, 하카타 상단 배가 뒤를 따라왔소.'],
 ['akane:a','……뭐라고?'],
 ['kurobe','그 배 돛에 검은 닻 표시가 있었소. 그때는 몰랐는데, 지금 생각하니 그게 시작이었소.'],
 ['kurobe','키는 내가 잡겠소. 눈은 하나뿐이지만 물길은 다 기억하오.']]},
join_dogen:{bg:'tavern_japan',bgm:'tavern_east',s:[
 ['dogen','(쓰러진 검객을 내려다보며) 베지 않았구려. 고맙소.'],
 ['dogen','도겐이라 하오. 무사 때 이름은 버렸소. 예전엔 사람을 너무 많이 벴지.'],
 ['akane:a','내 배는 앞으로 더 많이 벨 거야. 그래도 탈래?'],
 ['dogen','그러니 타야지. 다친 사람을 치료할 사람이 있어야 하지 않겠소.']]},
join_oritsu:{bg:'hakata',bgm:'event_tense',s:[
 ['oritsu','(숨을 몰아쉰다) 살았다…… 붉은 돛이라기에 설마 했는데, 아마노 아가씨 맞죠?'],
 ['akane:a','넌 누구야. 왜 하카타 상단 배에 쫓겨?'],
 ['oritsu','상단 회계 오리츠예요. 이걸 들고 나왔거든요. (품에서 장부를 꺼낸다)'],
 ['oritsu','아마노 가문 누명을 꾸민 은 거래가 다 적혀 있어요. 받은 사람 이름까지.'],
 ['akane:w','……!'],
 ['oritsu','이 장부면 누명을 벗길 수 있어요. 대신 저를 지켜 주세요. 상단은 저를 죽일 거예요.']]},
// ===== 린 웨이 =====
op_lin_1:{bg:'treasure_deck',bgm:'event_sad',s:[
 {title:'서장',sub:'보선의 통역관 · 1432년 봄, 천주 앞바다'},
 {sfx:'sea_creak'},'남쪽 바다에서 돌아오는 보선 한 척. 아홉 개의 돛 가운데 셋이 찢겨 있다.',
 '린 웨이, 스물여덟. 복건 사람. 정화 함대의 통역관으로 아랍 말, 페르시아 말, 말레이 말을 했다. 셈이 빠르고 평소엔 잘 웃지만, 오늘은 표정이 어둡다.',
 ['wangjinghong','린 통사. 이걸 받게. 대인께서 쓰러지시기 전에 자네에게 맡기라 하셨네.'],
 {cg:'lin_scroll'},'기름종이에 싼 두루마리. 호르무즈, 아덴, 말린디까지 이어진 항로와 별자리 기록이다.',
 ['lin:w','……대인께서는요.'],{cgoff:1},
 ['wangjinghong','캘리컷에서 피를 토하셨네. 본대는 대인을 모시고 천천히 오고, 우리는 소식을 먼저 전하러 온 것이지.'],
 ['wangjinghong','대인께서 이렇게 말씀하셨네. 「조정은 곧 바다 무역을 막을 것이다. 이 기록만은 빼앗기지 마라.」'],
 ['lin:w','(장사꾼 집 아들인 나를 통사로 뽑아 주신 분인데……)'],
 {ch:[{t:'「목숨을 걸고 지키겠습니다.」',r:[['wangjinghong','목숨까지 걸 건 없네. 머리를 쓰게. 자네 장기 아닌가.']]},
      {t:'「……이걸로 돈을 벌어도 되겠습니까?」',fx:{flag:'lin_money'},r:[['wangjinghong','(헛웃음) 대인이 들으셨으면 웃으셨겠군. ……기록을 지킬 수만 있다면, 벌게.']]},
      {t:'(두루마리를 품 깊이 넣는다)',r:[['wangjinghong','그래. 잘 숨겨 두게.']]}]}]},
op_lin_2:{bg:'spice_shop',bgm:'port_ming',s:[
 '천주 남문 밖. 향료 냄새가 골목까지 배어 있는 작은 가게.',
 ['linmei','오라버니!! 살아 있었어? 편지도 없고! 어머니가 매일 절에 가셨단 말이야!'],
 '여동생 린 메이, 스물하나. 가게 셈은 이제 그녀가 맡는다.',
 ['lin:s','편지는 썼지. 호르무즈에서 부치려고 했는데, 낙타가 먹었어.'],
 ['linmei','거짓말! ……근데 진짜야?'],
 ['linmother','웨이야. (말없이 아들의 얼굴을 쓰다듬는다) 말랐구나.'],
 '어머니. 아버지가 돌아가신 뒤 이 가게 하나로 남매를 키웠다.',
 ['linmother','관아에서 사람이 왔었다. 함대에서 돌아온 자들은 기록을 모두 바치라는구나. 해금이라더라.'],
 ['lin:w','……벌써요.'],
 {sfx:'town_coins'},['linmother','(장부 밑에서 꾸러미를 꺼낸다) 4,000냥이다. 네 아버지가 남긴 것과 내가 모은 것. 가게 돈이 아니라 네 돈이다.'],
 {ch:[{t:'「받을 수 없어요. 가게를 지키셔야죠.」',r:[['linmother','가게는 메이가 본다. 너는 네가 하고 싶은 일을 해라. 네 아버지도 바다에 나가고 싶어 했다.']]},
      {t:'「두 배로 불려서 돌아올게요.」',fx:{flag:'lin_promise'},r:[['linmei','세 배! 그리고 페르시아 유리병!'],['linmother','(웃는다) 이 집 사람들은 다 장사꾼이구나.']]}]},
 '원정 수당 3,000냥과 합쳐 7,000냥. 장사를 시작하기엔 넉넉한 돈이다.']},
op_lin_3:{bg:'shibosi',bgm:'event_tense',s:[
 '천주 시박사 관아. 원래는 바다 무역을 관리하던 곳인데, 이제는 무역을 막는 일을 한다.',
 ['eunuch','통사 린 웨이. 함대의 항로 기록을 바쳐라. 폐하의 명이다.'],
 '시박사를 맡은 태감. 붉은 비단옷에 손톱이 길다.',
 ['lin','기록은 정화 대인께서 직접 가지고 오십니다. 저는 소식만 전하러 왔을 뿐입니다.'],
 ['eunuch','그래? 그럼 네 품에 있는 그 기름종이는 무엇이냐.'],
 {ch:[{t:'「향료 장부입니다. 보시겠습니까? 정향 한 근 값이……」 (말로 덮는다)',fx:{flag:'lin_bluff'},r:[['lin:s','……육두구는 반 근에, 아, 이건 메이가 틀리게 적었네요. 그러니까……'],['eunuch','……됐다. 역시 장사꾼이라 말이 많구나.']]},
      {t:'「태감께 드리는 작은 선물입니다.」 (은 100냥을 쥐여 준다)',fx:{gold:-100},r:[['eunuch','(소매에 넣는다) ……눈치가 빠른 통사로구나.']]},
      {t:'「폐하의 명이라면, 폐하께 직접 바치겠습니다.」',fx:{flag:'eunuch_grudge'},r:[['eunuch','(눈이 가늘어진다) 건방지구나. 기억해 두마.']]}]},
 ['eunuch','바다 무역은 금지다. 허락 없이 배를 띄우면 왜구로 다스린다. 그것도 기억해 둬라.'],
 '관아를 나서며 린은 피식 웃었다.',
 ['lin:s','(다들 바다에 못 나간다면, 나가는 사람이 큰돈을 벌겠지.)']]},
op_lin_4:{bg:'quanzhou_dock',bgm:'tavern_east',s:[
 {sfx:'sea_waves'},'부두. 왕경홍이 남겨 준 작은 복선 한 척이 기다린다.',
 '그런데 배 앞에 관헌 졸개 둘이 서 있다. 그 앞을 덩치 큰 사내 하나가 팔짱을 낀 채 막고 있다.',
 ['cailong','이 배는 통사 린의 배다. 꺼져라.'],
 ['guard','차이 룽, 이 해병 놈아. 함대는 끝났어. 이제 넌 그냥 부두 일꾼이야. 비켜!'],
 ['lin','……차이 룽? 보선 「청화호」의?'],
 ['cailong','(돌아보며 이를 드러낸다) 통사 나리. 늦었소. 이놈들이 배 밑창까지 뒤지겠다고 해서 세 놈째 막고 있었소.'],
 ['lin:s','세 놈째? 근데 왜 둘뿐이야?'],
 ['cailong','하나는 물에 있소.'],
 ['guard','이놈들, 둘 다 관아로 끌고 가 주마!'],
 ['cailong','대인, 저놈부터 눕히시오. 뒤는 내가 막겠소. ……통사 주먹이 어떤지 늘 궁금했소.'],
 {ch:[{t:'⚔ 졸개와 겨룬다',end:'act:cailong|duel:thug'}]}]},
join_cailong:{bg:'quanzhou_dock',bgm:'port_ming',s:[
 ['cailong','(졸개를 부두 아래로 굴려 보내며) 통사 주먹, 생각보다 쓸 만하구려.'],
 ['cailong','청화호 해병 차이 룽. 정화 대인 배에서 칠 년. 통사 나리가 아랍 상인들한테 바가지 씌우는 걸 늘 옆에서 봤지.'],
 ['lin:s','바가지가 아니라 협상이야.'],
 ['cailong','그 기록은 대인이 남기신 거요. 같이 배 탄 정도 있고. 갑판 일은 내가 맡겠소.']]},
join_hasan:{bg:'spice_shop',bgm:'port_ming',s:[
 ['hasan','린 통사! 앗살라무 알라이쿰. 호르무즈에서 통역으로 날 살려 줬던 거 기억하오?'],
 ['lin:s','하산 아저씨. 그때 그 낙타 값은 아직 못 받았는데요.'],
 ['hasan','(크게 웃는다) 그 빚을 갚으러 왔소. 아라비아 말, 페르시아 말은 내가 하오.'],
 ['hasan','대신 부탁이 하나 있소. 남양으로 간 내 아들 배가 반년째 돌아오지 않소. 함께 찾아 주시오.']]},
join_pengxiulan:{bg:'zhangzhou',bgm:'port_ming',s:[
 ['pengxiulan','뭍사람이 단민 배에 말을 거는 건 처음 보네.'],
 ['pengxiulan','펑 슈란. 우린 뭍에 집도 못 짓고, 뭍사람과 혼인도 못 해. 대신 이 근처 물길은 누구보다 잘 알아.'],
 ['lin','관헌 배는 큰 물길로만 다니지. 작은 물길을 아는 사람이 필요해.'],
 ['pengxiulan','(피식) 장사꾼답네. ……좋아. 뭍사람은 모르는 물길, 내가 다 알아요.']]},
// ===== 해람 호위선이 돌아감 (첫 군함을 산 날) =====
escort_leave:{bg:'deck_day',bgm:'port_joseon',s:[
 '새 군함 옆으로 세종이 보낸 병선이 다가와 나란히 선다.',
 ['escortcap','나리께서 군함을 갖추셨으니 제 일은 여기까지요. 왕명대로 제포로 돌아가겠소.'],
 ['haeram','그동안 지켜 주셔서 고맙습니다. 전하께 꼭 아뢰어 주십시오.'],
 ['escortcap','이제부턴 나리 배가 나리를 지켜야 하오. 바다에서 다시 뵙겠소.'],
 '병선이 북쪽으로 뱃머리를 돌린다. 뉴비 보호 모드가 끝났다.']},
// ===== 유럽 주인공 첫 동료 =====
join_afonso:{bg:'lisbon',bgm:'port_europe',s:[
 '아폰수가 배 안을 한 바퀴 돌며 식량 통과 물통을 하나하나 두드려 본다.',
 ['afonso','좋소. 이 정도면 곶 남쪽에서 한 달은 버티겠소.'],
 ['gileanes','작년에는 물이 모자라서 돌아섰습니다. 이번엔 그런 일 없게 하고 싶습니다.'],
 ['afonso','나는 왕자님 배를 서른 해 동안 몰았소. 보자도르 앞까지 가는 길은 내가 아오. 그 너머는 당신이 가 보시오.'],
 ['gileanes:s','그 너머도 같이 보시지요. 해도에 당신 이름도 적겠습니다.']]},
join_diogo:{bg:'tavern_europe',bgm:'tavern_west',s:[
 '건달들이 흩어지고, 디오구가 술잔을 내려놓는다.',
 ['diogo','곶 앞에서 두 번 돌아선 건 맞소. 그때 선장들은 겁이 나서 돌아섰지.'],
 ['gileanes','저도 작년에 돌아섰습니다. 이번이 세 번째가 되겠군요.'],
 ['diogo','(웃음) 둘 다 겁쟁이 소리를 들은 사람이구려. 그럼 이번엔 같이 넘어 봅시다.'],
 ['diogo:s','갑판은 내가 맡겠소. 선원들이 돌아가자고 하면 내가 먼저 막겠소.']]},
join_beatriz:{bg:'lisbon',bgm:'port_europe',s:[
 '베아트리스가 해도를 펼친다. 아프리카 해안 아래쪽이 하얗게 비어 있다.',
 ['beatriz','아버지는 마요르카에서 지도를 그렸어요. 남이 해 준 이야기를 듣고 그렸죠. 그래서 틀린 곳이 많아요.'],
 ['gileanes','그럼 당신은 직접 보고 그리겠다는 거군요.'],
 ['beatriz','네. 해안 모양, 물 깊이, 별 높이. 제 눈으로 잰 것만 적을 거예요.'],
 ['gileanes:s','좋습니다. 측량은 당신에게 맡기겠습니다.']]},
join_zainab:{bg:'calicut',bgm:'port_india',s:[
 '거래를 마친 콘티에게 자이납이 장부를 내민다.',
 ['zainab','값을 깎는 솜씨는 그대로네, 압둘라. 아니, 이제는 니콜로라고 불러야 하나?'],
 ['niccolo','여기서는 아직 압둘라로 불러 주시오. 이름을 바꾸는 건 베네치아에 닿은 뒤에 하겠소.'],
 ['zainab','알았어. 아덴, 호르무즈, 카이로 상인들 값은 내 장부에 다 있어. 이걸 들고 따라가지.'],
 ['niccolo:s','당신 장부가 있으면 서쪽 장사도 손해 볼 일이 없겠군.']]},
join_yusuf:{bg:'tavern_arab',bgm:'port_arabia',s:[
 '약탈꾼이 물러가자 유수프가 칼을 칼집에 넣는다.',
 ['yusuf','상인치고 배짱이 있소. 나는 예멘에서 온 유수프요. 상선 호위로 먹고살지.'],
 ['niccolo','이 다우는 서쪽 끝까지 갈 거요. 오는 길에 사람을 사고파는 배를 만날지도 모르오.'],
 ['yusuf','그런 배라면 더 잘됐소. 사람을 짐처럼 싣는 놈들은 나도 싫어하오.'],
 ['yusuf:s','당신 다우는 이제 내가 지키오.']]},
join_vijayan:{bg:'cochin',bgm:'port_india',s:[
 '비자얀이 작은 배를 다우 옆에 대고 올라온다.',
 ['vijayan','다음 달부터 바람이 남서쪽에서 불어요. 그때는 큰 배로 이 해안에 들어오기 어려워요.'],
 ['niccolo','아랍 선장들은 그걸 미리 알려 주지 않았소.'],
 ['vijayan','아랍 사람들은 큰 바다를 알고, 우리 어민은 이 해안을 알아요. 어느 모래톱이 움직이는지도요.'],
 ['niccolo:s','그럼 해안 물길은 당신에게 맡기겠소.']]},
join_tibbot:{bg:'london',bgm:'port_europe',s:[
 '티보트가 노꾼들 자리를 하나하나 살핀다. 빵 자루와 물통이 가득하다.',
 ['tibbot','이 정도면 노꾼들이 배곯을 일은 없겠소.'],
 ['graceomalley','아버지 배에서 노를 맞추던 사람이 당신이었지. 이번에도 맡아 줘.'],
 ['tibbot','선장이 바뀌어도 노는 내가 맞추오. 다만 하나만 약속하시오. 노꾼들을 사슬로 묶는 일은 절대 없을 거라고.'],
 ['graceomalley:a','약속해. 사슬에 묶인 사람이 있으면 풀어 주는 게 우리 일이야.']]},
join_maeve:{bg:'tavern_europe',bgm:'tavern_west',s:[
 '건달이 달아나자 메브가 빼앗겼던 돈주머니를 주워 든다.',
 ['maeve','오말리 선장님이죠? 클루 만에서 선장님 아버님 배를 봤어요.'],
 ['graceomalley','클루 만 사람이야? 거기 바위 사이 물길을 알아?'],
 ['maeve','썰물 때 어느 바위가 드러나는지 다 알아요. 런던에서 일하는 것보다 배를 타는 게 나아요.'],
 ['graceomalley:s','좋아. 항해는 너한테 맡길게.']]},
join_hugh:{bg:'bruges',bgm:'port_europe',s:[
 '휴가 공방 앞에 내려놓은 연장 자루를 다시 메고 그레이스를 따라 나선다.',
 ['hugh','웨일스에서 활을 쏘다가 대포 만드는 일을 배웠어요. 대포는 거리 재는 눈이 활보다 더 중요해요.'],
 ['graceomalley','리스본 상인이 산 대포는 어디로 갔어?'],
 ['hugh','남쪽으로 가는 배에 실렸어요. 그 배에 사람들이 사슬에 묶여 있는 걸 봤어요.'],
 ['graceomalley:a','그 배를 찾으면 네가 먼저 쏴. 대포는 네가 맡아.']]}};
const OPEN={haeram:['op_haeram_1','op_haeram_2','op_haeram_3','op_haeram_4','op_haeram_5','op_haeram_6'],
 akane:['op_akane_1','op_akane_2','op_akane_3','op_akane_4','op_akane_5'],
 lin:['op_lin_1','op_lin_2','op_lin_3','op_lin_4']};
const TITLES={op_haeram_1:'해람 ① 간의대의 밤',op_haeram_2:'해람 ② 마포의 아침',op_haeram_3:'해람 ③ 장영실의 공방',op_haeram_4:'해람 ④ 세종의 명',op_haeram_5:'해람 ⑤ 낡은 총통과 화약',errand_ganghwa:'해람 ⑦ 참성단 심부름',join_hyeonildo:'해람 ⑧ 강화 포구의 송상',op_haeram_6:'해람 ⑥ 경강 나루의 주먹',
 sejong_2:'세종 — 첫 보고(포구 6곳)',sejong_3:'세종 — 이순지를 붙여 주다(포구 15곳)',
 op_akane_1:'아카네 ① 백 일째 비',op_akane_2:'아카네 ② 포구의 장대',op_akane_3:'아카네 ③ 오우치의 명',op_akane_4:'아카네 ④ 그믐밤',op_akane_5:'아카네 ⑤ 칼을 버린 스님',
 op_lin_1:'린 ① 찢긴 돛',op_lin_2:'린 ② 향료 가게',op_lin_3:'린 ③ 시박사 태감',op_lin_4:'린 ④ 부두의 해병',join_afonso:'질 — 늙은 도선사',join_diogo:'질 — 갑판장 디오구',join_beatriz:'질 — 지도 공방의 딸',join_zainab:'콘티 — 아덴의 여상인',join_yusuf:'콘티 — 다우의 칼',join_vijayan:'콘티 — 말라바르의 물길잡이',join_tibbot:'오말리 — 아버지 대의 갑판장',join_maeve:'오말리 — 클루 만의 딸',join_hugh:'오말리 — 대포 공방의 웨일스 사람'};
// ---------- 그림 고르기 (있는 것 먼저) ----------
const IMC={};
function probe(url){return IMC[url]||(IMC[url]=new Promise(r=>{const i=new Image();i.onload=()=>r(url);i.onerror=()=>r(null);i.src=url;}));}
// CG 묶음판: 키 → [판, 칸]. 판은 1600x900 칸을 가로 2줄로(왼→오, 위→아래). 없으면 낱개 파일.
const CGA={gl_henrique:['jv_cg_atlas_9',0],gl_rocha:['jv_cg_atlas_9',1],gl_letter:['jv_cg_atlas_9',2],gl_camp:['jv_cg_atlas_9',3],gl_conti:['jv_cg_atlas_9',4],gl_race:['jv_cg_atlas_9',5],gl_sejong:['jv_cg_atlas_9',6],gl_ledger:['jv_cg_atlas_9',7],end_gil_a:['jv_cg_atlas_9',8],end_gil_b:['jv_cg_atlas_9',9],cn_lin:['jv_cg_atlas_11',0],cn_haeram:['jv_cg_atlas_11',1],cn_market:['jv_cg_atlas_11',2],cn_grace:['jv_cg_atlas_11',3],cn_akane:['jv_cg_atlas_11',4],cn_contract:['jv_cg_atlas_11',5],cn_turban:['jv_cg_atlas_11',6],cn_council:['jv_cg_atlas_11',7],end_conti_a:['jv_cg_atlas_11',8],end_conti_b:['jv_cg_atlas_11',9],om_rumor:['jv_cg_atlas_12',0],om_gil:['jv_cg_atlas_12',1],om_haeram:['jv_cg_atlas_12',2],om_drake:['jv_cg_atlas_12',3],om_duel:['jv_cg_atlas_12',4],om_lin:['jv_cg_atlas_12',5],om_warehouse:['jv_cg_atlas_12',6],om_bergen:['jv_cg_atlas_12',7],end_grace_a:['jv_cg_atlas_12',8],end_grace_b:['jv_cg_atlas_12',9],ak_warehouse:['jv_cg_atlas_7',0],ak_wrongship:['jv_cg_atlas_7',1],ak_hayate:['jv_cg_atlas_7',2],ak_freed:['jv_cg_atlas_7',3],ak_linfirst:['jv_cg_atlas_7',4],ak_market:['jv_cg_atlas_7',5],ak_twocaptains:['jv_cg_atlas_7',6],ak_duel:['jv_cg_atlas_7',7],ak_tsuruya:['jv_cg_atlas_7',8],ln_offer:['jv_cg_atlas_8',0],ln_mahuan:['jv_cg_atlas_8',1],ln_hasanson:['jv_cg_atlas_8',2],ln_conti:['jv_cg_atlas_8',3],ln_grace:['jv_cg_atlas_8',4],ln_hansa:['jv_cg_atlas_8',5],ln_bank:['jv_cg_atlas_8',6],ln_name:['jv_cg_atlas_8',7],ln_firsttrade:['jv_cg_atlas_8',8],ln_league:['jv_cg_atlas_8',9],eu_gil1:['jv_cg_atlas_10',0],eu_gil2:['jv_cg_atlas_10',1],eu_gil3:['jv_cg_atlas_10',2],eu_conti1:['jv_cg_atlas_10',3],eu_conti2:['jv_cg_atlas_10',4],eu_conti3:['jv_cg_atlas_10',5],eu_grace1:['jv_cg_atlas_10',6],eu_grace2:['jv_cg_atlas_10',7],eu_grace3:['jv_cg_atlas_10',8],ak_name:['jv_cg_atlas_7',9],hr_gileanes:['jv_cg_atlas_5',0],hr_henrique:['jv_cg_atlas_5',1],hr_caravel:['jv_cg_atlas_5',2],hr_london:['jv_cg_atlas_5',3],hr_bruges:['jv_cg_atlas_5',4],hr_drake:['jv_cg_atlas_5',5],hr_genoa:['jv_cg_atlas_5',6],hr_venice:['jv_cg_atlas_5',7],hr_barbarossa:['jv_cg_atlas_5',8],hr_columbus:['jv_cg_atlas_5',9],hr_sadamori:['jv_cg_atlas_6',0],hr_penghu:['jv_cg_atlas_6',1],hr_freed:['jv_cg_atlas_6',2],hr_banda:['jv_cg_atlas_6',3],hr_reunion:['jv_cg_atlas_6',4],hr_hormuz:['jv_cg_atlas_6',5],hr_boss:['jv_cg_atlas_6',6],hr_ricci:['jv_cg_atlas_6',7],hr_six:['jv_cg_atlas_6',8],hr_tunmen:['jv_cg_atlas_6',9],akane_dock:['jv_cg_atlas_1',0],akane_seize:['jv_cg_atlas_1',1],choiyeon_crash:['jv_cg_atlas_1',2],lin_scroll:['jv_cg_atlas_1',3],madoseok_fight:['jv_cg_atlas_1',4],sejong_map:['jv_cg_atlas_1',5],
 sg_okpo:['jv_cg_atlas_2',0],sg_hansan:['jv_cg_atlas_2',1],sg_myeongnyang:['jv_cg_atlas_2',2],sg_noryang:['jv_cg_atlas_2',3],sg_baochuan:['jv_cg_atlas_2',4],hr_redsail:['jv_cg_atlas_3',0],hr_standoff:['jv_cg_atlas_3',1],hr_ningbo:['jv_cg_atlas_3',2],hr_chart:['jv_cg_atlas_3',3],hr_strait:['jv_cg_atlas_3',4],hr_stars:['jv_cg_atlas_3',5],hr_calicut:['jv_cg_atlas_3',6],hr_monsoon:['jv_cg_atlas_3',7],hr_cape:['jv_cg_atlas_3',8],hr_workshop:['jv_cg_atlas_3',9],nw_driftwood:['jv_cg_atlas_4',0],nw_oldpilot:['jv_cg_atlas_4',1],nw_tradewind:['jv_cg_atlas_4',2],nw_meeting:['jv_cg_atlas_4',3],end_haeram_a:['jv_cg_atlas_4',4],end_haeram_b:['jv_cg_atlas_4',5],end_akane_a:['jv_cg_atlas_4',6],end_akane_b:['jv_cg_atlas_4',7],end_lin_a:['jv_cg_atlas_4',8],end_lin_b:['jv_cg_atlas_4',9]};
const CGI={},CGU={},CGV={jv_cg_atlas_1:2,jv_cg_atlas_3:2,jv_cg_atlas_11:3,jv_cg_atlas_4:2,jv_cg_atlas_7:2,jv_cg_atlas_10:2};function cgSheet(f){return CGI[f]||(CGI[f]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=`${A}scene/${f}.webp${CGV[f]?'?v='+CGV[f]:''}`;}));}
async function cgUrl(k){if(CGU[k])return CGU[k];if(window.JVCGX&&JVCGX[k])return CGU[k]=JVCGX[k];const a=CGA[k];if(a){const im=await cgSheet(a[0]);if(im){const W=1600,H=900,c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,(a[1]%2)*W,Math.floor(a[1]/2)*H,W,H,0,0,W,H);return CGU[k]=c.toDataURL('image/jpeg',.9);}}return first([`${A}scene/jv_cg_${k}.webp`]);}
async function first(list){for(const u of list){const ok=await probe(u);if(ok)return ok;}return null;}
// 바다 선장·상인·검은 닻 간부 반신 묶음 (v3.4 요청, 받은 것만 — 순서 = 칸)
const NPCT=["n_japan_navigator", "n_ryukyu_captain", "n_south_captain", "n_india_captain", "n_arab_captain", "n_swahili_captain", "n_tavern_arab", "n_tavern_south", "n_euro_captain", "ba_boss", "ba_wako", "ba_corsair", "ba_slaver", "ba_smuggler", "xuande", "ashikaga", "n_japan_merchant", "n_joseon_merchant", "n_euro_merchant", "n_ming_merchant", "n_pirate_navigator", "n_joseon_captain", "n_japan_captain", "n_ming_navigator", "n_east_boatswain", "n_joseon_navigator", "n_ming_captain", "n_east_gunner", "n_west_boatswain", "n_west_gunner", "n_west_surveyor", "n_tavern_europe", "n_guild_master", "n_quest_noble", "n_quest_widow", "n_pirate_captain", "n_pirate_captain2", "st_quartermaster_kr", "st_smith_jp", "st_shipwright_cn", "st_shipwright_eu", "st_smith_eu", "st_smith_ar", "n_obs_joseon", "n_obs_japan", "n_obs_euro", "n_obs_ming", "n_obs_south", "n_obs_arab"];let NPCP=null;const NPCU={};
function npcBust(k){const i=NPCT.indexOf(k);if(i<0)return null;if(NPCU[k])return Promise.resolve(NPCU[k]);if(!NPCP)NPCP=new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=`${A}talk/jv_tk_atlas_npc.webp?v=7`;});
 return NPCP.then(im=>{if(!im)return null;const c=document.createElement('canvas');c.width=600;c.height=900;c.getContext('2d').drawImage(im,(i%16)*600,Math.floor(i/16)*900,600,900,0,0,600,900);return NPCU[k]=c.toDataURL('image/webp',.88);});}
function charImg(id,mood){if(['thug','guard','brawler','raider'].includes(id)&&window.JVDUEL?.localThugArt){const fixed=id==='thug'?{nat:'조선',region:1}:id==='guard'?{nat:'명',region:3}:window.JV?.PORTS?.[JV.S?.inPort];if(fixed){const a=JVDUEL.localThugArt(fixed);return Promise.resolve({u:`${A}portraits/jv_pt_${a.pt}.webp`,tk:0});}}const c=CH[id]||{};const L=[];{const nb=c.pt&&NPCT.includes(c.pt)?npcBust(c.pt):(!c.pt&&NPCT.includes(id))?npcBust(id):null;if(nb)return nb.then(u=>u?{u,tk:1}:null);}{const cc=window.JVCOMP&&(JVCOMP.C[id]||(c.pt&&JVCOMP.C[c.pt])),tu=cc&&window.JVRC&&JVRC.tkSrc&&JVRC.tkSrc(cc);if(tu)return Promise.resolve({u:tu,tk:1});}if(typeof c.tk==='string'){L.push(`${A}talk/jv_tk_${c.tk}_n.webp?v=4`);return first(L).then(u=>u?{u,tk:1}:null);}if(c.np&&!c.pt&&!c.tk){L.push(`${A}talk/jv_tk_${id}_${mood||'n'}.webp?v=3`,`${A}talk/jv_tk_${id}_n.webp?v=4`);return first(L).then(u=>u?{u,tk:1}:null);}
 const tid=c.pt&&!CH[c.pt]&&id==='npc_cap'?c.pt:id;L.push(`${A}talk/jv_tk_${tid}_${mood||'n'}.webp?v=3`);if(mood&&mood!=='n')L.push(`${A}talk/jv_tk_${tid}_n.webp?v=4`);
 if(typeof c.tk==='string'&&c.tk!==tid){if(mood&&mood!=='n')L.push(`${A}talk/jv_tk_${c.tk}_${mood}.webp?v=3`);L.push(`${A}talk/jv_tk_${c.tk}_n.webp?v=4`);}
 return first(L).then(u=>u?{u,tk:1}:first([c.pt||id,...(c.alt||[])].map(k=>`${A}portraits/jv_pt_${k}.webp${/^n_(guild_master|quest_noble)$/.test(k)?'?v=2':''}`)).then(p=>p?{u:p,tk:0}:null));}
function bgImg(key){const b=BG[key]||['',''];const pm=/^ports\/jv_port_(\w+)$/.exec(b[0]);return first([`${A}scene/jv_sc_${key}.webp`]).then(u=>u?{u,f:''}:(pm&&window.PBG&&PBG.has(pm[1])?PBG.url(pm[1]).then(v=>v?{u:v,f:b[1]}:null):b[0]?first([`${A}${b[0]}.webp`]).then(v=>v?{u:v,f:b[1]}:null):null));}
// ---------- 화면 ----------
const css=`#story{position:fixed;inset:0;z-index:6000;background:#000;display:none;overflow:hidden;user-select:none;-webkit-user-select:none;font-family:inherit}
#story.on{display:block}#story .jvs-bg{position:absolute;inset:0;background:#111 center/cover no-repeat;transition:opacity .5s,filter .5s}
#story .jvs-cg{position:absolute;inset:0;background:#000 center/contain no-repeat;opacity:0;transition:opacity .5s;pointer-events:none}#story .jvs-cg.on{opacity:1}
#story .jvs-ct{position:absolute;bottom:0;height:min(92vh,100%);transition:filter .25s,transform .25s,opacity .3s;filter:brightness(.45);transform:translateY(2%);opacity:0}
#story .jvs-ct.on{opacity:1}#story .jvs-ct.talk{filter:none;transform:none}#story .jvs-ct img{height:100%;display:block}
#story .jvs-ct.L{left:2vw}#story .jvs-ct.R{right:2vw}#story .jvs-ct.R img.tk{transform:scaleX(-1)}#story .jvs-ct.L img.tk.lf{transform:scaleX(-1)}#story .jvs-ct.R img.tk.lf{transform:none}
#story .jvs-ct.pt{height:auto;bottom:calc(min(34vh,200px) + 6px)}#story .jvs-ct.pt img{height:min(calc(100vh - min(34vh,200px) - 22px),560px,77vw);border:4px solid #c9a45c;border-radius:8px;box-shadow:0 6px 24px #000c}
#story .jvs-box{position:absolute;left:50%;transform:translateX(-50%);bottom:max(10px,env(safe-area-inset-bottom));width:min(920px,94vw);min-height:min(30vh,170px);background:linear-gradient(#2a1f14ee,#1b140ced);border:2px solid #c9a45c;border-radius:10px;padding:14px 18px 12px;color:#f6ead0;font-size:clamp(15px,2.3vw,19px);line-height:1.6;box-shadow:0 6px 24px #000c}
#story .jvs-nm{position:absolute;top:-17px;left:16px;background:#7a1f16;color:#fff3dc;border:2px solid #c9a45c;border-radius:6px;padding:2px 14px;font-weight:bold;font-size:clamp(14px,2vw,17px)}#story .jvs-nm:empty{display:none}
#story .jvs-tx.nar{color:#e9dcc0;font-style:italic}#story .jvs-next{position:absolute;right:12px;bottom:6px;font-size:13px;opacity:.7;animation:snb 1s infinite}@keyframes snb{50%{opacity:.2}}
#story .jvs-top{position:absolute;top:max(8px,env(safe-area-inset-top));right:10px;display:flex;gap:6px;z-index:3}#story .jvs-top button{min-height:40px}
#story .jvs-title{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#000a;color:#f6ead0;text-align:center;z-index:2;animation:stf 2.6s forwards;pointer-events:none}
#story .jvs-title b{font-size:clamp(34px,7vw,64px);letter-spacing:.3em;text-shadow:0 3px 12px #000}#story .jvs-title small{font-size:clamp(15px,2.6vw,22px);margin-top:10px;opacity:.9}@keyframes stf{0%{opacity:0}15%{opacity:1}80%{opacity:1}100%{opacity:0}}
#story .jvs-ch{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#0007;z-index:2;padding:10px 10px min(30vh,170px)}
#story .jvs-ch button{width:min(640px,90vw);min-height:46px;font-size:clamp(15px,2.2vw,18px);text-align:left;padding:8px 16px;background:#f3e7c9;color:#2b2118;border:2px solid #8a6a3a;border-radius:8px;cursor:pointer;box-shadow:0 3px 10px #0008}
#story .jvs-ch button:hover{background:#fff6dc;border-color:#7a1f16}#story .jvs-sum,#jvsum .bx{background:#1b140cf0;border:2px solid #c9a45c;border-radius:10px;color:#f6ead0;padding:10px 14px;font-size:14px;line-height:1.5;max-width:min(680px,92vw)}#story .jvs-sum{position:absolute;left:50%;bottom:2.5vh;transform:translateX(-50%);z-index:5;max-height:26vh;overflow:auto;width:min(680px,84vw)}#story .jvs-sum ul,#jvsum ul{margin:6px 0 4px 18px;padding:0}#story .jvs-sum .sw,#jvsum .sw{margin:2px 0;opacity:.9}#jvsum{position:fixed;inset:0;z-index:9400;display:flex;align-items:center;justify-content:center;background:#0008}#jvsum .bx button{margin-top:8px;padding:7px 22px;border-radius:8px;border:2px solid #c9a45c;background:#7a1f16;color:#fff;font-size:15px;cursor:pointer}#story .jvs-log{position:absolute;inset:6vh 6vw;background:#1b140cf2;border:2px solid #c9a45c;border-radius:10px;color:#f6ead0;padding:14px;overflow:auto;z-index:4;font-size:15px;line-height:1.6}`;
let el=null;
function ui(){if(el)return el;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 el=document.createElement('div');el.id='story';el.innerHTML=`<div class="jvs-bg"></div><div class="jvs-ct L"><img></div><div class="jvs-ct R"><img></div><div class="jvs-cg"></div><div class="jvs-box"><div class="jvs-nm"></div><div class="jvs-tx"></div><div class="jvs-next">▼</div></div><div class="jvs-top"><button class="btn sm" data-s="log">📜 기록</button><button class="btn sm" data-s="skip">⏩ 건너뛰기</button></div>`;
 document.body.appendChild(el);
 el.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){e.stopPropagation();if(b.dataset.s==='skip')skip();else if(b.dataset.s==='log')showLog();return;}
  const lg=e.target.closest('.jvs-log');if(lg){lg.remove();return;}const c=e.target.closest('[data-sc]');if(c){e.stopPropagation();pick(+c.dataset.sc);return;}if(e.target.closest('.jvs-ch'))return;adv();});
 document.addEventListener('keydown',e=>{if(!run||!el.classList.contains('on'))return;if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!el.querySelector('.jvs-ch'))adv();}else if(e.key==='Escape'){e.preventDefault();skip();}},true);
 return el;}
// ---------- 실행 ----------
let run=null; // {q:[걸음], i, done, typing, full, log:[]}
function S(){return window.JV&&JV.S;}
function st(){const s=S();if(!s)return {seen:{},f:{},aff:{}};if(!s.story)s.story={seen:{},f:{},aff:{}};const o=s.story;o.seen=o.seen||{};o.f=o.f||{};o.aff=o.aff||{};return o;}
/* 장면 순서 (J 12-19): 이야기가 이미 돌고 있거나 해전·1대1 중이면 끝날 때까지 기다렸다가 차례로. 장면 내용은 부른 순간 것으로 고정(_dyn 덮어쓰기 막음) */
function play(ids,done){ids=[].concat(ids).filter(k=>SC[k]);if(!ids.length){done&&done(null);return;}const scs=ids.map(k=>[k,SC[k]]);const busy=()=>!!run||(window.navOn&&navOn())||(window.duelOn&&duelOn());if(window.sceneWait&&busy())return sceneWait(busy,()=>play0(scs,done,ids));return play0(scs,done,ids);}
function play0(scs,done,ids){try{window.closePops&&closePops();}catch(e){}ui();
 const q=[];for(const [k,sc] of scs){q.push({_sc:k});if(sc.bg)q.push({bg:sc.bg});if(sc.bgm)q.push({bgm:sc.bgm});q.push({_clear:1});q.push(...sc.s);}
 run={q,i:0,done,log:[],L:null,R:null,end:null,ids};el.classList.add('on');el.querySelector('.jvs-bg').style.backgroundImage='';el.querySelector('.jvs-cg').classList.remove('on');setSlot('L',null);setSlot('R',null);
 if(window.JV&&JV.sfx)JV.sfx('ui_scroll',.6);step();}
// 왼쪽을 보는 반신 그림(얼굴 방향 검사 12-17: 해람·아카네) — 서로 마주 보게 반대로 뒤집음
const LFACE=/jv_tk_(haeram|akane)_/;
const FACEK={n_obs_ming:.8,n_obs_south:.8,n_obs_arab:.8,n_obs_joseon:.8,n_obs_japan:.8,n_obs_euro:.8,st_quartermaster_kr:0.79,st_smith_jp:0.89,st_shipwright_cn:0.75,st_shipwright_eu:0.67,st_smith_eu:0.76,st_smith_ar:0.84,n_guild_master:.77,n_pirate_captain:.57,n_pirate_captain2:.98,n_quest_noble:.97,n_quest_widow:.76,n_tavern_europe:.64,n_west_boatswain:.72,n_west_gunner:.63,n_west_surveyor:.81,n_japan_merchant:.89,n_joseon_merchant:.74,n_euro_merchant:.97,n_ming_merchant:.85,n_pirate_navigator:.83,n_joseon_captain:.81,n_japan_captain:.8,n_ming_navigator:.91,n_east_boatswain:.6,n_joseon_navigator:.79,n_ming_captain:.66,n_east_gunner:.66,"afonso":0.6,"ajeon":0.97,"akane":0.81,"albuquerque":0.73,"amina":0.8,"beatriz":0.73,"cailong":0.77,"canton":0.92,"chenzuyi":0.67,"choemuseon":0.65,"choeyeong":0.94,"columbus":0.63,"danbi":0.89,"davinci":0.73,"diogo":0.65,"dogen":0.78,"drake":0.7,"elenabardi":0.9,"escortcap":0.95,"eunuch":0.86,"freed":0.85,"gajahmada":0.73,"gileanes":0.71,"goeunhae":0.82,"haesol":0.83,"hanseol":0.69,"hansodam":0.65,"hasan":0.86,"henrique":0.72,"hugh":0.69,"hyeonildo":0.94,"ibnbattuta":0.74,"ibnmajid":0.71,"icheon":0.88,"ingrid":0.81,"iwaisosuke":0.87,"jangbogo":0.85,"jangyeongsil":0.83,"jeonginji":0.8,"kimjongseo":0.77,"kukiyoshitaka":0.63,"kunjali":0.55,"kunsan":0.97,"kurobe":0.66,"laila":0.78,"lequang":0.8,"lin":0.76,"linmei":0.86,"linmother":0.89,"luqingying":0.93,"madoseok":0.71,"maeve":0.75,"magellan":0.6,"mahuan":0.83,"marine":0.95,"matteoricci":0.77,"minaseshino":0.69,"mingclerk":0.92,"mother":0.69,"naegwan":0.88,"nakandakarichiru":0.81,"niccolo":0.7,"nuraini":0.93,"oritsu":0.78,"osuzu":0.74,"parameswara":0.8,"parkmujin":0.79,"pengxiulan":0.82,"pirireis":0.79,"pogwan":0.91,"qijiguang":0.93,"sadamori":0.87,"samurai":0.95,"sari":0.87,"sejong":0.87,"shohashi":0.87,"sosadamori":0.87,"soun":0.79,"stortebeker":0.89,"suyao":0.77,"thug":0.83,"tibbot":0.71,"tranthihoa":0.88,"tsukishimarei":0.96,"turgutreis":0.79,"ushi":0.71,"vascodagama":0.7,"vijayan":0.67,"vikram":0.8,"wangjinghong":0.81,"wangzhi":0.84,"xulan":0.86,"yeomunhui":0.86,"yijongmu":0.94,"yisunji":0.83,"yiye":0.74,"yudayou":0.97,"yunharin":0.9,"yusuf":0.71,"zainab":0.77,"zhengchenggong":0.87,"zhenghe":0.8};Object.assign(FACEK,{"ashikaga":0.85,"ba_boss":0.94,"ba_corsair":0.6,"ba_slaver":0.73,"ba_smuggler":0.73,"ba_wako":0.68,"n_arab_captain":0.81,"n_euro_captain":0.67,"n_india_captain":0.66,"n_japan_navigator":0.72,"n_ryukyu_captain":0.64,"n_south_captain":0.73,"n_swahili_captain":0.73,"n_tavern_arab":0.89,"n_tavern_south":0.87,"xuande":0.81});// 반신 얼굴 크기 맞춤 (J 12-18, tools t168+face.py: 얼굴 높이 ÷ 그림 높이 0.2 기준, 큰 얼굴만 줄임)

function setSlot(side,c){const d=el.querySelector('.jvs-ct.'+side);if(!c){d.classList.remove('on','talk');d.dataset.who='';return;}
 if(d.dataset.who===c.who+':'+c.u){return;}d.dataset.who=c.who+':'+c.u;const im=d.querySelector('img');{const id=(c.who||'').split(':')[0],cc=CH[id]||{};const k=c.tk?(FACEK[id]||FACEK[cc.pt]||1):1;d.style.height=k<1?`min(${(92*k).toFixed(1)}vh,${(100*k).toFixed(1)}%)`:'';d.style.bottom=k<1?`min(${((1-k)*36).toFixed(1)}vh,min(24vh,140px))`:'';const mk=k<1?'linear-gradient(to top,transparent 0,#000 22%)':'';d.style.webkitMaskImage=mk;d.style.maskImage=mk;}im.src=c.u;im.className=c.tk?('tk'+(LFACE.test(c.u)?' lf':'')):'';d.classList.toggle('pt',!c.tk);d.classList.add('on');}
async function speaker(who){const [id,mood]=who.split(':');const c=CH[id]||{ko:(window.JVCOMP&&JVCOMP.C[id]&&JVCOMP.C[id].ko)||id};const hero=S()&&S().hero;const side=(id===hero||(!hero&&CH[id]&&CH[id].tk)||(CH[id]&&CH[id].tk&&!['haeram','akane','lin'].includes(hero)))?'L':'R';
 const im=await charImg(id,mood);if(!run)return {c,side};
 if(im){if(side==='L')run.L=id;else run.R=id;setSlot(side,{who:id,u:im.u,tk:im.tk});}else if(side==='R'){/* 그림 없는 인물: 오른쪽 비움 */setSlot('R',null);run.R=null;}
 el.querySelectorAll('.jvs-ct').forEach(d=>d.classList.toggle('talk',d.classList.contains(side)&&!!im));return {c,side};}
let tyT=null;
function type(txt,nar){const box=el.querySelector('.jvs-tx');box.className='jvs-tx'+(nar?' nar':'');run.typing=true;run.full=txt;let n=0;const plain=txt;clearInterval(tyT);box.textContent='';
 const sp=Math.max(12,Math.min(30,1000/45));tyT=setInterval(()=>{n+=1;box.textContent=plain.slice(0,n);if(n>=plain.length){clearInterval(tyT);run&&(run.typing=false);}},sp);}
function adv(){if(!run||run.wait)return;if(run.typing){clearInterval(tyT);el.querySelector('.jvs-tx').textContent=run.full;run.typing=false;return;}if(JV&&JV.sfx)JV.sfx('ui_page',.25);run.i++;step();}
async function step(){if(!run)return;const sq=run.sq=(run.sq||0)+1;const it=run.q[run.i];if(it===undefined)return finish();
 if(typeof it==='string'){el.querySelector('.jvs-nm').textContent='';el.querySelectorAll('.jvs-ct').forEach(d=>d.classList.remove('talk'));run.log.push(['',it]);type(it,true);return;}
 if(Array.isArray(it)){const r=await speaker(it[0]);if(!run||run.sq!==sq)return;el.querySelector('.jvs-nm').textContent=r.c.ko;run.log.push([r.c.ko,it[1]]);type(it[1]);return;}
 if(it._sc){st().seen[it._sc]=1;run.i++;return step();}
 if(it._clear){setSlot('L',null);setSlot('R',null);run.L=run.R=null;run.i++;return step();}
 if(it.bg){const b=await bgImg(it.bg);if(!run||run.sq!==sq)return;const d=el.querySelector('.jvs-bg');d.style.backgroundImage=b?`url(${b.u})`:'';d.style.filter=b?b.f:'';run.i++;return step();}
 if(it.bgm){try{JV.playBgm(it.bgm);}catch(e){}run.i++;return step();}
 if(it.sfx){try{JV.sfx(it.sfx,.7);}catch(e){}run.i++;return step();}
 if(it.cg){const u=await cgUrl(it.cg);if(!run||run.sq!==sq)return;const d=el.querySelector('.jvs-cg');if(u){d.style.backgroundImage=`url(${u})`;d.classList.add('on');}run.i++;return step();}
 if(it.cgoff){el.querySelector('.jvs-cg').classList.remove('on');run.i++;return step();}
 if(it.title){const t=document.createElement('div');t.className='jvs-title';t.innerHTML=`<b>${it.title}</b><small>${it.sub||''}</small>`;el.appendChild(t);setTimeout(()=>t.remove(),2700);el.querySelector('.jvs-tx').textContent='';el.querySelector('.jvs-nm').textContent='';run.i++;run.wait=true;const i0=run.i;setTimeout(()=>{if(run&&run.i===i0&&run.wait){run.wait=false;step();}},1500);return;}
 if(it.fx){applyFx(it.fx);run.i++;return step();}
 if(it.ch){if(el.querySelector('.jvs-ch'))return;const d=document.createElement('div');d.className='jvs-ch';d.innerHTML=it.ch.map((o,k)=>`<button data-sc="${k}">${o.t}</button>`).join('');el.appendChild(d);run.chAt=it;return;}
 run.i++;step();}
function pick(k){const it=run&&run.chAt;if(!it)return;const o=it.ch[k];el.querySelector('.jvs-ch')?.remove();el.querySelector('.jvs-sum')?.remove();run.chAt=null;if(JV&&JV.sfx)JV.sfx('ui_click');run.log.push(['▶',o.t]);
 if(o.fx)applyFx(o.fx);if(o.end){run.end=o.end;}const rest=(o.r||[]).slice();run.q.splice(run.i+1,0,...rest);run.i++;step();}
function applyFx(fx){const s=S(),o=st();if(!s)return;
 if(fx.flag)o.f[fx.flag]=1;
 if(fx.aff)for(const k in fx.aff)o.aff[k]=(o.aff[k]||0)+fx.aff[k];
 if(fx.gold){s.gold=Math.max(0,s.gold+fx.gold);if(fx.gold>0)JV.sfx('port_coins',.7);}
 if(fx.fame)s.fameX=(s.fameX||0)+fx.fame;
 if(fx.join&&window.JVCOMP&&!JVCOMP.has(fx.join)){run&&(run.joinAfter=fx.join,run.joinNote=fx.note);}}
function skip(){if(!run||el.querySelector('.jvs-ch')||document.getElementById('jvsum'))return;clearInterval(tyT);run.typing=false;run.wait=false;el.querySelector('.jvs-title')?.remove();
 // 다음 선택지까지 건너뜀(그 사이 배경·효과는 적용)
 for(;;){const it=run.q[run.i+1];if(it===undefined){run.i=run.q.length;return finish();}run.i++;
  if(typeof it==='string'||Array.isArray(it)){const nm=Array.isArray(it)?(()=>{const id=it[0].split(':')[0].replace(/^\?/,'');return (CH[id]&&CH[id].ko)||(window.JVCOMP&&JVCOMP.C[id]&&JVCOMP.C[id].ko)||(id==='H'?'나':id);})():'';const tx=Array.isArray(it)?it[1]:it;(run.skp=run.skp||[]).push([nm,tx]);run.log.push([nm,tx]);continue;}if(it._sc){st().seen[it._sc]=1;continue;}if(it.fx){applyFx(it.fx);continue;}
  if(it.bg||it.bgm||it.cg||it.cgoff||it._clear||it.title){if(it.bg&&/^(lisbon|venice|london)_court$/.test(it.bg)&&!it.bgm)try{JV.playBgm('court_europe');}catch(e){}if(it.bg)bgImg(it.bg).then(b=>{const d=el.querySelector('.jvs-bg');d.style.backgroundImage=b?`url(${b.u})`:'';d.style.filter=b?b.f:'';});if(it.bgm)try{JV.playBgm(it.bgm);}catch(e){}if(it.cgoff||it._clear)el.querySelector('.jvs-cg').classList.remove('on');if(it._clear){setSlot('L',null);setSlot('R',null);}continue;}
  if(it.ch){el.querySelector('.jvs-nm').textContent='';el.querySelector('.jvs-tx').textContent='';const sm=sumHtml(run.skp);run.skp=[];if(sm){el.querySelector('.jvs-sum')?.remove();const d=document.createElement('div');d.className='jvs-sum';d.innerHTML=sm;el.appendChild(d);}return step();}}}
// 건너뛴 이야기 요약 (J 12-19): 건너뛴 대사 중 다음에 꼭 알아야 할 것(항구·숫자·물건·약속·할 일)을 골라 짧게
function sumHtml(L){if(!L||L.length<2)return '';const ports=(window.JV&&JV.PORTS||[]).map(p=>p.ko.replace(/\(.*\)/,'')).filter(x=>x.length>=2);
 const KW=/가져|찾아|찾으|모아|가야|가자|가 보|필요|만나|기다리|조심|노리|약속|맡기|넘겨|건져|구해|잡아|쳐야|치러|이겨|겨루|돌아오|보내|사 와|팔아|꼭|반드시|먼저|다음/;
 const sc=L.map(([n,t],i)=>{let v=0;const pm=ports.filter(p=>t.includes(p));v+=pm.length*3;if(/\d/.test(t))v+=2;if(/「[^」]+」/.test(t))v+=1;if(KW.test(t))v+=2;if(n&&n!=='나')v+=.5;if(t.length<8)v-=2;return {i,n,t,v,pm};});
 const top=sc.filter(x=>x.v>=2.5).sort((a,b)=>b.v-a.v).slice(0,4).sort((a,b)=>a.i-b.i);if(top.length<2){const more=sc.filter(x=>!top.includes(x)&&x.t.length>=14).sort((a,b)=>b.t.length-a.t.length).slice(0,2-top.length);top.push(...more);top.sort((a,b)=>a.i-b.i);}if(!top.length)return '';
 const who=[...new Set(L.map(x=>x[0]).filter(n=>n&&n!=='나'))].slice(0,5);const pl=[...new Set(sc.flatMap(x=>x.pm))].slice(0,4);
 const cut=t=>t.length>80?t.slice(0,78)+'…':t;
 return `<b>⏩ 건너뛴 이야기 — 꼭 알아 둘 것</b>${who.length?`<p class="sw">👥 ${who.join(' · ')}</p>`:''}${pl.length?`<p class="sw">📍 ${pl.join(' · ')}</p>`:''}<ul>${top.map(x=>`<li>${x.n?`<b>${x.n}</b> `:''}${cut(x.t)}</li>`).join('')}</ul><small>다음 할 일은 📜 진행 창에서 볼 수 있어요</small>`;}
function showLog(){if(!run)return;el.querySelector('.jvs-log')?.remove();const d=document.createElement('div');d.className='jvs-log';d.innerHTML='<b>📜 지난 대화</b> <small>(눌러서 닫기)</small><br>'+run.log.map(([n,t])=>n?`<p><b>${n}</b> ${t}</p>`:`<p><i>${t}</i></p>`).join('');el.appendChild(d);d.scrollTop=1e9;}
function finish(){if(!run)return;const sm=sumHtml(run.skp);if(sm&&!window.SAGA_FAST&&!run.noSum){run.skp=[];run.wait=true;el.querySelector('.jvs-sum')?.remove();const d=document.createElement('div');d.id='jvsum';d.innerHTML=`<div class="bx">${sm}<div style="text-align:center"><button data-sumok>확인하고 계속</button></div></div>`;document.body.appendChild(d);d.querySelector('[data-sumok]').onclick=e=>{e.stopPropagation();d.remove();if(run){run.wait=false;finish();}};return;}const r=run;run=null;clearInterval(tyT);el.classList.remove('on');el.querySelector('.jvs-ch')?.remove();el.querySelector('.jvs-sum')?.remove();
 try{r.done&&r.done(r.end);}catch(e){console.error(e);}
 try{const s=S();const took=run||(window._scnP>0)||document.querySelector('#duel.on,#navw.on,#story.on')||(window.JVNAV&&JVNAV.B&&!JVNAV.B.over);if(s&&took)JV.autosave();else if(s){JV.autosave();const p=s.inPort!=null?JV.PORTS[s.inPort]:null;if(JV.playBgm&&!(r.ids||[]).includes('_dyn'))JV.playBgm(p&&JV.portMusic?JV.portMusic(p):s.sea);if(p&&JV.portUI)JV.portUI(JV.curTab||'main');}}catch(e){}
 if(r.joinAfter&&window.JVCOMP){const id=r.joinAfter;setTimeout(()=>JVCOMP.join(id,((JVCOMP.C[id]||{}).aff||60)+(id==='hyeonildo'?0:0),r.joinNote||'세종이 붙여 준 동료'),200);}
 if(r.end&&r.end.startsWith('act:')&&window.JVCOMP){const k=r.end.slice(4);setTimeout(()=>JVCOMP.act(k),250);}
 else if(r.end==='later'){try{JV.toast('주막(또는 그 탭)에 가면 다시 만날 수 있어요',2400);}catch(e){}}
}
// ---------- 연결 ----------
function opening(hid,done){const ids=OPEN[hid];if(!ids){done&&done();return false;}play(ids,done);return true;}
function joinScene(id,then){const k='join_'+id;if(!SC[k]||st().seen[k]){then();return;}
 // 주인공 일행의 동료일 때만
 const hero=S()&&S().hero;const own=SC[k].s.some(x=>Array.isArray(x)&&x[0].split(':')[0]===hero);if(!own){then();return;}
 play([k],()=>then());}
function onPort(pi){const s=S();if(!s||run)return;const p=JV.PORTS[pi];if(!p)return;
 if(s.hero==='haeram'){const C=window.JVCOMP;const o=st();
  if(p.ko==='한양(경강)'&&!o.seen.errand_ganghwa&&C&&!C.has('hyeonildo')&&(C.has('choiyeon')||C.has('madoseok')||s.day>=7))return play(['errand_ganghwa']);
  if(p.ko==='강화'&&o.f.errand_ganghwa&&!o.seen.join_hyeonildo&&C&&!C.has('hyeonildo'))return play(['join_hyeonildo']);}
 if(s.hero==='haeram'&&p.ko==='한양(경강)'){const n=(s.seenPorts||[]).length;
  if(n>=15&&!st().seen.sejong_3&&st().seen.sejong_2)return play(['sejong_3']);
  if(n>=6&&!st().seen.sejong_2)return play(['sejong_2']);}}
function adminList(){const ks=Object.keys(SC).filter(k=>k!=='_dyn');document.querySelector('.admstory')?.remove();const d=document.createElement('div');d.className='awask admstory';
 d.innerHTML=`<div class="pcard" style="max-width:min(640px,94vw);max-height:86vh;overflow:auto"><b>📜 이야기 장면 ${ks.length}개</b> <button class="btn sm" data-x="1" style="float:right">닫기</button><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${ks.map(k=>`<button class="btn sm${st().seen[k]?'':' main'}" data-k="${k}">${TITLES[k]||k}</button>`).join('')}</div></div>`;
 document.body.appendChild(d);d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;d.remove();if(b.dataset.k)play([b.dataset.k]);});}
function preAff(id){return st().aff[id]||0;}
function dyn(sc,chars,done){for(const k in chars)CH[k]=chars[k];SC._dyn=sc;play(['_dyn'],done);}
BG.sea_talk=['scene/jv_bg_deck_day',''];BG.sea_talk_p=['scene/jv_bg_deck_day','brightness(.7) saturate(.7) sepia(.3)'];BG.sea_talk_n=['scene/jv_bg_deck_night',''];
function abort(){if(!run)return false;document.getElementById('jvsum')?.remove();run.wait=false;run.noSum=1;try{finish();}catch(e){console.error(e);run=null;el.classList.remove('on');}return true;}
window.JVSTORY={abort,charImg,dyn,SC,CH,BG,OPEN,play,opening,joinScene,onPort,adminList,preAff,get running(){return !!run;}};
})();
