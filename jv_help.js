/* 게임을 멈춘 채 찾아보는 항해 도움말. 저장 상태를 바꾸지 않는다. */
(() => {
'use strict';
const groups=[
 ['첫 항해',[
  ['다른 주인공으로 시작하기', '저장 불러오기 이어하기 자동저장 수동 슬롯 처음 새 게임 백업',
   '게임에서 「저장」을 눌러 수동 슬롯 3개 중 하나에 기록해요. 주인공마다 다른 슬롯을 쓰면 찾기 쉬워요.',
   '타이틀의 「불러오기」에서 수동 저장이나 이전 자동 저장을 고를 수 있어요. 「이어하기」는 가장 최근 자동 저장을 열어요. 브라우저나 기기가 달라지면 저장이 따라가지 않아요.'],
  ['처음에 어디로 가나요?', '튜토리얼 항해일지 진행중 길잡이 메인퀘스트 의뢰 이야기',
   '항구 첫 화면의 「다음 할 일」에서 메인 스토리·의뢰·인물 퀘스트를 골라요. 「임무 진행」으로 목적지 안내를 시작하고, 더 많은 목록은 「더보기」로 열어요.',
   '의뢰를 받았어도 보상을 받으려면 의뢰인에게 다시 가야 하는 경우가 있어요. 출항 전에 다음 목적지를 한 번 확인하세요.'],
  ['식량이 떨어지기 전에 보급하기', '식량 음식 물 수리 치료 전부보급 정비 마을 배고픔 피로',
   '항구의 「보급」 탭에서 자동 보급으로 식량과 물을 채우세요. 치료·수리도 필요하면 일괄 정비 비용을 먼저 확인하세요.',
   '항구가 드문 곳에는 보급 마을이 있어요. 해도에서 마을을 찾아 가까이 가 보세요. 다음 정박지까지 갈 보급이 있는지 출항 전에 확인하세요.'],
 ]],
 ['해도·교역',[
  ['배가 앞으로 가고 방향만 바꾸려면?', '조타 키 좌현 우현 자동전진 방향키 A D H 모바일 꾹 좌우 화면 반시계 시계',
   '바다 화면의 「조타」 또는 PC에서 H를 누르면 배가 계속 앞으로 가요. 화면 왼쪽을 누르면 반시계 방향(좌현), 오른쪽을 누르면 시계 방향(우현)으로 돌아요. 짧게 누르면 조금씩, 계속 누르면 계속 돌아요. PC의 ←·→ 또는 A·D와 조타 버튼도 그대로 쓸 수 있어요.',
   '「조타」를 다시 누르거나 「멈춤」을 누르면 멈춰요. 조타를 끈 다음 해도를 누르면 다시 목적지를 찍어 이동할 수 있어요. 두 손가락 확대·축소도 그대로 돼요.'],
  ['모바일 지도 손짓과 전체화면', '줌 확대 축소 한 손가락 위 아래 대각선 두 손가락 드래그 세 번 터치 트리플탭 전체화면',
   '해도나 해전 지도에서 두 손가락을 벌리면 확대, 모으면 축소돼요. 대각선으로 움직여도 돼요. 항해 중 한 손가락이나 마우스로 끌면 해도를 둘러볼 수 있어요. 「도구 → 내 배로」를 누르면 배를 다시 따라가요.',
   '지도의 같은 곳을 한 손가락으로 빠르게 세 번 누르면 전체화면을 켜거나 꺼요. 브라우저가 전체화면을 지원해야 해요. PC 해도에서는 마우스 휠이나 키보드의 +·− 키를 쓰세요. 항해 배속은 화면 오른쪽 아래 「×1」을 눌러 ×1·×2·×4 중 선택해요. 배속을 높이면 항해 날짜도 더 빠르게 흘러요.'],
  ['게임 창의 위치와 크기 바꾸기', '화면 배치 크기 조절 HUD 전체화면 필살 버튼 이동 초기화',
   '「화면 배치·크기 조절」이 보이면 눌러요. 옮길 창을 끌고, 크기를 바꿀 때는 오른쪽 아래 모서리를 끌거나 ＋·－를 써요.',
   '「완료」로 지금 화면의 배치를 저장해요. 바꾸기 전으로 돌아가려면 「취소」, 게임의 원래 위치로 돌리려면 「기본 배치」를 고른 뒤 「완료」를 누르세요.'],
  ['자동항해와 경유 항해', '자동이동 세계지도 줌 바다 해협 해역 항구 거리 물길 속도 목적지',
   '해도에서 알고 있는 항구를 골라 예상 날짜, 물과 식량, 보급비, 특산품을 확인하고 출항해요.',
   '직항이 없다면 「경유 자동 항해」가 나오는지 보세요. 각 항구에서 보급비를 내며 이어가요. 전투나 이야기, 보급 부족이 생기면 멈출 수 있어요. 함대 속도는 가장 느린 배에 맞춰요.'],
  ['바다 위 해와 달, 비와 폭풍우', '날씨 하늘 낮 밤 조명 초승달 보름달 위상 게임 날짜',
   '항해 시간은 해가 뜨고 지는 모습으로 볼 수 있어요. 하늘 띠만 어두워지고, 아래 해도는 밝기를 유지해요. 달 모양은 게임 속 날짜에 따라 달라져요.',
   '빗줄기와 번개는 날씨를 보여 줘요. 항해 전에 필요한 식량과 물은 날씨 그림이 아니라 항구의 출항 안내에서 확인하세요.'],
  ['잠긴 해역과 항구 투자', '투자 상업 공업 조선 명성 잠금 자물쇠 개방 3단계 새로운 바다 돈',
   '항구의 다음 해역 안내에서 지금 모자란 투자와 명성을 확인하세요. 상업은 조합, 공업은 항구, 조선은 조선소에서 투자해요. 항구별·분야별 월 1회이며 매월 1일 다시 투자할 수 있어요.',
   '2단계는 세 분야 투자 2레벨과 명성 합 100, 3단계는 투자 3레벨과 명성 합 300이 필요해요. 세 분야를 서로 다른 항구에서 올려도 돼요. 3단계에 도달하면 나머지 해역이 열려요. 이야기 항로나 항구 발견 조건은 따로 남을 수 있어요.'],
  ['시장 재고가 부족하면?', '구매 한도 재고 품목 수량 상업 투자 명성 특산품 회복 보충 대항',
   '항구마다 품목별 재고가 있어요. 기본 식료품과 일부 특산품은 처음부터 살 수 있고, 상업 투자를 늘리면 판매 품목이 늘어나 4단계에서 모두 열려요. 시장의 잠긴 교역품 안내를 확인하세요. 기본 구매 한도는 50개에 상업 투자 단계마다 25개씩 더해져요. 명성에 따라 늘고, 명의 대항과 특산품은 각각 1.5배, 일부 전설 항해 스킬도 한도를 높여요.',
   '구매 재고와 판매 한도는 각각 따로 계산해요. 게임 달력 매월 1일에 모든 항구의 한도가 전량 갱신돼요. 시장에서 다음 갱신일까지 남은 일수를 확인할 수 있어요. 기본 판매 한도는 품목마다 60개 + 상업 투자 단계마다 30개예요. 전리품도 판매 한도가 적용돼요. 「전체」 구매는 재고·짐칸·돈의 범위 내에서 이루어져요.'],
  ['어디서 사고팔면 좋나요?', '시장 아이템 특산품 시세첩 장사 소문 교역 적재품 전부판매 팔기',
   '시장 왼쪽은 구매, 오른쪽 짐칸은 판매예요. 짐칸의 수익률을 확인하세요. 45% 이상이면 금빛 테두리가 반짝이며, 평균 매입가가 0인 물건은 수익률이 표시되지 않아요. 전리품이 섞이면 총 매입비용을 총수량으로 나눠 계산해요.',
   '주막의 장사 소문은 시세첩에 남지만 틀릴 수도 있어요. 팔기 전에 최근 시세를 확인하세요. 짐칸 물품을 빠르게 두 번 누르면 해당 품목을 이번 달 판매 한도 안에서 전량 팔아요. 모든 품목을 팔려면 「적재품 전부 팔기」를 누르세요.'],
  ['교역 조언으로 보급하고 출항하기', '교역 담당관 교역상 도착일 재고 매입 한도 매월 갱신 승낙 자동항해 수리 보급 선원',
   '기함에 교역상을 두고 시장에서 물품 상세를 열어요. 교역 숙련이 높으면 가까운 다른 판매처도 알려 줘요. 지금 항구가 매입을 멈췄다면 아직 받아 줄 만한 항구를 찾아요.',
   '추천은 예상 도착일의 시세·재고·매입 한도예요. 월 1일보다 일찍 도착하면 갱신을 기다려야 할 수 있어요. 실제 거래는 입항한 날의 한도를 따라요.',
   '「승낙 · 출항」은 물건을 자동으로 사거나 팔지 않아요. 확인한 비용으로 보급·수리하고 배마다 선원 80%까지 채운 뒤 목적지로 출항해요. 이미 80%를 넘는 선원은 내리지 않아요.'],
 ]],
 ['탐사·보상',[
  ['유적과 보물의 첫 단서', '보물찾기 소문 루머 탐험 지도조각 주변조사 F키 발견록 단서 주점 주막',
   '「주막 → 유적·보물 소문」에서 단서를 들어요. 처음 들은 소문은 항해일지의 「탐사」에서 다시 볼 수 있어요.',
   '해당 바다에서 모바일은 오른쪽 아래 「조사」, PC는 F키로 바로 주변을 조사할 수 있어요. 측량에 능한 동료가 있으면 도움이 돼요. 찾은 것은 발견록에 남아요.'],
  ['토큰 상점은 어디 있나요?', '토큰 상점 교환 조합 모항 시작도시 한양 경강 전설 열두척 보선 가격',
   '인물 의뢰나 이야기를 마치거나 유적·보물을 처음 찾으면 토큰을 받아요. 같은 곳을 다시 조사하거나 소문만 들어서는 받지 못해요.',
   '토큰 10개를 처음 모으면 동료가 알려줘요. 그 뒤 주인공이 처음 출발한 항구에 금빛 「토큰 상점」 버튼이 생겨요. 해람은 한양(경강), 아카네는 아카마가세키, 린은 천주, 질 이아네스는 리스본, 니콜로는 캘리컷, 그레이스는 런던이에요.',
   '교환에 필요한 토큰: 장비 10개, 4티어 배 12개, 전설 인물 15개, 5티어 배 18개, 보선 20개, 「열두 척」 30개. 4·5티어 배는 다시 교환할 수 있어요. 구입 전 세부 능력과 옆모습도 확인할 수 있어요. 「열두 척」과 「보선」은 각각 이야기 보상 1척, 토큰 교환 1척까지 얻을 수 있어요.'],
 ]],
 ['동료·함대',[
  ['전설 인물을 만나고 영입하기', '동료 장수 명사록 계약금 영입 퀘스트 주막 이름난 사람 이순신 정화',
   '바다 메뉴의 「명사록」에서 인물이 있는 해역과 만나는 조건을 먼저 확인하세요. 전설 인물은 주막에서 만날 수 있고, 일부는 탐사 중에 만나요.',
   '놓친 인물은 이름을 대고 묻거나 항해일지의 동료 의뢰를 확인하세요. 겨루기와 해전 영입 임무는 준비창에서 능력치와 함대 상태를 먼저 비교할 수 있어요. 준비하고 나중에 도전하거나 수련·장비·보급·조선소로 이동해도 임무는 그대로예요.'],
  ['배마다 선원 수·직책·장비 확인하기', '고용 해고 부상 최소 선원 선장 기함 자동분배 수동 장착 해제 탈착 창고',
   '보급 화면에서는 배별 선원 수를 보고 고용하거나 내릴 수 있어요. 원거리로 가기 전에 인원을 줄이면 식량과 물을 덜 쓰지만 전투에 불리해요.',
   '인물 창이나 조선소의 「직책 배치」에서 선장과 직책을 정해요. 함대 전체·배 한 척 중 범위를 고르고, 미리 보기에서 누구를 어디에 두는지 확인한 뒤 적용해요. 담당자를 유지하려면 직책 칸의 자물쇠를 잠그세요.',
   '인물이나 배 정보에서 장비를 바꿔요. 손으로 고르면 다른 동료가 쓰던 장비도 옮길 수 있어요. 자물쇠가 잠긴 칸은 먼저 잠금을 풀어야 바꿀 수 있어요. 자동 장착은 비어 있고 잠기지 않은 칸만 채워요.'],
  ['사각돛과 삼각돛 바꾸기', '돛 종류 형식 선박 개조 삼각돛 사각돛 순풍 역풍 맞바람 조선소',
   '조선소의 내 함대에서 배마다 사각돛이나 삼각돛을 고를 수 있어요. 바꾸는 데 돈이 들지 않고 기존 장비도 그대로예요.',
   '삼각돛은 순풍에서 속도 −1, 역풍에서 +2예요. 정확한 옆바람과 잔잔한 날에는 사각돛과 같아요. 함대는 그 바람에서 가장 느린 배에 맞춰요.'],
  ['편대 위임과 이익금', '휘하 편대 편성 위임 파견 수익 송금 지원금 동료 급료 대기소',
   '편대 화면에서 담당 인원과 배를 정한 뒤 「위임」을 눌러 보내요. 위임된 동료는 내가 타는 함대에는 배치할 수 없어요.',
   '달이 지나 항구에 입항하면 휘하 편대의 이익금 안내를 받을 수 있어요. 모항 대기소에서 동료에게 맡기는 임무와는 별개예요.'],
  ['숙련과 수련서', '레벨 능력 특성 훈련 수련소 학습 책',
   '숙련은 항해·교역·전투 같은 행동으로 올라요. 해역 발전 1단계에는 Lv2, 2단계에는 Lv4, 남은 해역이 모두 열리는 3단계에는 Lv10까지 성장해요. 이미 높은 숙련은 낮아지지 않아요. 인물 창에서 숙련과 성장 상한을 확인하세요.',
   '수련소에서 얻은 수련서는 인물 특성칸에 끼워요. 중급 수련은 같은 계열의 기초를 익힌 뒤에 배울 수 있어요.'],
  ['대기소 임무와 동료 봉급', '월급 급료 봉급 증축 초과 인원 쉬는 동료 맡기기 임무',
   '배에서 내린 동료는 모항 대기소에서 쉬거나 임무를 맡을 수 있어요. 결과는 항구에 들어올 때 소식으로 확인하세요.',
   '항해일지 위쪽에서 월 고정지출과 가장 가까운 지급 예정일·금액을 확인하세요. 동료 봉급은 매달 1일, 고용한 통역료는 각 고용일을 기준으로 30일마다 나가요. 밀린 동료 봉급은 월 고정지출과 따로 표시하고, 다음 동료 봉급일의 예정 금액에는 포함해요. 돈이 부족해 봉급이 계속 밀리면 동료가 떠날 수 있어요.'],
  ['조정에서 왕명을 받기', '왕명 총애 나라 벼슬 승진 조정 녹봉 천거',
   '주인공이 섬기는 조정에서 왕명을 받아 완료해서 보고하면 총애와 보상을 받아요. 한 번에 하나씩 진행해요.',
   '높은 벼슬을 원하면 총애와 명성, 완료한 왕명 수를 확인하세요. 벼슬에 따라 녹봉이나 항구 혜택을 받을 수 있어요.'],
 ]],
 ['해전',[
  ['해적을 만났을 때', '도망 도주 철수 거리 상납금 도망가기 전투스킵 자동 해전 결과',
   '해적 조우 창에서 가능한 선택을 확인하세요. 해전 스킵은 전투력으로 즉시 결과를 내는 기능이지, 승리나 무피해를 보장하지 않아요.',
   '전투 중에는 기함을 전장 가장자리로 옮기면 도주를 시도할 수 있어요. 성공률은 화면에 나오고, 실패하면 적이 움직인 뒤 다시 시도할 수 있어요.'],
  ['선회력과 맞바람', '선회력 회전 방향 속도 이동력 선박 스탯',
   '선회력이 높을수록 항해 중 뱃머리를 빨리 돌려요. 자동항해도 굽은 길에서 방향을 빨리 맞춰요.',
   '해전에서는 선회 7 이상인 배는 한 턴에 60도 회전 한 번이 무료예요. 그 뒤부터는 60도를 돌 때 이동력 1칸을 써요. 7과 8의 해전 회전 비용은 같아요.'],
  ['해전 시작 전에 진형과 배 자리 정하기', '종렬 횡렬 쐐기 학익 호위 분산 시작 위치 드래그 스와이프 멀티터치',
   '보통 해전에서는 「해전 준비 · 진형 배치」가 열려요. 여섯 그림의 장단점을 비교하고, 배 그림을 끌거나 자리 두 곳을 차례로 눌러 서로 바꿔요. 두 손가락이 닿아 드래그가 취소되면 한 손가락으로 다시 끌어 주세요.',
   '「이 배치로 전투 시작」을 눌러야 적용돼요. 「전투 취소」는 싸우지 않고 바다나 항구로 돌아가요. 이 해전의 시작 자리만 바꾸며 평소 함대 순서와 장비는 그대로예요. 진형 보정은 두 번째 턴 끝까지, 이동 보정은 첫 턴만 적용돼요. 한 척이거나 해전 스킵을 쓰면 보정은 없어요.'],
  ['해전 조작과 자동전투', '이동 공격 포격 백병 백병전 일기토 1:1 턴 종료 자동 끄기 우선 기술',
   '아군 배를 골라 이동하거나 포격하세요. 적이 옆구리 쪽에 있을 때 화력이 가장 세요. 가까이 붙으면 「갈고리」로 백병전을 시도할 수 있어요. 내·병·사는 내구·선원·사기예요. 배의 행동을 마치면 「턴 종료」를 누르세요.',
   '자동전투를 켤 때 배마다 우선 기술을 최대 3개 정해요. 먼저 고른 기술을 못 쓰면 다음 기술을 시도해요. 직접 조작하려면 「자동전투 끄기」를 누르세요.'],
  ['백병전은 몇 합까지 하나요?', '갈고리 계백 최영 사기 항복 백병전 두 합 1대1',
   '양쪽에 싸울 선원과 기세가 남으면 다음 합을 이어 가요. 보통 최대 3합, 백병 특화가 발동하면 최대 4합이에요. 합 사이에 적 지휘관이 1대1을 걸 수 있어요. 해전 1대1에서 체력이 30% 이하가 되면 같은 배의 동료가 한 번 대신 나설 수 있어요.',
   '상대가 아직 선원을 많이 보유하고 있다면 사기만 낮다고 바로 항복하지 않아요. 적의 선원과 사기를 함께 보세요.'],
  ['거북선의 용머리 화염', '거북선 열두척 용머리 화염 불 화재 불붙음',
   '거북선과 「열두 척」은 앞쪽 두 칸의 부채꼴 안에 있는 적에게 용머리 화염을 쓸 수 있어요.',
   '맞은 적 배는 내구와 선원을 잃고 반드시 불이 붙어요. 한 번 쓰면 다시 쓰기까지 3턴이 걸려요.',
   '거북선의 기본 철환 사격은 5연사예요.'],
  ['직책 특화기를 어떻게 쓰나요?', '직책 특화기 고유 기술 고유 커맨드 직책 전설 에픽 갑판장 포수 측량사 교역상 흥정 수리',
   '인물 → 능력·숙련에서 직책 특화기와 필요한 직책을 확인하세요. 직책 후보와 자동 분배 미리 보기에서도 기술 이름을 눌러 효과를 펼쳐 볼 수 있어요.',
   '해전에서 「✦ 직책 특화기」를 누르고 배를 골라 명령을 사용하세요. 공격·수리는 배의 행동을 마쳐요. 방어 명령은 무료로 준비하며 이번 턴 적 공격에 적용돼요. 다음 턴부터 재사용할 수 있고 전설 게이지는 쓰지 않아요.',
   '갑판장으로 배치된 결투 기술 보유자는 직접 1대1에 나설 때 직책 특화기를 선택하고 공격·방어 높이를 골라요. 이번 차례에 한 번 시도하고 다음 해당 차례부터 다시 쓸 수 있어요.',
   '교역 직책 특화기는 시장의 흥정 준비, 탐험 직책 특화기는 항해 도구 또는 내 배 주변 조사 메뉴에서 직접 쓸 수 있어요. 자동전투는 AI가 기술을 사용해요.'],
  ['전설 기술과 필살 게이지', '전설스킬 집중 필살 버프 디버프 공격형 지원형 쿨타임 100 200',
   '아군의 포격·백병전 공격으로 게이지가 차요. 공격형 필살은 첫 턴 이후에 쓸 수 있고, 100을 써요. 최대 200까지 모이며 인물마다 해전당 한 번, 한 턴에 공격형 하나만 사용해요. 필살 버튼에서 사용 순서를 정해 예약할 수 있어요.',
   '지원형은 게이지 소모 없이 처음부터 쓸 수 있고, 효과가 끝난 뒤 두 턴을 기다리면 반복 사용해요. 공격형은 예약 순서에서 발동 가능한 기술을 자동으로 사용해요. 동료는 출항 전에 직책을 맡겨 주세요.'],
 ]],
];
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
let d,opener,active='',last='';
function el(tag,txt){const n=document.createElement(tag);if(txt)n.textContent=txt;return n;}
function draw(){
 const box=d.querySelector('.jvh-body'),input=d.querySelector('input'),q=input.value.trim(),words=q.split(/\s+/).map(norm).filter(Boolean);
 let count=0;box.replaceChildren();
 d.querySelectorAll('[data-jvh-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jvhTab===active)));
 for(const [group,articles] of groups){
  if(active&&active!==group)continue;
  const section=el('section');section.append(el('h3',group));
  for(const [title,tags,...para] of articles){
   const hay=norm([group,title,tags,...para].join(' '));if(!words.every(w=>hay.includes(w)))continue;
   const item=el('details');item.append(el('summary',title),...para.map(p=>el('p',p)));
   section.append(item);count++;
  }
  if(section.children.length>1)box.append(section);
 }
 const status=d.querySelector('.jvh-status');status.textContent=count+'개 항목';
 if(!count){
  box.append(el('p','찾는 항목이 없어요. ‘보급’, ‘해전’, ‘저장’처럼 짧은 말로 찾아보세요.'));
  if(active&&q){const all=el('button','모든 분류에서 검색');all.type='button';all.className='btn sm';all.onclick=()=>{active='';draw();};box.append(all);}
 }
 if(q&&count===1)box.querySelector('details').open=true;
 box.scrollTop=0;
}
function make(){
 d=el('dialog');d.className='jvh-dialog';d.setAttribute('aria-labelledby','jvh-title');
 d.innerHTML='<header class="jvh-head"><h2 id="jvh-title">항해 도움말</h2><button type="button" class="btn sm" data-jvh-close>닫기</button></header><div class="jvh-filter"><label for="jvh-search">도움말 검색</label><input type="search" id="jvh-search" placeholder="예: 토큰, 보급, 저장" enterkeyhint="search" autocomplete="off"><div class="jvh-tabs" role="group" aria-label="도움말 분류"></div><small class="jvh-status" aria-live="polite"></small></div><div class="jvh-body"></div>';
 const nav=d.querySelector('.jvh-tabs'),input=d.querySelector('input');
 for(const g of ['',...groups.map(x=>x[0])]){const b=el('button',g||'전체');b.type='button';b.className='btn sm';b.dataset.jvhTab=g;b.onclick=()=>{active=g;draw();};nav.append(b);}
 input.addEventListener('input',()=>{if(input.value.trim()!==last){active='';last=input.value.trim();}draw();});
 d.querySelector('[data-jvh-close]').onclick=()=>d.close();
 d.addEventListener('keydown',e=>e.stopPropagation());
 d.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;});
 const st=el('style');st.textContent=`
 .jvh-dialog{box-sizing:border-box;width:min(700px,calc(100vw - 20px));max-width:none;max-height:min(86vh,680px);max-height:min(86dvh,680px);margin:auto;padding:0;overflow:hidden;border:2px solid #77583a;border-radius:12px;background:#fff4d9;color:#33271e;box-shadow:0 12px 42px #18120eb0}
 .jvh-dialog[open]{display:flex;flex-direction:column}.jvh-dialog::backdrop{background:#171a22a6}
 .jvh-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 14px;background:#765234;color:#fff7dc}
 .jvh-head h2{font-size:20px;margin:0;color:inherit}.jvh-head .btn{white-space:nowrap}
 .jvh-filter{padding:8px 14px 5px;border-bottom:1px solid #c5ac7a}.jvh-filter label{display:block;font-size:13px;font-weight:bold;margin-bottom:4px}
 .jvh-filter input{box-sizing:border-box;width:100%;height:42px;padding:5px 9px;border:1px solid #8d704c;border-radius:5px;background:#fff9ea;color:#33271e;font:inherit;font-size:16px}
 .jvh-tabs{display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin:5px 0}.jvh-tabs .btn{margin:0;min-height:34px;white-space:nowrap}
 .jvh-tabs .btn[aria-pressed="true"]{background:#735132;color:#fff4d9;border-color:#543921}
 .jvh-body{overflow:auto;min-height:0;overscroll-behavior:contain;padding:6px 14px 14px}
 .jvh-body h3{font-size:14px;color:#5a3d25;margin:9px 0 4px}.jvh-body details{margin:4px 0;border:1px solid #d3bf94;border-radius:5px;background:#fff9e8}
 .jvh-body summary{font-weight:600;cursor:pointer;padding:9px;min-height:20px}.jvh-body p{font-size:14px;line-height:1.58;margin:0 9px 8px;overflow-wrap:anywhere}
 .jvh-dialog :focus-visible{outline:2px solid #175783;outline-offset:-2px}
 @media(max-height:450px){.jvh-dialog{max-height:calc(100dvh - 14px)}.jvh-head{padding:5px 12px}.jvh-filter{padding-top:5px}.jvh-filter label{position:absolute;clip-path:inset(50%)}.jvh-filter input{height:36px}}
 `;document.head.append(st);document.body.append(d);
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-help]');if(!b)return;
 e.preventDefault();e.stopPropagation();
 if(!d)make();if(d.open)return;
 opener=b;d.querySelector('input').value='';active='';last='';draw();d.showModal();d.querySelector('[data-jvh-close]').focus({preventScroll:true});
},true);
})();
