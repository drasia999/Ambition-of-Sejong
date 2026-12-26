// 항구가 드문 연안의 보급 마을. 항구 번호나 해역 해금에는 영향을 주지 않는다.
(()=>{
 'use strict';
 const sites=[
  {id:'arctic_inlet',ko:'찬바람 어촌',region:33,gx:100,gy:193},
  {id:'south_aus_bay',ko:'흰절벽 마을',region:30,gx:211,gy:165},
  {id:'patagonia_isles',ko:'비바람 어촌',region:28,gx:61,gy:80},
  // 연속 해도에서 지역 경계 밖 구간도 보급할 수 있게 바다 좌표를 사용한다.
  {id:'sa_parnaiba',ko:'큰강 어귀 어촌',region:23,world:[-41.78, -2.63]},
  {id:'sa_guanabara',ko:'과나바라 보급포',region:23,world:[-43.12, -23.02]},
  {id:'sa_sc',ko:'흰모래 섬마을',region:23,world:[-48.32, -27.52]},
  {id:'sa_riogrande',ko:'큰물목 어촌',region:28,world:[-51.95, -32.31]},
  {id:'sa_laplata',ko:'은빛강 어귀',region:28,world:[-55.65, -35.36]},
  {id:'sa_valdes',ko:'바람곶 어촌',region:28,world:[-63.52, -42.47]},
  {id:'sa_jorge',ko:'남녘 조개 포구',region:28,world:[-67.45, -45.895]},
  {id:'sa_iquique',ko:'붉은사막 포구',region:25,world:[-70.26, -20.22]},
  {id:'sa_caldera',ko:'둥근절벽 어촌',region:25,world:[-70.91, -26.99]},
  {id:'sa_valparaiso',ko:'푸른언덕 포구',region:28,world:[-71.755, -33.02]},
  {id:'sa_concepcion',ko:'두 물길 만',region:28,world:[-73.16, -36.62]},
  {id:'sa_chiloe',ko:'초록섬 보급포',region:28,world:[-74.21, -41.94]},
  // 멕시코에서 페루, 카리브에서 브라질로 이어지는 연안의 중간 보급처.
  {id:'sa_baja',ko:'긴곶 피난포',region:31,world:[-109.9, 22.84]},
  {id:'sa_manza',ko:'푸른산 어촌',region:31,world:[-104.38, 18.96]},
  {id:'sa_aca',ko:'잔물결 만',region:25,world:[-99.91, 16.745]},
  {id:'sa_tehu',ko:'넓은모래 어촌',region:25,world:[-95.19, 15.99]},
  {id:'sa_papa',ko:'앵무새만 포구',region:25,world:[-86.03, 10.61]},
  {id:'sa_pana',ko:'두바다 서쪽 보급포',region:25,world:[-79.57, 8.73]},
  {id:'sa_tuma',ko:'맹그로브 보급포',region:25,world:[-78.85, 1.95]},
  {id:'sa_manta',ko:'바람막이 정박지',region:25,world:[-80.83, -0.865]},
  {id:'sa_trini',ko:'큰섬 남동쪽 어촌',region:23,world:[-60.93, 10.01]},
  {id:'sa_guyana',ko:'큰물 들머리',region:23,world:[-58.1, 6.89]},
  {id:'sa_cayenne',ko:'초록강 보급포',region:23,world:[-52.16, 5.015]},
  {id:'sa_amazon',ko:'큰강 바깥섬 어촌',region:23,world:[-49.5, 0.145]},
  // 쿠릴·캄차카부터 날짜변경선 양편의 알류샨과 알래스카까지.
  {id:'np_kuril',ko:'안개섬 보급기지',region:18,world:[153.29, 48.04]},
  {id:'np_paramushir',ko:'북쪽 두섬 정박지',region:18,world:[156.35, 50.61]},
  {id:'np_kamchatka',ko:'화산곶 보급기지',region:18,world:[158.97, 52.62]},
  {id:'np_bering_isle',ko:'바다사자 섬 보급기지',region:18,world:[165.99, 55]},
  {id:'np_attu',ko:'서쪽 끝섬 보급기지',region:32,world:[173.175, 52.52]},
  {id:'np_kiska',ko:'검은바위 섬기지',region:32,world:[177.75, 51.84]},
  {id:'np_adak',ko:'갈매기 섬기지',region:32,world:[-176.38, 51.75]},
  {id:'np_atka',ko:'가운데섬 정박지',region:32,world:[-174.14, 52.12]},
  {id:'np_umnak',ko:'안개초입 정박지',region:32,world:[-169.7, 52.86]},
  {id:'np_unalaska',ko:'양갈래 만 보급기지',region:32,world:[-166.1, 53.8]},
  {id:'np_shumagin',ko:'긴섬 줄기 보급기지',region:32,world:[-159.52, 54.96]},
  {id:'np_kodiak',ko:'큰숲섬 보급기지',region:32,world:[-151.8, 57.13]},
  {id:'np_bering_str',ko:'두 대륙 사이 정박지',region:32,world:[-168.86, 65.71]},
  // 아프리카 서안에서 남단을 지나 인도양 섬으로 이어지는 보급처.
  {id:'af_arquin',ko:'모래곶 정박지',region:13,world:[-17.1875, 20.9375]},
  {id:'af_fogo',ko:'검은모래 섬포구',region:13,world:[-24.5625, 14.9375]},
  {id:'af_freetown',ko:'푸른산 어귀 포구',region:13,world:[-13.3125, 8.5625]},
  {id:'af_capelopez',ko:'나무강 하구 보급포',region:13,world:[8.6875, -0.8125]},
  {id:'af_namib_south',ko:'붉은모래 작은만',region:13,world:[15.0625, -26.5625]},
  {id:'af_agulhas',ko:'두물살 곶 정박지',region:13,world:[20.0625, -34.8125]},
  {id:'af_algoa',ko:'넓은조개 만',region:12,world:[25.6875, -33.9375]},
  {id:'af_inhambane',ko:'긴사주 보급포',region:12,world:[35.4375, -23.8125]},
  {id:'io_toliara',ko:'마다가스카르 남서쪽 포구',region:12,world:[43.6875, -23.4375]},
  {id:'io_comoros',ko:'코모로 화산섬 정박지',region:12,world:[43.1875, -11.8125]},
  {id:'io_mahe',ko:'세이셸 바깥만',region:12,world:[55.3125, -4.5625]},
  {id:'io_addu',ko:'남쪽 환초 정박지',region:10,world:[73.1875, -0.6875]},
  // 남호주와 북미 서안의 긴 항로를 나누는 작은 정박지.
  {id:'au_esperance',ko:'남서쪽 하얀섬 포구',region:35,world:[121.9375, -33.9375]},
  {id:'au_tasmania',ko:'서늘한섬 남쪽 포구',region:35,world:[147.4375, -43.3125]},
  {id:'na_dixon',ko:'빗숲 해협 보급포',region:31,world:[-131.6875, 54.3125]},
  {id:'na_vancouver',ko:'큰숲섬 서쪽 만',region:31,world:[-125.9375, 49.0625]},
  {id:'na_mendocino',ko:'붉은나무 곶 보급포',region:31,world:[-123.8125, 39.1875]}
 ];
 // 유인 정착지만 보급처에 연결해요. 같은 지도 번호와 발견 기록은 유지해요.
 const names={Mpinda:'mpinda',Ughoton:'ughoton',Soya:'soya',Sakhalin:'sakhalin',Guam:'guam',Saipan:'saipan',Yap:'yap',Tumbes:'tumbes','Hawaii Island':'hawaii',Oahu:'oahu'};
 function listed(p){return p?.kind==='find'&&Object.hasOwn(names,p.en)&&p.dock?.some(d=>d[0]===p.region);}
 function town(p){const d=p.dock.find(d=>d[0]===p.region);return {id:names[p.en],ko:p.ko,region:p.region,gx:d[1],gy:d[2],port:p};}
 let linked=null;
 function all(j){return j?.PORTS?(linked??=[...sites,...j.PORTS.filter(listed).map(town)]):sites;}
 const HARBOR=.16, COAST_HARBOR=.30, SIGHT=.60, COAST_SIGHT=.86, RATE=1.20;
 const delta=(a,b)=>((a-b+540)%360+360)%360-180;
 const loc=(j,v)=>v.world||j.fromGrid(v.region,v.gx+.5,v.gy+.5);
 // 같은 해안 기후의 마을끼리 그림을 공유한다. 지도·보급 조건은 건드리지 않는다.
 const dry=new Set(['sa_baja','sa_iquique','sa_caldera','af_arquin','af_namib_south']);
 function harborPicture(j,v){
  const [,lat]=loc(j,v),a=Math.abs(lat);
  return a>=50?'arctic':dry.has(v.id)?'dry':a<=27?'tropical':'temperate';
 }
 const dist=(a,b)=>Math.hypot(delta(a[0],b[0]),a[1]-b[1]);
 const num=n=>new Intl.NumberFormat('ko-KR',{maximumFractionDigits:2}).format(n);
 const allowed=(s,v)=>s?.open?.includes(v.region)===true;
 const seen=(s,v)=>s.supplyVillages?.[v.id]===1||!!v.port&&s.log?.includes(v.ko);
 const display=document.createElement('button');
 display.id='jvHamlet';display.type='button';display.className='btn sm main';display.hidden=true;
 const style=document.createElement('style');
 style.textContent='#jvHamlet[hidden]{display:none!important}#jvHamlet{max-width:90vw;white-space:normal}.jv-hamlet .pcard{width:min(92vw,400px);max-height:86vh;overflow:auto}.jv-hamlet .row{justify-content:center}.jv-hamlet .hamlet-art{width:100%;height:clamp(64px,23vh,124px);object-fit:cover;object-position:center 55%;display:block;margin:7px 0;border-radius:6px;background:#decaa4}.jv-hamlet .hamlet-art[hidden]{display:none}body.hamlet-visible #hudB{max-width:calc(100vw - 10px);flex-wrap:wrap;justify-content:center}@media(max-width:560px){body.hamlet-visible #globalSail{bottom:110px!important}}';
 document.head.append(style);
 document.getElementById('hudB')?.append(display);
 let nearby=null, next=0;
 function routeBusy(s){
  return !!(s.auto||s.oceanRun||window.JVCONT?.status()?.cross||window.JVCONT?.guide?.());
 }
 function shoreline(j,s,v,ignoreRoute=false){
  if(!allowed(s,v)||s.inPort!=null||(!ignoreRoute&&!v.world&&routeBusy(s)))return false;
  if(v.port)return s.sea===v.region&&j.canDockHere(v.port);
  const here=[s.lon,s.lat], there=loc(j,v);
  if(dist(here,there)>(v.world?COAST_HARBOR:HARBOR))return false;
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
  if(j?.scene!=='sea'||s?.inPort!=null||!s||document.querySelector('.scr.on,.awask,#navw.on,#duel.on,#story.on')){
   display.hidden=true;document.body.classList.remove('hamlet-visible');nearby=null;return;
  }
  let n=null,bd=Infinity,found=false;
  for(const v of all(j)){
   if(!allowed(s,v)||(!v.world&&routeBusy(s)))continue;
   const p=loc(j,v),d=dist([s.lon,s.lat],p);
   if(d<=(v.world?COAST_SIGHT:SIGHT)&&(!v.port||s.sea===v.region)&&!seen(s,v)&&(!v.world||window.JVPLANET?.waterLine([s.lon,s.lat],p)===true)){(s.supplyVillages??={})[v.id]=1;found=true;window.JVNOTICE?.record('find',v.ko,['보급 마을 · 식량과 물을 채울 수 있어요.']);}
   if(d<bd&&shoreline(j,s,v)){n=v;bd=d;}
  }
  if(found)j.autosave();
  nearby=n;display.hidden=!n;document.body.classList.toggle('hamlet-visible',!!n);
  if(n){const label='⌂ '+n.ko+' 보급';if(display.textContent!==label)display.textContent=label;}
 }
 function capacity(j,s){
  return window.JVSUP&&s.fleet?.length?s.fleet.reduce((sum,f)=>sum+JVSUP.capOf(f),0):j.supMax();
 }
 function quote(j,s,brief=false){
  const max=capacity(j,s),daily=j.voyageUseDay?.()||0,foodMax=brief?Math.min(max,Math.ceil(daily*5)):max,waterMax=brief?Math.min(max,Math.ceil(daily*6)):max;
  // 대양을 건너기 위해 따로 싣고 있는 보급도 짐칸을 차지한다.
  const reservedF=(s.auto?.amReserve?.food||0)+(s.oceanReserve?.food||0),reservedW=(s.auto?.amReserve?.water||0)+(s.oceanReserve?.water||0);
  const food=Math.max(0,foodMax-(s.food||0)-reservedF),water=Math.max(0,waterMax-(s.water||0)-reservedW);
  return {food,water,cost:j.supBill(food,water,null,RATE)};
 }
 function open(v){
  const j=window.JV,s=j?.S;
  if(!s||!v||!shoreline(j,s,v)||document.querySelector('.awask,#navw.on,#duel.on,#story.on'))return;
  const q=quote(j,s),brief=v.world?quote(j,s,true):null;
  const dlg=document.createElement('div');dlg.className='awask jv-hamlet';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label',v.ko+' 보급');
  const prices=`<p>가득 채우기: 식량 ${num(q.food)}섬 · 물 ${num(q.water)}통<br><b>총 ${j.NY(q.cost)}</b> <small>기본 항구보다 20% 비싸요.</small></p>${!q.cost?'이미 가득해요.':s.gold<q.cost?'가득 채우려면 돈이 더 필요해요.':''}`;
  const purchase=`<button type="button" data-hamlet-buy aria-label="전부 보급" class="btn main"${!q.cost||s.gold<q.cost?' disabled':''}>전부 보급</button>${brief&&brief.cost&&brief.cost<q.cost?`<button type="button" data-hamlet-buy="brief" class="btn"${s.gold<brief.cost?' disabled':''}>5일 치까지 · ${j.NY(brief.cost)}</button>`:''}`;
  const shelf=window.JVSHOPGRID?.render([{key:'hamlet-provisions',name:'식량과 물',icon:window.JVWARE?.icon?.('쌀',50)||'<span aria-hidden="true">🍚</span>',hover:`<small>가득 채우기 · ${j.NY(q.cost)}</small>`,detail:prices+`<div class="row">${purchase}</div>`}],{label:v.ko+' 보급품',theme:'supply'});
  dlg.innerHTML=`<div class="pcard"><b>⌂ ${v.ko}</b><p>이곳에선 식량과 물만 살 수 있어요.</p>${shelf??prices}<div class="row">${shelf?'':purchase}<button type="button" data-hamlet-close class="btn">항해 계속</button></div></div>`;
  const picture=harborPicture(j,v),[lon,lat]=loc(j,v);
  const place=v.port||{key:v.id,lon,lat,region:v.region};
  const look=window.JVSEASON?.portLook(s.day,place,picture);
  const view=document.createElement('div');view.className='hamlet-view';view.hidden=true;
  const art=new Image();art.className='hamlet-art';art.alt='';art.decoding='async';
  view.append(art);dlg.querySelector('.pcard > b').after(view);
  const original='assets/ports/jv_hamlet_'+picture+'.webp';
  if(look){
   dlg.dataset.jvSeasonGrade=look.grade;dlg.dataset.jvSeason=look.season;
   const label=document.createElement('span');label.className='hamlet-season';label.textContent=look.label;
   dlg.querySelector('.pcard > b').append(label);
   if(look.front&&!look.full){const front=new Image();front.className='hamlet-front';front.alt='';front.decoding='async';front.hidden=true;front.onload=()=>front.hidden=false;front.src=look.front;view.append(front);}
  }
  art.onload=()=>{view.hidden=false;};
  art.onerror=()=>{if(art.getAttribute('src')!==original){art.src=original;return;}view.remove();};
  art.src=look?.full||original;
  document.body.append(dlg);
  const close=()=>{dlg.remove();next=0;tick(performance.now());if(!display.hidden)display.focus();};
  const dismiss=dlg.querySelector('[data-hamlet-close]');if(s.emergencyVoyage?.arrived&&s.emergencyVoyage.siteId===v.id)dismiss.textContent='닫기 · 정박 유지';
  dismiss.focus();
  dlg.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();close();return;}
   if(e.key!=='Tab')return;
   e.preventDefault();const buttons=[...dlg.querySelectorAll('button:not(:disabled)')],i=buttons.indexOf(document.activeElement);
   buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();
  });
  dlg.addEventListener('click',e=>{
   if(e.target===dlg||e.target.closest('[data-hamlet-close]'))return close();
   const b=e.target.closest('[data-hamlet-buy]');if(!b)return;
   if(j.S!==s||!shoreline(j,s,v))return close();
   const isBrief=b.dataset.hamletBuy==='brief',current=quote(j,s,isBrief),asked=isBrief?brief:q;
   if(!asked||!current.cost||current.cost!==asked.cost||current.food!==asked.food||current.water!==asked.water||s.gold<current.cost){close();j.toast('보급량이나 비용이 바뀌었어요. 다시 확인해 주세요.');return;}
   s.food=(s.food||0)+current.food;s.water=(s.water||0)+current.water;s.gold-=current.cost;
   window.JVSUP?.sync();j.autosave();j.sfx?.('town_coins',.6);close();
   j.toast('보급 완료: 식량 '+num(current.food)+'섬 · 물 '+num(current.water)+'통',2400);if(j.S===s&&s.emergencyVoyage?.arrived&&s.emergencyVoyage.siteId===v.id)j.resumeEmergencyVoyage?.();
  });
 }
 display.addEventListener('click',()=>{next=0;tick(performance.now());open(nearby);});
 // 지도용 표시는 실제 항구 목록과 연결하지 않아 입항·투자·의뢰를 열지 않는다.
 function paint(ctx,s,xy,w,h,labels=true,coastOnly=false){
  const j=window.JV;if(!j||!s)return;
  ctx.save();ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 12px sans-serif';
  for(const v of all(j)){
   if((coastOnly&&!v.world)||!allowed(s,v)||(!seen(s,v)&&!v.world))continue;
   const [x,y]=xy(...loc(j,v));if(x<0||x>w||y<0||y>h)continue;
   ctx.fillStyle='#237263';ctx.strokeStyle='#fff5d8';ctx.lineWidth=1.5;const k=coastOnly?3:5;
   ctx.beginPath();ctx.moveTo(x-k,y);ctx.lineTo(x,y-k);ctx.lineTo(x+k,y);ctx.lineTo(x+k,y+k);ctx.lineTo(x-k,y+k);ctx.closePath();ctx.fill();ctx.stroke();
   if(labels&&!v.port){const name=v.world?v.ko+' · 보급':v.ko,tw=Math.ceil(ctx.measureText(name).width)+8,tx=Math.max(0,Math.min(w-tw,x+8)),ty=Math.max(9,Math.min(h-9,y));ctx.fillStyle='#e8f0d7';ctx.fillRect(tx,ty-8,tw,16);ctx.fillStyle='#174937';ctx.fillText(name,tx+4,ty);}
  }
  ctx.restore();
 }
 function supplyPort(p){
  if(!listed(p))return false;
  const j=window.JV,s=j?.S,v=town(p);
  if(!s||!shoreline(j,s,v)){j?.toast('보급할 수 있는 해안 가까이 가세요.',1900);return true;}
  if(!s.log.includes(p.ko))s.log.push(p.ko);
  (s.supplyVillages??={})[v.id]=1;j.autosave();open(v);return true;
 }
 function emergencySites(){const j=window.JV,s=j?.S;if(!s)return [];return all(j).filter(v=>allowed(s,v)&&(seen(s,v)||v.port&&s.seenPorts?.includes(v.port.i))).map(v=>({id:v.id,ko:v.ko,region:v.region,point:loc(j,v),world:!!v.world,portI:v.port?.i??null,gx:v.gx,gy:v.gy}));}
 function emergencyCanDock(id){const j=window.JV,s=j?.S,v=all(j).find(x=>x.id===id);return !!(v&&emergencySites().some(x=>x.id===id)&&shoreline(j,s,v,true));}
 function emergencyOpen(id){const j=window.JV,s=j?.S,v=all(j).find(x=>x.id===id);if(!v||!emergencyCanDock(id))return false;if(v.port&&!s.log.includes(v.ko))s.log.push(v.ko);(s.supplyVillages??={})[v.id]=1;j.autosave();open(v);return !!document.querySelector('.jv-hamlet');}
 window.JVHAMLET={tick,paint,listed,supplyPort,emergencySites,emergencyCanDock,emergencyOpen,seasonSites:()=>all(window.JV).map(v=>{const [lon,lat]=loc(window.JV,v);return {key:v.id,ko:v.ko,lon,lat,region:v.region,base:harborPicture(window.JV,v)};})};
})();
