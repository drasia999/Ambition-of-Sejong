/* Physical ocean position, actual day-by-day supplies and resumable crossings. */
(() => {
 'use strict';
 if(new URLSearchParams(location.search).get('chart')==='legacy')return;
 const J=()=>window.JV,nav=()=>window.JVPLANET;
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const norm=x=>((x+180)%360+360)%360-180;
 const dx=(a,b)=>norm(b-a);
 const distance=(a,b)=>Math.hypot(dx(a[0],b[0])*Math.max(.25,Math.cos((a[1]+b[1])*.5*Math.PI/180)),b[1]-a[1]);
 let pending=null,lang=0;
 const caches=new WeakMap();
 const band=document.createElement('div');band.className='hbox';band.id='globalSail';
 band.style.cssText='position:fixed;bottom:72px;left:50%;transform:translateX(-50%);max-width:min(88vw,460px);z-index:74;pointer-events:none;display:none;text-align:center';
 document.body.append(band);
 const sheet=document.createElement('style');
 sheet.textContent='.global-ocean #hudB .edge,.global-ocean #bPort,.global-ocean #bFree,.global-ocean #bFollow{display:none!important}@media(max-height:460px){#globalSail{bottom:55px}}';
 document.head.append(sheet);
 function status(){
  const s=J()?.S;
  return {mode:!s?'loading':s.oceanRun?'fixed':s.oceanFree?'free':'coast',position:s?[s.lon,s.lat]:null,active:s?.oceanRun??null,pending:pending?.s===s};
 }
 function paintHUD(s){
  const on=s&&(s.oceanRun||s.oceanFree)&&s.inPort==null&&J().scene==='sea'&&!document.querySelector('.scr.on');
  document.body.classList.toggle('global-ocean',!!on);band.style.display=on?'block':'none';
  if(!on)return;
  const a=s.oceanRun,lats=(s.lat<0?'남':'북')+'위 '+Math.abs(s.lat).toFixed(1)+'°';
  const lons=(s.lon<0?'서':'동')+'경 '+Math.abs(s.lon).toFixed(1)+'°';
  const text=a?a.name+' · '+a.done+'/'+a.days+'일':('외해 · '+lats+' · '+lons);
  if(band.textContent!==text)band.textContent=text;
 }
 function cancel(s){
  if(!s)return;
  if(pending?.s===s)pending=null;
  if(s.oceanRun){delete s.oceanRun;s.oceanFree=true;s.spd=0;}
  // Paid reserve supplies stay aboard after stopping. They can be consumed in open water
  // and are moved into the usual food/water capacity on the next coastal arrival.
  const r=s.auto?.amReserve;
  if(r&&(r.food>0||r.water>0)){
   const hold=s.oceanReserve??={food:0,water:0};
   hold.food+=Math.max(0,r.food||0);hold.water+=Math.max(0,r.water||0);
   delete s.auto.amReserve;
  }
  delete s.oceanTarget;s.oceanTurn=null;
 }
 function begin(s,a,leg,extra,end,kind='atlas'){
  if(!nav())return false;
  if(s.oceanRun||pending?.s===s&&pending.a===a)return true;
  const days=Math.max(0,Math.floor((leg.days||0)+(Number.isFinite(extra)?Math.max(0,extra):0))),u=(J().voyageUseDay?.()??J().useDay());
  const reserve=s.auto?.amReserve||{food:0,water:0};
  // A player-confirmed ordinary known-port order may sail with forecast shortage; actual hold depletion triggers emergency reroute. Fixed expeditions retain their required reserve.
  const ordinary=a.ordinaryVoyage===true&&s.auto===a&&(leg.id?.startsWith("known_")||kind==="gibraltar");
  const carried=s.oceanReserve||{};
  if(!a.emergency&&!ordinary&&(s.food+reserve.food+(carried.food||0)+1e-6<u*days||s.water+reserve.water+(carried.water||0)+1e-6<u*1.2*days)){
   J().stopOceanOrder('대양을 건널 식량이나 물이 부족해요.');return true;
  }
  const request={s,a};
  const alive=()=>J().S===s&&s.inPort==null&&(kind!=='atlas'||s.auto===a);
  const raw=[[s.lon,s.lat],...(leg.waypoints||[]).slice(1,-1),[end.lon,end.lat]];
  function start(){
   if(pending===request)pending=null;
   if(!alive())return;
   const exact=!!leg.sameRegionPassage||leg.id==='gibraltar'||leg.id?.startsWith('north_')||leg.id?.startsWith('australia_coast_');
   const points=nav().plan(raw,{fine:exact});
   if(!points||points.length<2){
    J().stopOceanOrder('안전한 바닷길을 계산하지 못했어요. 다른 항로를 고르세요.');return;
   }
   s.oceanRun={id:leg.id,name:leg.name||J().oceanLegName(leg),pi:end.pi??null,region:end.region,kind,days,done:0,progress:0,points,openOnArrival:!!end.openOnArrival};
   s.oceanFree=true;delete s.oceanTarget;
   J().autosave();paintHUD(s);
  }
  if(nav().water(s.lon,s.lat)===null){
   pending=request;(nav().ensureReady?.(true)||nav().ready).then(ok=>{if(pending!==request)return;if(ok)start();else{pending=null;if(alive())J().stopOceanOrder('세계 해도를 불러오지 못했어요. 다시 항로를 선택해 주세요.');}}).catch(()=>{if(pending!==request)return;pending=null;if(alive())J().stopOceanOrder('세계 해도를 불러오지 못했어요. 다시 항로를 선택해 주세요.');});
  }else start();
  return true;
 }
 function hold(s,forAtlas,u){
  const h=forAtlas?s.auto?.amReserve:s.oceanReserve;
  if(!h||!(u>0))return;
  // newDay checks what remains after today's ration. Filling only one ration
  // leaves the ordinary stores empty at that check even while reserve remains.
  // Move reserve into regular stores before they reach the three-day warning.
  const max=J().supMax(),topUp=(key,rate)=>{
   if(s[key]>rate*4)return;
   const moved=Math.min(Math.max(0,h[key]||0),Math.max(0,max-s[key]));
   s[key]+=moved;h[key]-=moved;
  };
  topUp('food',u);topUp('water',u*1.2);
 }
 // Only the story's named Atlantic crossings retain their directed pacing.
 const storyRun=run=>run.kind==='atlas'&&['am_west','am_east'].includes(run.id);
 function routeMeta(run){
  let meta=caches.get(run);
  if(meta)return meta;
  const ds=[],head=[],ends=[];let sum=0;
  for(let i=0;i<run.points.length-1;i++){
   const a=run.points[i],b=run.points[i+1],lat=(a[1]+b[1])*.5,lo=dx(a[0],b[0])*Math.max(.25,Math.cos(lat*Math.PI/180));
   ds.push(distance(a,b));head.push((360+180/Math.PI*Math.atan2(lo,b[1]-a[1]))%360);ends.push(sum+=ds[i]);
  }
  meta={ds,head,ends,sum};caches.set(run,meta);return meta;
 }
 function segment(meta,d){
  let l=0,r=meta.ends.length-1;while(l<r){const m=(l+r)>>1;if(meta.ends[m]<=d)l=m+1;else r=m;}return l;
 }
 function at(run,p){
  const m=routeMeta(run),d=m.sum*p,i=segment(m,d),a=run.points[i],b=run.points[i+1];
  const f=p>=1?1:m.ds[i]?clamp((d-(i?m.ends[i-1]:0))/m.ds[i],0,1):0;
  return [norm(a[0]+dx(a[0],b[0])*f),a[1]+(b[1]-a[1])*f,m.head[i]];
 }
 function sailDistance(run,dt,speed,atHeading){
  const m=routeMeta(run);if(m.sum<1e-9)return {progress:1,spd:0};
  const start=clamp(run.progress||0,0,1)*m.sum;let d=start,i=segment(m,d),left=dt;
  while(left>1e-9&&i<m.ends.length){
   const remain=m.ends[i]-d;if(remain<1e-9){d=m.ends[i++];continue;}
   const rate=Math.max(0,atHeading?.(m.head[i])??speed)/10;
   if(!Number.isFinite(rate)||!rate)break;
   const span=rate*left;
   if(span<remain){d+=span;break;}
   d=m.ends[i++];left-=remain/rate;
  }
  return {progress:clamp(d/m.sum,0,1),spd:dt>0?(d-start)*10/dt:0};
 }
 function finish(s,a){
  if(a.kind==='atlas'){
   if(!s.auto||s.auto.pi!==a.pi){cancel(s);return;}
   if(s.auto.siteId){delete s.oceanRun;delete s.oceanDayAcc;s.spd=0;return J().finishOcean(a);}
   const r=s.auto.amReserve||{};
   const max=J().supMax();s.food=Math.min(max,s.food+(r.food||0));s.water=Math.min(max,s.water+(r.water||0));
   delete s.auto.amReserve;s.auto.amCrossed=true;
  }
  if(a.openOnArrival&&!s.open.includes(a.region))s.open.push(a.region);
  if(!s.open.includes(a.region)){cancel(s);if(!J().warnSeaGate?.(a.region))J().toast('도착 해역이 잠겨 있어요.',2600);return;}
  if(a.kind==='far')s.fars=(s.fars||0)+1;
  delete s.oceanRun;delete s.oceanFree;delete s.oceanDayAcc;
  s.spd=0;J().finishOcean(a);
 }
 function tickRun(s,dt,speed,atHeading){
  const a=s.oceanRun;
  if(!a)return false;
  if(!Array.isArray(a.points)||a.points.length<2||!Number.isSafeInteger(a.days)||a.days<0||a.kind==='atlas'&&s.auto?.pi!==a.pi){cancel(s);return true;}
  if(s.mut){s.spd=0;return true;}
  const oldProgress=clamp(a.progress||0,0,1);
  if(storyRun(a)){
   const duration=a.days?clamp(a.days*.37,4.8,25):1.7;
   a.progress=clamp((a.progress||0)+dt/duration,0,1);s.spd=1;
  }else{
   const moved=sailDistance(a,dt,speed,atHeading);a.progress=moved.progress;s.spd=moved.spd;
  }
  const [x,y,h]=at(a,a.progress);s.lon=x;s.lat=y;s.head=h;J().markVoyageFog?.(x,y);
  // Physical crossings pay their exact fractional progress in travel days.
  // Zero-day gaps pay real sailing time. The shared clock owns all daily effects.
  const elapsed=a.days>0?Math.max(0,a.progress-oldProgress)*a.days*10:dt;
  a.done=Math.min(a.days,Math.floor(a.progress*a.days+1e-7));
  if(!J().oceanElapsed(elapsed,()=>hold(s,a.kind==='atlas',(J().voyageUseDay?.()??J().useDay()))))return true;
  if(J().S!==s||s.oceanRun!==a||s.inPort!=null)return true;
  if(a.progress>=1)finish(s,a);
  return true;
 }
 function enterFree(s,lon,lat){
  if(!nav())return false;
  const p=[norm(lon),lat],locked=J().lockedCoastRegion?.(p)||J().investmentSeaGate?.(p);if(locked){J().warnSeaGate?.(locked);return false;}if(!nav().water(...p))return false;
  J().clearOceanPath();s.oceanFree=true;s.lon=p[0];s.lat=p[1];s.oceanTurn=s.head;J().autosave();return true;
 }
 function setTarget(s,lon,lat){
  const p=[norm(lon),clamp(lat,-78,83)];
  if(!nav()?.water(...p)){J().toast('바다를 눌러 항로를 잡으세요.',1800);return false;}
  if(s.oceanRun)cancel(s);
  const path=nav().plan([[s.lon,s.lat],p]);
  if(!path||path.length<2){J().toast('안전한 물길을 찾지 못했어요.',1800);return false;}
  J().clearOceanPath();s.oceanFree=true;s.oceanTarget=path.slice(1);s.oceanTurn=null;return true;
 }
 function tickFree(s,dt,keys,speed,turn,atHeading){
  if(nav()?.water(s.lon,s.lat)===null){s.spd=0;nav().ensureReady?.();if(Date.now()-lang>8000){lang=Date.now();J().toast('세계 해도를 다시 불러오는 중이에요. 물길이 확인되면 항해를 이어갑니다.',3500);}return true;}
  if(!J().oceanElapsed(dt,()=>hold(s,false,(J().voyageUseDay?.()??J().useDay()))))return true;
  if(s.mut){s.spd=0;return true;}
  let move=Number.isFinite(s.oceanTurn);
  if(keys.left||keys.right||keys.up){delete s.oceanTarget;s.oceanTurn=null;s.head+=((keys.right?1:0)-(keys.left?1:0))*turn*dt;move=!!keys.up;}
  else if(s.oceanTarget?.length){
   const p=s.oceanTarget[0];
   if(distance([s.lon,s.lat],p)<Math.max(.04,dt*speed*.16)){s.oceanTarget.shift();move=!!s.oceanTarget.length;}
   else {
    const heading=(360+Math.atan2(dx(s.lon,p[0])*Math.max(.25,Math.cos(s.lat*Math.PI/180)),p[1]-s.lat)*180/Math.PI)%360;
    const diff=norm(heading-s.head);s.head+=Math.sign(diff)*Math.min(Math.abs(diff),dt*turn*1.7);move=Math.abs(diff)<45;
   }
  }
  s.head=(s.head+360)%360;s.spd=0;
  if(!move)return true;
  if(atHeading)speed=atHeading(s.head);
  const a=[s.lon,s.lat],v=Math.max(0,speed)*dt/10,c=Math.max(.25,Math.cos(s.lat*Math.PI/180));
  const wrap=q=>[norm(q[0]),clamp(q[1],-78,83)];
  const check=p=>{const q=wrap(p),locked=J().lockedCoastRegion?.(q)||J().investmentSeaGate?.(q);
   if(locked)return {ok:false,locked};
   const wet=nav()?.waterLine(a,q),known=J().openCoast(q);
   return {ok:wet===true||!!known,known,wet};};
  const step=window.JVCOAST?.choose(s,a,s.head,v,c,check);
  if(step?.result?.locked){s.oceanTurn=null;delete s.oceanTarget;J().warnSeaGate?.(step.result.locked);return true;}
  if(!step?.p){
   if(check(a).wet!=null&&Date.now()-lang>2250){lang=Date.now();J().toast('뭍 앞이에요. 물길로 돌아가세요.',2000);}
   return true;
  }
  const q=wrap(step.p),known=step.result.known;
  s.head=step.head;
  const next=J().projectedSeaGate?.(q);
  if(next&&!known)J().warnSeaGate?.(next);
  s.lon=q[0];s.lat=q[1];s.spd=speed*step.mult;
  if(known&&distance(q,[known.cx,known.cy])>.005){
   const autoGoal=!!s.oceanTarget?.length;
   // A hand-picked offshore waypoint can cross the chart margin without being snapped.
   if(!autoGoal){delete s.oceanFree;delete s.oceanTurn;delete s.oceanDayAcc;J().enterOceanCoast(known.id);}
   else if(s.oceanTarget.length===1&&distance(q,s.oceanTarget[0])<.33){delete s.oceanFree;delete s.oceanTarget;delete s.oceanDayAcc;J().enterOceanCoast(known.id);}
  }
  return true;
 }
 function tick(s,dt,keys,speed,turn,atHeading,liveRig=false){
  if(!s||s.inPort!=null)return false;
  if(pending?.s===s)return true;
  if(s.oceanRun&&(keys.up||keys.left||keys.right)){J().stopOceanOrder();return tickFree(s,dt,keys,speed,turn,liveRig?atHeading:null);}
  if(tickRun(s,dt,speed,atHeading))return true;
  return s.oceanFree?tickFree(s,dt,keys,speed,turn,liveRig?atHeading:null):false;
 }
 function settle(s){
  paintHUD(null);
  if(!s)return;
  const r=s.oceanReserve;
  if(r){const m=J().supMax();s.food=Math.min(m,s.food+(r.food||0));s.water=Math.min(m,s.water+(r.water||0));delete s.oceanReserve;}
  delete s.oceanFree;delete s.oceanRun;delete s.oceanDayAcc;delete s.oceanTarget;delete s.oceanTurn;
 }
 function remainingRun(s){const a=s?.oceanRun;if(!a||a.kind!=='atlas'||!Array.isArray(a.points)||a.points.length<2)return null;const m=routeMeta(a),progress=clamp(a.progress||0,0,1),i=segment(m,m.sum*progress);const points=[[s.lon,s.lat],...a.points.slice(i+1)];if(points.length>5000||points.length<2)return null;return {id:a.id,name:a.name,pi:a.pi,region:a.region,days:Math.max(1,Math.ceil(a.days*(1-progress))),points,openOnArrival:!!a.openOnArrival,ordinary:!!s.auto?.ordinaryVoyage};}
 window.JVGLOBAL={remainingRun,status,begin,enterFree,setTarget,tick,cancel,paintHUD,settle};
})();
