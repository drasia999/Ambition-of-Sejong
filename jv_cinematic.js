/* 컷신은 읽기만 한다. 이야기 선택, 보상, 함대 구성은 바꾸지 않는다. */
(() => {
'use strict';
const data=window.JVCINE_DATA;
if(!data)return;
const {photo,painted,open,cross,rescue,end,names,helpers}=data;
const A='assets/';
const media={opening:'event_sad',evidence:'event_tense',turning:'event_tense',decision:'event_tense',epilogue:'am_harbor'};
let current=null;
const game=()=>window.JV;
const state=()=>game()?.S;
const person=id=>window.JVCOMP?.C?.[id];
function roster(s,record){
 const out=new Map();
 const pool=Array.isArray(record)?record.map(id=>({id})):(s?.party||[]);
 for(const m of pool){
  const id=m?.id;
  if(!id||id===s.hero||m.fl||m.home||!person(id)||window.JVCOMP?.grade?.(id)!=='L')continue;
  if(!out.has(id))out.set(id,person(id));
 }
 return [...out].map(([id,c])=>({id,name:c.ko,role:c.role||'',stats:c.st||[]}));
}
function rank(a,k){
 const h=!!helpers[a.id], naval=/제독|수군|선장|포술|전투|무장/.test(a.role), navigator=/항해|측량|천문|학자|통역/.test(a.role);
 return (h?120:0)+(k==='battle'||k==='turning' ? (naval?24:0)+(a.stats[0]||0)*.4 : (navigator?24:0)+(a.stats[2]||0)*.4);
}
function generic(a,ending){
 if(/항해|측량|천문/.test(a.role))return ending?'현지 배잡이가 잡아 준 물길을 해도에 옮겼다.':'파도가 낮아지는 시각을 짚어 줬다. 현지 배잡이가 옆에서 고개를 끄덕였다.';
 if(/교역|상인|외교|통역/.test(a.role))return ending?'마지막 배의 보급을 챙기고 그 선원의 증언을 기록에 보탰다.':'창고를 확인하고 협상에 들고 갈 보급표를 만들었다.';
 if(/공방|기술|선의|군의/.test(a.role))return ending?'부두에서 배와 선원을 돌보고 가족들이 기다리는 쪽에 소식을 전했다.':'노를 손질하고 사람을 태울 작은 배부터 살폈다.';
 return ending?'마지막 배가 부두에 닿을 때까지 돌아갈 물길을 지켰다.':'배를 돌려 좁은 물목에서 현지 배가 지나갈 자리를 만들었다.';
}
function build(kind,s,opt={}){
 const hero=s?.hero, h=cross[hero];
 if(!open[hero])return null;
 if(kind==='opening')return {hero,title:open[hero][0],shots:open[hero][1],cast:[]};
 if(!h)return null;
 // 결말 다시 보기는 당시 출연진을 유지한다. 기록이 없는 옛 완료 저장은 추정하지 않는다.
 const cast=roster(s,opt.cast).sort((a,b)=>rank(b,kind==='turning'?kind:opt.rescue)-rank(a,kind==='turning'?kind:opt.rescue));
 const ending=kind==='epilogue', chosen=window.JVAMERICA_EPIC?.aidChoice?.(s);
 // 구조에 특정 전설을 지명했다면 다시 보기에서도 당시 승선한 그 동료만 공을 기록한다.
 const selected=ending&&chosen?.startsWith('ally_')&&window.JVCOMP?.grade?.(chosen.slice(5))==='L'?chosen.slice(5):null;
 const lead=selected?cast.find(x=>x.id===selected):cast[0];
 const main=lead&&(helpers[lead.id]?.[ending?1:0]||generic(lead,ending));
 const cameo=cast.find(x=>x.id!==lead?.id);
 const linked=window.JVAMERICA_EPIC?.intervention?.(kind);
 const aid=linked&&cast.some(m=>m.id===linked.id)?linked:null;
 const shot=(path,txt,face='',sec=4)=>photo(path,txt,face,sec);
 const closeup=(path,txt,point,sec=3)=>photo(path,txt,'',sec,point,1.26);
 if(kind==='evidence')return {hero,title:'같은 인장, 다른 배',cast,shots:[
  shot(data.caribbean,'붉은 절벽 포구. 부두를 막은 경비선의 종이와 질이 가져온 종이에 같은 인장이 찍혀 있었다.','gileanes',5),
  closeup(data.meeting,'젖은 문서 이름은 잘 보이지 않았다. 시로가 받침을 대고 불을 더 가까이 가져왔다.','36% 72%'),
  shot(data.caribbean,'그레이스는 부서진 배의 나무틀을 가리켰다. 질의 배도 저 포구를 막은 쪽이 아니라, 빠져나온 쪽이었다.','graceomalley',4),
  shot(data.meeting,'배가 지나가지 못하게 한 기록은 남아 있었다. 그 기록을 증언으로 모을지, 바깥에 고립된 배를 먼저 찾아갈지 정해야 했다.',hero,5)
 ]};
 if(kind==='decision')return {hero,title:'세 번째 종이 울리기 전에',cast,shots:[
  painted(shot(data.night,'안개가 돛을 삼키고 작은 종소리가 두 번 들렸다. 세야는 마지막 한 번이 아직 울리지 않았다고 말했다.','',5),'shared_bell'),
  closeup(data.night,'한 사람이 귀를 기울이자 갑판의 다른 사람들이 노 젓는 소리까지 멈췄다.','61% 64%'),
  shot(data.day,'그레이스가 빈 등불 하나를 기함에 건넸다. 가장 뒤에 선 배가 들 불이었다.','graceomalley',4),
  ...(aid?[shot(data.day,aid.text,aid.id,6)]:[]),
  shot(data.day,'멀리 내보낼 배와 여울에 띄울 작은 배가 준비를 마쳤다. 마지막 배를 어떤 방법으로 데려올지는 선장이 정한다.',hero,5)
 ]};

 if(kind==='turning')return {hero,title:h[0],cast,shots:[
  shot(data.caribbean,'여섯 선장의 이름이 든 종이가 다른 포구에도 도착했다. 세야가 빈 의자에 종을 놓고, 누리 아저씨의 이름부터 읽었다.'),
  painted(closeup(data.meeting,'탁자 바깥에 남겨 둔 의자는 여전히 비어 있었다. 서류를 읽을 때마다 사람들은 그쪽을 흘끗 봤다.','29% 65%'),'shared_council'),
  painted(shot(data.meeting,h[1],hero,6),'shared_council'),
  ...(aid?[shot(data.day,aid.text,aid.id,6)]:[]),
  closeup(data.caribbean,'문 밖에는 부두에 도착하는 배마다 다른 깃발을 달고 있었다. 한 사람의 신호만으로는 여섯 척이 움직일 수 없었다.','76% 58%'),
  shot(data.meeting,'세야가 남쪽에 갇힌 배의 이름을 읽었다. 첫 배를 보내기 전에, 누가 무엇을 맡을지 정해야 했다.','',6)
 ]};
 if(ending)return {hero,title:names.epilogue,cast,shots:[
  painted(shot(data.night,rescue[opt.rescue]||'어두운 물길에서 마지막 배가 나왔다. 부두에 남은 사람들은 이름을 불렀다.','',5),'shared_rescue'),
  ...(lead?[shot(data.day,main,lead.id,5)]:[]),
  closeup(data.night,'부두 쪽에서는 몇 번이고 등불을 들어 보였다. 배가 가까워지고 나서도 누구 하나 먼저 자리를 뜨지 않았다.','32% 57%'),
  {...painted(shot(data.arrival,'세 번째 종이 울렸다. 세야가 부두 끝에서 불렀다. “누리 아저씨, 여기에요!”','',4),'shared_bell'),cue:'port_bell'},
  closeup(data.meeting,'서명할 자리를 내주고 가장 나중에 펜을 잡았다. 먼저 쓴 이름 옆에는 젖은 손자국이 여전히 남아 있었다.','65% 73%'),
  painted(shot(data.meeting,end[opt.ending]||'다음 배가 길을 잃지 않도록 남은 사람들은 함께 기록을 남겼다.',cameo?.id||'',5),'shared_sign'),
  painted(shot(data.arrival,h[2],hero,6),'end_'+hero,true)
 ]};
 return null;
}
const tags={opening:'먼저 보는 이야기',evidence:'아메리카 대서사 · 단서',turning:'아메리카 대서사 · 분기',decision:'아메리카 대서사 · 구조 선택',epilogue:'아메리카 대서사 · 결말'};
function ui(){
 const el=document.createElement('div');el.className='jvcine';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
 el.setAttribute('aria-labelledby','jvcine-title');
 el.innerHTML='<section class="jvcine-screen"><div class="jvcine-canvas" aria-hidden="true"><div class="jvcine-field field-a"></div><div class="jvcine-field field-b"></div><img class="jvcine-person" alt="" hidden></div><header class="jvcine-head"><div><small></small><h2 id="jvcine-title"></h2></div><button type="button" data-cine="skip">건너뛰기</button></header><footer class="jvcine-foot"><div class="jvcine-line" aria-live="polite"><strong></strong><p></p></div><p class="jvcine-party" hidden></p><div class="jvcine-actions"><span class="jvcine-count"></span><div><button type="button" data-cine="prev">이전</button><button type="button" data-cine="pause">일시정지</button><button type="button" data-cine="next">다음</button></div></div></footer></section>';
 return el;
}
function face(frame,id){
 const im=frame.el.querySelector('.jvcine-person');
 im.hidden=true;im.removeAttribute('src');
 if(!id)return;
 const ticket=frame.take;
 const set=u=>{if(!u||frame!==current||frame.take!==ticket)return;im.onerror=()=>{if(frame.take===ticket)im.hidden=true;};im.onload=()=>{if(frame.take===ticket){im.hidden=false; im.classList.remove('come');void im.offsetWidth;im.classList.add('come');}};im.src=u;};
 // Opening faces use the same registered actor/bust as story dialogue.
 const fallback=()=>{if(open[id])set(A+'portraits/jv_pt_'+id+'.webp');};
 try{Promise.resolve(window.JVSTORY?.charImg?.(id,'n')).then(pic=>pic?.u?set(pic.u):fallback(),fallback);}catch{fallback();}
}
function render(frame){
 clearTimeout(frame.timer);
 if(current!==frame)return;
 const el=frame.el, f=frame.list.shots[frame.i];
 if(state()!==frame.source){close(frame);return;}
 frame.take++;
 const fields=el.querySelectorAll('.jvcine-field'), fg=fields[frame.take%2], old=fields[(frame.take+1)%2];
 fg.style.backgroundImage=[f.path,f.fallback].filter(Boolean).map(path=>'url("'+A+path+'")').join(',');
 fg.style.backgroundPosition=f.point;fg.style.transformOrigin=f.point;fg.style.setProperty('--jvcine-zoom',f.zoom||1);
 const upcoming=frame.list.shots[frame.i+1]?.path;
 if(upcoming&&upcoming!==f.path){const im=new Image();im.src=A+upcoming;frame.preload=im;}else frame.preload=null;
 fg.classList.remove('on');void fg.offsetWidth;fg.classList.add('on');old.classList.remove('on');
 const h=game()?.HEROES?.find(x=>x.id===f.face)?.ko;
 const cp=person(f.face)?.ko;
 const name=cp||h||({sejong:'세종',henrique:'엔리케'})[f.face]||'';
 el.querySelector('.jvcine-line strong').textContent=name;
 el.querySelector('.jvcine-line p').textContent=f.caption;
 el.querySelector('.jvcine-count').textContent=(frame.i+1)+' / '+frame.list.shots.length;
 const cast=el.querySelector('.jvcine-party');cast.hidden=frame.i!==frame.list.shots.length-1||!frame.list.cast.length;
 cast.textContent=frame.list.cast.length?'함께한 전설 동료 · '+frame.list.cast.map(a=>a.name).join(' · '):'';
 el.querySelector('[data-cine="prev"]').disabled=frame.i===0;
 el.querySelector('[data-cine="next"]').textContent=frame.i===frame.list.shots.length-1?'이어서':'다음';
 face(frame,f.embedded?null:f.face);
 if(f.cue){try{game()?.sfx?.(f.cue,.3);}catch{}}
 arm(frame);
}
function arm(frame){
 clearTimeout(frame.timer);
 if(!frame.paused&&!document.hidden)frame.timer=setTimeout(()=>{if(current===frame)advance(frame);},frame.list.shots[frame.i].seconds*1000);
}
function advance(frame){
 if(frame.i+1>=frame.list.shots.length)return close(frame);
 frame.i++;render(frame);
}
function close(frame,notify=true){
 if(current!==frame)return;
 current=null;clearTimeout(frame.timer);frame.el.remove();
 if(state()===frame.source&&frame.oldMusic!=null){try{game()?.playBgm?.(frame.oldMusic);}catch{}}
 if(frame.opener?.isConnected)frame.opener.focus({preventScroll:true});
 if(notify){try{frame.onDone?.();}catch(e){console.error(e);}}
}
function play(kind,opt={}){
 if(current||!Object.hasOwn(tags,kind))return false;
 const s=state(), list=build(kind,s,opt);
 if(!list?.shots.length)return false;
 const el=ui(), frame={el,list,kind,source:s,opener:opt.opener||document.activeElement,onDone:opt.onDone,oldMusic:game()?.AU?.want,i:0,take:0,paused:matchMedia('(prefers-reduced-motion: reduce)').matches};
 current=frame;
 const pause=el.querySelector('[data-cine="pause"]');
 function syncPause(){pause.textContent=frame.paused?'자동 재생':'일시정지';pause.setAttribute('aria-pressed',String(frame.paused));arm(frame);}
 el.querySelector('.jvcine-head small').textContent=tags[kind];el.querySelector('h2').textContent=list.title;
 el.addEventListener('click',e=>{
  const b=e.target.closest('[data-cine]');if(!b||current!==frame)return;
  e.preventDefault();e.stopPropagation();
  const k=b.dataset.cine;
  if(k==='skip')close(frame);
  else if(k==='next')advance(frame);
  else if(k==='prev'&&frame.i>0){frame.i--;render(frame);}
  else if(k==='pause'){frame.paused=!frame.paused;syncPause();}
 });
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(frame);return;}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();e.stopPropagation();
   if(e.key==='ArrowRight')advance(frame);else if(frame.i>0){frame.i--;render(frame);}return;
  }
  if(e.key!=='Tab')return;
  const b=[...el.querySelectorAll('button:not(:disabled)')];
  if(e.shiftKey&&document.activeElement===b[0]){e.preventDefault();b.at(-1).focus();}
  if(!e.shiftKey&&document.activeElement===b.at(-1)){e.preventDefault();b[0].focus();}
 });
 try{
  document.body.append(el);render(frame);syncPause();
  try{game()?.playBgm?.(media[kind]);}catch{}
  el.querySelector('[data-cine="next"]').focus({preventScroll:true});
  return true;
 }catch(e){if(current===frame)close(frame,false);console.error(e);return false;}
}
document.addEventListener('visibilitychange',()=>{if(current)arm(current);});
window.JVCINE={play,isPlaying:()=>!!current,preview:build,castIds:()=>roster(state()).map(x=>x.id)};
})();
