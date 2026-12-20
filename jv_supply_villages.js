// 항구가 드문 연안의 보급 마을. 항구 번호나 해역 해금에는 영향을 주지 않는다.
(()=>{
 'use strict';
 const sites=[
  {id:'arctic_inlet',ko:'찬바람 어촌',region:33,gx:100,gy:193},
  {id:'south_aus_bay',ko:'흰절벽 마을',region:30,gx:211,gy:165},
  {id:'patagonia_isles',ko:'비바람 어촌',region:28,gx:61,gy:80}
 ];
 const HARBOR=.16, SIGHT=.60, RATE=1.20;
 const delta=(a,b)=>((a-b+540)%360+360)%360-180;
 const loc=(j,v)=>j.fromGrid(v.region,v.gx+.5,v.gy+.5);
 const dist=(a,b)=>Math.hypot(delta(a[0],b[0]),a[1]-b[1]);
 const num=n=>new Intl.NumberFormat('ko-KR',{maximumFractionDigits:2}).format(n);
 const allowed=(s,v)=>s?.open?.includes(v.region)===true;
 const seen=(s,v)=>s.supplyVillages?.[v.id]===1;
 const display=document.createElement('button');
 display.id='jvHamlet';display.type='button';display.className='btn sm main';display.hidden=true;
 const style=document.createElement('style');
 style.textContent='#jvHamlet[hidden]{display:none!important}#jvHamlet{max-width:90vw;white-space:normal}.jv-hamlet .pcard{width:min(92vw,400px);max-height:86vh;overflow:auto}.jv-hamlet .row{justify-content:center}body.hamlet-visible #hudB{max-width:calc(100vw - 10px);flex-wrap:wrap;justify-content:center}@media(max-width:560px){body.hamlet-visible #globalSail{bottom:110px!important}}';
 document.head.append(style);
 document.getElementById('hudB')?.append(display);
 let nearby=null, next=0;
 function routeBusy(s){
  return !!(s.auto||s.oceanRun||window.JVCONT?.status()?.cross||window.JVCONT?.guide?.());
 }
 function shoreline(j,s,v){
  if(!allowed(s,v)||s.inPort!=null||routeBusy(s))return false;
  const here=[s.lon,s.lat], there=loc(j,v);
  if(dist(here,there)>HARBOR)return false;
  // 좌표 사이에 육지가 있으면 반대편 해변에서 보급할 수 없다.
  const water=window.JVPLANET?.waterLine?.(here,there);
  if(typeof water==='boolean')return water;
  if(s.sea!==v.region||window.JVPLANET)return false;
  for(let i=0;i<=8;i++){
   const t=i/8;
   if(!j.isSea(v.region,...j.toGrid(v.region,here[0]+delta(there[0],here[0])*t,here[1]+(there[1]-here[1])*t)))return false;
  }
  return true;
 }
 function tick(now){
  if(now<next)return;next=now+180;
  const j=window.JV,s=j?.S;
  if(j?.scene!=='sea'||s?.inPort!=null||!s||routeBusy(s)||document.querySelector('.scr.on,.awask,#navw.on,#duel.on,#story.on')){
   display.hidden=true;document.body.classList.remove('hamlet-visible');nearby=null;return;
  }
  let n=null,bd=HARBOR,found=false;
  for(const v of sites){
   if(!allowed(s,v))continue;
   const p=loc(j,v),d=dist([s.lon,s.lat],p);
   if(d<=SIGHT&&!seen(s,v)){(s.supplyVillages??={})[v.id]=1;found=true;j.toast('보급 마을 발견: '+v.ko,1800);}
   if(d<bd&&shoreline(j,s,v)){n=v;bd=d;}
  }
  if(found)j.autosave();
  nearby=n;display.hidden=!n;document.body.classList.toggle('hamlet-visible',!!n);
  if(n){const label='⌂ '+n.ko+' 보급';if(display.textContent!==label)display.textContent=label;}
 }
 function capacity(j,s){
  return window.JVSUP&&s.fleet?.length?s.fleet.reduce((sum,f)=>sum+JVSUP.capOf(f),0):j.supMax();
 }
 function quote(j,s){
  const max=capacity(j,s),food=Math.max(0,max-(s.food||0)),water=Math.max(0,max-(s.water||0));
  return {food,water,cost:Math.ceil((food*2+water*.5)*RATE-1e-8)};
 }
 function open(v){
  const j=window.JV,s=j?.S;
  if(!s||!v||!shoreline(j,s,v)||document.querySelector('.awask,#navw.on,#duel.on,#story.on'))return;
  const q=quote(j,s);
  const dlg=document.createElement('div');dlg.className='awask jv-hamlet';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label',v.ko+' 보급');
  dlg.innerHTML=`<div class="pcard"><b>⌂ ${v.ko}</b><p>이곳에선 식량과 물만 살 수 있어요.</p><p>가득 채우기: 식량 ${num(q.food)}섬 · 물 ${num(q.water)}통<br><b>총 ${j.NY(q.cost)}</b> <small>기본 항구보다 20% 비싸요.</small></p>${!q.cost?'이미 가득해요.':s.gold<q.cost?'가득 채우려면 돈이 더 필요해요.':''}<div class="row"><button type="button" data-hamlet-buy aria-label="전부 보급" class="btn main"${!q.cost||s.gold<q.cost?' disabled':''}>전부 보급</button><button type="button" data-hamlet-close class="btn">항해 계속</button></div></div>`;
  document.body.append(dlg);
  const close=()=>{dlg.remove();next=0;tick(performance.now());if(!display.hidden)display.focus();};
  const dismiss=dlg.querySelector('[data-hamlet-close]');
  dismiss.focus();
  dlg.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();close();return;}
   if(e.key!=='Tab')return;
   e.preventDefault();const buttons=[...dlg.querySelectorAll('button:not(:disabled)')],i=buttons.indexOf(document.activeElement);
   buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();
  });
  dlg.addEventListener('click',e=>{
   if(e.target===dlg||e.target.closest('[data-hamlet-close]'))return close();
   if(!e.target.closest('[data-hamlet-buy]'))return;
   if(j.S!==s||!shoreline(j,s,v))return close();
   const current=quote(j,s);
   if(!current.cost||current.cost!==q.cost||s.gold<current.cost){close();j.toast('보급량이나 비용이 바뀌었어요. 다시 확인해 주세요.');return;}
   s.food=(s.food||0)+current.food;s.water=(s.water||0)+current.water;s.gold-=current.cost;
   window.JVSUP?.sync();j.autosave();j.sfx?.('town_coins',.6);close();
   j.toast('보급 완료: 식량 '+num(current.food)+'섬 · 물 '+num(current.water)+'통',2400);
  });
 }
 display.addEventListener('click',()=>{next=0;tick(performance.now());open(nearby);});
 // 지도용 표시는 실제 항구 목록과 연결하지 않아 입항·투자·의뢰를 열지 않는다.
 function paint(ctx,s,xy,w,h,labels=true){
  const j=window.JV;if(!j||!s)return;
  ctx.save();ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 12px sans-serif';
  for(const v of sites){
   if(!allowed(s,v)||!seen(s,v))continue;
   const [x,y]=xy(...loc(j,v));if(x<0||x>w||y<0||y>h)continue;
   ctx.fillStyle='#237263';ctx.strokeStyle='#fff5d8';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x,y-5);ctx.lineTo(x+5,y);ctx.lineTo(x+5,y+5);ctx.lineTo(x-5,y+5);ctx.closePath();ctx.fill();ctx.stroke();
   if(labels){const tw=Math.ceil(ctx.measureText(v.ko).width)+8,tx=Math.max(0,Math.min(w-tw,x+8)),ty=Math.max(9,Math.min(h-9,y));ctx.fillStyle='#e8f0d7';ctx.fillRect(tx,ty-8,tw,16);ctx.fillStyle='#174937';ctx.fillText(v.ko,tx+4,ty);}
  }
  ctx.restore();
 }
 window.JVHAMLET={tick,paint};
})();
