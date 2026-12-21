/* Shared notifications for the existing sea unlock rules. Does not mutate game state. */
((root) => {
 'use strict';
 const shown=new Map();
 const wrap=n=>((n+180)%360+360)%360-180;
 const point=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]);
 const idEq=(a,b)=>a!=null&&b!=null&&String(a)===String(b);
 const regionList=regions=>Array.isArray(regions)?regions:Object.values(regions||{});
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 function localBox(r,to){
  const b=r?.bbox;
  if(!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite))return null;
  const [west,south,east,north]=b;
  const width=(east-west+360)%360,height=north-south;
  if(!width||height<=0)return null;
  const mid=west+width/2;
  const x=mid+wrap(to[0]-mid);
  return {mid,x,west,east:west+width,south,north,width,height};
 }
 function contains(b,x,y,pad=0){
  return !!b&&x>b.west+b.width*pad&&x<b.east-b.width*pad&&y>b.south+b.height*pad&&y<b.north-b.height*pad;
 }
 function candidate(state,regions,from,to,explicit){
  if(!state||!Array.isArray(state.open))return null;
  const list=regionList(regions).filter(Boolean);
  const open=new Set(state.open.map(String));
  const isOpen=r=>open.has(String(r.id));
  const isOther=r=>!idEq(r.id,state.sea);
  if(explicit!=null){
   const id=typeof explicit==='object'?explicit.id:explicit;
   const r=list.find(r=>idEq(r.id,id));
   return r&&isOther(r)&&!isOpen(r)?r:null;
  }
  if(!point(to)||!point(from))return null;
  const dx=wrap(to[0]-from[0]),dy=to[1]-from[1];
  if(!dx&&!dy)return null;
  const boxes=list.map(r=>({r,b:localBox(r,to)})).filter(({b})=>b);
  // Coastline charts overlap. Remaining in any opened chart is not itself a
  // crossing into a locked sea. Existing specific coast gates use explicit ids.
  if(boxes.some(({r,b})=>(!isOther(r)||isOpen(r))&&contains(b,b.x,to[1])))return null;
  const current=boxes.find(({r})=>!isOther(r));
  const leaving=current&&contains(current.b,current.b.x-dx,from[1]);
  const locked=boxes.filter(({r,b})=>isOther(r)&&!isOpen(r)&&contains(b,b.x,to[1],.02)
    &&(leaving||!contains(b,b.x-dx,from[1],.02)));
  const score=({b})=>Math.hypot((b.x-b.mid)*Math.max(.25,Math.cos(to[1]*Math.PI/180)),to[1]-(b.south+b.north)/2);
  locked.sort((a,b)=>score(a)-score(b)||String(a.r.id).localeCompare(String(b.r.id)));
  return locked[0]?.r||null;
 }
 let banner=null,remaining=0,lastPaint=0,frame=0,owner=null,lastSound=0;
 function makeBanner(){
  const d=root.document;if(!d?.body)return null;
  if(banner?.isConnected)return banner;
  const style=d.createElement('style');style.textContent=`
#jvSeaGateWarning{position:fixed;z-index:190;box-sizing:border-box;max-width:min(510px,calc(100vw - 20px));width:max-content;color:#fff7df;background:#381a15f5;border:2px solid #ffc15a;border-left:6px solid #f55b3d;border-radius:8px;padding:10px 13px 11px;box-shadow:0 3px 14px #160d0bd9;pointer-events:none;overflow-wrap:anywhere;text-align:left;font:700 clamp(14px,1.8vw,17px)/1.45 system-ui,sans-serif;text-shadow:0 1px 2px #180804}
#jvSeaGateWarning[hidden]{display:none!important}
#jvSeaGateWarning .sgw-title{display:block;color:#ffe2a4;font-size:clamp(19px,2.6vw,26px);font-weight:900;line-height:1.2;letter-spacing:-.02em;margin:0 0 5px}
#jvSeaGateWarning .sgw-detail,#jvSeaGateWarning small{font-size:inherit;line-height:inherit;color:#fff7df}
#jvSeaGateWarning .sgw-detail b{color:#ffe0a4}
@media(max-height:480px){#jvSeaGateWarning{max-width:min(470px,calc(100vw - 20px));padding:7px 10px;font-size:13px;line-height:1.35}#jvSeaGateWarning .sgw-title{font-size:19px;margin-bottom:4px}}
@media(max-width:540px){#jvSeaGateWarning{max-width:calc(100vw - 20px);font-size:14px}}
@media(prefers-reduced-motion:no-preference){#jvSeaGateWarning:not([hidden]){animation:sgw-alert .25s ease-out}@keyframes sgw-alert{from{opacity:.4;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}}
`;d.head.append(style);
  banner=d.createElement('aside');banner.id='jvSeaGateWarning';banner.setAttribute('role','alert');banner.setAttribute('aria-live','assertive');banner.setAttribute('aria-atomic','true');banner.hidden=true;d.body.append(banner);d.addEventListener('visibilitychange',()=>{if(d.hidden)hideBanner();});return banner;
 }
 function moveBanner(){
  frame=0;if(!banner||banner.hidden)return;
  const d=root.document,J=root.JV,s=J?.S;
  if(owner&&s&&owner!==s){hideBanner();return;}
  const now=performance.now();remaining-=Math.min(100,Math.max(0,now-lastPaint));lastPaint=now;if(remaining<=0){hideBanner();return;}
  const W=root.innerWidth,H=root.innerHeight,cv=d.getElementById('c'),r=cv?.getBoundingClientRect();
  let x=W/2,y=H/2,sea=!!(s&&s.inPort==null&&d.querySelector('#hud.on')&&!d.querySelector('.scr.on,#navw.on'));
  if(sea&&r?.width){
   const f=root.JVCONT?.status()?.frame,c=J.cam;
   if(f?.overview&&Array.isArray(f.point)){x=r.left+f.point[0];y=r.top+f.point[1];}
   else if(f?.scale&&Array.isArray(f.pos)&&Array.isArray(f.center)){
    x=r.left+f.center[0]+wrap(s.lon-f.pos[0])*f.scale;y=r.top+f.center[1]+(f.pos[1]-s.lat)*f.scale;
   }else if(c?.s&&J.toGrid){const [gx,gy]=J.toGrid(s.sea,s.lon,s.lat);const G=root.JV_GEO;x=r.left+gx/(G?.GW||418)*1672*c.s-c.x;y=r.top+gy/(G?.GH||235)*941*(c.sy||c.s)-c.y;}
  }
  if(!Number.isFinite(x)||x<0||x>W)x=W/2;if(!Number.isFinite(y)||y<0||y>H)y=H/2;
  const bw=banner.offsetWidth,bh=banner.offsetHeight,pad=10,bottom=sea?64:12,clamp=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v));
  // 주인의 배 바로 왼쪽·아래. 좁은 화면에서는 왼쪽에 붙여 전체 조건을 읽을 수 있게 한다.
  const X=sea?x-bw-16:pad, Y=sea?y+21:H-bh-bottom;
  banner.style.left=clamp(X,pad,W-bw-pad)+'px';banner.style.top=clamp(Y,pad,H-bh-bottom)+'px';
  frame=root.requestAnimationFrame(moveBanner);
 }
 function hideBanner(){if(banner)banner.hidden=true;if(frame)root.cancelAnimationFrame(frame);frame=0;}
 function present(label,detail,state){
  const box=makeBanner();if(!box)return false;
  owner=state;remaining=6600;lastPaint=performance.now();
  box.innerHTML='<strong class="sgw-title">⚠ 「'+esc(label||'이 해역')+'」에는 아직 갈 수 없어요</strong><div class="sgw-detail">'+detail+'</div>';
  box.hidden=false;if(frame)root.cancelAnimationFrame(frame);moveBanner();return true;
 }
 function warn(region,ops={}){
  if(region?.id==null||typeof ops.toast!=='function')return false;
  const state=ops.state??null,id=String(region.id),key=shown.get(id),time=Date.now();
  if(key&&key.state===state&&time-key.time<3500)return true;
  shown.set(id,{time,state});
  const detail=(typeof ops.describe==='function'&&ops.describe(region.id))||'<small>먼저 관련 이야기를 진행하거나 이어지는 항로를 열어야 해요.</small>';
  if(typeof ops.sfx==='function'&&time-lastSound>=3500){lastSound=time;ops.sfx('ui_locked',.95);}
  const label=typeof ops.name==='function'?ops.name(region):region.ko;
  if(!present(label,detail,state))ops.toast(`🔒 「${esc(label||'이 해역')}」에는 아직 갈 수 없어요.<br>${detail}`,6500);
  return true;
 }
 root.JVSEAMLESSGATE={candidate,warn};
})(typeof window==='object'?window:globalThis);
