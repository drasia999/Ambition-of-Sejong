// 인물 직책 특화기: 실제 해전 직책과 결투 참가자에만 적용한다.
(function(){
'use strict';
const ROLES=Object.freeze({cap:'선장',nav:'항해사',bos:'갑판장',gun:'포수',sur:'측량사',obs:'관측수',trd:'기함 교역상',dip:'기함 외교관',med:'기함 선의',mil:'기함 군사'});
const FLAG=['trd','dip','med','mil'];
const pct=n=>Math.round(n*100)+'%';
const ICONS=new Set(['hook','volley','evade','armor','aid','aim','melee','repair','riposte','precision','resolve','buy','sell','salvage','command']);
function icon(k,size=24){
 const key=k==='feint'?'precision':ICONS.has(k)?k:'command',n=Math.max(16,Math.min(32,Number(size)||24));
 return '<img class="jvsig-icon" src="assets/ui/signatures/'+key+'.webp" width="'+n+'" height="'+n+'" alt="" aria-hidden="true" style="vertical-align:middle;object-fit:contain;margin-right:4px;flex:none">';
}

 const text={
  hook:()=> '옆 칸 적을 지정해 갈고리를 걸고 백병전을 시작해요. 양쪽에 싸울 선원이 남으면 다음 합을 이어 가고 최대 4합이에요. 갈고리를 막는 배는 제외해요. 다음 턴부터 재사용.',
  volley:n=> '적을 지정해 일반 포격 후 기본 화력의 '+pct(n)+'로 한 번 더 쏴요. 전열의 두 번째 사격과 중복되지 않아요. 다음 턴부터 재사용.',
  evade:n=> '이번 턴 방어 명령: 적의 일반 포격과 직접 사격을 '+pct(n)+' 확률로 한 번 막아요. 다음 턴부터 재사용.',
  armor:n=> '이번 턴 방어 명령: 처음 맞는 적 일반 포격의 내구·선원 피해를 '+pct(n)+' 줄여요. 다음 턴부터 재사용.',
  aid:n=> '이번 턴 구호 명령: 처음 받는 2명 이상 선원 피해를 '+pct(n)+' 줄여요. 다음 턴부터 재사용.',
  aim:n=> '적을 지정해 일반 포격해요. 명중률 +'+Math.round(n*100)+'%p. 다음 턴부터 재사용.',
  melee:n=> '옆 칸 적을 지정해 백병전을 걸어요. 갈고리가 걸리면 백병 전투력 +'+pct(n)+' · 싸울 선원이 남으면 다음 합을 이어 가고 최대 4합. 다음 턴부터 재사용.',
  repair:n=> '이 배의 최대 내구 '+pct(n)+'를 즉시 회복해요. 배의 행동을 마치고 다음 턴부터 재사용.',
 };
 const duelText={
  feint:n=>'공격 차례에 직접 선택해 일반 공격을 하면, 상대가 같은 높이를 막아도 중단 공격의 '+pct(n)+' 피해를 입혀요. 일반 적중 시 기존 피해 그대로, 필살기에 적용되지 않아요. 다음 공격 차례부터 재사용.',
  riposte:n=>'방어 차례에 직접 선택한 뒤 같은 높이의 일반 공격을 막으면 중단 공격의 '+pct(n)+' 피해로 받아쳐요. 다음 사용 가능한 차례부터 재사용.',
  precision:n=>'공격 차례에 직접 선택한 뒤 일반 공격을 하면 적중 시 피해가 '+pct(n)+' 늘어요. 다음 사용 가능한 차례부터 재사용.',
  resolve:n=>'방어 차례에 직접 선택하면 이번 일반 공격의 피해를 '+pct(n)+' 줄여요. 다음 사용 가능한 차례부터 재사용.',
 };
// [직책, 해전 발동, 기술 이름, 수치, 선택적 결투 발동, 이름, 수치]
const rows={
 gajahmada:['cap','melee','제도의 맹세',.18],
 cheokjungyeong:['bos','hook','선봉의 갈고리',1,'precision','홀로 여는 길',.22],
 kanggamchan:['mil','armor','빈틈없는 대비',.30],
 euljimundeok:['cap','evade','유인 항로',.23],
 kimyusin:['cap','melee','진군의 북',.18,'resolve','흔들림 없는 자세',.25],
 yeongaesomun:['bos','hook','철벽을 넘는 칼',1,'precision','칼날의 기세',.22],
 choeyeong:['cap','melee','선봉의 호령',.20,'feint','철검의 돌파',.35],
 turgutreis:['cap','volley','달아나는 척 일제 사격',.44],
 yudayou:['bos','melee','수군의 대형',.18,'riposte','막고 찌르기',.60],
 albuquerque:['cap','aim','좁은 물길의 포대',.13],
 shohashi:['cap','armor','세 산의 방진',.26],
 kunjali:['cap','hook','말라바르의 쇠갈고리',1],
 kukiyoshitaka:['cap','volley','철갑의 두 번째 포성',.42],
 magellan:['nav','armor','험한 바다의 경험',.28],
 stortebeker:['bos','melee','갑판의 동맹',.17,'riposte','해적의 재치',.54],
 choemuseon:['gun','volley','화약고의 예비 장전',.48],
 icheon:['gun','aim','화포 눈금',.14],
 kimjongseo:['bos','armor','육진의 방패',.28,'resolve','물러서지 않는 대열',.24],
 zhenghe:['nav','repair','보선의 예비 목재',.14],
 yisunsin:['cap','aim','포구의 간격',.15],
 jangbogo:['trd','armor','해상 호송망',.27],
 qijiguang:['bos','melee','원앙의 진형',.19,'riposte','교대 막기',.58],
 zhengchenggong:['cap','volley','물살을 가르는 연포',.43],
 murakami:['nav','evade','급류 속 선회',.24],
 graceomalley:['bos','hook','바위 만의 승선',1,'riposte','갤리의 짧은 칼',.55],
 parameswara:['trd','repair','해협의 비상 물자',.13],
 drake:['cap','volley','돌아드는 현측포',.46],
 chenzuyi:['bos','hook','붉은 돛의 갈고리',1,'precision','벼락 같은 칼',.20],
 wangzhi:['trd','repair','숨겨 둔 선재',.12],
 barbarossa:['cap','volley','붉은 수염의 연포',.45],
 am_guide:['sur','evade','암초 사이 물길',.24],
 gyebaek:['bos','evade','황산의 방패',.25,'resolve','황산의 결의',.28],
 choiyeon:['gun','volley','손질한 예비 총통',.36],
 cailong:['bos','melee','보선 해병의 구령',.14,'precision','해병의 첫 칼',.16],
 // 직책 특화기 2차: 기존 동료 20명.
 yijongmu:['cap','melee','아소만의 군령',.21,'precision','한 치 앞의 칼',.22],
 luqingying:['cap','armor','복건 수군의 진형',.23,'riposte','창끝의 되받기',.55],
 vascodagama:['cap','aim','곶을 도는 일제 사격',.14],
 tsukishimarei:['bos','melee','파도 사이 한 걸음',.16,'precision','달빛 첫 칼',.20],
 goeunhae:['bos','evade','물결에 몸을 낮춰',.20,'resolve','물결을 타는 발',.22],
 jangyeongsil:['bos','repair','선체 점검표',.13],
 davinci:['bos','repair','겹판의 설계',.16],
 seondeok:['nav','evade','별빛이 가리킨 물길',.23],
 nakandakarichiru:['nav','evade','세 섬의 바람',.19],
 wangjinghong:['nav','armor','보선 호위 대열',.22],
 ibnmajid:['nav','evade','계절풍의 빈틈',.24],
 yisunji:['sur','aim','칠정의 눈금',.12],
 pirireis:['sur','aim','해도에 찍은 거리',.13],
 yunharin:['sur','evade','별자리로 읽는 암초',.18],
 tranthihoa:['gun','volley','홍하의 예비 장전',.38],
 danbi:['gun','aim','흔들려도 한 점',.10],
 minaseshino:['mil','armor','두 번째 방어선',.21],
 suyao:['trd','repair','비단 상단의 여분 선재',.10],
 yiye:['dip','evade','바다 건너 들은 신호',.18],
 hansodam:['med','aid','선실의 약상자',.30],
};
const book=Object.freeze(Object.fromEntries(Object.entries(rows).map(([id,[role,effect,name,power,de,dn,dp]])=>[id,Object.freeze({
 sea:Object.freeze({role,effect,name,power,desc:text[effect](power),cooldown:1}),
 ...(de?{duel:Object.freeze({role:'bos',effect:de,name:dn,power:dp,desc:duelText[de](dp),cooldown:1})}:{})
})])));
const get=id=>{const k=id==='hero'?window.JV?.S?.hero:id;return Object.hasOwn(book,k)?book[k]:null;};
const SALVAGE=Object.freeze({id:'am_guide',role:'sur',name:'물밑 흔적 읽기',power:.06,range:2.6,rest:12,desc:'가까운 물길을 지나면 낮은 확률(6%)로 난파선·보물 상자·유적을 발견해요. 같은 곳은 항해일마다 한 번, 성공하면 12일 쉬어요. 주변 조사 메뉴에서 직접 15% 탐색도 시도할 수 있어요(하루 한 번).'});
function salvageFor(state){
 return state?.party?.some(m=>m.id===SALVAGE.id&&!m.fl&&!m.home)&&state.fleet?.some(f=>f.posts?.sur===SALVAGE.id)?SALVAGE:null;
}
const TRADE=Object.freeze({
 jangbogo:Object.freeze({kind:'buy',name:'청해진의 단골값',label:'반값 매입'}),
 suyao:Object.freeze({kind:'buy',name:'남경 상단의 단골값',label:'반값 매입'}),
 wangzhi:Object.freeze({kind:'sell',name:'바다 상단의 웃돈',label:'두 배 판매'}),
 parameswara:Object.freeze({kind:'sell',name:'말라카의 큰손',label:'두 배 판매'}),
});
const TRADE_ODDS=.15, TRADE_CAP=20, TRADE_REST=10;
function tradeDesc(x){return `시장 직책 특화기로 흥정을 준비한 뒤 다음 ${x.kind==='buy'?'매입':'판매'} 시 하루 한 번 15% 확률로 최대 20개에 ${x.label}을 적용해요. 성공 후 10일 쉬어요.`;}
function tradeFor(state){
 const id=state?.fpost?.trd;if(!state?.fleet?.length||!Object.hasOwn(TRADE,id)||!state.party?.some(m=>m.id===id&&!m.home&&!m.fl))return null;
 return {...TRADE[id],id,who:window.JVCOMP?.C?.[id]?.ko||id};
}
 function tradeStatus(state){
  const x=tradeFor(state),t=state?.sigTrade||{};if(!x)return null;
  const armed=t.arm?.id===x.id&&t.arm.day===state.day&&t.arm.port===state.inPort;
  const rest=t.success!=null?Math.max(0,TRADE_REST-(state.day-t.success)):0;
  return {...x,armed,rest,tried:t.tried===state.day};
 }
 function armTrade(state){
  const x=tradeStatus(state);if(!x||state.inPort==null||x.rest||x.tried)return false;
  const t=state.sigTrade??={};if(x.armed)delete t.arm;else t.arm={id:x.id,day:state.day,port:state.inPort};return true;
 }
 function marketBonus(state,kind,n,unit){
 const x=tradeStatus(state);if(!x||!x.armed||x.kind!==kind||!(n>0&&unit>0))return null;
 const t=state.sigTrade??={};if(t.tried===state.day||t.success!=null&&state.day-t.success<TRADE_REST)return null;t.tried=state.day;delete t.arm;
 const count=Math.min(TRADE_CAP,n),amount=kind==='buy'?Math.floor(count*unit/2):count*unit;
 if(!amount||Math.random()>=TRADE_ODDS)return {...x,count,amount:0,failed:true};
 t.success=state.day;return {...x,count,amount};
}
function duelFor(id,state,fi=null){
 const hero=id==='hero'||id===state?.hero,key=hero?'hero':id,identity=hero?state?.hero:id,x=book[identity]?.duel;
 if(!id||!x||!state||(!hero&&!state.party?.some(m=>m.id===id&&!m.fl&&!m.home)))return null;
 const fleet=state.fleet||[];
 return (Number.isInteger(fi)?fleet[fi]?.posts?.bos===key:fleet.some(f=>f.posts?.bos===key))?x:null;
}
function forShip(state,i){
 const posts=state?.fleet?.[i]?.posts||{},flag=i===0?(state.fpost||{}):{};
 const roster=new Set((state?.party||[]).filter(m=>!m.fl&&!m.home).map(m=>m.id));
 const result=[];
 for(const [role,label] of Object.entries(ROLES)){
  const id=(FLAG.includes(role)?flag:posts)[role];if(!roster.has(id))continue;
  const sea=get(id)?.sea;if(sea?.role!==role)continue;
  result.push({...sea,id,roleName:label,who:window.JVCOMP?.C?.[id]?.ko||id});
 }
 return result;
}
function matching(id,role){
 const x=get(id);if(!x)return [];
 const out=[];if(x.sea.role===role)out.push(x.sea);if(role==='bos'&&x.duel)out.push(x.duel);
 if(role==='sur'&&id===SALVAGE.id)out.push(SALVAGE);
 if(role==='trd'&&Object.hasOwn(TRADE,id))out.push({...TRADE[id],desc:tradeDesc(TRADE[id])});
 return out;
}
function profile(id,state){
 const identity=id==='hero'?state?.hero:id,s=book[identity];if(!s)return '';
 const sea=s.sea, match=(state?.fleet||[]).findIndex((f,i)=>forShip(state,i).some(x=>x.id===id));
 return '<section class="pcard jvsig-profile" aria-label="직책 특화기"><b>'+icon('command')+'직책 특화기</b><div style="margin-top:4px"><b>'+icon(sea.effect)+sea.name+'</b> · 해전 · '+ROLES[sea.role]+'<br><small>'+sea.desc+'</small><br><small>'+ (match===0?'기함에서 사용 가능':match>0?(match+1)+'번 배에서 사용 가능':ROLES[sea.role]+'에 배치해야 사용할 수 있어요')+'</small></div>'+
 (id===SALVAGE.id?'<div style="margin-top:6px"><b>'+icon('salvage')+SALVAGE.name+'</b> · 측량사 · 항해 전용<br><small>'+SALVAGE.desc+'</small></div>':'')+
 (Object.hasOwn(TRADE,id)?'<div style="margin-top:6px"><b>'+icon(TRADE[id].kind)+TRADE[id].name+'</b> · 기함 교역상 · 교역 전용<br><small>'+tradeDesc(TRADE[id])+'</small></div>':'')+
 (s.duel?'<div style="margin-top:6px"><b>'+icon(s.duel.effect)+s.duel.name+'</b> · 1대1 · 갑판장 전용<br><small>'+s.duel.desc+' 갑판장으로 배치되어 직접 결투에 나설 때만 발동해요.</small><br><small>'+(duelFor(id,state)?'갑판장 배치 완료 · 직접 결투에 나서면 사용 가능':'갑판장에 배치해야 사용할 수 있어요')+'</small></div>':'')+'</section>';
}
window.JVSIG={get,forShip,duelFor,salvageFor,tradeFor,tradeStatus,armTrade,tradeDesc,marketBonus,matching,profile,icon,ROLES};
})();
