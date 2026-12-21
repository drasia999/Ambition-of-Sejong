/* 인물별 항해 말투. 기존 이야기·인물 소개·정식 대사는 건드리지 않는다.
   각 인물의 직책/기록/입단 대사를 바탕으로 작성한 창작 대사. */
(()=>{
'use strict';
const W=window;
const DATA={
 "haeram": [
  "polite",
  "inquirer",
  "별 높이는 맞았는데 물살 기록과 어긋나네요. 두 기록을 함께 남기겠습니다.",
  "왕명은 길을 재라는 것이지, 빈칸을 억지로 채우라는 뜻은 아니겠지요."
 ],
 "akane": [
  "plain",
  "resolve",
  "붉은 돛을 다시 꿰맨 자국은 일부러 남겨 뒀어. 잊고 싶지 않거든.",
  "선원들이 내 뒤를 따른다고 해서 위험까지 떠맡게 할 순 없어."
 ],
 "lin": [
  "polite",
  "account",
  "이 장부에는 값 옆에 사람 이름도 적습니다. 약속을 잊으면 거래가 끝나니까요.",
  "정화 대인의 배에서 배운 말이 아직 남아 있습니다. 같은 뜻인지 두 번 묻는 버릇이지요."
 ],
 "gileanes": [
  "formal",
  "cautious",
  "곶 끝을 지나서도 뒤를 돌아봐야 하오. 돌아올 때 보이는 모습은 다르니.",
  "왕자께 올릴 지도 한 장보다 귀항 명단 한 줄이 더 마음에 걸리는군."
 ],
 "niccolo": [
  "formal",
  "account",
  "압둘라라고 불리는 데 익숙해져서 가끔 본명에 늦게 대답하오.",
  "향료 자루 하나보다 믿을 만한 저울 하나가 더 귀한 날도 있소."
 ],
 "graceomalley": [
  "plain",
  "resolve",
  "내가 먼저 닻을 내린다고? 저 뒤 작은 배부터 기다리자.",
  "머리를 자른 건 다시 자라지. 배에 올라갈 기회는 그냥 오지 않아."
 ],
 "madoseok": [
  "formal",
  "blunt",
  "어이, 밧줄은 손에 감는 게 아니오. 손을 다치면 노는 누가 젓겠소.",
  "경강 막내들은 이름을 불러 줘야 숨지 않더이다. 우리도 이름부터 외웁시다."
 ],
 "choiyeon": [
  "polite",
  "precise",
  "포신은 식혔는데 제 밥도 같이 식었어요. 아무래도 순서를 잘못 정했죠?",
  "불발 하나를 장부에 적을 때마다 화통도감 어른들 얼굴이 떠올라요."
 ],
 "hyeonildo": [
  "polite",
  "account",
  "한 냥을 더 받았다고 이익은 아니죠. 돌아오는 뱃삯도 빼야 해요.",
  "개성에서는 빈 장부보다 외상 적힌 장부가 무겁습니다. 숫자 때문만은 아니고요."
 ],
 "kurobe": [
  "formal",
  "cautious",
  "세토의 물길은 같은 바위가 아침과 저녁에 다른 말을 하오.",
  "늙은 뱃사람 말이라고 다 믿지 마시오. 물때가 더 오래 살았소."
 ],
 "dogen": [
  "formal",
  "gentle",
  "칼집은 한 번 닦았는데 약그릇은 세 번 씻었소. 오늘은 그 편이 다행이오.",
  "아픈 사정까지 캐묻지 않아도 맥은 짚을 수 있소."
 ],
 "oritsu": [
  "polite",
  "precise",
  "숫자를 긁어낸 자리를 보세요. 지운 쪽이 더 많은 말을 할 때가 있답니다.",
  "하카타 장부를 다시 펼칠 날에는 제 손으로 빈 줄을 채우겠어요."
 ],
 "cailong": [
  "formal",
  "blunt",
  "갑판 한 칸은 비워 두시오. 짐이 넘어지면 사람이 피할 자리요.",
  "보선에서 배운 구령은 짧았소. 사람을 살리는 말은 길 필요가 없더군."
 ],
 "hasan": [
  "formal",
  "gentle",
  "향료 이름은 달라도 향기는 같소. 상대의 말을 끝까지 들어 봅시다.",
  "천주 장터에서는 흥정이 끝나고도 한참 차를 마셨소. 그 시간이 장사의 절반이었지."
 ],
 "pengxiulan": [
  "formal",
  "practical",
  "얕은 물은 물때를 기다리면 길이 되오. 서둘러 노를 꺾지 맙시다.",
  "육지에 적힌 주소보다 배 옆에 묶인 작은 등불이 더 익숙하오."
 ],
 "diogo": [
  "formal",
  "blunt",
  "두 번 돌아섰다고 세 번째도 돌아서리란 법은 없소. 하지만 돛부터 확인합시다.",
  "돌아가자는 말은 내게 맡기시오. 물러서는 것과 포기는 다른 일이오."
 ],
 "beatriz": [
  "formal",
  "inquirer",
  "이 빈칸엔 아직 뭘 그릴지 모르오. 모르는 까닭을 적어 두겠소.",
  "마요르카에서 지도를 접을 때마다 종이 끝의 바다를 상상했지요."
 ],
 "afonso": [
  "formal",
  "cautious",
  "왕자께서 주신 해도도 노인의 물때 한마디를 이기진 못하오.",
  "닻을 올리기 전에 퇴로부터 읽으시오. 오래 탄 배에서는 그게 첫 수업이오."
 ],
 "zainab": [
  "polite",
  "account",
  "흥정에서 이기더라도 상대가 다시 오지 않으면 손해예요.",
  "아덴에서 배운 셈은 물건값보다 함께 웃고 헤어지는 값을 더 쳤답니다."
 ],
 "vijayan": [
  "formal",
  "cautious",
  "말라바르엔 바람을 쫓는 사람보다 기다리는 사람이 먼저 닿소.",
  "바닷물이 다른 냄새를 품을 때가 있소. 육지보다 먼저 바람이 소식을 가져오지."
 ],
 "yusuf": [
  "formal",
  "gentle",
  "밤 당번이 자꾸 하품하더군. 한 시진은 내가 대신 서겠소.",
  "다우를 지킨다는 건 칼을 빼는 일만은 아니오. 동료가 잠들 때를 지키는 일이기도 하오."
 ],
 "tibbot": [
  "formal",
  "blunt",
  "구령은 제일 센 노꾼에게 맞추면 안 되오. 맨 뒤 사람 손을 보시오.",
  "아버님도 이 노래에 발을 맞추셨지. 이제 내가 박자를 맞출 차례요."
 ],
 "maeve": [
  "polite",
  "inquirer",
  "저 거품이 끊기는 자리를 봐요. 바위가 보이지 않아도 물이 먼저 말해 줘요.",
  "클루 만의 바위는 눈을 감아도 떠오르는데, 이 바다는 아직 낯설어서 좋아요."
 ],
 "hugh": [
  "formal",
  "precise",
  "궁수 때는 화살을 놓기 전 숨을 한 번 골랐소. 포수라 해서 다를 건 없지.",
  "브뤼허 작업장에서는 포를 쏘는 사람보다 청소하는 사람이 먼저 배웠소."
 ],
 "am_guide": [
  "polite",
  "gentle",
  "샘물 만은 큰 배만 오는 곳이 아니에요. 작은 배가 먼저 돌아올 때까지 기다려 주세요.",
  "모래가 움직인 흔적을 먼저 봐요. 어제 안전했던 자리가 오늘도 그렇지는 않으니까요."
 ],
 "am_trader": [
  "polite",
  "account",
  "우리 장터에서는 물건을 고르기 전에 다음 포구에서 누가 쓸지 생각해요.",
  "바구니의 크기가 같아도 만든 손이 다르지요. 그걸 잊으면 값을 잘못 매겨요."
 ],
 "am_boatwright": [
  "polite",
  "practical",
  "반쯤 고친 곳은 고친 곳이 아니에요. 출항 전에 그 부분부터 보여 주세요.",
  "배판이 삐걱거리면 화를 내지 말고 들어 보세요. 먼저 알려 준 덕에 고칠 수 있잖아요."
 ],
 "am_current_reader": [
  "polite",
  "cautious",
  "섬 사이 짧은 길도 물이 거꾸로 흐를 때는 멀어요. 잠깐 기다립시다.",
  "지나간 배의 자국보다 떠 있는 잎이 더 정직하게 물살을 보여 줄 때가 있어요."
 ],
 "harada_sakichi": [
  "polite",
  "precise",
  "눈금은 매듭 사이까지 적어 두었습니다. 다음 배도 이 기록을 쓰겠지요.",
  "얕은 곳을 재는 일에는 물이 빠지는 때도 함께 써야 합니다."
 ],
 "yisunsin": [
  "formal",
  "resolve",
  "뒤처진 배는 없는가. 승전 보고는 모든 배가 돌아온 다음에 하겠소.",
  "아무리 좋은 진형도 신호를 못 읽는 배 앞에서는 소용없소."
 ],
 "jangbogo": [
  "formal",
  "account",
  "청해진의 길은 짐을 보내는 길이면서 사람을 돌려보내는 길이었소.",
  "안전하지 않은 항로에서 남는 돈은 다음 장사를 잃은 값이오."
 ],
 "yijongmu": [
  "formal",
  "blunt",
  "칼끝만 보지 마시오. 발이 밀리면 칼도 따라 밀리오.",
  "대마도 물살은 생각보다 거셌소. 돌아오는 배까지 헤아려야 전투가 끝나오."
 ],
 "kimjongseo": [
  "formal",
  "resolve",
  "첫눈은 견딜 만하오. 마지막 식량 자루의 무게가 더 중요하오.",
  "북쪽으로 떠날 날엔 명단을 두 번 읽게 하시오. 보급선 하나도 놓쳐선 안 되오."
 ],
 "yisunji": [
  "formal",
  "precise",
  "측정값이 틀렸다고 지우지 마시오. 배가 기울었던 때도 적어야 하오.",
  "별은 제자리에 있지만 우리가 서 있는 곳이 달라지오. 계산을 다시 해 봅시다."
 ],
 "jangyeongsil": [
  "formal",
  "practical",
  "눈금이 작아서 못 읽으면 기계를 탓해야지 눈을 탓할 게 아니오.",
  "갑판 위 기구는 작업장보다 튼튼해야 하오. 파도가 잔잔해도 그렇게 만듭시다."
 ],
 "icheon": [
  "plain",
  "practical",
  "도면대로 만들었다고? 포수 손에 쥐여 보고 말하자고.",
  "망치질 한 번 줄이는 것보다 포수가 한 번 덜 다치는 게 낫지."
 ],
 "jeonginji": [
  "polite",
  "inquirer",
  "장계에 없는 말도 귀담아 두겠습니다. 바닷길은 보고서만으로 알 수 없지요.",
  "어느 나라 글이든 처음 읽은 사람의 설명을 함께 써 두면 좋겠습니다."
 ],
 "sosadamori": [
  "formal",
  "account",
  "대마도의 저울은 두 나라 배에 같은 눈금을 보여야 하오.",
  "항구에 오는 배를 막는 것보다 서로 다시 오게 하는 일이 어려운 법이오."
 ],
 "murakami": [
  "formal",
  "blunt",
  "세토 물살은 닻을 내린 뒤에도 방심하지 마시오.",
  "돌격만 배웠다면 아직 세토의 절반도 못 배운 셈이오."
 ],
 "zhenghe": [
  "formal",
  "resolve",
  "보선이 크다고 모든 포구가 작아 보이는 것은 아니오. 작은 배에 길을 물읍시다.",
  "원정의 기록에는 들어온 항구뿐 아니라 다시 찾아오라던 사람도 적어야 하오."
 ],
 "mahuan": [
  "formal",
  "inquirer",
  "말을 옮길 땐 어느 사람이 듣는가부터 살피오.",
  "같은 말을 다른 뜻으로 들었다면 통역한 나의 몫도 있소. 다시 묻겠소."
 ],
 "wangjinghong": [
  "formal",
  "practical",
  "기함은 멈추었는데 뒤쪽 신호가 아직 없소. 먼저 확인합시다.",
  "정 태감의 함대에서도 명단 맨 끝 배를 세는 일은 중요했소."
 ],
 "qijiguang": [
  "formal",
  "precise",
  "창을 나눠 주기 전에 발맞추는 법부터 가르쳐야 하오.",
  "각자 잘 싸우는 열 명보다 함께 멈출 줄 아는 열 명을 믿소."
 ],
 "zhengchenggong": [
  "formal",
  "resolve",
  "해협을 지킨다는 건 통행하는 사람의 마음도 살피는 일이오.",
  "깃발을 올리는 것만으로 그곳의 주인이 되는 건 아니오."
 ],
 "kanggamchan": [
  "formal",
  "inquirer",
  "승전 보고는 오늘의 일이고 겨울 장부는 내일의 일이오. 둘 다 읽어야지요.",
  "상대가 급한 까닭을 알면 우리까지 급해질 필요는 없소."
 ],
 "euljimundeok": [
  "formal",
  "inquirer",
  "상대가 무엇을 보고 싶어 하는지부터 알아보시오. 그 판단이 길을 내기도 하오.",
  "그대를 칭찬하는 자의 말은 즐겁지요. 그래서 먼저 의심해야 하오."
 ],
 "kimyusin": [
  "formal",
  "resolve",
  "다른 깃발을 달았어도 구령이 같으면 한 함대가 될 수 있소.",
  "용맹한 사람에게도 기다리라는 명을 내릴 줄 알아야 하오."
 ],
 "yeongaesomun": [
  "formal",
  "blunt",
  "맡은 일을 말하시오. 이름과 벼슬은 그 다음이오.",
  "구령이 모호하면 강한 사람도 헛손질을 하오. 다시 정합시다."
 ],
 "cheokjungyeong": [
  "plain",
  "blunt",
  "눈을 피하지 마라. 목검이라도 끝까지 바라봐야 한다.",
  "힘으로 밀기 전에 발을 디딜 자리를 확인해. 바다에선 땅이 움직이니까."
 ],
 "choeyeong": [
  "formal",
  "resolve",
  "전리품을 분류하시오. 돌려줄 물건부터 따로 두어야 하오.",
  "금은보다 배를 지킨 사람의 손부터 살피시오."
 ],
 "choemuseon": [
  "formal",
  "precise",
  "포신은 나중이오. 화약을 덮어 둔 천이 젖지 않았는지 먼저 봅시다.",
  "한 번 잘 쏘았다고 배합이 맞았다는 뜻은 아니오. 다시 재어야 하오."
 ],
 "yiye": [
  "formal",
  "gentle",
  "떠나는 배의 이름은 한 번 더 불러 주시오. 멀어져도 기억할 수 있게.",
  "말이 통하지 않으면 손짓만으로도 기다리겠다는 약속은 할 수 있소."
 ],
 "shohashi": [
  "formal",
  "resolve",
  "세 섬의 사람에게 한 항구가 남의 고을로 느껴져서는 안 되오.",
  "작은 섬끼리 길이 닿으면 큰 바다를 건널 힘이 되오."
 ],
 "kukiyoshitaka": [
  "formal",
  "practical",
  "쇠판이 두꺼워도 선원이 돌아설 틈이 없으면 좋은 전선이 아니오.",
  "배의 넓이는 장부 숫자만으로 재지 마시오. 직접 걸어 보시오."
 ],
 "yudayou": [
  "formal",
  "precise",
  "칼을 한 번 더 휘두르기 전에 발이 흔들리지 않는지 보시오.",
  "이기려는 마음만 앞서면 물결이 먼저 등을 보게 만들오."
 ],
 "chenzuyi": [
  "plain",
  "blunt",
  "포구 하나를 쥐는 건 쉽지. 다시 배가 들어오게 하는 건 다른 문제야.",
  "힘으로 가져온 몫은 또 힘으로 지켜야 해. 그게 요즘 신경 쓰이는군."
 ],
 "wangzhi": [
  "formal",
  "account",
  "이 장부는 어느 세관에서도 펼치기 어렵소. 그래도 빚은 빚이지.",
  "칼만 믿고 장사를 하면 물건을 살 사람까지 사라지오."
 ],
 "parameswara": [
  "formal",
  "account",
  "믈라카를 바다의 문이라 부르지만 문은 열려 있어야 뜻이 있소.",
  "한 번 들른 배보다 다시 오는 배가 더 반갑소. 그게 항구의 힘이오."
 ],
 "gajahmada": [
  "formal",
  "resolve",
  "남양의 약속을 한 줄로 적지 맙시다. 항구마다 사정이 다르오.",
  "맹세를 지키려면 사람들의 말을 모아야 하오. 깃발만 모으는 건 쉽소."
 ],
 "turgutreis": [
  "formal",
  "blunt",
  "항로 밖으로 밀려난 작은 배부터 찾으시오. 대열은 다시 만들면 되오.",
  "지중해의 거센 바람도 기다릴 때가 있소. 속도만으로는 바람을 못 이기오."
 ],
 "albuquerque": [
  "formal",
  "resolve",
  "항구를 얻었다는 장계보다 그것을 지키는 보급표가 더 길더군.",
  "방어할 자리가 없다면 좋은 항구라고 부르기 어렵소."
 ],
 "kunjali": [
  "formal",
  "resolve",
  "내일 아침 어선이 출항할 수 있을 때 비로소 바다를 지킨 것이오.",
  "캘리컷 앞에서 노를 잡는 어부에게도 이 길은 전장이 아니라 삶이오."
 ],
 "magellan": [
  "formal",
  "inquirer",
  "둥글게 이어질 바다라 해도 아직 모르는 선은 점선으로 그립시다.",
  "끝까지 가고 싶소. 다만 돌아갈 물길을 찾는 것도 끝까지 가는 일이오."
 ],
 "stortebeker": [
  "plain",
  "blunt",
  "몫은 다 같이 나눠. 선장이라고 한 자루 더 가져가진 말고.",
  "큰 배 가진 자의 셈법이 늘 옳았다면 우리가 이 바다에 나오지도 않았겠지."
 ],
 "henrique": [
  "formal",
  "inquirer",
  "직접 떠나지 못하는 자리에서도 귀항한 사람을 먼저 만나야 하오.",
  "빈 해도 한 장은 출항을 재촉하는 편지보다 더 많은 질문을 품고 있소."
 ],
 "pirireis": [
  "formal",
  "precise",
  "선 하나 옆에 누가 알려 준 물길인지 써 둡시다. 해도에도 이름이 필요하오.",
  "이 해도의 옛 선과 새 선이 다르군. 둘 중 하나를 지우기 전에 이유를 찾아봅시다."
 ],
 "nuraini": [
  "polite",
  "gentle",
  "약속을 두 말로 옮겼어요. 이제 두 분이 같은 날을 뜻하는지 묻겠습니다.",
  "낯선 말을 배울 땐 제 말부터 천천히 해야 한다는 걸 오래전에 배웠어요."
 ],
 "vikram": [
  "formal",
  "precise",
  "첫 발을 아끼면 두 번째 발을 고를 시간이 생기오.",
  "캘리컷에서 포를 배울 때 명중보다 안전한 장전부터 배웠소."
 ],
 "amina": [
  "polite",
  "account",
  "장부 합계는 맞지만 짐꾼에게 돌아갈 몫을 아직 안 적었네요.",
  "물건을 싸게 샀다고 기뻐하기 전에 누가 값을 치렀는지 살펴봐요."
 ],
 "elenabardi": [
  "polite",
  "account",
  "약속을 지킬 사람이 빠진 계약이라면 합계가 맞아도 소용없어요.",
  "바르디 장부를 펼치면 오래된 서명이 먼저 눈에 들어옵니다."
 ],
 "ingrid": [
  "polite",
  "cautious",
  "북쪽에선 낮이 짧아지면 귀항부터 생각해요. 지금도 그 버릇이 남았죠.",
  "안개가 걷힐 줄 모르겠으면 마른 장작부터 챙겨 둬요."
 ],
 "columbus": [
  "formal",
  "inquirer",
  "서쪽에 육지가 있을 거라 믿소. 아직 내 눈으로 본 것은 아니오.",
  "추측과 실제 지나간 물길은 다른 먹으로 적읍시다."
 ],
 "ibnmajid": [
  "formal",
  "precise",
  "별이 가려진 밤에도 바닷길은 사라지지 않소. 물살과 바람을 함께 읽으시오.",
  "별 하나를 안다고 바다 전체를 안다는 뜻은 아니오. 오늘도 새로 재어 봅시다."
 ],
 "ibnbattuta": [
  "formal",
  "inquirer",
  "궁정의 이야기는 화려했지만 그날 밤 젖은 천막이 더 선명하게 기억나오.",
  "다녀온 포구의 사람들 말을 적으면 같은 길도 여러 번 여행한 듯하오."
 ],
 "vascodagama": [
  "formal",
  "resolve",
  "바람 없는 날이 빠지면 항해 기록은 거짓이 되오. 기다린 날도 적읍시다.",
  "가고 싶은 길과 지금 갈 수 있는 길부터 구분해 봅시다."
 ],
 "drake": [
  "plain",
  "blunt",
  "따라갈 수 있다고 돌아올 수 있는 건 아니야. 거리부터 재 봐.",
  "남의 깃발을 쫓다 우리 돛의 상태를 놓치면 바보짓이지."
 ],
 "davinci": [
  "formal",
  "inquirer",
  "작업장 모형은 잘 돌았소. 이제 갑판에서 손잡이를 직접 돌려 봅시다.",
  "이 장치가 왜 틀렸는지 그려 두면 잘 돌아간 장치보다 많은 걸 배울 수 있소."
 ],
 "matteoricci": [
  "polite",
  "inquirer",
  "다른 이름으로 불리는 별도 같은 하늘에 뜹니다. 두 지도에 모두 적어 보지요.",
  "뜻이 맞지 않는 말은 억지로 붙이지 말고 빈곳을 남겨 둡시다."
 ],
 "barbarossa": [
  "plain",
  "resolve",
  "같은 깃발을 보고도 다른 쪽으로 갔다면 신호부터 다시 보자.",
  "함대의 힘은 큰 배 하나가 아니라 서로 기다려 주는 배들이야."
 ],
 "wx_brazil": [
  "polite",
  "gentle",
  "사구 만은 늦게 돌아온 고깃배를 먼저 들여보내요. 우리도 자리를 비워 둬요.",
  "오늘 모래톱 끝은 어제보다 길어 보여요. 물때를 다시 알아볼게요."
 ],
 "wx_japan": [
  "polite",
  "precise",
  "바깥모래 포구를 어제 지났어도 오늘 다시 깊이를 재어 볼게요.",
  "고깃배가 가는 얕은 물길과 화물선이 갈 길은 구분해야 해요."
 ],
 "wx_australia": [
  "polite",
  "practical",
  "큰 배가 먼저 닿아도 작은 배가 쉴 곳은 남겨 둡시다.",
  "붉은 흙 만에 닿기 전에 측심줄을 한 번 풀어 볼게요."
 ],
 "hanseol": [
  "plain",
  "blunt",
  "칼은 내려놔. 배판을 손보는데 칼집이 자꾸 걸리거든.",
  "싸움판은 익숙하지만 나무가 삐걱거리는 소리는 아직 어렵네."
 ],
 "ushi": [
  "polite",
  "gentle",
  "가는 길은 알려 드릴게요. 다만 돌아오는 날 물때도 기억해 주세요.",
  "류큐의 바람은 같은 해안에서도 다르게 불어요. 한 섬의 말로 다 설명하지 못하죠."
 ],
 "soun": [
  "polite",
  "practical",
  "포가 안 나가면 처음엔 망치도 들지 마세요. 어디가 막혔는지부터 봐요.",
  "쇠를 다 쓰고 나니 못 하나가 아까워요. 부러진 것들도 모아 뒀죠."
 ],
 "sari": [
  "polite",
  "account",
  "상인 셋이 다른 값을 부르면 짐꾼에게 물어봐요. 그쪽이 옮긴 양은 알 테니까요.",
  "이 물건 이름은 세 가지나 되지만 무게는 하나예요. 먼저 재 볼까요?"
 ],
 "laila": [
  "polite",
  "gentle",
  "약재 이름 옆에 어디서 구할지도 적어 둘게요. 다 떨어지면 곤란하니까요.",
  "아픈 사람이 자꾸 괜찮다고 하네요. 그 말은 한 번 더 살펴볼 이유죠."
 ],
 "luqingying": [
  "polite",
  "resolve",
  "창을 맞잡기 전에 갑판을 비우겠습니다. 전선은 사람으로 움직이니까요.",
  "복주에서 배운 구령은 기억합니다. 함께 훈련하던 얼굴도요."
 ],
 "tsukishimarei": [
  "plain",
  "blunt",
  "칼을 뽑은 이유부터 말해. 이유가 없다면 겨룰 생각도 없으니까.",
  "도장 간판보다 마지막에 검을 거두는 모습을 더 믿어."
 ],
 "yeomunhui": [
  "polite",
  "inquirer",
  "두 분의 약속이 같은 뜻인지 제가 한 번 더 물어볼게요.",
  "낯선 말도 제 귀에 익을 때까지는 먼저 듣고 천천히 대답하려고요."
 ],
 "suyao": [
  "polite",
  "account",
  "비단을 다 팔았다고 끝이 아니에요. 누가 돈을 받고 누가 빚졌는지까지 봐요.",
  "흥정할 때 제 눈을 보지 말고 저울을 보세요. 웃는 얼굴에도 숫자는 숨거든요."
 ],
 "yunharin": [
  "polite",
  "precise",
  "구름 때문에 오늘 별 높이를 못 쟀어요. 그 빈칸도 기록해 둬야겠죠.",
  "서운관에서는 관측값 옆에 날씨를 남겼어요. 갑판에서도 잊지 않을게요."
 ],
 "goeunhae": [
  "polite",
  "practical",
  "물에 빠지면 숨부터 참으려 하지 마세요. 수면이 어디 있는지 먼저 보세요.",
  "제주 바다에서 떠 있을 때 배운 게 있어요. 몸에 힘을 빼는 것도 힘이더라고요."
 ],
 "hansodam": [
  "polite",
  "gentle",
  "약상자 맨 위에는 깨끗한 천을 놓았어요. 귀한 약보다 먼저 필요할 때가 많거든요.",
  "다친 사람이 자기 차례를 양보하면 다른 사람도 같이 살펴봐 드릴게요."
 ],
 "minaseshino": [
  "polite",
  "precise",
  "이길 수 있는 싸움입니다. 하지만 해야 하는 싸움인지는 아직 판단하지 않았어요.",
  "작전판에는 후퇴할 칸도 남겨 두겠습니다. 그쪽이 없는 작전은 완성되지 않았지요."
 ],
 "nakandakarichiru": [
  "polite",
  "gentle",
  "별이 알려 준 방향과 바람이 다르면 둘 다 적어 두어요. 어느 쪽도 꾸며내지 않고요.",
  "바닷바람이 잠잠해지면 하늘의 소리가 더 잘 들리는 듯해요. 잠시 함께 봐요."
 ],
 "tranthihoa": [
  "polite",
  "precise",
  "포를 한 번 더 쏘기보다 포가 식을 때를 기억해 주세요.",
  "화약을 섞은 사람이 장전한 사람 손을 봐야 안심이 돼요."
 ],
 "gyebaek": [
  "formal",
  "resolve",
  "물러날 길부터 정하시오. 돌아갈 곳을 아는 사람은 함부로 쓰러지지 않소.",
  "오천을 기억하는 마음으로 오늘의 선원 명단도 읽겠소."
 ],
 "seondeok": [
  "formal",
  "inquirer",
  "아무도 보지 못한 하늘을 그럴듯하게 그리지는 맙시다. 내일 다시 보면 되오.",
  "작은 관측 하나가 여러 사람의 길을 밝힐 수도 있소. 서두르지 마시오."
 ],
 "bidam": [
  "formal",
  "inquirer",
  "나를 따르지 않는 이의 말부터 듣겠소. 그래야 내가 모르는 것을 알 테니.",
  "한 번 잘못 고른 길을 다시 걸을 필요는 없소. 돌아서도 되오."
 ],
 "parkmujin": [
  "polite",
  "blunt",
  "쌀자루 하나는 또 실으면 돼요. 노를 놓친 사람부터 찾아야죠.",
  "뱃사공은 손님이 젖기 전에 먼저 젖어 보는 법이라 배웠습니다."
 ],
 "danbi": [
  "polite",
  "precise",
  "화살이 어긋났을 때 바람보다 제 발을 먼저 살폈어요. 대포도 마찬가지겠죠?",
  "한 발만 더 쏘자는 말에 흔들리지 않도록 발밑을 제대로 익혀 둘래요."
 ],
 "iwaisosuke": [
  "polite",
  "account",
  "물건이 늦어져도 약속한 날짜만은 지울 수 없지요. 먼저 연락을 남깁시다.",
  "장부의 빈 줄은 그저 빈 줄이 아닙니다. 누군가의 몫일 수도 있으니."
 ],
 "xulan": [
  "polite",
  "gentle",
  "처음 보는 약재는 이름보다 어떻게 쓰는지부터 물어보겠습니다.",
  "의원이라도 모르는 약을 안다고 할 순 없어요. 현지에서 다시 확인하지요."
 ],
 "lequang": [
  "polite",
  "cautious",
  "같은 항로라도 떠나는 시각이 다르면 물살이 달라집니다. 그때까지 적어 둘게요.",
  "바닷길은 눈앞에 있지만 서두르면 놓치는 때가 있죠. 조금 더 살피겠습니다."
 ]
};

const TONE={
 inquirer:['잠깐, 다시 살펴보죠.','한 번 더 살피세.','다시 한번 보자.'],
 resolve:['우선 할 일을 정하죠.','먼저 할 일을 정합시다.','우선 할 일부터 정하자.'],
 account:['셈을 한번 해 볼까요?','셈을 다시 해 봅시다.','계산부터 해 보자.'],
 cautious:['서두르지는 말아요.','서두르지 맙시다.','서두르지 말자.'],
 blunt:['핵심부터 말씀드릴게요.','요점만 말하겠소.','길게 말할 것 없지.'],
 precise:['확인한 것부터 말씀드리죠.','확인한 것부터 말하겠소.','확인한 것부터 말할게.'],
 gentle:['잠시 함께 살펴봐요.','잠시 함께 살펴봅시다.','잠깐 같이 살펴보자.'],
 practical:['우선 눈앞의 일부터 보죠.','눈앞의 일부터 보시오.','눈앞의 일부터 보자.']
};
const idOf=id=>id==='hero'?W.JV?.S?.hero:id;
const col=p=>p.register==='plain'?2:p.register==='formal'?1:0;
function profile(id){
 id=idOf(id);
 const d=Object.hasOwn(DATA,id)?DATA[id]:null,c=W.JVCOMP?.C?.[id]||W.JV?.HEROES?.find(h=>h.id===id);
 if(d)return {id,register:d[0],tone:d[1],personal:true,role:c?.role||c?.good||'',grade:W.JVCOMP?.grade?.(id),age:c?.age||Number((c?.who||'').match(/(?:남|여)\s*(\d+)/)?.[1])||null,origin:c?.nat||(c?.hero?W.JV?.HEROES?.find(h=>h.id===c.hero)?.nat:null)||c?.who?.split(' · ')[0]||'',relation:c?.hero||null};
 if(!c)return null;
 // Generated sailors are not given invented biographies. Determine delivery
 // by role, not nationality/sex. Unknown recruits remain ordinary polite.
 const role=c.role||'',tone=/교역|외교/.test(role)?'account':/항해|측량|관측/.test(role)?'cautious':/선의/.test(role)?'gentle':/선장|갑판장/.test(role)?'blunt':/포수/.test(role)?'precise':'practical';
 return {id,register:'polite',tone,personal:false,role,grade:c.gr};
}
function entries(id){const d=DATA[idOf(id)];return d?[['thought',d[2]],['memory',d[3]]]:[];}
function reply(id,answer){
 const p=profile(id);if(!p)return '좋은 말씀입니다.';
 // These are acknowledgements, not artificial relationship/quest changes.
 if(p.register==='plain')return {inquirer:'그 생각도 일리가 있네.',resolve:'좋아. 그 판단을 기억하지.',blunt:'알겠어. 그럼 그렇게 하자.',account:'그렇게 계산해 보지.',cautious:'그래. 한 번 더 확인하자.'}[p.tone]||'그래, 그렇게 생각하는군.';
 if(p.register==='formal')return {inquirer:'그 의견도 기록해 두겠소.',resolve:'그 판단을 기억하겠소.',account:'그렇게 셈해 보겠소.',cautious:'좋소. 다음에도 한 번 더 살피지요.',blunt:'알겠소. 명심하리다.',gentle:'말씀을 새겨듣겠소.'}[p.tone]||'그 말씀을 기억하겠소.';
 return {inquirer:'그런 생각도 있군요. 기록해 둘게요.',precise:'좋습니다. 그 의견도 고려하겠습니다.',account:'그렇게도 셈해 볼 수 있겠네요.',gentle:'그렇게 말씀해 주시니 알겠어요.',cautious:'네. 다음에도 살펴보겠습니다.'}[p.tone]||'좋아요. 기억해 둘게요.';
}
// Exact suffixes only; never alter numerical confidence, direction, quest clues,
// quotation marks or an unknown sentence. This is used solely by generated advice.
function style(id,text){
 const p=profile(id);if(!p||typeof text!=='string')return text;
 const suffixes=[
 ['살펴봐요.','살펴봅시다.','살펴보자.'],
 ['몰라요.','모르오.','몰라.'],
 ['떨려요.','떨리는군.','떨리네.'],
 ['살펴봐요!','살펴보시오!','살펴보자!'],
 ['있어요!','있소!','있어!'],
 ['있어요.','있소.','있어.'],
 ['했어요.','했소.','했어.'],
 ['확인해 봐요.','확인해 봅시다.','확인해 보자.'],
 ['확인해 보세요.','확인해 보시오.','확인해 봐.'],
 ['확인해 볼까요?','확인해 보겠소?','확인해 볼까?'],
 ['살펴볼까요?','살펴보겠소?','살펴볼까?'],
 ['읽어 볼까요?','읽어 보겠소?','읽어 볼까?'],
 ['나올 듯합니다.','나올 듯하오.','나올 듯해.'],
 ['있을 것 같습니다.','있을 듯하오.','있을 것 같아.'],
 ['틀릴 수도 있어요.','틀릴 수도 있소.','틀릴 수도 있어.']
 ];
 if(p.register==='polite')return text;
 // Each exact ending can appear once; confidence suffix stays intact.
 for(const a of suffixes.sort((a,b)=>b[0].length-a[0].length)){
  const needle=a[0],repl=a[col(p)];
  text=text.split(needle).join(repl);
 }
 return text;
}
function hint(id,h){
 const p=profile(id);if(!p||!h?.text)return h?.text;
 // Prefix by personality only when it doesn't imply a discovery or knowledge
 // not present in the original; factual sentence is otherwise unchanged.
 const opening=h.kind==='quest'?
  ['의뢰 장부를 떠올려 보니요.','지난 의뢰를 떠올려 보니 말이오.','지난 의뢰를 생각하니 말인데.']:
  p.tone==='cautious'?['서두르지 말고요.','서두르지 맙시다.','서두르지 말고.']:
  p.tone==='inquirer'?['잠깐, 주변을 한번 볼까요?','잠깐, 주변을 살펴봅시다.','잠깐, 주변 좀 보자.']:
  p.tone==='precise'?['확실한 것은 아니지만요.','아직 확실하지는 않소.','아직 확실하진 않아.']:
  p.tone==='gentle'?['잠시 함께 살펴봐요.','함께 살펴봅시다.','잠깐 같이 보자.']:
  ['선장님, 잠깐만요.','선장, 잠깐.','잠깐!'];
 const prefix=opening[col(p)];
 return (prefix?prefix+' ':'')+style(id,h.text);
}
const object=(v,a,b)=>{
 const s=String(v),n=s.charCodeAt(s.length-1)-0xAC00;
 return s+((n>=0&&n<=11171&&n%28)?a:b);
};
function trade(id,{goods,port,mode,original}={}){
 const p=profile(id);if(!p||!goods||!port||typeof port!=='string'||typeof goods!=='string')return original;
 // Only call with a computed viable, profitable destination. No forecast,
 // quantity, cost or promise is invented here. Numeric detail is external.
 const g=object(goods,'을','를'),topic=object(goods,'은','는'),a=col(p);
 const target=port+'에';
 if(mode==='buyNearby'){
  const where=port+'에서도';
  const seen={account:[topic+' '+where+' 팔고 있어요. 매입 값을 비교해 보죠.',topic+' '+where+' 팔고 있소. 매입 값을 함께 셈해 봅시다.',topic+' '+where+' 파네. 매입 값도 비교해 보자.'],cautious:[topic+' '+where+' 살 수 있어요. 서두르지 말고 비교해 봐요.',topic+' '+where+' 살 수 있소. 값을 비교해 봅시다.',topic+' '+where+' 살 수 있어. 서두르지 말고.'],precise:[topic+' '+where+' 매입할 수 있습니다.',topic+' '+where+' 매입할 수 있소.',topic+' '+where+' 살 수 있어.']};
  return (seen[p.tone]||seen.precise)[a];
 }
 const join=mode==='buy'?'buy':mode==='sell'?'sell':null;
 if(!join)return original;
 const variants={
 account:join==='buy'?[g+' 여기서 사서 '+target+' 팔러 가 보죠. 셈이 더 좋겠습니다.',g+' 여기서 사서 '+target+' 가져가는 쪽이 나은 셈이오.',g+' 여기서 사서 '+target+' 팔면 더 남겠어.']:[topic+' '+target+' 가서 파는 쪽이 이익이 더 나겠어요.',topic+' '+target+' 가서 팔면 더 남을 듯하오.',topic+' '+target+' 가서 파는 게 셈이 더 낫겠어.'],
 cautious:join==='buy'?[g+' 여기서 사서 '+target+' 가져가는 편이 좋겠어요. 도착할 때 시세도 살펴봐요.',g+' 여기서 사서 '+target+' 가져가 봅시다. 도착할 때 값을 다시 보시오.',g+' 여기서 사서 '+target+' 가 보자. 시세는 다시 확인하고.']:[topic+' '+target+' 가서 팔아 보는 게 좋겠지만 도착할 때의 값도 확인해요.',topic+' '+target+' 가서 파는 편이 나을 듯하오. 시세는 다시 보시오.',topic+' '+target+' 가서 팔자. 도착하면 값부터 확인해.'],
 precise:join==='buy'?[g+' 여기서 사서 '+target+' 가져가는 쪽을 추천합니다.',g+' 여기서 사서 '+target+' 가져가는 편이 유리하오.',g+' 여기서 사서 '+target+' 가는 편이 유리해.']:[topic+' 현재 계산으로는 '+target+' 가서 판매하는 편이 유리합니다.',topic+' 현재 계산으로는 '+target+' 가서 파는 것이 유리하오.',topic+' 계산해 보니 '+target+' 가서 파는 게 낫겠어.'],
 blunt:join==='buy'?[g+' 이곳에서 사서 '+target+' 가져가죠. 그쪽 값이 낫습니다.',g+' 이곳에서 사서 '+target+' 가져갑시다. 그쪽 값이 낫소.',g+' 여기서 사서 '+target+' 가. 그쪽 값이 나아.']:[topic+' '+target+' 가서 팔죠. 그쪽 값이 낫습니다.',topic+' '+target+' 가서 파시오. 그쪽 값이 낫소.',topic+' '+target+' 가서 팔아. 그쪽 값이 나아.'],
 gentle:join==='buy'?[g+' 여기서 사서 '+target+' 가져가 보는 건 어떨까요?',g+' 여기서 사서 '+target+' 가져가 보는 게 어떻소?',g+' 여기서 사서 '+target+' 가 보면 어때?']:[topic+' '+target+' 가서 팔아 보는 건 어떨까요? 그 편이 좋겠어요.',topic+' '+target+' 가서 파는 편이 나을 듯하오.',topic+' '+target+' 가서 팔아 보면 어떨까? 그쪽이 낫겠어.']
 };
 const v=variants[p.tone]||variants[p.tone==='inquirer'?'gentle':p.tone==='resolve'?'blunt':'precise'];
 return v[a]||original;
}
function coverage(){return {named:Object.keys(DATA),count:Object.keys(DATA).length,lines:Object.keys(DATA).length*2};}
W.JVVOICE={profile,entries,reply,hint,style,trade,coverage};
})();
