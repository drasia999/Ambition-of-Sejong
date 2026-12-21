/* 시장에서 물건 상세를 펼칠 때만 실제 교역 담당관이 장부를 보며 조언한다.
   원본 상품 상세, 화살표, 구매/판매, 터치와 포커스 처리는 JVSHOPGRID가 한다. */
(()=>{
'use strict';
const J=()=>window.JV;
const HEROES=new Set(['haeram','akane','lin','gileanes','niccolo','graceomalley']);
const BUSTS=new Set(['haeram','akane','lin','hyeonildo','oritsu','cailong','sari']);
const REGIONS=new Set(['east','arab','europe','america','africa','ocean']);
const clean=v=>String(v??'').replace(/<[^>]*>/g,'');
const particle=(v,a,b)=>{const w=clean(v),c=w.charCodeAt(w.length-1);return w+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b);};
const escape=v=>clean(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function adviser(){
 const j=J(),s=j?.S;if(!s||!window.JVCOMP)return null;
 window.JVPOST?.norm?.();
 const w=s.fpost?.trd,test=Number(s.advTest)||0;
 if(w==='hero'||(!w&&(s.hero==='lin'||test>0))){
  const hero=j.HEROES.find(h=>h.id===s.hero);
  return {id:s.hero,name:hero?.ko||'선장',self:true,role:test?'시험 교역 조언':'교역 판단',score:test|| (s.hero==='lin'?90:Math.min(95,30+(window.JVPOST?.skill?.('hero','trd')||0)))};
 }
 const c=w&&JVCOMP.C[w],onboard=c&&(s.party||[]).some(m=>m.id===w&&!m.fl&&!m.home);
 if(!onboard)return null;
 return {id:w,c,name:c.ko,role:test?'시험 교역 조언':'기함 교역상',score:test||Math.min(95,30+(window.JVPOST?.skill?.(w,'trd')||0))};
}
function guideHTML(){
 const a=adviser();
 return '<div class="pcard jv-trade-advice-guide"><b>🧭 교역 조언</b> <small>'+ (a?escape(a.name)+'에게 물품 상세 보기에서 시세를 물어볼 수 있어요.':'기함 교역상을 배치하면 물품 상세 보기에서 좋은 판매 항구를 알려 줘요.')+'</small></div>';
}
function knownMarket(j,s,p,q,a){
 if(!q||!q.dock?.length||q.i===p.i||q.kind==='find'||!s.open?.includes(q.region))return false;
 if(!(j.knownQuestPort?.(q)||s.seenPorts?.includes(q.i)||a.score>=90&&s.visited?.includes(q.region)))return false;
 if(window.JVHAMLET?.listed?.(q)||window.JVLANG?.locked?.(q)||!j.marketGoods(q).length)return false;
 return true;
}
const dist=(p,q)=>Math.hypot(Math.min(Math.abs(p.lon-q.lon),360-Math.abs(p.lon-q.lon))*Math.cos((p.lat+q.lat)/360*Math.PI),p.lat-q.lat);
let routeState=null,routeKey='',routeCache=new Map();
function preview(j,s,p,q){
 const k=[p.i,s.day,s.gold,s.food,s.water,s.crew,s.wnd,j.cargoUsed(),(s.fleet||[]).map(f=>[f.id,f.hp,f.crewCount,f.sailRig].join(':')).join(','),(s.open||[]).join(',')].join('|');
 if(routeState!==s||routeKey!==k){routeState=s;routeKey=k;routeCache=new Map();}
 if(routeCache.has(q.i))return routeCache.get(q.i);
 let r=null;
 try{const v=j.tradeReadyPlan(q);if(v?.routeOK)r={ok:true,low:false,have:v.have,e:{days:v.days},plan:{limited:false,total:v.total},quote:v};else if(v?.reason)r={ok:false,reason:v.reason};}catch(_){}
 routeCache.set(q.i,r);return r;
}
function candidates(g,p,a,mode){
 const j=J(),s=j.S,day=s.day,now=j.priceOf(g,p,day),inCargo=s.cargo?.[g.n];
 const cost=mode==='buy'?now.buy:Math.max(0,Number(inCargo?.avg)||0);
 const here=now.sell;
 // Buy suggestions compare the real current buying price; a sale suggestion
 // must beat the real current selling price, not merely an old buy price.
 const base=mode==='buy'?cost:here;
 if(!Number.isFinite(base)||base<=0)return {choice:null,cost,here,base,reason:'이 항구에서는 지금 거래하지 않는 물건이에요.'};
 const shortlist=j.PORTS.filter(q=>knownMarket(j,s,p,q,a))
   .map(q=>({q,guess:j.priceOf(g,q,day).sell,d:dist(p,q)}));
 // Prefer good expected price, but include the nearby known ports so a high
 // estimate in an unreachable or distant region cannot hide a viable route.
 const sorted=[...shortlist].sort((a,b)=>b.guess-a.guess||a.d-b.d).slice(0,18);
 const close=[...shortlist].sort((a,b)=>a.d-b.d).slice(0,10);
 const pool=[...new Map([...sorted,...close].map(x=>[x.q.i,x])).values()];
 let viable=0,firstBlocked='';const best=[],available=mode==='buy'?j.maxBuy(g,p,now):0;
 for(const {q} of pool){
  const leg=preview(j,s,p,q);
  if(!leg?.ok||!leg.e||!Number.isFinite(leg.e.days)||leg.low||leg.plan?.limited){if(!firstBlocked&&leg?.reason)firstBlocked=leg.reason;continue;}
  if(Number.isFinite(leg.have)&&leg.have<leg.e.days)continue;viable++;
  const days=Math.max(1,Math.ceil(leg.e.days)),arrival=day+days;
  const expected=j.priceOf(g,q,arrival).sell;
  if(!Number.isFinite(expected)||expected<=base)continue;
  let h=7;for(const c of q.ko+'|'+day+'|'+g.n)h=(h*31+c.charCodeAt(0))|0;
  const quoted=a.score>=90?expected:Math.round(expected*(.94+.12*((h>>>0)%1000)/999));
  if(quoted<=base)continue;
  const voyageCost=(leg.plan?.total||0)+(leg.reserve?.cost||0);
  const supply=mode==='buy'?Math.max(0,Math.min(available,Math.floor(Math.max(0,s.gold-voyageCost)/cost))):j.maxSell(g,q);
  if(mode==='sell'&&supply<=0)continue;
  best.push({q,expected:quoted,actualExpected:expected,days,margin:quoted-base,qty:supply,voyageCost,quote:leg.quote});
 }
 best.sort((a,b)=>b.expected-a.expected||a.days-b.days||a.voyageCost-b.voyageCost);
 return {choice:best[0]||null,cost,here,base,reason:shortlist.length?(!viable&&firstBlocked?firstBlocked:'이 항구보다 확실히 더 남는 곳은 지금 아는 항로에서 찾지 못했어요.'):'아직 시세를 비교할 수 있는 열린 항구가 없어요.'};
}
const ny=v=>J().NY(v);
function line(g,mode,a,p){
 const r=candidates(g,p,a,mode),v=r.choice;
 if(!v){
  if(mode==='sell'&&r.here>0)return {main:particle(g.n,'은','는')+' '+r.reason,sub:a.score>=75?'현재 이 항구에서 팔면 개당 '+ny(r.here)+'.':'지금은 이곳의 시세도 살펴보는 게 좋겠어요.',route:''};
  return {main:particle(g.n,'은','는')+' '+r.reason,sub:'다른 항구를 알아 두면 다시 비교해 볼게요.',route:''};
 }
 const q=clean(v.q.ko),exact=a.score>=75,approx=a.score>=90?'':'약 ';
 const main=mode==='buy'?particle(g.n,'을','를')+' 여기서 사서 '+q+'에 가져가 보죠.':particle(g.n,'은','는')+' '+q+'에 가서 파는 편이 더 유리하겠어요.';
 const sub=exact?(mode==='buy'?'매입 '+ny(r.cost)+' → 예상 판매 '+approx+ny(v.expected)+' · 개당 +'+approx+ny(v.margin):'여기 '+ny(r.here)+' → '+q+' 예상 '+approx+ny(v.expected)+' · 개당 +'+approx+ny(v.margin)):'값이 더 좋을 가능성이 높아요.';
 let limit='';
 if(mode==='buy'&&v.qty===0){
  const j=J(),s=j.S;
  limit=s.gold<r.cost?' 지금은 돈이 모자라요.':j.cargoUsed()>=j.capOf()?' 짐칸이 가득 찼어요.':!j.maxBuy(g,p,j.priceOf(g,p,s.day))?' 오늘은 더 살 수 없어요. 재입고 뒤에 사세요.':' 항해 후 보급 비용을 고려하면 예산이 부족해요.';
 }
 return {main,sub,route:'약 '+v.days+'일 항해 · 도착 시세는 달라질 수 있어요.'+limit,choice:v};
}
function simplePortrait(id,c){
 if(c){
  try{return window.JVRC?.srcOf(c,id)||'assets/portraits/jv_pt_'+(c.pt||id)+'.webp';}catch(_){}
 }
 return 'assets/portraits/jv_pt_'+id+'.webp';
}
function img(actor,{compact=false}={}){
 const id=actor.id,c=actor.c,parent=document.createElement('div');
 parent.className='jv-advice-person'+(compact?' compact':'');
 const body=document.createElement('img');
 body.alt=actor.name||'';body.draggable=false;body.loading='eager';
 if(!compact&&BUSTS.has(id)){
  body.src='assets/talk/jv_tk_'+id+'_n.webp';parent.classList.add('bust');
 }else if(!compact&&Array.isArray(c?.tk)){
  const u=window.JVRC?.tkSrc?.(c);
  if(u){body.src=u;parent.classList.add('bust');}
  else{body.src=simplePortrait(id,c);parent.classList.add('portrait');body.dataset.fc=c.tk[0]+':'+c.tk[1];body.addEventListener('load',()=>{if(body.src.startsWith('data:image/')){parent.classList.remove('portrait');parent.classList.add('bust');}});}
 }else if(!compact&&HEROES.has(id)){
  const body2=document.createElement('span');body2.className='mgrid-actor mgrid-actor-hero jv-advice-hero-sprite';body2.dataset.marketActor=id;body2.setAttribute('aria-hidden','true');parent.classList.add('full');parent.append(body2);
  return parent;
 }else{
  body.src=simplePortrait(id,c);parent.classList.add('portrait');
  if(Array.isArray(c?.fc))body.dataset.fc=c.fc[0]+':'+c.fc[1];
 }
 body.addEventListener('error',()=>{if(body.dataset.fallback)return;body.dataset.fallback='1';body.src=simplePortrait(id,c);parent.classList.remove('bust');parent.classList.add('portrait');},{once:true});
 parent.append(body);return parent;
}
function scene(info,a,mode,stage){
 const j=J(),s=j.S,h=j.HEROES.find(v=>v.id===s.hero);
 const region=REGIONS.has(stage.dataset.mgridRegion)?stage.dataset.mgridRegion:'east';
 const aside=document.createElement('aside');
 aside.className='jv-market-advice-scene';aside.setAttribute('aria-label','교역 담당관의 조언');
 aside.style.setProperty('--advice-scene',`url("jv_ui_market_stage_${region}.webp")`);
 const actorRow=document.createElement('div');actorRow.className='jv-market-advice-actors';actorRow.setAttribute('aria-hidden','true');
 const hero={id:s.hero,name:h?.ko||'주인공'};
 actorRow.append(img(hero));
 if(!a.self)actorRow.append(img(a));
 const speech=document.createElement('div');speech.className='jv-market-advice-speech';
 speech.setAttribute('role','group');speech.setAttribute('aria-label','교역 조언');
 const portrait=img(a,{compact:true});portrait.setAttribute('aria-hidden','true');portrait.classList.add('jv-advice-mobile-portrait');
 const box=document.createElement('div');box.className='jv-market-advice-words';
 const name=document.createElement('b');name.className='jv-market-advice-name';name.textContent=a.name+' · '+a.role;
 const main=document.createElement('p');main.className='jv-market-advice-line';main.textContent=info.main;
 const sub=document.createElement('p');sub.className='jv-market-advice-price';sub.textContent=info.sub;
 const route=document.createElement('small');route.textContent=info.route;
 box.append(name,main,sub,route);
 if(info.choice?.q&&info.choice.quote){
  const q=info.choice.q,owner=s,origin=s.inPort,ask=document.createElement('div');ask.className='jv-advice-offer';
  const prompt=document.createElement('b');prompt.textContent='지금 바로 '+clean(q.ko)+'에 갈까요?';ask.append(prompt);
  const details=document.createElement('small');details.className='jv-advice-expense';ask.append(details);
  const note=document.createElement('small');note.className='jv-advice-cost-note';note.setAttribute('aria-live','polite');ask.append(note);
  const controls=document.createElement('div');controls.className='jv-advice-actions';
  const yes=document.createElement('button');yes.type='button';yes.className='btn sm main';yes.dataset.tradeReady='yes';yes.textContent='승낙 · 출항';
  const no=document.createElement('button');no.type='button';no.className='btn sm';no.dataset.tradeReady='no';no.textContent='나중에';controls.append(yes,no);ask.append(controls);
  let quote=info.choice.quote;
  const fmt=n=>new Intl.NumberFormat('ko-KR',{maximumFractionDigits:1}).format(n);
  function update(){details.textContent='보급 '+ny(quote.supply||0)+' · 수리 '+ny(quote.repair||0)+' · 선원 '+ny((quote.hire||0)+(quote.heal||0))+(quote.extra?' · 추가 보급 '+ny(quote.extra):'')+' · 합계 '+ny(quote.total||0);
   const guided=window.JVTUT?.guiding?.(),blocked=guided||!quote.ok;
   const reason=guided?'튜토리얼 안내를 먼저 마친 뒤 출항해 주세요.':quote.reason;
   note.textContent=reason||('배마다 선원 80% 이상'+(quote.hired?' · '+quote.hired+'명 고용':'')+(quote.healed?' · '+quote.healed+'명 치료':'')+' · 식량·물 가득, 선체 수리. 교역품은 자동으로 사지 않아요.');
   note.classList.toggle('jv-advice-blocked',!!blocked);
   yes.classList.toggle('is-blocked',!!blocked);yes.setAttribute('aria-disabled',String(!!blocked));yes.textContent=blocked?'출항 불가 · 이유 확인':'승낙 · 출항';yes.disabled=false;
  }
  let busy=false;
  function accept(){
   if(busy)return;
   if(J().S!==owner||owner.inPort!==origin||J().curTab!=='market'){J().toast('항구 정보가 바뀌었어요. 교역 조언을 다시 열어 주세요.');return;}
   if(window.JVTUT?.guiding?.()){J().toast('튜토리얼 안내를 먼저 마쳐 주세요.');return;}
   const fresh=j.tradeReadyPlan(q);
   if(!fresh.ok){quote=fresh;update();J().toast(fresh.reason||'이 항로에서는 출항할 수 없어요.');return;}
   // Only an actual change in preparation or route estimate requires new consent.
   if(fresh.token!==quote.token){quote=fresh;quote.reason='준비 비용이나 항로가 바뀌었어요. 새 내용을 확인한 뒤 다시 승낙하세요.';update();return;}
   busy=true;yes.disabled=true;
   const result=j.tradeReadyGo(q,fresh.token);
   if(result.ok){window.JVSHOPGRID?.close?.();return;}
   busy=false;quote=j.tradeReadyPlan(q);if(result.reason&&!quote.reason)quote.reason=result.reason;update();J().toast(result.reason||'출항 조건을 다시 확인하세요.');
  }
  // iOS touch can lose the synthesized click when the floating card animates.
  // Act on a complete, non-drag touch that began ON this button; then suppress
  // its duplicate click. Keyboard and desktop still use ordinary click.
  function tapButton(btn,run){let down=null,lastTap=-Infinity;
   btn.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')down={id:e.pointerId,x:e.clientX,y:e.clientY};});
   btn.addEventListener('pointercancel',()=>down=null);
   btn.addEventListener('pointerup',e=>{const d=down;down=null;if(!d||d.id!==e.pointerId||Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||!btn.contains(document.elementFromPoint(e.clientX,e.clientY)))return;lastTap=performance.now();e.preventDefault();e.stopPropagation();run();});
   btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(performance.now()-lastTap<700)return;run();});
  }
  tapButton(yes,accept);tapButton(no,()=>ask.remove());
  update();box.append(ask);
 }
 speech.append(portrait,box);
 aside.append(actorRow,speech);return aside;
}
let raf=0,shown=null,last=null;
function paint(){
 raf=0;
 const j=J(),s=j?.S,stage=document.querySelector('#panel.port.on .pmain[data-facility=market] .mgrid-stage');
 if(!s||!stage||j.curTab!=='market'){shown=null;last=null;return;}
 const cover=stage.closest('#panelIn')?.querySelector('.sg-market-cover'),tile=stage.querySelector('.sg-slot[aria-expanded="true"]');
 if(!cover||!tile){shown=null;last=null;return;}
 const a=adviser(),name=tile.dataset.sgName,g=j.GOODS.find(x=>x.n===name);
 if(!a||!g){cover.classList.remove('jv-market-advice-cover');cover.querySelector('.jv-market-advice-scene')?.remove();shown=null;last=null;return;}
 const mode=tile.dataset.sgKey?.startsWith('sell:')?'sell':'buy',p=j.PORTS[s.inPort];
 if(!p)return;
 const id=s.day+'|'+p.i+'|'+a.id+'|'+mode+'|'+g.n;
 if(shown===cover&&last===id&&cover.querySelector('.jv-market-advice-scene'))return;
 const first=shown!==cover,previous=shown===cover?cover.dataset.adviceSide:null;
 shown=cover;last=id;
 let info;try{info=line(g,mode,a,p);}catch(e){info={main:g.n+'의 시세를 살펴볼게요.',sub:'아직 다른 항구 가격을 확인하지 못했어요.',route:''};}
 const old=cover.querySelector('.jv-market-advice-scene');
 const next=scene(info,a,mode,stage);
 if(first||previous!==mode)next.classList.add(mode==='sell'?'jv-advice-walk-in':'jv-advice-enter');
 cover.classList.add('jv-market-advice-cover');cover.dataset.adviceSide=mode;
 if(old)old.replaceWith(next);else cover.append(next);
}
function schedule(){if(!raf)raf=requestAnimationFrame(paint);}
function install(){
 const pin=document.getElementById('panelIn');
 if(!pin)return;
 // Ignore our own mutation on the next frame because the actual expanded
 // tile/cover key is unchanged. Item arrows change aria-expanded and refresh
 // only the read-only companion scene, never the left detail's scroll.
 const ob=new MutationObserver(schedule);
 ob.observe(pin,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-expanded']});
 document.getElementById('panel')?.addEventListener('transitionend',schedule);
 schedule();
}
window.JVTRADETIP={guideHTML,adviser,candidates};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
