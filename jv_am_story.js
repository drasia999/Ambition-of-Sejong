/* 카리브 첫 원정: 플레이어가 선택하는 본편 곁가지, 저장 자료는 기존 저장에 덧붙인다. */
(() => {
'use strict';
const J=()=>window.JV, S=()=>J()?.S;
const art='assets/am_carib/';
const names={lisbon:'리스본',am_dominica:'샘물 만',am_boriken:'얕은물 포구',am_hispaniola:'붉은 절벽 포구'};
const story={
 haeram:{title:'왕에게 돌아갈 두 해도',lines:['세종께서 물길을 재어 오라고 하셨지. 저 섬 사람들이 써 온 길을 먼저 배워야겠어.','별 높이로 잰 길과 나루가 알려 준 여울을 나란히 적었다.','전하께는 우리가 재어 온 길뿐 아니라 누가 길을 가르쳐 줬는지도 전하자.']},
 akane:{title:'붉은 돛 아래의 약속',lines:['우리 집안 돛을 보면 칼부터 떠올리는 사람들이 있어. 이번엔 무기를 거두고 샘물 만에 들어가자.','붉은 돛을 보고 나루가 손을 흔들었다. 여기서는 집안의 지난 일보다 내가 지킨 약속이 중요했다.','항해일지에 포를 쏘지 않고도 항로를 열었다고 적었다. 붉은 돛 아래서 지켜 낸 약속이었다.']},
 lin:{title:'비단값보다 먼저 물을 것',lines:['정화 대인의 배에서 물건은 먼저 펼쳐도, 거래 조건은 먼저 묻고 적었다. 저 바다에서도 그러자.','말이 막혀 서로 그린 그림을 맞춰 봤다. 마이토가 원하는 건 값비싼 비단이 아니라 손에 맞는 도구였다.','각 항구가 정한 교환 조건을 해도 옆에 적었다. 다음에 올 사람도 그 조건부터 물으면 좋겠다.']},
 gileanes:{title:'곶 너머에서 배운 귀환',lines:['왕자께는 곶을 돌고 오겠다 했지. 이번에는 서쪽으로 나간 날보다 돌아오는 날을 먼저 헤아려야겠어.','나루가 짚은 북쪽 바람 이야기를 들었다. 곶을 돌 때처럼, 갈 수 있는 길과 돌아올 길은 같지 않았다.','왕자께는 깃발을 더 꽂을 곳이 아니라 배가 무사히 돌아오는 길을 보고하겠다.']},
 niccolo:{title:'항로 장부에 남긴 한 줄',lines:['먼 길의 값은 싣고 가는 물건만으로 정해지지 않지. 돌아올 식량값부터 적어 두자.','나는 값보다 먼저 누가 값을 정하는지 물었다. 마이토는 한 필씩 펴 보이며 장터가 받아 줄 몫을 알려 줬다.','팔아 남은 돈 밑에 한 줄을 더 썼다. 작은 포구의 약속까지 지켜야 다음 장부를 열 수 있다.']},
 graceomalley:{title:'돌아오는 길을 아는 선장',lines:['런던에선 싸움을 잘해야 선장이라더군. 나는 선원을 살아서 집에 데려오는 사람이 선장이라고 생각해.','샘물 만에서 물때를 묻고 배를 세웠다. 선원들이 나설 때와 기다릴 때를 나눠 기억했다.','다들 살아서 돌아왔다. 다음 원정도 이 길을 택할지 먼저 선원들과 상의하자.']}
};
const id=p=>typeof p==='string'?(p==='리스본'?'lisbon':p):p?.ko==='리스본'?'lisbon':p?.key||Object.keys(names).find(k=>names[k]===p?.ko)||'';
const now=()=>J()?.PORTS?.[S()?.inPort];
const raw=()=>S()?.am||{};
function state(){const a=raw();return {...a,visited:[...new Set(Array.isArray(a.visited)?a.visited:[])]};}
function data(){const s=S();if(!s)return null;return s.am??=( {visited:[]} );}
const save=()=>J()?.autosave?.();
const say=s=>J()?.toast?.(s);
const flags=()=>state();
let dialog=null;
function close(){if(!dialog)return;const o=dialog;dialog=null;o.box.remove();o.back?.focus?.();}
function panel(title,body,buttons){
 close();
 const b=document.createElement('div');b.className='awask am-story-pop';b.innerHTML='<section class="pcard" role="dialog" aria-modal="true" aria-labelledby="amStoryTitle"><h2 id="amStoryTitle">'+title+'</h2>'+body+'<div class="row am-story-actions">'+buttons.map(([k,t])=>'<button class="btn '+(k==='close'?'':'main')+'" data-am-dialog="'+k+'">'+t+'</button>').join('')+'</div></section>';
 document.body.appendChild(b);dialog={box:b,back:document.activeElement};b.querySelector('button')?.focus();
}
const title=()=> (story[S()?.hero]||story.haeram).title;
function remember(k){const q=J()?.PORTS?.find(p=>id(p)===k),s=S();if(!q||!s)return;s.fknown??=[];if(!s.fknown.includes(q.i))s.fknown.push(q.i);}
function journal(){
 const a=flags();if(!a.started||a.journalRewardClaimed)return null;
 const k=a.returned?'lisbon':a.eastRouteKnown?'lisbon':a.accessGranted?'am_boriken':'am_dominica';
 const p=J()?.PORTS?.find(q=>id(q)===k);
 return {title:title(),port:p?.i??null,goal:a.returned?'리스본에서 원정 장부와 두 해도 정리':a.eastRouteKnown?'북쪽 항로로 리스본 귀환':a.accessGranted?'얕은물 포구에서 북쪽 귀항길 듣기':'샘물 만에 닿아 안내 표지를 찾거나 철도구를 교환',action:p&&S()?.inPort===p.i,step:a.returned?'정리':a.eastRouteKnown?'귀환':a.accessGranted?'섬 사이 항해':'대서양 횡단'};
}
function completed(){return flags().journalRewardClaimed?title():null;}
const lines=()=> (story[S()?.hero]||story.haeram).lines;
function routeGate(from,to){
 const f=id(from),t=id(to),a=flags();
 if(!t.startsWith('am_')&&!f.startsWith('am_'))return;
 if(f===t)return;
 // Only already-authored Atlantic and inter-island legs become available.
 if(S()?.adminChartAll&&((f==='lisbon'&&t==='am_dominica')||(Object.hasOwn(names,f)&&f.startsWith('am_')&&(t==='lisbon'||Object.hasOwn(names,t)&&t.startsWith('am_')))))return true;
 if(t==='am_dominica'&&f==='lisbon')return a.started?true:'리스본 항구에서 서쪽 조류 기록부터 확인하세요.';
 if(t==='am_boriken'&&f.startsWith('am_'))return a.accessGranted?true:'샘물 만의 안내 표지를 찾거나 현지에서 교환하세요.';
 if(t==='am_hispaniola'&&f.startsWith('am_'))return a.eastRouteKnown?true:'얕은물 포구에서 귀항길을 먼저 들으세요.';
 if(t==='am_dominica'&&f.startsWith('am_'))return a.started?true:'리스본에서 원정 기록을 확인하세요.';
 if(t==='lisbon'&&f.startsWith('am_'))return a.eastRouteKnown||f==='am_dominica'?true:'얕은물 포구에서 북쪽 귀항길을 들으세요.';
 if(!a.started&&t.startsWith('am_'))return '리스본에서 먼저 서쪽 조류 기록을 확인하세요.';
 if(!f&&t.startsWith('am_'))return '가까운 카리브 정박지에서 항로를 확인하세요.';
 return '대서양을 건너려면 리스본 또는 카리브 정박지에서 원정 항로를 이용하세요.';
}
function onArrival(p,{silent=false}={}){
 const k=id(p);if(!Object.hasOwn(names,k))return;
 window.JVAMTRADE?.onPort(p);if(k==='lisbon'&&!raw().started)return;
 if(silent)return;
 const a=data();
 if(!Array.isArray(a.visited))a.visited=[];
 const first=k==='am_dominica'&&!a.visited.includes(k)&&a.started;
 if(k.startsWith('am_')&&!a.visited.includes(k))a.visited.push(k);
 if(k==='lisbon'&&a.eastRouteKnown&&a.visited.includes('am_boriken'))a.returned=true;
 if(first)setTimeout(()=>{if(id(now())==='am_dominica')playEffect('landfall');},1350);
 return first;
}
let crossing=null;
function crossingActive(s){return !!(crossing?.s===s&&dialog?.box?.isConnected);}
function cancelCrossing(){if(!crossing)return;crossing=null;close();}
function onCrossing(from,to,leg,resume){
 if(!leg||leg.id!=='am_west'||!raw().started||raw().gale)return false;
 if(crossingActive(S()))return true;
 if(crossing)cancelCrossing();
 crossing={resume,s:S()};
 panel('바람이 바뀌기 전','<p>앞에 비구름이 보여요. 돛을 줄이면 배를 지킬 수 있어요. 가까운 길을 택하면 선체가 파도를 맞아요.</p>',[['wait','돛 줄이기 · 시간이 조금 더 걸림'],['short','가까운 길 · 기함 내구 −8%p']]);
 return true;
}
function playEffect(key){
 try{if(!J().AU.unlocked||J().AU.sfx<=0)return;const a=new Audio(art+'jv_sfx_am_'+key+'.mp3');a.volume=Math.min(1,J().AU.sfx*.7);a.play().catch(()=>{});}catch{}
}
function trigger(k){
 const p=now(),where=id(p),a=data();if(!a)return false;
 if(k==='route'&&(where==='lisbon'||where.startsWith('am_'))&&a.started){J()?.amChart?.();return true;}
 if(k==='start'&&where==='lisbon'&&!a.started){panel(title(),'<p>'+lines()[0]+'</p><p>리스본에서 샘물 만으로 향하는 항로가 열려요. 출항 전에 날짜와 보급을 확인하세요.</p>',[['start_ok','일지에 적기'],['close','나중에']]);return true;}
 if(k==='start_ok'&&where==='lisbon'&&!a.started){a.started=true;remember('am_dominica');close();save();J().portUI('main');return true;}
 if(k==='find'&&where==='am_dominica'&&a.started&&!a.accessGranted){playEffect('paddle');panel('여울에 떠내려간 표지','<img class="am-story-cg" src="'+art+'jv_bg_am_meeting.webp" alt=""><p>나루: “배가 오가는 물길에 표지가 필요해요. 여울 부근에서 떠내려간 표지를 찾아 주세요.”</p><p>바깥쪽에서는 거품이 빠르게 흘러가요. 여울 안쪽에서는 물결이 약해지고 떠내려온 나뭇가지가 모여요.</p>',[['outer','거품이 흘러가는 바깥쪽'],['inner','나뭇가지가 모인 안쪽'],['close','나중에']]);return true;}
 if((k==='outer'||k==='inner')&&where==='am_dominica'&&a.started&&!a.accessGranted){if(k==='outer'){playEffect('shoal');panel('표지가 보이지 않아요','<p>물이 빨라서 멈춰 살피기 어려워요. 나뭇가지가 쌓이는 쪽으로 돌아가 보세요.</p>',[['inner','안쪽을 살피기'],['close','그만두기']]);return true;}a.accessGranted=true;a.accessChoice='aid';remember('am_boriken');close();save();say('표지를 돌려줬어요. 얕은물 포구로 가는 길을 배웠어요.');J().portUI('main');return true;}
 if(k==='water'&&where==='am_dominica'&&!a.water&&a.started){const water=Number(S().water)||0,min=(J().useDay?.()||1)*1.2*4;if(water>=min){say('아직 비상 식수가 필요하지 않아요.');return true;}a.water=true;S().water=min;save();J().portUI('main');say('나루가 식수를 나눠 줬어요.');return true;}
 if(k==='chart'&&where==='am_boriken'&&a.accessGranted&&!a.eastRouteKnown){panel('북쪽으로 돌아가는 길','<p>마이토: “오신 길로 돌아가면 바람을 거슬러야 해요. 북쪽으로 먼저 올라가세요.”</p><p>'+lines()[1]+'</p>',[['chart_ok','귀항길 기록'],['close','나중에']]);return true;}
 if(k==='chart_ok'&&where==='am_boriken'&&a.accessGranted&&!a.eastRouteKnown){a.eastRouteKnown=true;remember('am_hispaniola');close();save();J().portUI('main');return true;}
 if(k==='cassava'&&where==='am_hispaniola'&&a.eastRouteKnown){
  const s=S(),need=Math.floor(Math.min(8,Math.max(0,(J().supMax?.()||0)-s.food)));
  if(need<1){say('식량이 이미 넉넉해요.');return true;}
  if(s.gold<14){say('14냥이 필요해요.');return true;}
  s.gold-=14;s.food+=need;window.JVAMTRADE?.recordNext?.('붉은 절벽 포구 식량',-14);save();say('카사바 빵으로 식량 '+need+'섬을 채웠어요.');J().portUI('main');return true;
 }
 if(k==='finish'&&where==='lisbon'&&a.returned&&!a.journalRewardClaimed){const net=window.JVAMTRADE?.ledger().net||0;panel('첫 원정: '+title(),'<p>'+lines()[2]+'</p><p>장부에 기록한 원정 순수입: '+(J().NY?.(net)??net+'냥')+'</p>',[['finish_ok','두 해도 등록'],['close','나중에']]);return true;}
 if(k==='finish_ok'&&where==='lisbon'&&a.returned&&!a.journalRewardClaimed){a.journalRewardClaimed=true;S().log??=[];if(!S().log.includes(title()))S().log.push(title());S().fameX=(S().fameX||0)+15;close();save();J().portUI('main');say('항해일지에 두 해도를 등록했어요.');return true;}
 if((k==='wait'||k==='short')&&crossing?.s===S()&&!a.gale){const c=crossing;crossing=null;a.gale=k;if(k==='short'){const f=S().fleet?.[0];if(f&&Number.isFinite(f.hp))f.hp=Math.max(.05,f.hp-.08);}close();save();c.resume?.(k==='wait'?2:0);return true;}
 if(k==='close'&&!crossing){close();return true;}
 return false;
}
function onBarter(){const a=data();if(!a||id(now())!=='am_dominica'||!a.started||a.accessGranted)return;a.accessGranted=true;a.accessChoice='trade';remember('am_boriken');save();}
function onDeparture(from,to,leg){if(leg?.id==='am_west'||leg?.id==='am_east')J()?.playBgm?.('am_crossing');}
function render(p,tab){
 const where=id(p),a=flags();if(!Object.hasOwn(names,where)||tab!=='main')return '';
 let desc='',btn='';
 const b=(k,t)=>'<button class="btn sm main" data-am-act="'+k+'">'+t+'</button>';
 if(where==='lisbon'){
  if(!a.started){desc='리스본에 서쪽 바람을 타고 나간 배의 기록이 있어요.';btn=b('start','서쪽 조류 기록');}
  else if(a.returned&&!a.journalRewardClaimed){desc='왕복한 길을 항해일지에 적으세요.';btn=b('finish','첫 원정 정리');}
  else desc=a.journalRewardClaimed?'두 해도가 항해일지에 등록됐어요.':'세계지도에서 샘물 만을 골라 출항하세요.';
 }else if(where==='am_dominica'){
  desc=a.accessGranted?'얕은물 포구로 가는 길을 배웠어요.':'안내 표지를 찾아 주거나 장터에서 철도구 2개를 면포 4개와 교환하세요.';
  if(!a.accessGranted)btn=b('find','안내 표지 찾기');
  if(!a.water&&(J()?.supDays?.(false)??99)<4)btn+=' '+b('water','비상 식수 받기');
 }else if(where==='am_boriken'){
  desc=a.eastRouteKnown?'리스본으로 돌아가거나 붉은 절벽 포구에 들를 수 있어요.':'장터지기에게 북쪽으로 돌아가는 길을 들어 보세요.';
  if(!a.eastRouteKnown)btn=b('chart','귀항길 듣기');
 }else{desc='이곳의 항해자는 북쪽 물살과 섬 사이 물길을 잘 알아요.';btn='<p><img src="'+art+'jv_item_am_cassava.png" alt="" width="38" height="38"> 카사바 빵을 식량으로 실을 수 있어요.</p>'+b('cassava','식량 최대 8섬 채우기 · 14냥');}
 if(a.started)btn+=' '+b('route','대서양 항로도');
 return '<section class="pcard am-story"><b>카리브 원정 · '+title()+'</b><p>'+desc+'</p>'+btn+'</section>'+(window.JVAMRECRUITS?.html(where,a)||'');
}
document.addEventListener('click',e=>{
 const d=e.target.closest?.('[data-am-dialog],[data-am-act],[data-am-recruit]');if(!d||!S())return;
 if(d.dataset.amRecruit){if(window.JVAMRECRUITS?.recruit(id(now()),state(),d.dataset.amRecruit)&&!window.JVSTORY?.running)J().portUI('main');return;}
 trigger(d.dataset.amDialog||d.dataset.amAct);
});
document.addEventListener('keydown',e=>{
 if(!dialog)return;
 if(e.key==='Escape'&&!crossing){e.preventDefault();close();return;}
 if(e.key!=='Tab')return;
 const a=[...dialog.box.querySelectorAll('button:not(:disabled)')];if(!a.length)return;
 if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1).focus();}
 else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus();}
},true);
window.JVAM={crossingActive,cancelCrossing,state,onArrival,onDeparture,onBarter,onCrossing,routeGate,trigger,render,story,journal,completed,playEffect,portId:id};
})();
