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
 return '<div class="pcard jv-trade-advice-guide"><b>🧭 교역 조언</b> <small>'+ (a?escape(a.name)+'에게 물품 상세 보기에서 시세를 물어볼 수 있어요.':'기함 교역상을 배치하면 물품 상세 보기에서 좋은 판매 항구를 알려 줘요. 교역 능력이 높아지면 구매한 물건을 파는 가까운 항구도 찾아줘요.')+'</small></div>';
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
const arrivalDay=(day,days)=>day+Math.max(1,Math.ceil(days));
function resetCaution(g,q,days,which){
 const j=J(),now=j.marketQuota(g,q),eta=j.marketQuota(g,q,arrivalDay(j.S.day,days));
 return now.month!==eta.month&&now[which]===0&&eta[which]>0?' 다음 달 1일 갱신을 반영한 예상이에요. 일찍 도착하면 갱신을 기다려야 해요.':'';
}
function destinationCheck(j,g,q,mode,fresh){
 const at=arrivalDay(j.S.day,fresh.days),price=j.priceOf(g,q,at),quota=j.marketQuota(g,q,at);
 const canTrade=mode==='source'?price.buy>0&&quota.buyRemaining>0:price.sell>0&&quota.sellRemaining>0;
 return canTrade?'':'도착할 때의 추천 항구 재고나 매입 한도가 달라졌어요. 교역 조언을 다시 확인해 주세요.';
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
  const days=Math.max(1,Math.ceil(leg.e.days)),arrival=arrivalDay(day,days);
  const expected=j.priceOf(g,q,arrival).sell;
  if(!Number.isFinite(expected)||expected<=base)continue;
  let h=7;for(const c of q.ko+'|'+day+'|'+g.n)h=(h*31+c.charCodeAt(0))|0;
  const quoted=a.score>=90?expected:Math.round(expected*(.94+.12*((h>>>0)%1000)/999));
  if(quoted<=base)continue;
  const voyageCost=(leg.plan?.total||0)+(leg.reserve?.cost||0);
  const demand=j.marketQuota(g,q,arrival).sellRemaining;if(demand<=0)continue;
  const supply=mode==='buy'?Math.max(0,Math.min(demand,available,Math.floor(Math.max(0,s.gold-voyageCost)/cost))):Math.min(demand,inCargo?.n||0);
  if(mode==='sell'&&supply<=0)continue;
  best.push({q,expected:quoted,actualExpected:expected,days,margin:quoted-base,qty:supply,voyageCost,quote:leg.quote});
 }
 best.sort((a,b)=>b.expected-a.expected||a.days-b.days||a.voyageCost-b.voyageCost);
 return {choice:best[0]||null,cost,here,base,reason:shortlist.length?(!viable&&firstBlocked?firstBlocked:'이 항구보다 확실히 더 남는 곳은 지금 아는 항로에서 찾지 못했어요.'):'아직 시세를 비교할 수 있는 열린 항구가 없어요.'};
}
// Nearby sources are a separate post-purchase conversation. Inventory is
// checked independently of the player's remaining cargo space or money.
function purchaseSources(g,p,a){
 const j=J(),s=j.S;if(!a||a.score<65)return [];
 const pool=j.PORTS.filter(q=>knownMarket(j,s,p,q,a)&&j.marketGoods(q).some(x=>x.n===g.n))
  .map(q=>({q,d:dist(p,q)})).sort((x,y)=>x.d-y.d).slice(0,12);
 const out=[];
 for(const {q} of pool){
  const leg=preview(j,s,p,q);
  if(!leg?.ok||!leg.quote?.routeOK||!Number.isFinite(leg.e?.days)||leg.have<leg.e.days)continue;
  const days=Math.max(1,Math.ceil(leg.e.days)),at=arrivalDay(s.day,days),price=j.priceOf(g,q,at).buy;
  const stock=j.marketQuota(g,q,at).buyRemaining;if(!(price>0)||!stock)continue;
  out.push({q,days,price,stock,quote:leg.quote});
 }
 return out.sort((x,y)=>x.days-y.days||x.price-y.price||x.q.i-y.q.i).slice(0,a.score>=85?2:1);
}
// A filled monthly buying quota changes the comparison entirely: the
// current port cannot buy any remaining cargo, even if its price is higher.
function exhaustedSale(g,p,a){
 const j=J(),s=j.S,have=s.cargo?.[g.n]?.n||0,quota=j.marketQuota?.(g,p);
 if(!a||!have||!quota||quota.sellRemaining!==0)return null;
 const pool=j.PORTS.filter(q=>knownMarket(j,s,p,q,a))
  .map(q=>({q,guess:j.priceOf(g,q,s.day).sell,d:dist(p,q)}))
  .filter(x=>x.guess>0).sort((x,y)=>y.guess-x.guess||x.d-y.d);
 // Compare high-priced candidates plus close destinations. Route estimates
 // are cached and only real traversable paths can become recommendations.
 const close=[...pool].sort((x,y)=>x.d-y.d).slice(0,10);
 const shortlist=[...new Map([...pool.slice(0,24),...close].map(x=>[x.q.i,x])).values()];
 const out=[];
 for(const {q} of shortlist){
  const leg=preview(j,s,p,q);if(!leg?.ok||!leg.quote?.routeOK||!Number.isFinite(leg.e?.days)||leg.have<leg.e.days)continue;
  const days=Math.max(1,Math.ceil(leg.e.days)),price=j.priceOf(g,q,s.day+days).sell;
  const room=j.marketQuota(g,q,arrivalDay(s.day,days)).sellRemaining;if(!(price>0)||!room)continue;
  out.push({q,days,price,room,qty:Math.min(have,room),quote:leg.quote});
 }
 out.sort((x,y)=>y.price-x.price||x.days-y.days||y.qty-x.qty||x.q.i-y.q.i);
 const v=out[0],reason=particle(g.n,'은','는')+' '+have+'개가 남았지만 이 항구의 이번 달 매입 한도가 찼어요.';
 if(!v)return {main:reason,sub:'지금 아는 열린 항구 중 매입할 수 있는 다른 항로를 찾지 못했어요.',route:quota.days+'일 뒤 이 항구의 한도가 갱신돼요.'};
 // Do not imply a higher price than here: here is unavailable, not cheap.
 const original=particle(g.n,'은','는')+' '+have+'개가 남았어요. '+clean(v.q.ko)+'에서 팔아 보면 좋겠어요.';
 let main=original;
 try{const spoken=window.JVVOICE?.trade?.(a.id,{goods:g.n,port:clean(v.q.ko),mode:'sellQuota',original:main});if(typeof spoken==='string'&&spoken.includes(g.n)&&spoken.includes(clean(v.q.ko)))main=spoken;}catch(_){}
 return {main,sub:'이번 달 이 항구 매입 한도 소진 · 남은 '+have+'개 / '+clean(v.q.ko)+' 예상 판매가 '+ny(v.price),route:'약 '+v.days+'일 항해 · 도착 예상 매입 한도 '+v.room+'개 (내 물품 최대 '+v.qty+'개 판매 예상) · 도착 시세와 한도는 달라질 수 있어요. 이곳은 '+quota.days+'일 뒤 갱신돼요.'+resetCaution(g,v.q,v.days,'sellRemaining'),choice:v,
  validate:fresh=>{if(!(j.S.cargo?.[g.n]?.n>0))return '판매할 물건이 남아 있지 않아요.';if(j.marketQuota(g,p).sellRemaining>0)return '이 항구의 매입 한도가 갱신됐어요. 시세를 다시 비교해 주세요.';return destinationCheck(j,g,v.q,'sell',fresh);}};
}
const ny=v=>J().NY(v);
function line(g,mode,a,p){
 if(mode==='sell'){const limit=exhaustedSale(g,p,a);if(limit)return limit;}
 const r=candidates(g,p,a,mode),v=r.choice;
 if(!v){
  if(mode==='sell'&&r.here>0)return {main:particle(g.n,'은','는')+' '+r.reason,sub:a.score>=75?'현재 이 항구에서 팔면 개당 '+ny(r.here)+'.':'지금은 이곳의 시세도 살펴보는 게 좋겠어요.',route:''};
  return {main:particle(g.n,'은','는')+' '+r.reason,sub:'다른 항구를 알아 두면 다시 비교해 볼게요.',route:''};
 }
 const q=clean(v.q.ko),exact=a.score>=75,approx=a.score>=90?'':'약 ';
 let main=mode==='buy'?particle(g.n,'을','를')+' 여기서 사서 '+q+'에 가져가 보죠.':particle(g.n,'은','는')+' '+q+'에 가서 파는 편이 더 유리하겠어요.';
 try{const spoken=window.JVVOICE?.trade?.(a.id,{goods:g.n,port:q,mode,original:main});if(typeof spoken==='string'&&spoken.includes(g.n)&&spoken.includes(q))main=spoken;}catch(_){}
 const sub=exact?(mode==='buy'?'매입 '+ny(r.cost)+' → 예상 판매 '+approx+ny(v.expected)+' · 개당 +'+approx+ny(v.margin):'여기 '+ny(r.here)+' → '+q+' 예상 '+approx+ny(v.expected)+' · 개당 +'+approx+ny(v.margin)):'값이 더 좋을 가능성이 높아요.';
 let limit='';
 if(mode==='buy'&&v.qty===0){
  const j=J(),s=j.S;
  limit=s.gold<r.cost?' 지금은 돈이 모자라요.':j.cargoUsed()>=j.capOf()?' 짐칸이 가득 찼어요.':!j.maxBuy(g,p,j.priceOf(g,p,s.day))?(j.marketQuota?' 이번 달 재고가 없어요. '+j.marketQuota(g,p).days+'일 뒤 갱신됩니다.':' 오늘은 더 살 수 없어요. 재입고 뒤에 사세요.'):' 항해 후 보급 비용을 고려하면 예산이 부족해요.';
 }
 return {main,sub,route:'약 '+v.days+'일 항해 · 도착 시세와 매입 한도는 달라질 수 있어요.'+(v.qty>0?' 최대 '+v.qty+'개 판매 예상.' : '')+resetCaution(g,v.q,v.days,'sellRemaining')+limit,choice:v,validate:fresh=>{const j=J();if(mode==='sell'&&!(j.S.cargo?.[g.n]?.n>0))return '판매할 물건이 남아 있지 않아요.';return destinationCheck(j,g,v.q,'sell',fresh);}};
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
 parent.append(body);
 // Dialogue-sized actors should use their authentic bust when it exists,
 // not only the small card registration or a hard-coded short name list.
 if(!compact&&window.JVSTORY?.charImg)Promise.resolve(JVSTORY.charImg(id,'n')).then(pic=>{
  if(!pic?.tk||!pic.u)return;
  body.dataset.fallback='';body.src=pic.u;parent.classList.remove('portrait');parent.classList.add('bust');
 }).catch(()=>{});
 return parent;
}
function scene(info,a,mode,stage,onClose=null){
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
  const prompt=document.createElement('b');prompt.textContent=(mode==='source'?'그쪽으로 바로 갈까요? · ':'지금 바로 ')+clean(q.ko)+(mode==='source'?'':'에 갈까요?');ask.append(prompt);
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
   note.textContent=reason||('배마다 선원 80% 이상'+(quote.hired?' · '+quote.hired+'명 고용':'')+(quote.healed?' · '+quote.healed+'명 치료':'')+' · 식량·물 가득, 선체 수리. 교역품은 자동으로 거래하지 않아요.');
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
   const stop=info.validate?.(fresh);if(stop){J().toast(stop);return;}
   // Only an actual change in preparation or route estimate requires new consent.
   if(fresh.token!==quote.token){quote=fresh;quote.reason='준비 비용이나 항로가 바뀌었어요. 새 내용을 확인한 뒤 다시 승낙하세요.';update();return;}
   busy=true;yes.disabled=true;
   const result=j.tradeReadyGo(q,fresh.token);
   if(result.ok){onClose?.();window.JVSHOPGRID?.close?.();return;}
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
  tapButton(yes,accept);tapButton(no,()=>onClose?onClose():ask.remove());
  update();box.append(ask);
 }
 speech.append(portrait,box);
 aside.append(actorRow,speech);return aside;
}
let purchaseSequence=0,purchaseClose=null;
function purchased(g,p,n,stock){
 const j=J(),owner=j?.S,a=adviser(),seq=++purchaseSequence;
 if(!owner||!a||a.score<65||!n||typeof stock!=='function'||window.JVTUT?.guiding?.())return;
 requestAnimationFrame(()=>{
  if(seq!==purchaseSequence||J().S!==owner||owner.inPort!==p.i||J().curTab!=='market')return;
  let choices;try{choices=purchaseSources(g,p,a);}catch(_){return;}if(!choices.length)return;
  function openOffer(){
   if(seq!==purchaseSequence||J().S!==owner||owner.inPort!==p.i||J().curTab!=='market')return;
   window.JVSHOPGRID?.close?.();purchaseClose?.();
  const cover=document.createElement('div');cover.className='jv-advice-purchase-cover';
  cover.setAttribute('role','dialog');cover.setAttribute('aria-modal','true');cover.setAttribute('aria-label','가까운 매입 항구 추천');
  const close=()=>{cover.remove();document.removeEventListener('keydown',key,true);if(purchaseClose===close)purchaseClose=null;};purchaseClose=close;
  const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};
  cover.addEventListener('click',e=>{if(e.target===cover)close();});document.addEventListener('keydown',key,true);
  const stage=document.querySelector('#panel.port.on .pmain[data-facility=market] .mgrid-stage');
  const fallback={dataset:{mgridRegion:'east'}};
  function select(v){
   const original=particle(g.n,'은','는')+' '+clean(v.q.ko)+'에서도 팔고 있어요.';let voiced=original;try{const t=window.JVVOICE?.trade?.(a.id,{goods:g.n,port:clean(v.q.ko),mode:'buyNearby',original});if(typeof t==='string'&&t.includes(g.n)&&t.includes(clean(v.q.ko)))voiced=t;}catch(_){}
   const info={main:voiced,sub:'도착 예상 매입가 '+ny(v.price)+' · 도착 예상 재고 '+v.stock+'개',route:'약 '+v.days+'일 항해 · 도착 시세와 재고는 달라질 수 있어요.'+resetCaution(g,v.q,v.days,'buyRemaining'),choice:v,validate:fresh=>destinationCheck(j,g,v.q,'source',fresh)};
   const next=scene(info,a,'source',stage||fallback,close);
   if(choices.length>1){
    const row=document.createElement('div');row.className='jv-advice-source-options';row.setAttribute('aria-label','가까운 매입 후보');
    for(const x of choices){const b=document.createElement('button');b.type='button';b.className='btn sm';b.dataset.sourcePort=String(x.q.i);b.setAttribute('aria-pressed',String(x===v));b.textContent=clean(x.q.ko)+' · '+x.days+'일 · '+ny(x.price);b.onclick=()=>select(x);row.append(b);}
    next.querySelector('.jv-advice-offer').before(row);
   }
   cover.replaceChildren(next);
  }
  select(choices[0]);document.body.append(cover);
  }
  // The stock and cargo shelves remain usable. A new recommendation is a
  // compact optional action in the market footer, not a forced dialogue.
  const host=document.querySelector('#panel.port.on .pmain[data-facility="market"] .pfoot > span:first-child');
  if(!host)return;
  host.querySelector('.jv-purchase-hint')?.remove();
  const v=choices[0],hint=document.createElement('button');hint.type='button';hint.className='btn sm jv-purchase-hint';
  hint.dataset.purchaseAdvice='1';hint.textContent=clean(v.q.ko)+'도 판매 · 갈까요?';
  hint.title=g.n+' · '+clean(v.q.ko)+' · 약 '+v.days+'일 · 도착 예상 '+ny(v.price)+' · 구매를 계속해도 돼요.';
  hint.setAttribute('aria-label',hint.title+' 교역 조언 보기');
  hint.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openOffer();});
  host.append(hint);

 });
}
// Show one interruption per cargo/port/month after a successful sale or
// explicit failed attempt. Detail view continues to offer the advice.
const quotaSeen=new WeakMap();
function saleExhausted(g,p,force=false){
 const j=J(),owner=j?.S,a=adviser();
 if(!owner||!g||!a||window.JVTUT?.guiding?.()||!(owner.cargo?.[g.n]?.n>0))return;
 const quota=j.marketQuota?.(g,p);if(!quota||quota.sellRemaining!==0)return;
 const key=quota.month+'|'+p.i+'|'+g.n;let seen=quotaSeen.get(owner);if(!seen)quotaSeen.set(owner,seen=new Set());
 if(seen.has(key)&&!force)return;
 const seq=++purchaseSequence;
 requestAnimationFrame(()=>{
  if(seq!==purchaseSequence||J().S!==owner||owner.inPort!==p.i||J().curTab!=='market'||seen.has(key)&&!force)return;
  let info;try{info=exhaustedSale(g,p,a);}catch(_){return;}if(!info?.choice){if(force&&info)j.toast(info.sub);return;}
  seen.add(key);
  window.JVSHOPGRID?.close?.();purchaseClose?.();
  const cover=document.createElement('div');cover.className='jv-advice-purchase-cover jv-advice-sale-cover';
  cover.setAttribute('role','dialog');cover.setAttribute('aria-modal','true');cover.setAttribute('aria-label','다음 판매 항구 추천');
  const close=()=>{cover.remove();document.removeEventListener('keydown',keyDown,true);if(purchaseClose===close)purchaseClose=null;};purchaseClose=close;
  const keyDown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};
  cover.addEventListener('click',e=>{if(e.target===cover)close();});document.addEventListener('keydown',keyDown,true);
  const stage=document.querySelector('#panel.port.on .pmain[data-facility=market] .mgrid-stage');
  cover.append(scene(info,a,'sell',stage||{dataset:{mgridRegion:'east'}},close));document.body.append(cover);
 });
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
window.JVTRADETIP={guideHTML,adviser,candidates,purchased,purchaseSources,saleExhausted,exhaustedSale};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
