/* 다섯 시점 영화 컷. 전설 동료는 별도 포토 레이어로 합성한다. */
(() => {
'use strict';
const scene=n=>'scene/jv_sc_'+n+'.webp', sea=n=>'scene/jv_bg_deck_'+n+'.webp', am=n=>'am_carib/jv_bg_am_'+n+'.webp';
const photo=(path,caption,face='',seconds=4,point='50% 50%',zoom=1)=>({path,caption,face,seconds,point,zoom});
// 기존 그림은 네트워크가 느리거나 새 그림이 비어 있을 때 뒤에 남겨 둔다.
const painted=(shot,id,embedded=false)=>({...shot,path:'cinematics/jv_cine_'+id+'.webp',fallback:shot.path,embedded});

const open={
 haeram:['별을 재는 사람',[
  photo(scene('gwanghwamun'),'한양. 해람은 밤마다 별 높이를 재고, 아무도 가 보지 않은 포구는 빈 칸으로 남겼다.'),
  photo(scene('gongbang'),'세종은 비어 있는 자리를 짚었다. “배를 타고 나가 이 길을 재어 오너라.”','sejong'),
  photo(scene('gyeonggang'),'경강 나루에 작은 협선 한 척이 기다렸다. 해람은 아무것도 그려지지 않은 쪽부터 펼쳤다.','haeram')]],
 akane:['비에 젖은 붉은 깃발',[
  photo(scene('amano_ruin'),'비가 오는 날, 아카네는 아마노 집안의 집터에서 낡은 깃발을 건졌다.'),
  photo(scene('sekibune_night'),'그믐밤. 새 배에 오르고도 아버지의 깃발만은 버리지 않았다.','akane'),
  photo(sea('night'),'이제 바다에서 그 이름을 다시 말할 사람이 필요했다.','akane')]],
 lin:['장부의 첫 줄',[
  photo(scene('treasure_deck'),'정화의 보선이 돌아왔다. 항해는 끝났지만 바다 건너 장터는 문을 닫지 않았다.'),
  photo(scene('spice_shop'),'린 웨이는 마지막 수당을 세고 집의 향료 장부를 받았다.','lin'),
  photo(sea('day'),'첫 줄에는 돈보다 먼저, 다시 만날 상인의 이름을 적었다.','lin')]],
 gileanes:['곶 너머의 빈 칸',[
  photo(sea('night'),'포르투갈 서쪽 바다에는 오래도록 누구도 넘지 못했다고 믿는 곶이 있었다.'),
  photo(sea('day'),'리스본에서 엔리케는 질에게 해도를 건넸다. 지도는 곶 바로 앞에서 끝났다.','henrique'),
  photo('maps/jv_map_sea14_westeurope.webp','질의 카라벨은 세모돛을 올렸다. 다음 칸은 배 위에서 그려야 했다.','gileanes')]],
 niccolo:['두 이름으로 가는 길',[
  photo(scene('spice_shop'),'캘리컷 시장. 같은 후추를 팔아도 장부마다 니콜로를 부르는 이름이 달랐다.'),
  photo(sea('day'),'베네치아로 돌아갈 다우에 마지막 자루를 실었다. 그런데 사람까지 품목으로 적은 장부가 있다는 소문이 들렸다.','niccolo'),
  photo(sea('night'),'니콜로는 그 기록을 하나 더 펼쳐 보기로 했다.','niccolo')]],
 graceomalley:['초록 깃발을 올리는 날',[
  photo('maps/jv_map_sea14_westeurope.webp','템스 부두. 낯선 배가 들어오자 그레이스는 어느 배가 돌아가지 못했는지부터 물었다.'),
  photo(sea('day'),'아버지의 갤리에 초록 깃발을 올렸다. 티보트가 익숙한 선원들 이름을 불렀다.','tibbot'),
  photo(sea('night'),'그레이스는 저녁 물때를 기다리지 않고 출항했다. 아직 돌아오지 못한 배가 있었다.','graceomalley')]]
};
const inserts={
 haeram:[
  photo(scene('gongbang'),'눈금 두 줄이 맞지 않았다. 해람은 어긋난 쪽도 지우지 않고 종이에 남겼다.','',3,'30% 57%',1.22),
  photo(scene('gyeonggang'),'뱃사공이 발밑의 물살을 짚자, 해람은 궁에서 가져온 해도를 다시 접었다.','',3,'77% 71%',1.28)],
 akane:[
  photo(scene('amano_ruin'),'기둥에 걸린 매듭에서 붉은 천이 풀렸다. 빗물이 손목까지 흘렀다.','',3,'68% 52%',1.25),
  photo(scene('sekibune_night'),'밧줄 한쪽이 물로 떨어졌다. 아카네는 돌아볼 집 대신 배 뒤를 살폈다.','',3,'28% 73%',1.25)],
 lin:[
  photo(scene('treasure_deck'),'보선에서는 포구가 바뀔 때마다 장부에 새 말이 붙었다. 린은 마지막 줄을 펴 놓았다.','',3,'32% 73%',1.26),
  photo(scene('shibosi'),'부두가 조용해졌는데도 저울은 제자리에 있었다. 찾아오던 사람들의 이름은 지우지 않았다.','',3,'65% 66%',1.20)],
 gileanes:[
  photo('maps/jv_map_sea14_westeurope.webp','돌아온 선원들은 같은 곶을 세 가지 말로 묘사했다. 질은 어느 말도 아직 지우지 않았다.','',3,'28% 68%',1.27),
  photo(sea('day'),'출항 전, 두 번 돌아섰던 갑판장 디오구에게 먼저 날씨를 물었다.','diogo',3,'66% 58%',1.17)],
 niccolo:[
  photo(scene('spice_shop'),'저울 양쪽의 무게는 같았다. 후추가 든 쪽에는 손님이 부른 이름을 적었다.','',3,'28% 65%',1.30),
  photo('scene/jv_bg_cabin_west.webp','캘리컷 집 앞으로 보낼 쪽지를 적을 때는 본명으로 돌아왔다.','',3,'68% 78%',1.20)],
 graceomalley:[
  photo(sea('day'),'부두에 빈 자리가 생기자 누군가 먼저 물통을 내려놓았다. 그레이스는 어느 집 배 자린지 물었다.','',3,'27% 72%',1.28),
  photo(sea('night'),'물에 깃발이 비쳤다. 물결이 생기자 하나였던 초록빛이 멀리 퍼졌다.','',3,'68% 72%',1.26)]
};
const uniqueOpening=new Set(['gileanes','niccolo','graceomalley']);
for(const [id,[title,list]] of Object.entries(open)){
 const concluding=list[2];
 const opening=uniqueOpening.has(id)?painted(concluding,'open_'+id,true):concluding;
 const departure=painted(inserts[id][1],'shared_departure');
 open[id]=[title,[list[0],inserts[id][0],list[1],departure,opening]];
}
const cross={
 haeram:['종이에는 없는 물길','해람은 자기 해도를 내려놓고 현지 배잡이가 물 위에 내민 줄을 살폈다. “두 길을 나란히 그립시다.”','해람은 물길 옆에, 그 길을 알려 준 사람의 이름을 남겼다.'],
 akane:['붉은 돛은 누구를 지키는가','아카네는 찢어진 붉은 천을 손으로 폈다. “이번에는 이 돛이 먼저 피란선 뒤로 갑니다.”','아카네는 닻을 들기 전에 아직 오지 않은 작은 배를 한 번 더 셌다.'],
 lin:['장부에서 사라진 사람','린 웨이는 꽉 찬 창고의 장부를 넘겼다. “곡식이 있는데도 밥을 못 먹은 쪽부터 적으시오.”','린 웨이는 그날 나간 양식보다, 빈손으로 돌아간 사람이 없었다고 먼저 적었다.'],
 gileanes:['도장을 찍을 사람','질은 자기 배와 경비선 문서에 같은 인장이 찍힌 것을 나란히 보였다. “우리 것이어도 잘못 썼으면 바꿉시다.”','질은 다음 배가 자기 허락을 기다리지 않아도 되는 통행표를 남겼다.'],
 niccolo:['이번에는 본명으로','니콜로는 서로 다른 이름으로 쓴 두 장부를 내밀었다. “누가 기록을 뒤졌는지 묻거든 내 이름을 대시오.”','니콜로는 마지막 줄에 다른 이름을 찾지 않았다.'],
 graceomalley:['가장 늦은 배의 자리','그레이스는 빈 자리를 짚었다. “어느 쪽에도 마지막 배를 맡은 선장이 없네. 내가 뒤에 붙을게.”','그레이스는 마지막 배가 땅에 닿은 뒤에야 자기 배의 등불을 내렸다.']
};
const rescue={
 convoy:'현지 배잡이들이 수심 표지 사이를 열었다. 작은 배가 안쪽 물길로 하나씩 들어왔다.',
 parley:'증언과 장부를 읽은 선원들이 차례로 닻을 올렸다. 빈 물길로 피란선이 나왔다.',
 battle:'봉쇄선은 물러났다. 여섯 선장은 더 쫓아가지 않고 남은 배가 들어올 자리를 비웠다.',
 local:'현지 선장들이 몇 차례 물목을 오가자 보이지 않던 마지막 사람이 작은 배에서 내렸다.'
};
const end={
 harbor:'피난 선착장은 위급한 배라면 먼저 닿을 수 있게 열어 두었다.',
 inquiry:'열린 증언록은 빈칸 없이, 도착한 배와 돌아오지 못한 배의 이름까지 담았다.',
 chart:'서로 허락한 해도는 같은 길에 그 길을 알려 준 사람들의 이름을 함께 적었다.'
};
const names={opening:'첫 출항',turning:'여섯 깃발 아래',epilogue:'마지막 배가 돌아온 날'};
const helpers={
 yisunsin:['“호위선은 제가 붙겠습니다. 작은 배부터 내보내십시오.”','이순신은 닻을 늦게 올렸다. 마지막 피란선이 부두에 닿을 때까지 호위를 풀지 않았다.'],
 jangyeongsil:['“밤에도 저 여울이 보여야 합니다. 표지에 불을 달겠습니다.”','장영실이 손본 표지등을 보고 마지막 배가 얕은 곳을 피했다.'],
 jangbogo:['“양식부터 나누고 먼 곳에서 온 배는 제가 맡겠습니다.”','장보고는 나루에 배를 붙일 자리를 만들어 보급과 후송을 함께 맡았다.'],
 zhenghe:['“배가 너무 많으면 더 막힙니다. 두 줄로 들어오라 하지요.”','정화는 바깥에 남은 배들을 돌려 좁은 물목을 비웠다.'],
 yisunji:['“지금 나가면 물이 빠집니다. 별이 저 돛대 위를 지날 때까지 기다리십시오.”','이순지는 바닷물이 돌아오는 시각을 적어 다음 배에 건넸다.'],
 mahuan:['“서로 다른 말로 적었지만 같은 배입니다. 이 이름부터 다시 물어보지요.”','마환은 배의 이름과 선원의 말을 하나씩 맞춰 마지막 기록을 채웠다.'],
 ibnmajid:['“바람이 죽어도 물은 돕니다. 현지 선장이 가리킨 쪽이 맞습니다.”','이븐 마지드는 현지 배잡이와 나란히 서서 마지막 배가 갈 각도를 잡아 주었다.'],
 seondeok:['“장부를 읽기 전에 빈 자리에 누가 앉았는지부터 물어봅시다.”','선덕여왕은 끝까지 기다린 가족의 이름도 서명 옆에 남겼다.']
};
window.JVCINE_DATA={photo,painted,open,cross,rescue,end,names,helpers,day:sea('day'),night:sea('night'),meeting:am('meeting'),caribbean:am('hispaniola'),arrival:am('dominica')};
})();
