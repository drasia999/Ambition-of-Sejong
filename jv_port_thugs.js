// A chance encounter with a sailor in a painted harbor. All state and rewards
// belong to the current save; decorative animation never triggers a fight.
(()=>{
'use strict';
const jq=()=>window.JV,s=()=>jq()?.S;
const num=(x)=>Math.max(0,Math.floor(Number(x)||0));
const esc=x=>String(x??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const hash=x=>{let h=2166136261;for(const c of String(x)){h=Math.imul(h^c.charCodeAt(0),16777619);}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return (h^(h>>>16))>>>0;};
const random=(key,part)=>hash(key+'|'+part)/4294967296;
const pick=(a,r)=>a[Math.min(a.length-1,Math.floor(r*a.length))];
const dayOf=state=>Math.floor(state.day||0);
const DIALOGUES=['요 며칠 바람이 험하더군. 조심해서 가시오.','배에 태워 줄 선장을 찾고 있소. 하지만 먼저 일이 있어 말이지.','시장에는 좋은 물건이 많소. 흥정은 제대로 하시오.','바다에 나간 동료가 오늘 돌아온다오. 술 한 잔 해야겠군.','눈치 빠른 사람은 항구에서도 좋은 소문을 듣는다오.','부둣가에서 주먹을 휘두를 일은 없었으면 좋겠군.'];
const refuse=['지금은 싸울 생각이 없소.','알았소. 서로 갈 길 갑시다.'];
function safe(state,p){return !!(state&&state===s()&&p&&p.i===state.inPort&&['port','tribute','village'].includes(p.kind||'port')&&!window.JVTUT?.guiding?.()&&!window.JVCINE?.isPlaying?.()&&!window.JVSTORY?.running&&!jq().evWait?.()&&!window.JVDUEL?.D&&!window.JVNAV?.B&&!state.cqDuel&&!state.rcDuel&&!state.tieDuel);}
function ledger(state){const x=state.streetThug??={};x.ports??={};return x;}
function legal(state,p){const x=state.streetThug||{},day=dayOf(state),prev=x.ports?.[p.i];return (x.last==null||day>=x.last+3)&&(prev==null||day>=prev+7);}
function localArt(p){return window.JVDUEL?.localThugArt?.(p)||{actor:'assets/ui/jv_life_thug.webp',pt:'n_east_boatswain',sheet:'gen_joseon',culture:'joseon'};}
function portraitFoe(p,amount,roll){const a=localArt(p);return {id:'street_thug',ko:'거친 뱃사람',lv:'보통',st:[45,Math.round(42+roll*20),42,35,52],pt:a.pt,sheet:a.sheet,tr:[],line:'좋소. 제대로 한 번 겨뤄 봅시다!'};}
function actorArt(a,p,event){
 const v=localArt(p);a.dataset.thugCulture=v.culture;
 if(event?.kind==='recruit'&&event.ally?.sheet){
  const sheet=event.ally.sheet;
  if(/^[a-z0-9_]+$/.test(sheet)){a.style.setProperty('--thug-art','url("assets/duel/jv_duel_'+sheet+'.webp?v='+(sheet==='choeyeong'?6:5)+'")');a.dataset.thugIdentity='recruit';return;}
 }
 a.style.setProperty('--thug-art','url("'+v.actor+'")');
}
function dialogArt(p,event){
 const a=localArt(p);
 if(event.kind!=='recruit')return '<div class="jv-thug-art" style="--thug-art:url('+esc(a.actor)+')" aria-hidden="true"></div>';
 const w=event.ally,source=w.who?window.JVCOMP?.C?.[w.who]:w.faceData;
 const url=(source&&window.JVRC?.srcOf?.(source,w.who||w.id))||('assets/portraits/jv_pt_'+(w.pt||a.pt)+'.webp');
 const fc=source?.fc?' data-fc="'+esc(source.fc[0]+':'+source.fc[1])+'"':'';
 return '<img class="jv-thug-portrait" src="'+esc(url)+'"'+fc+' alt="">';
}

function plan(state,p){const day=dayOf(state),key=state.hero+'|'+p.i+'|'+day;
 const r=random(key,'encounter');
 if(r<.70)return {kind:'talk',line:pick(DIALOGUES,random(key,'line'))};
 const amount=20+Math.floor(random(key,'stake')*61);
 const crew=2+Math.floor(random(key,'crew-count')*5);
 const candidates=r>=.94?(window.JVRC?.streetCandidates?.(p)||[]):[];
 const epics=candidates.filter(x=>x.kind==='E'),ordinary=candidates.filter(x=>x.kind==='N');
 const pool=epics.length&&random(key,'grade')<.18?epics:ordinary;
 const ally=r>=.94&&pool.length?pick(pool,random(key,'ally')):null;
 if(ally)return {kind:'recruit',ally,amount,foe:{...ally,id:'street_thug',lv:'보통',tr:[],line:'손을 겨뤄 봅시다. 당신을 이기면 내 길을 가겠소.'}};
 return {kind:r>=.86?'crew':'gold',amount,crew,foe:portraitFoe(p,amount,random(key,'foe'))};
}
function roomCrew(state){
 if(typeof window.crewSync==='function')window.crewSync();
 return (state.fleet||[]).reduce((a,f,i)=>a+Math.max(0,Math.round(jq().crewMax(jq().SHIP[f.id])*(1+(window.JVITEM?.shipFx?.(i)?.fx?.crew||0)))-num(f.crewCount)),0);
}
function addCrew(state,n){
 n=Math.min(num(n),roomCrew(state));if(!n)return 0;
 let left=n;for(const [i,f] of (state.fleet||[]).entries()){const cap=Math.round(jq().crewMax(jq().SHIP[f.id])*(1+(window.JVITEM?.shipFx?.(i)?.fx?.crew||0))),add=Math.min(left,Math.max(0,cap-num(f.crewCount)));f.crewCount=num(f.crewCount)+add;left-=add;if(!left)break;}
 state.crew=(state.fleet||[]).reduce((a,f)=>a+num(f.crewCount),0);
 if(typeof window.crewSync==='function')window.crewSync();
 return n-left;
}
let pending=null;
function result(w,p,state,duel,event,tab){
 delete document.documentElement.dataset.thugDuel;
 if(pending!==event)return;pending=null;
 if(s()!==state||state.inPort!==p.i)return;
 // The standard abort callback is false even if no battle ever concluded.
 // Do not punish a cancelled or interrupted scene, and never replay a reward.
 if(!duel||!['win','lose'].includes(duel.result)){jq().portUI(tab);return;}
 const won=duel.result==='win'&&w;window.JVLIFEACH?.discover?.('duel');
 let text='';
 if(!won){const loss=Math.min(num(state.gold),event.amount);state.gold=num(state.gold)-loss;text=loss?'겨루기에서 져서 '+jq().NY(loss)+'을 내주었어요.':'가진 돈이 없어 상대가 그냥 돌아갔어요.';}
 else if(event.kind==='recruit'&&window.JVRC?.streetHire?.(event.ally.id,p)){
  text=event.ally.ko+'의 신임을 얻었어요. 우리 배의 동료가 됐어요!';
 }else if(event.kind==='crew'){
  const n=addCrew(state,event.crew);if(n)text='겨루기에 이겼어요! 상대의 동료 '+n+'명이 우리 선원으로 합류했어요.';
  else{state.gold=num(state.gold)+event.amount;text='선원 정원이 이미 가득 찼어요. 대신 '+jq().NY(event.amount)+'을 받았어요.';}
 }else{state.gold=num(state.gold)+event.amount;text='겨루기에 이겼어요! '+jq().NY(event.amount)+'을 받았어요.';}
 jq().autosave();jq().portUI(tab);jq().toast(text,4200);try{jq().sfx(won?'ui_levelup':'ui_wrong',.7);}catch(e){}
}
function challenge(state,p,event){
 const tab=jq().curTab;const box=document.createElement('div');box.className='awask jv-thug-dialog';
 const title=event.kind==='talk'?'부둣가의 뱃사람':event.kind==='recruit'?esc(event.ally.ko)+' — 뜻밖의 만남':'부둣가에서 시비';
 const text=event.kind==='talk'?event.line:event.kind==='recruit'?'「나도 바다를 오래 떠돌았소. 당신이 이기면 함께 항해하겠소.」':'「이 항구에서 큰소리칠 정도로 자신 있소? 실력을 겨뤄 봅시다.」';
 const prize=event.kind==='crew'?'승리: 선원 최대 '+event.crew+'명 (정원까지, 가득 차면 '+jq().NY(event.amount)+')':event.kind==='recruit'?'승리: 자격을 갖춘 상대가 동료로 합류':'승리: '+jq().NY(event.amount);
 box.innerHTML='<section class="pcard jv-thug-card" role="dialog" aria-modal="true" aria-label="'+title+'">'+dialogArt(p,event)+'<div><h3>'+title+'</h3><p>'+esc(text)+'</p>'+(event.kind==='talk'?'':'<small>'+esc(prize)+'<br>패배: 최대 '+esc(jq().NY(event.amount))+'</small>')+'<div class="row">'+(event.kind==='talk'?'<button class="btn main" data-thug-act="leave">인사하기</button>':'<button class="btn main" data-thug-act="fight">결투한다</button><button class="btn" data-thug-act="leave">물러난다</button>')+'</div></div></section>';
 const close=()=>{box.remove();document.querySelector('[data-jv-thug]')?.focus({preventScroll:true});};
 box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close();}});
 box.addEventListener('click',e=>{const b=e.target.closest('[data-thug-act]');if(e.target===box||b?.dataset.thugAct==='leave'){close();return;}if(b?.dataset.thugAct!=='fight')return;close();if(!safe(state,p)||pending)return;pending=event;document.documentElement.dataset.thugDuel='1';
  let duel;try{window.JVDUEL.start(null,{foe:event.foe,sub:'hero',streetThug:1,onBack:w=>result(w,p,state,duel,event,tab)});duel=window.JVDUEL.D;}catch(e){pending=null;delete document.documentElement.dataset.thugDuel;jq().toast('겨루기를 시작할 수 없어요.');}
 });
 document.body.append(box);if(event.kind!=='talk')window.JVLIFEACH?.discover?.('thug');box.querySelector('[data-thug-act="leave"]')?.focus({preventScroll:true});
}
const otherOverlay=()=>!!document.querySelector('.sg-cover,.shop-market-detail,.warew,.awask,.flwin,.lskwin,.shipv,dialog[open],#stoneW,#tutC,#story.on,#duel.on,#navw.on');
function encounter(){const state=s(),p=jq()?.PORTS?.[state?.inPort];if(!safe(state,p)||pending||otherOverlay())return;
 if(!legal(state,p)){jq().toast('오늘은 이미 인사를 나눴어요. 며칠 뒤 다시 만나 보세요.',2300);return;}
 const x=ledger(state),day=dayOf(state);x.last=day;x.ports[p.i]=day;const event=plan(state,p);jq().autosave();challenge(state,p,event);
}
function install(){
 const panel=document.querySelector('#panel'),pin=document.querySelector('#panelIn');if(!panel||!pin)return;
 let scheduled=0,offer=null,offerTimer=0,waitTimer=0,lastInput=-Infinity,actor=null,actorState=null,actorPort=null;
 const approachLines=['선장 양반, 나와 겨뤄 봅시다!','이봐, 그 실력 좀 보여 주시오!','어디, 한판 겨뤄 보시겠소?'];
 function schedule(){if(!scheduled)scheduled=requestAnimationFrame(paint);}
 function closeOffer(){clearTimeout(offerTimer);offerTimer=0;offer?.remove();offer=null;}
 function cancelWait(){clearTimeout(waitTimer);waitTimer=0;}
 function visible(a){
  const r=a.getBoundingClientRect(),scroll=a.closest('.pbody')?.getBoundingClientRect();
  const top=Math.max(0,scroll?.top??0,r.top),bottom=Math.min(innerHeight,scroll?.bottom??innerHeight,r.bottom);
  return r.width>0&&r.height>0&&bottom-top>=r.height*.70;
 }
 function sameMarket(a,state,p){return !!(a?.isConnected&&actor===a&&s()===state&&state.inPort===p.i&&panel.matches('.port.on')&&pin.querySelector('.mgrid-stage'));}
 function offerAllowed(a,state,p,allowOverlay=false){
  if(!sameMarket(a,state,p)||!safe(state,p)||!legal(state,p)||pending||document.hidden||(!allowOverlay&&otherOverlay()))return false;
  const x=state.streetThug||{},day=dayOf(state);
  return (x.approached?.[p.i]!==day)&&(x.approachLast==null||day>=x.approachLast+2)&&plan(state,p).kind!=='talk';
 }
 function approach(a,state,p,retries=12){
  cancelWait();
  waitTimer=setTimeout(()=>{
   waitTimer=0;
   if(!sameMarket(a,state,p)||document.hidden||!visible(a))return;
   if(otherOverlay()||performance.now()-lastInput<1100){if(retries>0)approach(a,state,p,retries-1);return;}
   if(!offerAllowed(a,state,p))return;
   const host=a.parentElement,day=dayOf(state),x=ledger(state);x.approached??={};x.approached[p.i]=day;x.approachLast=day;
   // A visible challenge invitation is not a fight or an earned reward.
   // Save only the fact the greeting was offered, preventing entry farming.
   jq().autosave();closeOffer();
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)try{a.animate([{translate:'10px 0'},{translate:'0 0'}],{duration:650,easing:'ease-out'});}catch(e){}
   offer=document.createElement('div');offer.className='jv-thug-offer';offer.setAttribute('aria-label','부두의 뱃사람이 말을 걸었어요');
   const line=pick(approachLines,random(state.hero+'|'+p.i+'|'+day,'approach'));
   offer.innerHTML='<span role="status">'+esc(line)+'</span><div class="row"><button type="button" class="btn sm main" data-thug-offer="yes">응수</button><button type="button" class="btn sm" data-thug-offer="no">무시</button></div>';
   offer.addEventListener('click',e=>{const b=e.target.closest('[data-thug-offer]');if(!b)return;e.stopPropagation();e.preventDefault();const yes=b.dataset.thugOffer==='yes';closeOffer();if(yes&&safe(state,p)&&!otherOverlay())encounter();});
   host.append(offer);offerTimer=setTimeout(closeOffer,9000);
  },2500);
 }
 function size(a,host){
  // The 256px sprite has 6px foot margin and ~94% painted body height.
  // Compare to the market hero's 60%-height sprite, or the tighter dock inset.
  const dock=host.matches('.jv-thug-walkway'),h=host.clientHeight;
  const n=Math.max(48,Math.min(dock?150:244,Math.round(h*(dock?.90:.57))));
  const v=n+'px';if(a.style.getPropertyValue('--thug-h')!==v)a.style.setProperty('--thug-h',v);
 }
 function clearActor(a){cancelWait();closeOffer();const lane=a?.closest('.jv-thug-walkway');if(lane)lane.remove();else a?.remove();actor=null;actorState=null;actorPort=null;}
 function paint(){
  scheduled=0;const state=s(),p=jq()?.PORTS?.[state?.inPort];
  if(pending&&(!window.JVDUEL?.D||!document.documentElement.dataset.thugDuel)){pending=null;delete document.documentElement.dataset.thugDuel;}
  const prev=pin.querySelector('[data-jv-thug]'),host=pin.querySelector('.mgrid-stage');
  if(!host||!panel.matches('.port.on')||!safe(state,p)||random(state.hero+'|'+p.i+'|'+Math.floor(dayOf(state)/2),'show')>.75){clearActor(prev);return;}
  if(prev){size(prev,prev.parentElement);if(otherOverlay())closeOffer();if(!waitTimer&&!offer&&offerAllowed(prev,state,p,true)&&visible(prev))approach(prev,state,p);return;}
  if(actor&&!actor.isConnected){cancelWait();if(actorState!==state||actorPort!==p.i)closeOffer();}
  const a=document.createElement('button');a.type='button';a.className='jv-thug-actor';a.dataset.jvThug='1';a.setAttribute('aria-label','거친 뱃사람에게 말을 걸기');a.title='거친 뱃사람에게 말을 걸기';actorArt(a,p,plan(state,p));
  if(innerWidth<680){
   const lane=document.createElement('div');lane.className='jv-thug-walkway';
   const art=getComputedStyle(host).getPropertyValue('--mgrid-stage-art').trim();if(art)lane.style.setProperty('--jv-thug-stage-art',art);
   lane.append(a);host.before(lane);
  }else host.append(a);
  actor=a;actorState=state;actorPort=p.i;size(a,a.parentElement);if(offer&&!offer.isConnected)a.parentElement.append(offer);
  a.onclick=e=>{e.preventDefault();e.stopPropagation();closeOffer();cancelWait();encounter();};
  if(!offer&&offerAllowed(a,state,p,true)&&visible(a))approach(a,state,p);
 }
 // A market transaction, touch gesture or opened dialog must win over
 // the optional invitation. Do not open anything until the player responds.
 addEventListener('pointerdown',e=>{if(e.target.closest?.('.jv-thug-offer,.jv-thug-actor'))return;lastInput=performance.now();if(offer)closeOffer();},{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelWait();closeOffer();}else schedule();});
 new MutationObserver(schedule).observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 window.addEventListener('resize',()=>{clearActor(pin.querySelector('[data-jv-thug]'));schedule();});
 pin.addEventListener('scroll',schedule,{capture:true,passive:true});
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(panel);
 schedule();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
