/* 위치는 원본 16:9 항구 그림에서 직접 확인한 안전한 물길만 포함한다.
   [배 중심 시작 x, 끝 x, 선저 y, 배 너비]는 모두 그림 대비 비율.
   배경이 지도 대체 그림이거나 다른 그림이면 배를 만들지 않는다. */
(() => {
'use strict';
const groups=[
 ['jounseon',{
 hanyang:[.38,.72,.79,.09],ganghwa:[.37,.72,.86,.075],haeju:[.32,.72,.85,.08],
 gunsan:[.38,.73,.85,.08],yeongsanpo:[.29,.55,.79,.07],yeosu:[.38,.72,.87,.08],
 jeju:[.32,.73,.86,.08],busanpo:[.38,.72,.85,.085],jepo:[.32,.78,.86,.08],yeompo:[.39,.68,.82,.075]
 }],
 ['kobaya',{
 tsushima:[.39,.59,.84,.06],hakata:[.36,.65,.80,.07],
 bonotsu:[.47,.69,.72,.075],hyogo:[.39,.65,.84,.075],sakai:[.43,.6,.86,.06],
 matsumae:[.32,.65,.86,.075],tosaminato:[.32,.66,.87,.075]
 }],
 ['fuchuan',{
 dengzhou:[.34,.71,.86,.085],tianjin:[.36,.67,.87,.075],lushun:[.35,.73,.85,.075],
 jiaozhou:[.31,.60,.83,.07],taicang:[.35,.66,.85,.07],ningbo:[.32,.65,.86,.07],
 wenzhou:[.34,.69,.79,.07],naha:[.40,.67,.86,.07],fuzhou:[.32,.70,.86,.07],
 quanzhou:[.37,.69,.88,.075],zhangzhou:[.34,.72,.85,.07],guangzhou:[.32,.69,.85,.075],
 tuenmun:[.35,.66,.85,.075],qiongzhou:[.35,.7,.84,.07]
 }],
 ['prau',{
 vandon:[.32,.67,.86,.07],vijaya:[.36,.70,.85,.07],ayutthaya:[.38,.65,.85,.055],
 tondo:[.30,.59,.86,.065],brunei:[.36,.60,.86,.065],malacca:[.41,.64,.83,.065],
 pasai:[.34,.60,.86,.065],pattani:[.35,.70,.84,.065],sundakelapa:[.33,.68,.83,.07],
 gresik:[.40,.71,.84,.065],ternate:[.41,.69,.84,.065],tidore:[.35,.68,.83,.065],
 ambon:[.35,.67,.86,.065],banda:[.38,.66,.83,.06],pegu:[.44,.63,.85,.055]
 }],
 ['dhow',{
 chittagong:[.38,.58,.85,.06],masulipatnam:[.35,.65,.83,.06],pulicat:[.38,.62,.83,.065],
 nagapattinam:[.30,.64,.85,.07],galle:[.28,.57,.79,.065],calicut:[.33,.65,.85,.07],
 cochin:[.31,.65,.83,.065],goa:[.34,.68,.83,.06],cambay:[.34,.60,.82,.06],
 hormuz:[.34,.67,.85,.075],muscat:[.36,.67,.84,.07],aden:[.36,.68,.84,.07],
 mogadishu:[.38,.66,.84,.065],malindi:[.29,.67,.86,.075],mombasa:[.36,.64,.84,.065],
 zanzibar:[.34,.65,.86,.065],kilwa:[.37,.63,.80,.06],mozambiqueis:[.36,.66,.85,.065],sofala:[.33,.66,.86,.065],
 tunis:[.33,.63,.83,.065],alexandria:[.36,.65,.86,.075],jeddah:[.32,.65,.85,.07],
 suakin:[.29,.60,.85,.065],quseir:[.37,.64,.82,.065],massawa:[.31,.65,.84,.07]
 }],
 ['caravel',{
 lisbon:[.36,.69,.87,.07],seville:[.33,.60,.85,.06],bordeaux:[.35,.65,.85,.06],
 barcelona:[.38,.66,.84,.07],marseille:[.36,.65,.83,.065],genoa:[.33,.65,.84,.06],
 naples:[.34,.66,.83,.06],venice:[.45,.65,.84,.055],constantinople:[.34,.66,.85,.065]
 }],
 ['cog',{
 london:[.38,.71,.85,.07],bruges:[.33,.63,.85,.06],lubeck:[.31,.62,.86,.065],
 bergen:[.33,.64,.86,.06],danzig:[.35,.65,.85,.065],riga:[.32,.64,.85,.065],stockholm:[.34,.64,.85,.065]
 }]
];
const tracks=new Map();
const painted={jounseon:'joseon',kobaya:'japan',fuchuan:'ming',prau:'malay',dhow:'dhow',caravel:'europe',cog:'europe'};
const LARGE={jounseon:2.25,kobaya:2.05,fuchuan:2.7,prau:2.15,dhow:2.48,caravel:2.4,cog:2.4};
for(const [ship,rows] of groups)for(const [key,coords] of Object.entries(rows)){
  tracks.set(key,{src:`assets/ui/jv_harbor_ship_${painted[ship]}.webp`,coords,art:'atlas',large:LARGE[ship]});
}
// 카리브의 수상 교통은 현지 통나무배만 보이도록 한다.
for(const [key,art,coords] of [
 ['dominica','jv_bg_am_dominica.webp',[.29,.72,.72,.105]],
 ['boriken','jv_bg_am_boriken.webp',[.32,.73,.72,.105]],
 ['cayorojo','jv_bg_am_hispaniola.webp',[.33,.68,.79,.105]]
])tracks.set(key,{src:'assets/ui/jv_port_canoe.webp',coords,art});
// No timers or repeated art fetches: watch only the existing port panel and its paint.
const mq=matchMedia('(prefers-reduced-motion: reduce)');
function boot(){
 const panel=document.querySelector('#panel'), pin=document.querySelector('#panelIn');
 if(!panel||!pin)return;
 let layer=null,boat=null,sceneTag='',raf=0;
 const clear=()=>{
  if(layer)layer.remove();
  layer=null;boat=null;sceneTag='';
 };
 const paint=()=>{
  raf=0;
  const mainView=panel.querySelector('.pmain[data-facility=main] .jv-scenic-layout[data-scenic-kind=base] .jv-scenic-view');
  const full=panel.matches('.port.on:is(.pscenic,.pview)');
  if(mq.matches||!panel.matches('.port.on')||(!full&&!mainView)){clear();return;}
  const j=window.JV, p=j?.PORTS?.[j?.S?.inPort];
  const key=p&&j.portKey(p), track=tracks.get(key);
  const art=key&&window.PBG?.now(key);
  if(!track||!art||typeof art!=='string'||!panel.style.backgroundImage.includes(art) ||
     (track.art==='atlas'&&!art.startsWith('data:image/jpeg')) ||
     (track.art!=='atlas'&&!art.endsWith(track.art))) {clear();return;}
  const rect=panel.getBoundingClientRect();
  if(rect.width<1||rect.height<1){clear();return;}
  // Port background is centered / cover, exactly matching the original art.
  const w=Math.max(rect.width,rect.height*16/9),h=w*9/16;
  const cropX=(rect.width-w)/2,cropY=(rect.height-h)/2;
  const [a,b,y,s]=track.coords;
  // Foreground merchant ships deserve a substantial waterline, not the
  // little shipyard comparison icon. Keep the known lane and cap portrait
  // widths so the vessel can still travel rather than fill the whole view.
  const big=!!track.large&&full;
  const baseWidth=big?Math.min(w*s*track.large,rect.width*.43,w*(b-a)*.80):w*s;
  // 항구 그림의 움직이는 배만 30% 확대. 선저와 원래 물길·안전한 클립은 유지.
  const width=baseWidth*1.3;
  const first=cropX+w*a, last=cropX+w*b, bottom=cropY+h*y;
  // On portrait keep a short, visible, still-safe subset of the original path.
  // Cropping is not a reason to move a vessel outside its safe route.
  let start=Math.max(first,width*(big?.5:.42)),end=Math.min(last,rect.width-width*(big?.5:.42));
  let clip='none';
  if(!full) {
   const v=mainView.getBoundingClientRect(),pbody=mainView.closest('.pbody').getBoundingClientRect();
   const left=Math.max(0,v.left-rect.left),right=Math.min(rect.width,v.right-rect.left);
   const top=Math.max(0,v.top-rect.top,pbody.top-rect.top),low=Math.min(rect.height,v.bottom-rect.top,pbody.bottom-rect.top);
   // Only a complete vessel in the intended passive scene area; never cover controls.
   start=Math.max(start,left+width*.5);end=Math.min(end,right-width*.5);
   if(bottom<top+width*.85||bottom>low-4){clear();return;}
   clip=`inset(${top}px ${rect.width-right}px ${rect.height-low}px ${left}px)`;
  }
  if(bottom<width*.85||bottom>rect.height-4){clear();return;}
  let moored=false;
  if(end-start<width*(big?.42:.65)){
   // Portrait can crop out the ends of a safe lane. If a full hull can still
   // sit in the verified water corridor, let it gently bob at anchor.
   if(!big||end<start){clear();return;}
   start=end=(start+end)/2;moored=true;
  }
  const tag=key+'|'+(full?'full':'main');
  if(!layer?.isConnected||sceneTag!==tag){
   clear();
   layer=document.createElement('div');layer.className='jv-port-boat-layer';layer.setAttribute('aria-hidden','true');
   layer.dataset.port=key;layer.dataset.scene=full?'full':'main';
   boat=document.createElement('div');boat.className='jv-port-boat';boat.dataset.scale=big?'merchant':'small';
   const img=document.createElement('img');img.alt='';img.draggable=false;img.src=track.src;
   img.addEventListener('error',()=>{if(img.parentNode===boat&&layer?.dataset.port===key)clear();},{once:true});
   boat.append(img);layer.append(boat);
   panel.insertBefore(layer,pin);
   sceneTag=tag;
  }
  layer.style.clipPath=clip;
  boat.dataset.scale=big?'merchant':'small';boat.dataset.motion=moored?'moored':'sail';
  boat.style.setProperty('--jv-boat-art',`url("${track.src}")`);
  boat.style.setProperty('--jv-boat-x',`${start-width/2}px`);
  boat.style.setProperty('--jv-boat-bottom',`${rect.height-bottom}px`);
  boat.style.setProperty('--jv-boat-width',`${width}px`);
  boat.style.setProperty('--jv-boat-dx',`${end-start}px`);
 };
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(paint);};
 const observer=new MutationObserver(schedule);
 observer.observe(panel,{attributes:true,attributeFilter:['class','style'],childList:true});
 observer.observe(pin,{childList:true});
 window.addEventListener('resize',schedule,{passive:true});
 // 레이아웃이 뒤늦게 열린 경우나 다른 화면을 지나 돌아올 때 정확히 재배치.
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(panel);
 document.addEventListener('visibilitychange',schedule);
 window.addEventListener('pageshow',schedule);
 pin.addEventListener('scroll',schedule,{passive:true,capture:true});
 if(mq.addEventListener)mq.addEventListener('change',schedule);
 else mq.addListener(schedule);
 schedule();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();
})();
