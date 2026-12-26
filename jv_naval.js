// 「세종의 야망」 해전 v0.1 (2026-12-16) — 육각 칸 턴제 · 바람 · 옆구리 포격 · 백병전(나포) · 1대1 연결
// 수치는 모두 ★ 짱쌤 확인 전. 규칙 요약은 맨 아래 RULES 문자열(화면 「규칙」 단추).
(function(){
"use strict";
const J=()=>window.JV, S=()=>JV.S, A0='assets/';
const SQ3=Math.sqrt(3);
// 2.5D 전장: 육각 규칙은 축 좌표 그대로, 화면 투영만 기울임.
const NAV_TILT=.64,NAV_SHEAR=.34,NAV_ART=A0+'ships/naval-25d/';
let mapYaw=0;
const projected=(x,y)=>{const a=mapYaw*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),u=x*c-y*sn,v=x*sn+y*c;return [u+NAV_SHEAR*v,NAV_TILT*v];};
const unprojected=(x,y)=>{const v=y/NAV_TILT,u=x-NAV_SHEAR*v,a=mapYaw*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);return [u*c+v*sn,-u*sn+v*c];};
const flat=(q,r)=>[SQ3*(q+r/2),1.5*r];
const hexAngle=(a,b)=>Math.atan2(1.5*(b.r-a.r),SQ3*(b.q-a.q+(b.r-a.r)/2))*180/Math.PI;
const visualHeading=f=>{const a=f*Math.PI/180,[x,y]=projected(Math.cos(a),Math.sin(a));return Math.atan2(y,x);};
const navalSprite=id=>NAV_ART+'jv_ship_'+id+'_25d.webp';
// pointy-top 축 좌표 방향: 0=동 60=남동 120=남서 180=서 240=북서 300=북동 (화면 y 아래)
const DIRS=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const BASE_COLS=13,BASE_ROWS=9,COLS=BASE_COLS*2,ROWS=BASE_ROWS*2;
const START_COL=Math.floor((COLS-BASE_COLS)/2),START_ROW=Math.floor((ROWS-BASE_ROWS)/2);
const key=(q,r)=>q+','+r;
function inMap(q,r){const row=r,col=q+(r-(r&1))/2;return row>=0&&row<ROWS&&col>=0&&col<COLS;}
/* Existing Natural Earth water mask, ~0.125 degree resolution. This is a
   stylized local arena, not surveyed seafloor, and never changes world routes. */
function coastArena(state,readWater=window.JVPLANET?.water){
 if(typeof readWater!=='function'||!Number.isFinite(state?.lon)||!Number.isFinite(state?.lat)||readWater(state.lon,state.lat)!==true)return null;
 const cells=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const h=offToAx(c,r);cells.push({...h,c,k:key(h.q,h.r)})}
 const mandatory=new Set();for(const side of ['p','e'])for(let i=0;i<10;i++){const [c,r]=baseSlot(side,i),a=startPlacement(side,c,r);mandatory.add(key(a.q,a.r))}
 for(const id in FORM)for(const [c,r] of formSlots(id,Array.from({length:10},(_,i)=>i))){const a=startPlacement('p',c,r);mandatory.add(key(a.q,a.r))}
 const mid=offToAx(Math.floor(COLS/2),Math.floor(ROWS/2)),[cx0,cy0]=flat(mid.q,mid.r),cos=Math.max(.2,Math.cos(state.lat*Math.PI/180)),step=.037/Math.sqrt(3);
 const sample=(h,az)=>{const [x,y]=flat(h.q,h.r),u=x-cx0,v=y-cy0,lo=state.lon+(u*Math.cos(az)-v*Math.sin(az))*step/cos,la=state.lat-(u*Math.sin(az)+v*Math.cos(az))*step;return readWater(((lo+180)%360+360)%360-180,la)};
 let best=null;for(let i=0;i<12;i++){const az=i*Math.PI/6,tiles={};let dry=0;for(const h of cells){const w=sample(h,az);if(w===null||w===undefined)return null;tiles[h.k]={type:w?'sea':'land'};if(!w)dry++}
  if(!dry||dry>cells.length*.42||[...mandatory].some(k=>tiles[k]?.type!=='sea'))continue;
  const first=[...mandatory][0],visit=new Set([first]),todo=[first];while(todo.length){const [q,r]=todo.pop().split(',').map(Number);for(const [dq,dr] of DIRS){const k=key(q+dq,r+dr);if(tiles[k]?.type==='sea'&&!visit.has(k)){visit.add(k);todo.push(k)}}}
  if([...mandatory].some(k=>!visit.has(k))||visit.size<cells.length*.55)continue;
  for(const h of cells){const v=tiles[h.k];if(v.type==='sea'&&!visit.has(h.k))v.type='closed-water';else if(v.type==='sea'&&DIRS.some(([dq,dr])=>tiles[key(h.q+dq,h.r+dr)]?.type==='land'))v.type='coastal';}
  if(!best||dry>best.land)best={tiles,land:dry,wet:visit.size,az:i*30,source:'Natural Earth 5.1.2 water mask, coastal proximity only'};
 }
 return best;
}
function arenaGeo(state,h,az=0){const mid=offToAx(Math.floor(COLS/2),Math.floor(ROWS/2)),[cx,cy]=flat(mid.q,mid.r),[x,y]=flat(h.q,h.r),u=x-cx,v=y-cy,a=az*Math.PI/180,cos=Math.max(.2,Math.cos(state.lat*Math.PI/180)),step=.037/Math.sqrt(3);return [((state.lon+(u*Math.cos(a)-v*Math.sin(a))*step/cos+180)%360+360)%360-180,state.lat-(u*Math.sin(a)+v*Math.cos(a))*step]}
function arenaDepth(state,terrain){const mod=window.JVNAVDEPTH;if(!mod?.sample)return null;const cells={},counts={};for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const h=offToAx(c,r),k=key(h.q,h.r);if(terrain&&!['sea','coastal'].includes(terrain.tiles[k]?.type))continue;const geo=arenaGeo(state,h,terrain?.az||0);if(window.JVPLANET?.water(...geo)!==true)continue;const band=mod.band(mod.sample(...geo));if(!band)continue;cells[k]=band;counts[band]=(counts[band]||0)+1;}return Object.keys(cells).length?{cells,counts,source:'NOAA ETOPO1 approximate game bands'}:null;}
function depthBand(q,r){return B?.depth?.cells[key(q,r)]||null}
function stepCost(sh,q,r){return 1+(depthBand(q,r)==='very-shallow'&&(sh.s?.hull||0)>=9?1:0);}
function navigable(q,r){return inMap(q,r)&&(!B?.terrain||['sea','coastal'].includes(B.terrain.tiles[key(q,r)]?.type));}
function seaTile(q,r){return B?.terrain?.tiles[key(q,r)]?.type||'sea'}
function hdist(a,b){const dq=a.q-b.q,dr=a.r-b.r;return (Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr))/2;}
function offToAx(c,r){return {q:c-(r-(r&1))/2,r};}
let cv,cx,W=0,H=0,hs=30,ox=0,oy=0,B=null,raf=0,fxs=[],floats=[],imgs={},busy=false,onDoneCb=null,shipHitBoxes=[];
function img(src){if(imgs[src])return imgs[src];const i=new Image();i.onload=()=>{i.ok=1;};i.onerror=()=>{i.bad=1;};i.src=src;imgs[src]=i;return i;}
const FX=()=>img(A0+'fx/jv_fx_naval.webp'); // 12칸 가로 256px: 0불꽃 1연기 2포탄 3불화살 4물기둥 5잔물결 6나무조각 7불 8연쇄탄 9산탄 10검은연기 11바람
function px(q,r){const [u,v]=flat(q,r),[x,y]=projected(u*hs,v*hs);return [ox+x,oy+y];}
function pxToHex(x,y){[x,y]=unprojected(x-ox,y-oy);const q=(SQ3/3*x-y/3)/hs,r=(2/3*y)/hs;return hround(q,r);}
function localBounds(cols=COLS,rows=ROWS){
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const z=offToAx(c,r),[u,v]=flat(z.q,z.r);for(let i=0;i<6;i++){const a=(i*60-30)*Math.PI/180,[x,y]=projected(u+Math.cos(a),v+Math.sin(a));minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}}
 // Upright painted sails and three status bars extend beyond the foreshortened tile.
 return {l:minX-.36,t:minY-.78,r:maxX+.36,b:maxY+.65};
}
const BOARD_BOUNDS=localBounds(),BASE_BOUNDS=localBounds(BASE_COLS,BASE_ROWS);
function hround(q,r){let s=-q-r;let rq=Math.round(q),rr=Math.round(r),rs=Math.round(s);const dq=Math.abs(rq-q),dr=Math.abs(rr-r),ds=Math.abs(rs-s);if(dq>dr&&dq>ds)rq=-rr-rs;else if(dr>ds)rr=-rq-rs;return {q:rq,r:rr};}
const sfx=(k,v)=>{try{J().sfx(k,v)}catch(e){}};const sfxLoop=(k,v)=>{try{return J().sfxLoop(k,v)}catch(e){return ()=>{}}};
// 포 크기별 소리 (설계 jv_naval_fx_design): 화포 0~1 소형, 2~3 중형, 4~5 대형, 6+ 대함포
// 함종은 작은 보정만 준다. 티어·포문 수·배 고유 특성이 주된 차이이며 열두 척은 예외다.
const NAV_ROLE={
 '군':{crew:.10,hook:.025,shell:.07},
 '균':{crew:.04,hook:.01,shell:.02},
 '상':{crew:-.08,hook:-.025,shell:-.05},
 '탐':{crew:-.05,hook:.02,shell:-.04},
};
const roleOf=sh=>sh?.id==='yeoldu'?null:NAV_ROLE[sh?.s?.role];
const shellMul=sh=>1+(roleOf(sh)?.shell||0);
function deckMul(sh){const base=trOf(sh).mel||1,d=roleOf(sh)?.crew||0;
 // 특화형 배는 이미 큰 고유 백병 보너스를 받으므로 같은 방향의 함종 보정은 절반만 쓴다.
 return base+d*(base>1&&d>0?.5:1);
}
const gunSnd=a=>{const g=a.guns||0;return g>=6?'naval_gun_xl':g>=4?'naval_gun_l':g>=2?'naval_gun_m':'naval_gun_s';};
const toast=(m,t)=>{try{J().toast(m,t)}catch(e){}};
const rnd=(a,b)=>a+Math.random()*(b-a);
const sleep=ms=>new Promise(r=>setTimeout(r,B&&B.fast?Math.min(ms,5):ms));
// ---------- 배 하나 만들기 ----------
const OCEANISH=null;
function mkShip(id,side,o){const s=J().SHIP[id];const hpMax=J().shipMaxHP(s);const crewMax=(s.crew*8+4)*4;
 return Object.assign({id,side,s,ko:s.ko,hpMax,hp:hpMax,crewMax,crew:Math.round(crewMax*.7),guns:s.guns,q:0,r:0,f:0,mp:0,acted:false,moved:false,gone:null,ammo:'ball',gun:400,mel:400,nav:300,cap:{mu:57,tong:57},capt:null},o||{});}
function mpOf(sh){const s=sh.s;let m=2+Math.round(s.spd/3);const rel=((sh.f-B.wind)%6+6)%6; // 0 = 바람과 같은 쪽
 const tr=trOf(sh);if(tr.oars){}else if(rel===0)m+=1;else if(rel===3)m-=(s.up>=7||tr.noHead?0:1);m+=(tr.mp||0);if(sh.slowT===B.turn)m-=1;if(sh.chainT===B.turn)m-=2;if(sh.tiredT===B.turn)m-=1;if(sh.side==='p'&&sh.nav>=600)m+=1;if(B.muraT>=B.turn)m+=sh.side==='p'?2:-1;if(sh.side==='e'&&B.floodT>=B.turn)m-=2;if(sh.side==='e'&&B.blockT>=B.turn)return 0;return Math.max(1,m+formMod(sh,'mp',0));}
function rangeOf(sh){return (sh.rngB||0)+(trOf(sh).rng||0)+2+(sh.guns>=4?1:0)+(sh.guns>=8?1:0)-(sh.ammo==='grape'?1:0);}
function allArc(sh){return sh.id==='geobukseon'||sh.id==='yeoldu';}
// 겨냥: 상대가 어느 쪽에 있나 → 'side'(옆구리) / 'bow'(이물) / null(고물·사각)
function arcOf(a,b){const ang=hexAngle(a,b);let d=Math.abs(((ang-a.f*60)%360+540)%360-180);
 if(allArc(a))return 'side';if(d>=40&&d<=140)return 'side';if(d<40)return 'bow';return null;}
function alive(sh){return !sh.gone&&!sh.reserve;}
function eligibleReserve(sh){return !!sh.reserve&&!sh.gone;}
function pendingReserve(side){return (B?.ships||[]).filter(x=>x.side===side&&eligibleReserve(x));}
function ships(side){return (B?B.ships:[]).filter(x=>alive(x)&&(!side||x.side===side));}
function shipAt(q,r){return (B?B.ships:[]).find(x=>alive(x)&&x.q===q&&x.r===r);}
function canFire(a,b){if(!a||!b||a.side===b.side||!alive(b))return false;const g=Math.max(a.guns,1);const d=hdist(a,b);if(d>rangeOf(a)||d<1)return false;const arc=arcOf(a,b);return !!arc&&(a.guns>0||d<=1);}
// ---------- 갈 수 있는 곳 (칸, 방향) BFS ----------
function freeTurn(sh){return !sh.turned&&(sh.s.turn>=7||!!trOf(sh).freeTurn);}
function reach(sh){const free=freeTurn(sh),ft=free?1:0;const st=[{q:sh.q,r:sh.r,f:sh.f,c:0,ft,path:[]}];const best={};best[key(sh.q,sh.r)+'|'+sh.f+'|'+ft]=0;const out={};out[key(sh.q,sh.r)]={c:0,f:sh.f,ft,path:[]};
 while(st.length){st.sort((a,b)=>a.c-b.c);const u=st.shift();
  const nexts=[];const [dq,dr]=DIRS[u.f];nexts.push({q:u.q+dq,r:u.r+dr,f:u.f,c:u.c+stepCost(sh,u.q+dq,u.r+dr),ft:u.ft,mv:1});
  for(const t of [1,5]){const tf=(u.f+t)%6;const cost=u.ft>0?0:1;nexts.push({q:u.q,r:u.r,f:tf,c:u.c+cost,ft:Math.max(0,u.ft-1),mv:0});}
  for(const n of nexts){if(n.c>sh.mp)continue;if(!navigable(n.q,n.r))continue;if(n.mv){const o=shipAt(n.q,n.r);if(o&&o!==sh)continue;}
   const k=key(n.q,n.r)+'|'+n.f+'|'+n.ft;if(best[k]!=null&&best[k]<=n.c)continue;best[k]=n.c;const path=u.path.concat([[n.q,n.r,n.f]]);
   const hk=key(n.q,n.r);if(!out[hk]||out[hk].c>n.c||(out[hk].c===n.c&&(n.ft>out[hk].ft||n.ft===out[hk].ft&&n.mv)))out[hk]={c:n.c,f:n.f,ft:n.ft,path};st.push({...n,path});}}
 return out;}
// ---------- 그리기 ----------
let mapZ=1,mapX=0,mapY=0,mapBot=0,mapMinZ=.5,mapReady=false;
const mapTouches=new Map();let mapGesture=null,mapMoved=false;
function mapReset(){mapYaw=0;Object.assign(BOARD_BOUNDS,localBounds());Object.assign(BASE_BOUNDS,localBounds(BASE_COLS,BASE_ROWS));window.JVTOUCH?.cancel(cv);mapTouches.clear();mapGesture=null;mapMoved=false;shipHitBoxes=[];mapZ=1;mapX=mapY=0;mapReady=false;}
function mapClamp(){

 const bb=BOARD_BOUNDS,l=ox+bb.l*hs,t=oy+bb.t*hs,right=ox+bb.r*hs,bottom=oy+bb.b*hs;
 const fit=(x,lo,hi)=>lo<=hi?Math.max(lo,Math.min(hi,x)):(lo+hi)/2;
 mapX=fit(mapX,W-right*mapZ,-l*mapZ);
 mapY=fit(mapY,H-mapBot-bottom*mapZ,H*.09-t*mapZ);
}
function mapPoint(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
function mapZoom(z,a,b=a){z=Math.max(mapMinZ,Math.min(3,z));const ratio=z/mapZ;mapX=b[0]-(a[0]-mapX)*ratio;mapY=b[1]-(a[1]-mapY)*ratio;mapZ=z;mapClamp();}
function mapPair(){
 const [a,b]=[...mapTouches.values()];if(!b)return null;
 return {angle:Math.atan2(b.p[1]-a.p[1],b.p[0]-a.p[0]),len:Math.max(1,Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])),center:[(a.p[0]+b.p[0])/2,(a.p[1]+b.p[1])/2]};
}
function mapDown(e){
 if(![0,2].includes(e.button)||!B||B.over||B.board||B.prep)return;
 const p=mapPoint(e);if(!mapTouches.size)mapMoved=false;
 mapTouches.set(e.pointerId,{p,start:p,battle:B,rotate:e.button===2||e.shiftKey||e.altKey});if(e.button===2)e.preventDefault();cv.setPointerCapture(e.pointerId);
 if(mapTouches.size>=2){window.JVTOUCH?.cancel(cv);mapMoved=true;mapGesture=mapPair();}
}
function mapMove(e){
 const t=mapTouches.get(e.pointerId);if(!t)return;const p=mapPoint(e),old=t.p;t.p=p;
 if(mapTouches.size>=2){const next=mapPair();if(mapGesture){const turn=((next.angle-mapGesture.angle)*180/Math.PI+540)%360-180;if(Math.abs(turn)>.5)mapRotate(turn,false,true);mapZoom(mapZ*next.len/mapGesture.len,mapGesture.center,next.center);}mapGesture=next;return;}
 if(Math.hypot(p[0]-t.start[0],p[1]-t.start[1])>6*devicePixelRatio){if(!mapMoved)window.JVTOUCH?.cancel(cv);mapMoved=true;}
 if(mapMoved){if(t.rotate)mapRotate((p[0]-old[0])/devicePixelRatio*.48,false,true);else{mapX+=p[0]-old[0];mapY+=p[1]-old[1];mapClamp();}}
}
function mapUp(e){
 const t=mapTouches.get(e.pointerId);if(!t)return;
 if(e.type==='pointerup')mapMove(e);else mapMoved=true;
 const tap=!t.rotate&&!mapMoved&&mapTouches.size===1&&t.battle===B;
 mapTouches.delete(e.pointerId);mapGesture=mapPair();
 if(tap){if(e.pointerType==='touch'&&window.JVTOUCH){const {clientX,clientY}=e;JVTOUCH.tap(cv,clientX,clientY,()=>{if(B===t.battle&&!B.board)onTap({clientX,clientY});});}else onTap(e);}
}
function mapCenter(){return [W/2,(H*.09+H-mapBot)/2];}
function mapEnsureVisible(sh,force=false){
 if(!sh||!mapReady)return;const [x,y]=px(sh.q,sh.r),[cx0,cy0]=mapCenter(),sx=x*mapZ+mapX,sy=y*mapZ+mapY,m=Math.min(Math.max(18*devicePixelRatio,hs*.9*mapZ),W*.2);
 if(force||sx<m||sx>W-m||sy<H*.09+m||sy>H-mapBot-m){mapX=cx0-x*mapZ;mapY=cy0-y*mapZ;mapClamp();}
}
function syncCameraButtons(){if(!scr)return;const allowed=cameraCanRotate();for(const e of scr.querySelectorAll("[data-n=cameraL],[data-n=cameraR],[data-n=cameraReset]")){e.setAttribute("aria-disabled",String(!allowed));e.title=allowed?"PC 우클릭 또는 Shift 드래그 · 모바일 두 손가락 회전":"전투 연출/자동 진행을 멈추면 회전할 수 있습니다.";}}function mapOverview(){const [x,y]=mapCenter();mapZoom(mapMinZ,[x,y]);mapClamp();}
function cameraCanRotate(){return !!B&&!B.over&&!B.prep&&!B.board&&!busy&&!B.auto&&!B.apRun&&!B.lskSelect&&!B.lskRun&&mapReady}function mapRotate(delta,reset=false,gesture=false){if(!cameraCanRotate())return false;const [cx0,cy0]=mapCenter(),oldOverview=Math.abs(mapZ-mapMinZ)<.001,z=mapZ,target=(!gesture&&B.sel)||pxToHex((cx0-mapX)/mapZ,(cy0-mapY)/mapZ);mapYaw=reset?0:(mapYaw+delta+360)%360;Object.assign(BOARD_BOUNDS,localBounds());Object.assign(BASE_BOUNDS,localBounds(BASE_COLS,BASE_ROWS));mapReady=false;mapZ=z;layout();if(oldOverview||reset)mapOverview();else{const [x,y]=px(target.q,target.r),[cx,cy]=mapCenter();mapX=cx-x*mapZ;mapY=cy-y*mapZ;mapClamp();}shipHitBoxes=[];return true;}
function layout(){
 const prev=mapReady?mapCenter():null,anchor=prev?[(prev[0]-mapX)/mapZ,(prev[1]-mapY)/mapZ]:null;
 if(anchor){anchor[0]=(anchor[0]-ox)/hs;anchor[1]=(anchor[1]-oy)/hs;}
 W=cv.width=cv.clientWidth*devicePixelRatio;H=cv.height=cv.clientHeight*devicePixelRatio;const _nb=document.querySelector('#navw .nbar'),top=H*.09,bot=Math.max(H*.12,_nb?(_nb.offsetHeight+10)*devicePixelRatio:H*.2),aw=W*.98,ah=Math.max(1,H-top-bot);
 const bb=BOARD_BOUNDS,base=BASE_BOUNDS;
 // Normal zoom uses the same apparent hull/hex size as the original 13×9 viewport.
 // The doubled map extends outside that viewport; overview is an explicit zoom choice.
 hs=Math.max(1,Math.min(aw/(base.r-base.l),ah/(base.b-base.t)));const gw=(bb.r-bb.l)*hs,gh=(bb.b-bb.t)*hs;
 ox=(W-gw)/2-bb.l*hs;oy=top+(ah-gh)/2-bb.t*hs;mapBot=bot;
 mapMinZ=Math.min(1,aw/gw,ah/gh);mapZ=Math.max(mapMinZ,Math.min(3,mapZ));
 if(anchor){const [x,y]=mapCenter();mapX=x-(ox+anchor[0]*hs)*mapZ;mapY=y-(oy+anchor[1]*hs)*mapZ;}else mapX=mapY=0;
 mapReady=true;mapClamp();
}

function hexPath(x,y,s){cx.beginPath();for(let i=0;i<6;i++){const a=(60*i-30)*Math.PI/180,[u,v]=projected(s*Math.cos(a),s*Math.sin(a));const X=x+u,Y=y+v;i?cx.lineTo(X,Y):cx.moveTo(X,Y);}cx.closePath();}
// The sails stand above their logical cell. A click on an opaque sprite pixel
// selects the visible ship; transparent spaces still hit the exact inverse hex.
function hitMask(im){if(im._shipAlpha!==undefined)return im._shipAlpha;try{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,48,48);const data=x.getImageData(0,0,48,48).data,mask=new Uint8Array(48*48);for(let i=0;i<mask.length;i++)mask[i]=data[i*4+3];return im._shipAlpha=mask;}catch(e){return im._shipAlpha=null;}}
function hitShip(x,y){
 for(let i=shipHitBoxes.length-1;i>=0;i--){const b=shipHitBoxes[i];if(!alive(b.sh)||x<b.l||x>b.l+b.w||y<b.t||y>b.t+b.h)continue;const u=Math.min(47,Math.floor((x-b.l)/b.w*48)),v=Math.min(47,Math.floor((y-b.t)/b.h*48)),a=b.mask?.[v*48+(b.flip<0?47-u:u)]||0;if(a>66)return b.sh;}
 return null;
}
function drawOcean(t){
 const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#396f80');g.addColorStop(1,'#123748');cx.fillStyle=g;cx.fillRect(0,0,W,H);
 const im=img(NAV_ART+'ocean.webp');if(im.ok){const scale=Math.max(W/im.width,H/im.height),w=im.width*scale,h=im.height*scale;cx.drawImage(im,(W-w)/2,(H-h)/2,w,h);cx.fillStyle='rgba(4,27,43,.20)';cx.fillRect(0,0,W,H);}
 // Fine animated ripples over the original textured sea.
 cx.strokeStyle='rgba(218,248,238,.10)';cx.lineWidth=Math.max(1,devicePixelRatio);for(let y=0;y<H;y+=35*devicePixelRatio){cx.beginPath();for(let x=0;x<=W;x+=22*devicePixelRatio){const yy=y+Math.sin(x/(75*devicePixelRatio)+t/1800+y)*2*devicePixelRatio;x?cx.lineTo(x,yy):cx.moveTo(x,yy);}cx.stroke();}
}
const WFX=()=>window.JVFXW?img(JVFXW):{ok:0};const WIC=k=>window.JVWIMG&&JVWIMG[k]?`<img src="${JVWIMG[k]}" style="width:1.5em;height:1.5em;vertical-align:-.45em;margin:-.2em .15em -.2em 0">`:null;
function wfxDraw(w,x,y,sz,rot,alpha){const im=WFX();if(!im.ok)return false;cx.save();cx.globalAlpha=alpha;cx.translate(x,y);cx.rotate(rot||0);cx.drawImage(im,w*128,0,128,128,-sz/2,-sz/2,sz,sz);cx.restore();return true;}
function fxDraw(i,x,y,sz,rot,alpha,add){const im=FX();if(!im.ok)return;cx.save();cx.globalAlpha=alpha;if(add)cx.globalCompositeOperation='lighter';cx.translate(x,y);cx.rotate(rot||0);cx.drawImage(im,i*256,0,256,256,-sz/2,-sz/2,sz,sz);cx.restore();}
// 사기는 교전 중인 배만 실제 백병전 사기를, 그 외에는 기존 전투력 계산의 기본값 60을 보여 준다.
function navalMorale(sh){const bd=B?.board;if(bd?.mor&&(bd.p===sh||bd.e===sh)&&Number.isFinite(bd.mor[sh.side]))return Math.max(0,Math.min(100,bd.mor[sh.side]));return 60;}
function navalRatio(n,max){const v=Number(n)/Math.max(1,Number(max)||1);return Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;}
function navalLabel(x,y,fs,text,side){cx.save();cx.font=`900 ${fs}px "Harbor Ledger Serif","Noto Serif KR","Batang",serif`;cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=Math.max(1.2,fs*.17);cx.strokeStyle='#261a12';cx.strokeText(text,x,y);cx.fillStyle=side==='p'?'#ffe0a0':'#ffe2ce';cx.fillText(text,x,y);cx.restore();}
function navalShipBars(sh,x,y){
 const fs=Math.min(hs*.58,Math.max(hs*.29,8.5*devicePixelRatio/mapZ)),lw=fs*1.05,step=Math.max(fs*.97,hs*.20),h=Math.max(hs*.12,step*.52);
 let bw=Math.min(hs*1.25,hs*1.66-lw);let left=x-(bw+lw)/2,by=y+hs*.57;
 // In a tightly packed column, put the indicators beside the hull rather than over the next ship.
 if(B.ships.some(o=>o!==sh&&!o.gone&&(()=>{const [xx,yy]=o.anim||px(o.q,o.r);return Math.abs(xx-x)<hs*1.55&&Math.abs(yy-y)<hs*2.07;})())){bw*=.82;const outer=x<W*.5?-1:1;left=outer<0?x-hs*.95-bw-lw:x+hs*.95;if(left<4||left+bw+lw>W-4)left=outer<0?x+hs*.95:x-hs*.95-bw-lw;by=y-step*1.25;}
 const rows=[['내',navalRatio(sh.hp,sh.hpMax),'hp'],['병',navalRatio(sh.crew,sh.crewMax),'crew'],['사',navalMorale(sh)/100,'mor']];
 for(let i=0;i<rows.length;i++){const [lab,v,kind]=rows[i],yy=by+i*step;navalLabel(left+lw*.47,yy+h/2,fs,lab,sh.side);navBar(left+lw,yy,bw,h,v,kind,sh.side);}
}
function zcgLeft(){return B&&!B.over&&B.zcgT>=B.turn?B.zcgT-B.turn+1:0;}
function zhengShipMark(sh,x,y,t){
 const age=Math.max(0,t-(B.zcgFlash||0)),pulse=Math.max(0,1-age/1250);
 const ally=sh.side==='p',c=ally?'#f9d678':'#ffc6a8',fs=Math.max(9*devicePixelRatio,Math.min(hs*.29,14*devicePixelRatio));
 cx.save();cx.globalAlpha=.8;cx.strokeStyle=c;cx.lineWidth=2*devicePixelRatio;
 if(pulse>0&&!zcgMotion.matches){cx.globalAlpha=pulse*.63;hexPath(x,y,hs*(.72+(1-pulse)*.35));cx.stroke();cx.globalAlpha=.9;}
 const top=y-hs*.83;cx.font=`800 ${fs}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=3*devicePixelRatio;cx.strokeStyle='#211613';cx.lineJoin='round';
 const mark=ally?'갈고리 확률 ×2':'백병 힘 75%';cx.strokeText(mark,x,top);cx.fillStyle=c;cx.fillText(mark,x,top);cx.restore();
}
function draw(t){boardSoundSync();if(!B)return;cx.setTransform(1,0,0,1,0,0);
 if(B.fleetBoard?.length){scr.classList.add('nboard-live','nfleet-board');drawFleetBoard(t);return;}scr.classList.remove('nfleet-board');
 drawOcean(t);
 cx.setTransform(mapZ,0,0,mapZ,mapX,mapY);
 const sel=B.sel;const R=B.reach;
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const {q}=offToAx(c,r);const [x,y]=px(q,r);const sx=x*mapZ+mapX,sy=y*mapZ+mapY,pad=hs*mapZ*1.5;if(sx<-pad||sy<-pad||sx>W+pad||sy>H+pad)continue;hexPath(x,y,hs*.97);
  const tile=seaTile(q,r);if(tile!=="sea"){const terrainArt=tile==="land"?img(A0+"coastal3d/ground_grass.webp"):null;cx.fillStyle=tile==="land"?(terrainArt?.ok?(cx.createPattern(terrainArt,"repeat")||"#9d9c69"):"#9d9c69"):tile==="coastal"?"rgba(138,209,180,.42)":"rgba(44,89,107,.72)";cx.fill();if(tile==="land"){const h=hs*.24;cx.save();cx.strokeStyle="rgba(65,83,43,.32)";cx.beginPath();cx.moveTo(x-h,y+h*.5);cx.lineTo(x,y-h*.75);cx.lineTo(x+h,y+h*.5);cx.stroke();cx.restore();hexPath(x,y,hs*.97);}}const db=depthBand(q,r);if(db&&tile!=="land"&&tile!=="closed-water"&&db!=="deep"){cx.fillStyle=db==="very-shallow"?"rgba(169,210,133,.33)":db==="shallow"?"rgba(96,184,179,.25)":"rgba(87,153,173,.1)";cx.fill();}const k=key(q,r);if(R&&R[k]&&!(sel&&sel.q===q&&sel.r===r)){cx.fillStyle='rgba(255,236,170,.18)';cx.fill();}
  cx.strokeStyle='rgba(213,236,234,.30)';cx.lineWidth=Math.max(1,devicePixelRatio*.85);cx.stroke();}
 // 쏠 수 있는 적
 if(B.aim){for(const e of (B.aim.startsWith('L:')?lskTargets(B.aim.slice(2)):sel?B.aim==='G:fire'?ships('e').filter(e=>canFire(sel,e)):wTargets(sel,B.aim):[])){const [x,y]=px(e.q,e.r);hexPath(x,y,hs*.97);cx.strokeStyle='#ffb52a';cx.lineWidth=4;cx.setLineDash([8,5]);cx.stroke();cx.setLineDash([]);}}
 else if(sel&&!sel.acted&&sel.side==='p'){for(const e of ships('e'))if(canFire(sel,e)){const [x,y]=px(e.q,e.r);hexPath(x,y,hs*.97);cx.strokeStyle='#ff5a3a';cx.lineWidth=3;cx.stroke();}
  for(const e of ships('e'))if(hdist(sel,e)===1){const [x,y]=px(e.q,e.r);hexPath(x,y,hs*.8);cx.setLineDash([5,4]);cx.strokeStyle='#ffd24a';cx.lineWidth=2.5;cx.stroke();cx.setLineDash([]);}}
 // 배: 함체는 수직으로 세우고 평면 육각 좌표만 원근에 맞추어 배치.
 // 원래 q/r/f, 포격 판정, 저장 키는 그대로 유지한다.
 const paint=B.ships.filter(sh=>!sh.reserve&&(!sh.gone||sh.sinkT)).map(sh=>({sh,p:sh.anim||px(sh.q,sh.r)})).sort((a,b)=>a.p[1]-b.p[1]||a.p[0]-b.p[0]);
 const labels=[];shipHitBoxes=[];
 for(const {sh,p:[x,y]} of paint){
  const im=img(navalSprite(sh.id)),fallback=img(A0+'ships/jv_ship_'+sh.id+'_side.webp');
  let al=1;if(sh.sinkT){al=Math.max(0,1-(t-sh.sinkT)/1200);if(al<=0){sh.sinkT=0;continue;}}
  const f=sh.ang!=null?sh.ang:sh.f*60,angle=visualHeading(f),flip=Math.cos(angle)<0?-1:1;
  const sw=hs*(1.17+Math.min(.47,sh.s.hull*.036)),model=window.JVSHIP3D?.frame(sh.id,f+mapYaw),art=model|| (im.ok?im:fallback);
  const sx=x+(sh.shake?rnd(-3,3):0);cx.save();cx.globalAlpha=al;cx.translate(sx,y);
  // Soft oval shadow/wake follows ship heading while sails remain upright.
  cx.beginPath();cx.ellipse(0,hs*.035,Math.max(.5,hs*.62),Math.max(.5,hs*.31),0,0,Math.PI*2);
  cx.fillStyle=sh.side==='p'?'rgba(60,145,185,.30)':'rgba(217,74,48,.26)';cx.fill();
  cx.lineWidth=sel===sh?Math.max(2,hs*.055):Math.max(1,hs*.028);cx.strokeStyle=sel===sh?'#ffe27a':sh.side==='p'?'#91d8ee':'#ee9582';cx.stroke();
  cx.save();cx.rotate(angle);cx.globalAlpha=al*.62;cx.strokeStyle='rgba(232,249,237,.65)';cx.lineWidth=Math.max(.8,hs*.025);
  cx.beginPath();cx.moveTo(-hs*.32,-hs*.13);cx.quadraticCurveTo(-hs*.68,-hs*.14,-hs*.83,-hs*.25);cx.moveTo(-hs*.32,hs*.13);cx.quadraticCurveTo(-hs*.68,hs*.14,-hs*.83,hs*.25);cx.stroke();
  cx.globalAlpha=al;cx.fillStyle=sel===sh?'#ffe27a':sh.side==='p'?'#d5f3ff':'#ffb2a4';cx.strokeStyle='#1a3942';cx.lineWidth=Math.max(1,hs*.025);cx.beginPath();cx.moveTo(hs*.79,0);cx.lineTo(hs*.60,-hs*.105);cx.lineTo(hs*.60,hs*.105);cx.closePath();cx.fill();cx.stroke();cx.restore();
  if(art.ok){let w=sw,h=w*art.height/art.width;if(h>hs*1.65){h=hs*1.65;w=h*art.width/art.height;}
   if(art.model3d){const ax=Math.max(0,Math.min(1,art.anchorX??.5)),ay=Math.max(0,Math.min(1,art.anchorY??.79));cx.drawImage(art,-w*ax,-h*ay,w,h);if(!sh.gone)shipHitBoxes.push({sh,l:sx-w*ax,t:y-h*ay,w,h,flip:1,mask:hitMask(art)});}
   else{const foreshorten=.88+.12*Math.abs(Math.cos(angle));cx.save();cx.scale(flip*foreshorten,1);cx.drawImage(art,-w*.5,-h*.79,w,h);cx.restore();if(!sh.gone)shipHitBoxes.push({sh,l:sx-w*foreshorten*.5,t:y-h*.79,w:w*foreshorten,h,flip,mask:hitMask(art)});}
  }
  cx.restore();
  if(sh.fire)fxDraw(7,x+hs*.15,y-hs*.16,hs*.8,0,.85,true);
  if(!sh.gone)labels.push({sh,x,y,al});
 }
 // Frontmost information is drawn separately so adjacent ship masts never cover it.
 for(const {sh,x,y,al} of labels){
  const fk=sh.side==='p'?((h,M)=>h in M?M[h]:h)(J().S&&J().S.hero,{gileanes:'portugal',niccolo:'venice',graceomalley:'graceomalley'}):(sh.flag||'blackanchor');
  const fi=fk&&img((window.JV_FLAGS&&JV_FLAGS[fk])||A0+'flags/jv_flag_'+fk+'.webp');
  if(fi&&fi.ok){const fw=hs*.40,fh=fw*fi.height/fi.width;cx.save();cx.globalAlpha=al;cx.drawImage(fi,x+hs*.43,y-hs*.62,fw,fh);cx.restore();}
  if(zcgLeft())zhengShipMark(sh,x,y,t);navalShipBars(sh,x,y);
  if(sel===sh)navalLabel(x,y-hs*.83,Math.max(9*devicePixelRatio/mapZ,hs*.27),sh.ko,sh.side);
  if(sh.acted&&sh.side==='p'){cx.font='bold '+Math.round(hs*.36)+'px sans-serif';cx.textAlign='center';cx.fillStyle='#f2ead5';cx.fillText('✓',x+hs*.6,y-hs*.32);}
 }
 // 효과
 const now=t;fxs=fxs.filter(f=>now-f.t0<f.dur);for(const f of fxs){const k=(now-f.t0)/f.dur;const x=f.x+(f.x2!=null?(f.x2-f.x)*k:0),y=f.y+(f.y2!=null?(f.y2-f.y)*k:0)-(f.arc?Math.sin(k*Math.PI)*f.arc:0);
  if(f.w==null||!wfxDraw(f.w,x,y,f.sz*(f.grow?(.6+k*.7):1)*(f.wk||1),f.rot||0,f.fade?(1-k):1))fxDraw(f.i,x,y,f.sz*(f.grow?(.6+k*.7):1),f.rot||0,f.fade?(1-k):1,f.add);}
 floats=floats.filter(f=>now-f.t0<1100);for(const f of floats){const k=(now-f.t0)/1100;cx.font=`bold ${Math.round(hs*.5)}px sans-serif`;cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,.7)';cx.globalAlpha=1-k;cx.strokeText(f.s,f.x,f.y-k*hs);cx.fillStyle=f.c;cx.fillText(f.s,f.x,f.y-k*hs);cx.globalAlpha=1;}
 drawRope(t);drawDF(t);drawEmo(t);drawLeap(t);cx.setTransform(1,0,0,1,0,0);
 // 바람
 const wx=W-hs*1.6,wy=H*.09+hs*.4;cx.save();cx.translate(wx,wy);cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.arc(0,0,hs*.75,0,7);cx.fill();cx.rotate(visualHeading(B.wind*60));cx.strokeStyle='#e8f4ff';cx.lineWidth=3;cx.beginPath();cx.moveTo(-hs*.5,0);cx.lineTo(hs*.5,0);cx.lineTo(hs*.25,-hs*.22);cx.moveTo(hs*.5,0);cx.lineTo(hs*.25,hs*.22);cx.stroke();cx.restore();
 cx.font=`bold ${Math.round(hs*.32)}px sans-serif`;cx.textAlign='center';cx.fillStyle='#e8f4ff';cx.fillText('바람',wx,wy+hs*1.05);
 scr.classList.toggle('nboard-live',!!(B.board?.units&&B.board.sp));if(B.board)drawBoard(t);const moraleMeter=document.querySelector('#nInfo .ns-gauge[data-kind=mor]');if(moraleMeter&&B.sel){const m=navalMorale(B.sel),v=Math.round(m)+'%';if(moraleMeter.querySelector('meter').value!==m/100){moraleMeter.querySelector('meter').value=m/100;moraleMeter.querySelector('b').textContent=v;moraleMeter.title='사기 '+v;}}}
function loop(t){draw(t||performance.now());if(B?.lskOrderOn&&!B.auto)tryOrderedLegend();raf=requestAnimationFrame(loop);}
function addFx(o){fxs.push(Object.assign({t0:performance.now(),dur:500,sz:hs,fade:true},o));}
function addFloat(x,y,s,c){floats.push({x,y,s,c:c||'#fff',t0:performance.now()});}
// ---------- 화면 ----------
let scr,formPointerReset=()=>{};
function ui(){if(scr)return;scr=document.createElement('div');scr.id='navw';scr.className='scr';
 scr.innerHTML=`<style>
#navw{padding:0;background:#0d2433;z-index:40}#navw canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
body:has(#navw.quick-sea.on) #toast{z-index:39!important;pointer-events:none!important}
#navw.quick-sea{background:transparent}#navw.quick-sea canvas,#navw.quick-sea .ntop,#navw.quick-sea .nlog,#navw.quick-sea .nbar{display:none}
#navw .nlegend{position:absolute;z-index:6;top:max(75px,13%);right:max(8px,env(safe-area-inset-right));display:grid;gap:6px;justify-items:stretch;width:142px;box-sizing:border-box;background:url('${A0}ui/jv_legend_focus_frame.webp') center/100% 100% no-repeat,linear-gradient(160deg,#304357,#10192e 65%);border:1px solid #aa8753;border-radius:8px;padding:11px 14px;color:#fff4dc;font-size:12px}
#navw .nlegend .fcg{box-sizing:border-box;width:100%;height:20px;margin:0;border-color:#7a6649;background:#101923}
#navw .nlegend .fcg b{line-height:18px;font-size:12px;font-variant-numeric:tabular-nums}
#navw .nlegend button{margin:0;min-height:36px;white-space:nowrap;background:linear-gradient(#e3d8b9,#bcad88);border-color:#a88658;color:#32281f;font-weight:800;letter-spacing:.1em;position:relative;isolation:isolate;overflow:hidden}
#navw .nlegend button.is-ready{background:linear-gradient(155deg,#fff4bd,#eaa547 55%,#ad6024);border-color:#fff0a7;color:#301a0b;box-shadow:inset 0 1px #fff9d6,0 0 11px #ffa94099}
#navw .nlegend button.is-ready::after{content:'';position:absolute;pointer-events:none;z-index:-1;top:-50%;bottom:-50%;width:28%;left:-55%;background:linear-gradient(90deg,transparent,#fffde4c9,transparent);transform:rotate(22deg);animation:jvLegendGold 2.5s ease-in-out infinite}
@keyframes jvLegendGold{0%,25%{left:-55%}60%,100%{left:145%}}
@media(prefers-reduced-motion:reduce){#navw .nlegend button.is-ready::after{animation:none;display:none}}
#navw .nlegend[hidden],#navw.quick-sea .nlegend,#navw #nLegendGauge:empty{display:none}
@media(max-height:420px),(max-width:420px){#navw .nlegend{top:max(65px,15%);width:118px;padding:9px 11px;gap:4px}#navw .nlegend button{min-height:34px;font-size:12px}}
#navw .ntop{position:absolute;left:8px;right:8px;top:6px;display:flex;gap:6px;align-items:center;pointer-events:none;color:#fff4dc;font-size:14px;text-shadow:0 1px 2px #000}
#navw .ntop b{font-size:16px}#navw .ntop .sp{flex:1}#navw .ntop button{pointer-events:auto}
#navw .ntop{z-index:6;min-width:0}#navw .ntop b,#navw .ntop button{flex-shrink:0}#navw #nTurn{min-width:0}
#navw #nAutoOff{background:#2b5d4a;color:#fff;border-color:#f0d099}
#navw #nAutoOff[hidden],#navw #nRules[hidden],#navw #nSkip[hidden],#navw #nBgmRetry[hidden]{display:none}
#navw #nSkip{background:#75471c;color:#fff5d7;border-color:#f0d099;white-space:nowrap}
#navw .ntop #nTurn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#navw .nbtns .btn[aria-disabled="true"]{pointer-events:auto;cursor:help;filter:none;opacity:.68}
#navw .nresult{width:100%;text-align:left;font-size:13px;border-collapse:collapse}
#navw .nresult th,#navw .nresult td{padding:5px 3px;border-bottom:1px solid #b8a681}
#navw .nresult caption{text-align:left;font-weight:bold}
#navw .nresult td{white-space:nowrap}
#navw .nresult small{display:block;white-space:normal}
#navw .nresult-summary{margin:8px 0;line-height:1.5;font-size:14px}
#navw .nresult-cargo{margin:6px 0;font-size:13px}
#navw .nresult-rsp{display:block;margin:6px auto 0}
#navw .nbar{position:absolute;left:6px;right:6px;bottom:6px;display:flex;gap:6px;align-items:stretch;flex-wrap:nowrap}
#navw .ninfo{flex:1;min-width:0;background:#f3e7c9ee;border:2px solid #c9a86a;border-radius:8px;padding:4px 8px;font-size:13px;line-height:1.35;overflow:hidden}
#navw .ninfo b{font-size:14px}#navw .nbtns{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;max-width:62%;align-content:flex-end}
#navw .nbtns .btn{min-height:40px;padding:2px 10px}#navw .btn.dis{opacity:.35;filter:grayscale(1)}
#navw .nbtns{flex:0 1 auto;max-width:none;align-content:center}
#navw .nbtns .btn{white-space:nowrap;margin:0}
#navw .npop:has(.ncmdsheet){z-index:30}
#navw .npop:has(.nform){z-index:32}
body:has(#navw.on .nform) #toast{pointer-events:none}
#navw .npop .pcard:has(.nform){width:min(750px,96%);max-width:none;max-height:95%;padding:0;background:#f0e2bf;color:#34271a;border:2px solid #96703e;overscroll-behavior:contain}
#navw .nform{padding:9px 14px 0}#navw .nform p{margin:3px 0 7px}
#navw .nform-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
#navw .nform-head h2{font-size:clamp(17px,3vw,22px);margin:0}#navw .nform-head small{color:#796044}
#navw .nform-cards{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;margin:7px 0}
#navw .nform-card.btn{display:grid;align-content:start;gap:3px;margin:0;min-width:0;padding:2px;border-width:4px;white-space:normal;text-align:left}
#navw .nform-card.btn.main{background:#62422f;color:#fff2d2;box-shadow:0 0 0 1px #a97623}
#navw .nform-card>b{padding:0 3px;font-size:13px}#navw .nform-card>small{margin:0;padding:0 3px 4px;font-size:11px;line-height:1.3;display:block;color:inherit}
#navw .nform-chart{position:relative;display:block;aspect-ratio:1;overflow:hidden;background:#244354 url(assets/ui/jv_naval_formation_atlas.webp) var(--fx,0%) var(--fy,0%)/300% 200% no-repeat}
#navw .nform-dot,#navw .nform-mapspot{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center}
#navw .nform-dot{width:23%;height:17%;pointer-events:none;filter:drop-shadow(0 1px 2px #000)}
#navw .nform-dot img,#navw .nform-mapspot img{position:absolute;left:50%;top:50%;width:100%;height:100%;object-fit:contain;transform:translate(-50%,-50%);filter:drop-shadow(0 1px 2px #000)}
#navw .nform-dot:after{content:'';position:absolute;inset:5%;border:1px solid #f2d39499;border-radius:50%}
#navw .nform-layout{display:grid;grid-template-columns:minmax(130px,35%) 1fr;gap:11px;margin:7px 0;align-items:center}
#navw .nform-sea{width:100%;min-width:0;aspect-ratio:1.25;min-height:126px}
#navw .nform-mapspot.btn{width:22%;height:13%;padding:0;margin:0;min-width:0;border-width:3px;background:#233c41de;color:#fff1c8}
#navw .nform-mapspot.btn{touch-action:none;cursor:grab}
#navw .nform-mapspot.btn.nform-dragging{position:fixed;z-index:99;pointer-events:none;width:54px;height:32px;background:#8a511f;opacity:.9}
#navw .nform-mapspot.btn.main{background:#8a511f;outline:2px solid #f7d683;z-index:1}
#navw .nform-mapspot img{width:69%;height:100%;left:43%;top:49%}
#navw .nform-mapspot span{position:absolute;right:3px;bottom:1px;font-size:11px}
#navw .nform-ships{display:flex;flex-direction:column;gap:3px}#navw .nform-shiprow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px;align-items:center}#navw .nform-shiprow .pw-person-link{font-size:11px;color:inherit;min-height:32px;text-align:center}#navw .nform-ships .btn{margin:0;padding:2px 5px;text-align:left;min-height:32px}
#navw .nform-foot{position:sticky;bottom:0;padding:4px 0;background:#f0e2bf;justify-content:flex-end;flex-wrap:wrap;gap:5px;border-top:1px solid #aa8150;z-index:2}
#navw .nform-reopen{position:absolute;right:8px;bottom:12px;z-index:6}#navw .nform-reopen[hidden]{display:none}
@media(max-width:600px){#navw .nform{padding:6px 7px 0}#navw .nform-cards{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-height:440px) and (min-width:601px){#navw .nform-chart{aspect-ratio:1.3}#navw .nform-sea{max-height:124px}}
#navw .ncmdsheet{display:grid;gap:9px;margin:8px 0}
#navw .ncmdsheet section{border-top:1px solid #c9a86a;padding-top:5px}
#navw .ncmdsheet .row{gap:6px;flex-wrap:wrap}
#navw .ncmdsheet .btn{min-height:38px}
@media(max-width:620px){#navw .nbar{display:grid;gap:3px}#navw .nbtns{max-width:none;justify-content:center;gap:3px}#navw .nbtns .btn{min-height:38px;padding:2px 6px;font-size:12px}#navw .ninfo{max-height:38px;overflow:auto}}
#navw .nsigrow{display:flex;align-items:center;justify-content:space-between;gap:6px}#navw .nsigrow button{flex:none}#nSigNotice{position:absolute;top:72px;left:8px;z-index:4;pointer-events:none;background:#14202ce8;color:#ffe4a0;border:1px solid #c9a86a;border-radius:6px;padding:4px 9px;display:flex;align-items:center;gap:7px;max-width:48%;box-shadow:0 2px 9px #0008}#nSigNotice[hidden]{display:none}#nSigNotice img{width:38px;height:46px;object-fit:cover;border-radius:4px}#nSigNotice span{display:flex;flex-direction:column;font-size:13px}#navw .nlog{position:absolute;left:50%;transform:translateX(-50%);top:34px;background:#14202cd8;color:#fff4dc;padding:3px 12px;border-radius:6px;font-size:14px;max-width:80%;text-align:center;pointer-events:none}
#navw .npop{position:absolute;inset:0;background:#0009;display:flex;align-items:center;justify-content:center;z-index:5}
#navw .npop .pcard{max-width:520px;width:92%;max-height:90%;overflow:auto}
#navw .lsk-priority-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;border-bottom:1px solid #aa8a55;padding:6px 1px}#navw .lsk-priority-item small{display:block}#navw .lsk-priority-item details summary{font-size:12px;cursor:pointer}#navw .lsk-priority-item .row{flex-wrap:nowrap;gap:4px}#navw .lsk-priority-item .btn{min-width:35px;min-height:36px}
#navw .npop:has(.nclash-duel){align-items:flex-start;padding-top:clamp(34px,9vh,80px);background:#0002}
#navw .npop .pcard:has(.nclash-duel){width:min(470px,92%);padding:8px 12px;background:#f4e6c9f7;border-color:#b78c47}
#navw .nclash-duel small{display:block;margin:3px 0 5px;color:#66512d}#navw .nclash-duel .row{justify-content:center;gap:5px;flex-wrap:wrap}#navw .nclash-duel .btn{min-height:36px}
@media (max-height:420px){#navw .nbtns{flex-wrap:wrap;max-width:73%;gap:2px}#navw .ntop{font-size:11px;gap:4px}#navw .ntop b{font-size:13px}#navw .nbtns .btn{min-height:34px;padding:1px 6px;font-size:12px;white-space:nowrap}#navw .ninfo{font-size:11px;line-height:1.25;max-height:44px}#navw .ninfo b{font-size:12px}}
#navw button.btn{border:7px solid transparent;border-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%3E%3Cpath%20d%3D%22M6%201h20l5%205v20l-5%205H6l-5-5V6Z%22%20fill%3D%22none%22%20stroke%3D%22%23493125%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M7%203h18l4%204v18l-4%204H7l-4-4V7Z%22%20fill%3D%22none%22%20stroke%3D%22%23bd9553%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M8%205h16l3%203v16l-3%203H8l-3-3V8Z%22%20fill%3D%22none%22%20stroke%3D%22%23e0c88b%22%2F%3E%3Cg%20fill%3D%22%23f5df9d%22%3E%3Ccircle%20cx%3D%226%22%20cy%3D%226%22%20r%3D%221.25%22%2F%3E%3Ccircle%20cx%3D%2226%22%20cy%3D%226%22%20r%3D%221.25%22%2F%3E%3Ccircle%20cx%3D%226%22%20cy%3D%2226%22%20r%3D%221.25%22%2F%3E%3Ccircle%20cx%3D%2226%22%20cy%3D%2226%22%20r%3D%221.25%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E") 8 stretch;border-radius:0;background:#f6e9cb;background-clip:padding-box;box-shadow:none;color:#38271e;line-height:1.12;}
#navw button.btn.main,#navw button[data-n=end].btn{background-color:#614132;color:#fff3d3}
#navw button[data-n=gun].btn:not(.dis),#navw button[data-n=board].btn:not(.dis){background-color:#793c2e;color:#fff4dc}
#navw button[data-n=move].btn:not(.dis),#navw #nAutoOff{background-color:#295349;color:#fff4dc}
#navw button.btn:is(:disabled,.dis,[aria-disabled=true]){background-color:#e3dac8;color:#6a6052;filter:grayscale(.45);opacity:.72}
#navw button.btn:focus-visible{outline:2px solid #1c78a1;outline-offset:1px}
#navw .ntop button.btn,#navw .nlegend button.btn{border-width:5px}
/* A compact painted captain's instrument panel. It owns only the status
   card; the command buttons and their positioning logic remain separate. */
#navw .nbar{justify-content:space-between;align-items:flex-end;pointer-events:none}
#navw .nbar>.ninfo,#navw .nbar>.nbtns{pointer-events:auto}
#navw .ninfo{
  box-sizing:border-box;flex:0 1 auto;width:min(43vw,440px);min-width:220px;
  max-height:none;display:flex;flex-direction:column;gap:3px;
  background:transparent;
  border:0;border-image:url('assets/ui/jv_ui_sea_plaque.webp') 42 48 42 48 fill / 11px stretch;
  border-radius:0;color:#ffe7b5;padding:12px 14px;
  font-size:12px;line-height:1.14;overflow:hidden;text-shadow:0 1px 2px #0f1b1a;
}
#navw .ninfo b{font-size:inherit;color:#fff4d4}
#navw .ninfo .ns-head{display:flex;align-items:center;gap:5px;min-width:0;font-family:"Harbor Ledger Serif","Noto Serif KR","Batang",serif;font-weight:800}
#navw .ninfo .ns-head>b{font-size:14px}
#navw .ninfo .ns-head small{font-size:11px;color:#dbc7a0;overflow-wrap:anywhere;min-width:0}
#navw .ninfo .ns-side{white-space:nowrap;font-size:10px;font-weight:800;border:1px solid #d4ad65;border-radius:3px;padding:2px 3px;background:#234559;color:#e3f1ff;flex:none}
#navw .ninfo[data-side="e"] .ns-side{background:#6f3028;color:#ffe6d9}
#navw .ninfo[data-side=p] .ns-readouts{grid-template-columns:repeat(4,minmax(0,1fr))}
#navw .ninfo .ns-gauges{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#navw .ninfo .ns-gauge{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:3px;align-items:center;min-width:0}
#navw .ninfo .ns-gauge strong{grid-row:span 2;color:#ffe0a0;font:900 13px/1 "Harbor Ledger Serif","Batang",serif;text-shadow:0 1px 2px #21160e}
#navw .ninfo[data-side=e] .ns-gauge strong{color:#ffe2ce}
#navw .ninfo .ns-gauge b{font-size:11px;line-height:1.12;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#navw .ninfo .ns-gauge meter{display:block;width:100%;height:7px;border:0;background:#261b14;appearance:none;-webkit-appearance:none}
#navw .ninfo .ns-gauge meter::-webkit-meter-bar{background:#261b14;border:1px solid #ac813f;border-radius:2px}
#navw .ninfo .ns-gauge meter::-webkit-meter-optimum-value{background:linear-gradient(#e7c873,#9b6d29);border-radius:1px}
#navw .ninfo .ns-gauge[data-kind=hp] meter::-webkit-meter-optimum-value{background:linear-gradient(#98d978,#398e51)}
#navw .ninfo .ns-gauge[data-kind=crew] meter::-webkit-meter-optimum-value{background:linear-gradient(#a8daff,#427ab4)}
#navw .ninfo .ns-gauge meter::-moz-meter-bar{background:#d0a250}
#navw .ninfo .ns-readouts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px 6px;align-items:start}
#navw .ninfo .ns-metric{min-width:0;display:flex;gap:3px;align-items:center;color:#d8c49f}
#navw .ninfo .ns-metric>span{display:block;min-width:0;overflow-wrap:anywhere}
#navw .ninfo .ns-metric b{display:block;font-size:12px;line-height:1.2;font-variant-numeric:tabular-nums}
#navw .ninfo .ns-metric small{display:block;font-size:10px;line-height:1.12}
#navw .ninfo .ns-icon{height:16px;width:16px;flex:none;background-image:url('assets/ui/jv_ui_stat_icons.webp');background-size:1600% 100%;background-position:var(--pos) 0;background-repeat:no-repeat}
#navw .ninfo .ns-icon.crew{background-image:url('assets/ui/jv_ui_icons_wood.webp');background-size:1200% 100%}
#navw .ninfo .ns-icon.heal{background-image:url('assets/ui/jv_ui_job_icons_wood.webp');background-size:1200% 100%}
#navw .ninfo .ns-effects{font-size:10px;line-height:1.25;color:#f2dfb3;overflow-wrap:anywhere}
#navw .ninfo .ns-empty{color:#d9c8a6;font-size:11px;line-height:1.25}
@media (orientation:landscape) and (max-height:450px){
 #navw .ninfo{width:min(45vw,380px);min-width:0;padding:10px 12px;gap:2px;font-size:11px}
 #navw .ninfo .ns-head>b{font-size:13px}
 #navw .ninfo .ns-icon{width:14px;height:14px}
 #navw .ninfo .ns-readouts{gap:2px 4px}
 #navw .ninfo .ns-metric b{font-size:11px}
 #navw .ninfo .ns-effects{font-size:9px}
}
@media (orientation:portrait) and (max-width:620px){
 #navw .nbar{display:grid;justify-content:stretch;align-items:end}
 #navw .ninfo{width:min(100%,400px);min-width:0;max-height:none;justify-self:start;padding:10px 12px;gap:2px}
 #navw .ninfo .ns-readouts{gap:2px 4px}
 #navw .ninfo .ns-effects{font-size:10px}
}

#navw #nZcgCut{position:absolute;inset:0;z-index:14;display:grid;place-items:center;pointer-events:none}
#navw #nZcgCut[hidden],#navw #nZcgState[hidden],#navw.nboard-live #nZcgState{display:none}
#navw #nZcgCut figure{position:relative;margin:0;width:min(94vw,590px);height:clamp(92px,16vh,113px);border:1px solid #d5ad66;background:#211818;box-shadow:0 4px 24px #000a;overflow:hidden}
#navw #nZcgCut img{position:absolute;inset:0;width:39%;height:100%;object-fit:cover;object-position:28% 45%}
#navw #nZcgCut figcaption{position:absolute;inset:0 0 0 38%;display:flex;flex-direction:column;justify-content:center;padding:4px 9px;color:#ffe9b3;text-shadow:0 1px 3px black;text-align:left;background:linear-gradient(90deg,#211818cc,#211818)}
#navw #nZcgCut b{display:block;font:800 clamp(13px,2.6vmin,19px)/1.18 serif;letter-spacing:.06em}
#navw #nZcgCut small{display:block;font-size:clamp(11px,2.4vmin,15px);margin-top:3px;color:#fff0cc;line-height:1.25}
#navw #nZcgState{position:absolute;z-index:5;top:clamp(42px,7vh,53px);left:max(10px,env(safe-area-inset-left));max-width:calc(100% - 153px);border:1px solid #d3a657;border-radius:5px;background:#2c1714ed;color:#ffecc1;padding:5px 8px;font-size:clamp(10px,2.7vmin,13px);line-height:1.3;box-shadow:0 2px 8px #0007;pointer-events:none}
#navw #nZcgState strong{color:#ffd181}
@media (max-width:420px){#navw #nZcgState{top:max(130px,16vh);font-size:10px;padding:4px 6px;max-width:204px}}
#navw .nZoom{position:absolute;left:8px;top:12%;z-index:5;display:flex;gap:3px}
#navw .nZoom .btn{margin:0;min-width:40px;min-height:35px;padding:2px 8px;font-size:16px}
#navw.quick-sea .nZoom,#navw.nboard-live .nZoom,#navw:has(.nform) .nZoom{visibility:hidden;pointer-events:none}
@media(max-width:620px) and (orientation:portrait){#navw .ntop{flex-wrap:wrap;gap:3px}#navw .ntop #nTurn{order:9;flex:0 0 100%;font-size:11px}#navw .ntop .btn{padding:2px 6px;min-height:34px;font-size:11px}#navw .ntop b{font-size:13px}#navw .nlog{top:68px;font-size:12px}#navw .nZoom{top:max(158px,18%);left:6px;right:6px;max-width:calc(100% - 12px);flex-wrap:wrap}#navw .nZoom .btn{min-width:32px;min-height:32px;padding:2px 5px;font-size:13px}}
#navw.nfleet-board .ntop{visibility:hidden;pointer-events:none}
#navw.nboard-live #nLegend,#navw.nboard-live #nLog,#navw.nboard-live .nbar{visibility:hidden;pointer-events:none}
</style><canvas></canvas><div id="nZcgState" role="status" aria-live="polite" hidden><strong>초토대장군의 깃발</strong> <b></b><br>우리 갈고리 확률 ×2 · 적 백병 힘 75%</div><div id="nZcgCut" hidden><figure><img alt=""><figcaption><b>초토대장군의 깃발</b><small>정성공 · 우리 갈고리 확률 ×2 / 적 백병 힘 75% · 2턴</small></figcaption></figure></div><div class="ntop"><b>⚔ 해전</b><span id="nTurn"></span><span class="sp"></span><button id="nAutoOff" class="btn sm" data-n="auto" type="button" hidden>⏸ 자동전투 끄기</button><button id="nSkip" class="btn sm" data-n="skip" type="button" title="전력을 비교하고 결과만 봐요" hidden>⏩ 해전 스킵</button><button id="nRules" class="btn sm" data-n="rules" type="button">규칙</button></div><div class="nZoom" aria-label="전장 지도 확대 및 축소"><button class="btn sm" data-n="zoomOut" type="button" aria-label="전장 지도 축소">−</button><button class="btn sm" data-n="zoomIn" type="button" aria-label="전장 지도 확대">+</button><button class="btn sm" data-n="zoomAll" type="button" aria-label="전체 26×18 전장 보기">전체</button><button class="btn sm" data-n="zoomFocus" type="button" aria-label="선택 함선 중심 보기">◎</button><button class="btn sm" data-n="cameraL" title="전장 시점 왼쪽 회전" aria-label="전장 시점 왼쪽 회전">↶</button><button class="btn sm" data-n="cameraR" title="전장 시점 오른쪽 회전" aria-label="전장 시점 오른쪽 회전">↷</button><button class="btn sm" data-n="cameraReset" title="기본 시점" aria-label="기본 시점">↺</button><button class="btn sm" data-n="cameraInspect" title="선택 함선 실제 3D 관찰">선박</button><button class="btn sm" data-n="depthInfo" type="button" hidden>수심</button></div><aside class="nlegend" id="nLegend" aria-label="함대 전설 기술" hidden><div id="nLegendGauge"></div><button class="btn sm" data-n="lsk" id="nLegendBtn" type="button">⭐ 전설 기술</button></aside><div class="nlog" id="nLog"></div><div id="nSigNotice" aria-live="polite" hidden></div><div class="nbar"><div class="ninfo" id="nInfo"></div><div class="nbtns" id="nBtns"></div></div><button class="btn sm main nform-reopen" data-n="formOpen" hidden>진형 배치 다시 열기</button><div id="nPop"></div>`;
 document.body.appendChild(scr);cv=scr.querySelector('canvas');cx=cv.getContext('2d');
 cv.addEventListener('contextmenu',e=>{if(B&&!B.board)e.preventDefault()});cv.addEventListener('pointerdown',mapDown);cv.addEventListener('pointermove',mapMove);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(type,mapUp);
 cv.addEventListener('wheel',e=>{if(!B||B.over||B.board)return;e.preventDefault();mapZoom(mapZ*Math.exp(-.002*(e.deltaMode?e.deltaY*18:e.deltaY)),mapPoint(e));},{passive:false});
 let press=null,swallowFormClick=false;
 const contacts=new Set();
 formPointerReset=(clearContacts=false)=>{
  const d=press;press=null;
  if(d){d.ghost?.remove();if(d.slot?.hasPointerCapture(d.id))d.slot.releasePointerCapture(d.id);swallowFormClick=true;}
  if(clearContacts)contacts.clear();
 };
 addEventListener('pointerdown',e=>{
  if(!B?.prep||e.button!==0||!contacts.size&&!scr.contains(e.target))return;
  const fresh=!contacts.size;contacts.add(e.pointerId);
  if(!fresh){formPointerReset();swallowFormClick=true;return;}
  formPointerReset();swallowFormClick=false;
  const slot=!B.prep.hidden?e.target.closest('.nform-mapspot'):null;
  press={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,slot,battle:B};
  if(slot)slot.setPointerCapture(e.pointerId);
 },true);
 scr.addEventListener('pointermove',e=>{
  const d=press;if(d?.id!==e.pointerId||d.battle!==B)return;
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)d.moved=true;
  if(!d.slot||!d.moved)return;
  if(!d.ghost){
   d.ghost=d.slot.cloneNode(true);d.ghost.classList.add('nform-dragging');
   d.ghost.removeAttribute('data-n');d.ghost.removeAttribute('data-slot');d.ghost.tabIndex=-1;d.ghost.setAttribute('aria-hidden','true');scr.appendChild(d.ghost);
  }
  d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
 });
 const formDrop=e=>{
  if(e.type!=='lostpointercapture')contacts.delete(e.pointerId);
  const d=press;if(d?.id!==e.pointerId)return;
  press=null;d.ghost?.remove();
  if(e.type!=='pointerup'||d.moved)swallowFormClick=true;
  if(e.type!=='pointerup'||!d.slot||!d.moved||contacts.size||d.battle!==B||!B.prep||B.prep.hidden)return;
  const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest('.nform-mapspot,.nform-ships [data-slot]');
  const from=+d.slot.dataset.slot,to=Number(dest?.dataset.slot);
  if(Number.isInteger(to)&&to!==from){B.prep.pick=from;formAction(dest);}
 };
 for(const type of ['pointerup','pointercancel'])addEventListener(type,formDrop,true);
 scr.addEventListener('lostpointercapture',formDrop);
 addEventListener('blur',()=>formPointerReset(true));
 scr.addEventListener('click',e=>{if(B?.prep&&e.detail&&(swallowFormClick||contacts.size))return;onBtn(e);});
 scr.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(B?.prep){e.preventDefault();e.stopPropagation();formAction({dataset:{n:B.prep.hidden?'formOpen':'formHide'}});return;}if(B?.lskSelect){e.preventDefault();e.stopPropagation();legendCancel();return;}const cancel=scr.querySelector('#nPop [data-n="popx"], #nPop [data-tac="no"], #nPop [data-skp="no"]');if(cancel){e.preventDefault();e.stopPropagation();cancel.click();}});
 addEventListener('resize',()=>{if(B)layout();});}
function log(m){const e=document.getElementById('nLog');if(e){e.innerHTML=m;e.style.display=m?'':'none';}}
// 이 값들은 전투 중에만 살아 있으며 저장 파일에 쓰지 않는다.
const SIG_GUARD=new Set(['evade','armor','aid']);
function sigReady(sh,x){if(sh.sigArms?.[x.effect]?.guard&&sigArmed(sh,x))return false;const used=sh.sigUsed?.[x.id];return (used==null||B.turn-used>=(x.cooldown||1))&&sh.sigPhase?.[x.effect]!==B.turn;}
function sigArmed(sh,x){return sh.sigArms?.[x.effect]?.id===x.id&&sh.sigArms[x.effect].turn===B.turn;}
function sigOf(sh,effect){return sh?.side==='p'&&alive(sh)?(sh.sig||[]).filter(x=>x.effect===effect&&(sigArmed(sh,x)&&(sh.sigArms[x.effect].guard||sigReady(sh,x))||sigReady(sh,x)&&B.auto&&!B.lskRun&&!B.lskBd)).sort((a,b)=>b.power-a.power)[0]:null;}
function sigMark(sh,x){(sh.sigUsed??={})[x.id]=B.turn;(sh.sigPhase??={})[x.effect]=B.turn;if(sh.sigArms)delete sh.sigArms[x.effect];}
function sigUse(sh,x){sigMark(sh,x);const [sx,sy]=px(sh.q,sh.r);addFloat(sx,sy-hs*.75,'✦ '+x.name,'#ffe6a1');B.sigLog=(B.sigLog||[]).concat({who:x.who,name:x.name,turn:B.turn}).slice(-8);
 const e=document.getElementById('nSigNotice');if(e){e.innerHTML=`<img src="${window.JVRC?.srcOf?.(window.JVCOMP?.C?.[x.id],x.id)||A0+'portraits/jv_pt_'+x.id+'.webp'}" alt="" onerror="this.hidden=true"><span><small>${x.who}</small><b>${JVSIG.icon(x.effect,22)}${x.name}</b></span>`;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,1800);}sfx('ui_click',.65);}
function sigAvoid(a,b){if(a.side!=='e'||a.side===b.side)return false;const x=sigOf(b,'evade');if(!x||Math.random()>=x.power)return false;sigUse(b,x);log(`🛡 ${x.who} · ${x.name}: ${b.ko}에 향한 공격을 막았어요`);return true;}
function sigCrewLoss(a,b,loss,opt){const x=!opt.force&&a.side==='e'&&loss>=2&&sigOf(b,'aid');if(!x)return loss;const reduced=Math.round(loss*(1-x.power));if(reduced<loss)sigUse(b,x);return reduced;}
function sigTargets(sh,x){if(['volley','aim'].includes(x.effect))return ships('e').filter(e=>sh.guns>0&&canFire(sh,e));
 if(['hook','melee'].includes(x.effect))return ships('e').filter(e=>hdist(sh,e)===1&&!trOf(e).hookImm);
 return [];}
function sigWhy(sh,x){
 if(sh.sigArms?.[x.effect]?.guard&&sh.sigArms[x.effect].turn===B.turn)return '같은 방어 명령 대기 중';
 if(!sigReady(sh,x))return Math.max(1,(x.cooldown||1)-(B.turn-(sh.sigUsed?.[x.id]??B.turn)))+'턴 뒤 사용';
 if(SIG_GUARD.has(x.effect))return '';
 if(sh.acted)return '이 배의 행동 종료';
 if(x.effect==='repair')return sh.hp>=sh.hpMax?'수리할 손상 없음':'';
 if(x.effect==='volley'&&wpOf(sh).p==='line'&&sh.ammo!=='grape'&&sigTargets(sh,x).length&&sigTargets(sh,x).every(e=>arcOf(sh,e)!=='bow'))return '전열 연사와 중복 불가';
 return sigTargets(sh,x).length?'':'공격할 적이 사거리 밖';
}
function sigRepair(sh,x){if(!x||!alive(sh)||sh.acted||sh.hp>=sh.hpMax||!sigReady(sh,x))return false;
 const old=sh.hp;sh.hp=Math.min(sh.hpMax,sh.hp+Math.max(1,Math.round(sh.hpMax*x.power)));sigUse(sh,x);log(x.who+' · '+x.name+' 내구 +'+(sh.hp-old));return true;}
function autoSigRepair(sh){return B.auto&&sh.hp<=sh.hpMax*.5&&sigRepair(sh,sigOf(sh,'repair'));}
function sigShipName(sh){return sh.fi===0?'기함':(sh.fi+1)+'번 배';}
function sigSheet(){
 const options=ships('p').filter(sh=>sh.sig?.length);const visible=options.find(sh=>sh.fi===B.sigFi)||options[0];if(visible)B.sigFi=visible.fi;
 const tabs=options.map(sh=>`<button class="btn sm${sh===visible?' main':''}" data-n="sigship" data-fi="${sh.fi}" aria-pressed="${sh===visible}">${sigShipName(sh)} · ${sh.ko}</button>`).join('');
 const before=document.querySelector('#nPop .pcard');const scroll=before?.querySelector('.nsigrow')?before.scrollTop:(B.sigScroll||0);
 const rows=visible?[visible].flatMap(sh=>(sh.sig||[]).map(x=>{const armed=sigArmed(sh,x),why=armed?'방어 대기 중':sigWhy(sh,x);return `<div class="pcard nsigrow" style="padding:5px;margin:4px 0"><div><b>${x.name}</b> · ${x.who} (${x.roleName})<br><small>${sigShipName(sh)} · ${x.desc}</small></div><button class="btn sm${armed?' main':''}" data-n="sigcast" data-fi="${sh.fi}" data-id="${x.id}" ${why?'disabled':''}>${JVSIG.icon(x.effect,28)}${why|| (armed?'방어 대기 중':'사용')}</button></div>`;})):[];
 const recent=(B.sigLog||[]).slice(-4).reverse().map(x=>`${x.turn}턴 · ${x.who} 「${x.name}」`).join('<br>');
 pop(`<b>${JVSIG.icon('command',25)}직책 특화기</b><p><small>직책에 맞는 인물이 직접 명령을 내려요. 전설 게이지는 쓰지 않아요. 공격·수리는 배의 행동을 소비하고 방어는 무료예요. 자동전투 중에는 AI가 사용해요.</small></p><div class="row" style="gap:4px;flex-wrap:wrap">${tabs}</div>${rows.join('')||'<p>현재 사용할 수 있는 인물이 없어요.</p>'}${recent?`<p><small><b>최근 발동</b><br>${recent}</small></p>`:''}<button class="btn main" data-n="popx">닫기</button>`);
 const dialog=document.querySelector("#nPop .pcard");if(dialog){dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");dialog.setAttribute("aria-label","직책 특화기");dialog.scrollTop=scroll;dialog.querySelector("[data-n=popx]")?.focus({preventScroll:true});}
}
async function sigCommand(t,pick=false){
 const sh=ships('p').find(s=>s.fi===+t.dataset.fi),x=sh?.sig?.find(s=>s.id===t.dataset.id);
 if(!sh||!x||sigWhy(sh,x))return;
 if(SIG_GUARD.has(x.effect)){sigMark(sh,x);toast(x.who+' · '+x.name+' 방어 준비');
  // 방어 효과는 명령을 내린 턴에만 살아 있으며 사용 시점에 재사용 시간이 시작돼요.
  (sh.sigArms??={})[x.effect]={id:x.id,turn:B.turn,guard:true};sigSheet();return;}
 if(x.effect==='repair'){pop('');sigRepair(sh,x);done(sh);return;}
 const targets=sigTargets(sh,x).filter(e=>x.effect!=='volley'||wpOf(sh).p!=='line'||sh.ammo==='grape'||arcOf(sh,e)==='bow');
 if(!pick){B.sigScroll=document.querySelector("#nPop .pcard")?.scrollTop||0;pop(`<b>${JVSIG.icon(x.effect,26)}${x.name} · 공격 대상</b><p><small>${sigShipName(sh)} · ${sh.ko} · ${x.who}</small></p>${targets.map(e=>`<button class="btn sm" data-n="sigtarget" data-fi="${sh.fi}" data-id="${x.id}" data-enemy="${B.ships.indexOf(e)}">적 ${ships('e').indexOf(e)+1}번 · ${e.ko} · 내구 ${Math.ceil(e.hp)} · 선원 ${e.crew}</button>`).join('')}<button class="btn" data-n="sig">돌아가기</button><button class="btn" data-n="popx">닫기</button>`);const d=document.querySelector("#nPop .pcard");d?.setAttribute("role","dialog");d?.setAttribute("aria-modal","true");d?.setAttribute("aria-label","공격 대상");d?.querySelector("[data-n=sigtarget]")?.focus({preventScroll:true});return;}
 const e=B.ships[+t.dataset.enemy];if(!targets.includes(e))return;
 pop('');B.sel=sh;B.aim=null;(sh.sigArms??={})[x.effect]={id:x.id,turn:B.turn};
 const battle=B,turn=B.turn;
 if(['volley','aim'].includes(x.effect))await fire(sh,e);else await grapple(sh,e);
 if(B!==battle||B.over)return;
 if(sh.sigUsed?.[x.id]!==turn){sigMark(sh,x);toast(x.name+' · 이번 명령 종료');}
 done(sh);
}
function wndOf(sh){if(sh.c0==null)return 0;const h=sh.healed||0;return Math.max(0,Math.round(.2*Math.max(0,sh.c0+(sh.addC||0)-sh.crew+h))-h);}
function info(){syncCameraButtons();const depthButton=scr.querySelector("[data-n=depthInfo]");if(depthButton)depthButton.hidden=!B.depth;const sh=B.sel;const e=document.getElementById('nInfo');if(!e)return;
 const left=zcgLeft(),zcg=scr.querySelector('#nZcgState');zcg.hidden=!left;
 if(left){const txt=left+'턴 남음',label=zcg.querySelector('b');if(label.textContent!==txt)label.textContent=txt;}
 const playing=!B.over,stopping=!B.auto&&B.apRun&&B.phase==='p';
 document.getElementById('nTurn').textContent=`${B.turn}턴 · ${playing?(B.phase==='p'?'우리 차례':'적 차례'):'전투 종료'} · ${B.auto?'자동전투 중':stopping?'자동전투 종료 중':'수동 조작'} · 적 ${ships('e').length}척 남음`;
 const fm=B.formation,turnEl=document.getElementById('nTurn');if(pendingReserve('p').length)turnEl.textContent+=' · 아군 예비 '+pendingReserve('p').length+'척';if(pendingReserve('e').length)turnEl.textContent+=' · 적 예비 '+pendingReserve('e').length+'척';if(B.prep)turnEl.textContent='출전 준비 중'+(pendingReserve('p').length?' · 난입 예비 '+pendingReserve('p').length+'척':'');
 if(fm&&fm.id!=='base'&&fm.count>1&&B.turn<=2)turnEl.textContent+=' · '+FORM[fm.id].name+' ('+(3-B.turn)+'턴)';
 turnEl.title=fm&&fm.id!=='base'&&fm.count>1&&B.turn<=2?FORM[fm.id].desc+' · 2턴 종료까지':'적 함대를 모두 물리치면 이겨요';
 if(B.terrain)turnEl.textContent+=" · 연안 지형";if(B.depth){turnEl.textContent+=" · 수심대";turnEl.title+=" / NOAA 게임용 근사 수심대";}document.getElementById('nAutoOff').hidden=!B.auto||!playing;
 const overlay=!!document.querySelector('#navw #nPop .npop');
 document.getElementById('nRules').hidden=!playing||overlay;skipButton(overlay);
 drawLegend();tryLegend();
 if(!sh){delete e.dataset.side;e.innerHTML=`<div class="ns-head"><b>배를 고르세요</b></div><div class="ns-empty">파란 고리: 우리 배 · 빨간 고리: 적<br>적 함대를 모두 물리치면 승리</div>`;return btns();}
 const arcTxt=allArc(sh)?'사방':'옆구리(이물 조금)';
 const stat=(lab,value,idx,extra='')=>`<div class="ns-metric"><i aria-hidden="true" class="ns-icon ${extra}" style="--pos:${idx}%"></i><span><small>${lab}</small><b>${value}</b></span></div>`;
 e.dataset.side=sh.side;
 const gauge=(kind,label,full,value,ratio)=>`<div class="ns-gauge" data-kind="${kind}" title="${full} ${value}"><strong aria-hidden="true">${label}</strong><b>${value}</b><meter aria-label="${full}" min="0" max="1" value="${ratio}"></meter></div>`;
 const effects=[PATK[wpOf(sh).p]||'',trOf(sh).ko?`✦ ${trOf(sh).ko}(${trOf(sh).d})`:'',sh.smokeT>=B.turn?'연막':'',sh.shieldT>=B.turn?'방패':'',sh.fire?'불':'',zcgLeft()?(sh.side==='p'?'깃발: 갈고리 확률 ×2':'깃발: 백병 힘 75%'):''].filter(Boolean);
 e.innerHTML=`<div class="ns-head"><span class="ns-side">${sh.side==='p'?'아군':'적군'}</span><b>${sh.ko}</b>${sh.capt?`<small title="${sh.capt}">· ${sh.capt}</small>`:''}${window.JVCHAR?.navalRosterButton?.(sh,B)||''}</div>
 <div class="ns-gauges">${gauge('hp','내','내구',Math.ceil(sh.hp)+'/'+sh.hpMax,navalRatio(sh.hp,sh.hpMax))}${gauge('crew','병','선원',sh.crew+'/'+sh.crewMax+'명',navalRatio(sh.crew,sh.crewMax))}${gauge('mor','사','사기',Math.round(navalMorale(sh))+'%',navalMorale(sh)/100)}</div>
 <div class="ns-readouts">${stat('부상병',wndOf(sh)+'명',100,'heal')}${stat('화포',sh.guns,46.6667)}${stat('사거리',rangeOf(sh)+'칸 ('+arcTxt+')',40)}${sh.side==='p'?stat('이동',sh.mp+'칸 남음',33.3333):''}</div>
 <div class="ns-effects">${sh.side==='p'&&AMK[sh.ammo]?AMK[sh.ammo]+(effects.length?' · ':''):''}${effects.join(' · ')}</div>`;btns();}
function blocked(why,help){return why?` aria-disabled="true" data-why="${why}" title="${why}"`:help?` title="${help}"`:'';}
function weaponWhy(sh,k){const w=WD[k],l=wLeft(sh,k);if(!wReady(sh,k))return l==='✕'?'이번 해전에서 이미 썼어요':`${l}턴 뒤에 다시 쓸 수 있어요`;
 if(k==='dragon')return dfTargets(sh).length?'':'뱃머리 앞 2칸 안에 적이 없어요';
 if(w.k==='tgt'&&!wTargets(sh,k).length){const near=ships('e').filter(e=>{const d=hdist(sh,e);return d>=w.r[0]&&d<=w.r[1]&&(!w.bow||inBow(sh,e));});
  if(k==='raid'&&near.length)return '우리보다 선원이 적은 배에만 쓸 수 있어요';
  if(k==='ram'&&near.length)return '끼어들 빈칸이 없어 부딪힐 수 없어요';
  return `닿는 적이 없어요 (${w.r[0]===w.r[1]?w.r[0]:w.r.join('~')}칸${w.bow?', 뱃머리 앞':''})`;}return '';}
function btns(){const b=document.getElementById('nBtns');if(!b)return;const sh=B.sel;const my=!B.prep&&B.phase==='p'&&!busy&&!B.apRun&&!B.auto&&!B.over&&!B.lskSelect;let h='',nav='',weapons='',deck='',orders='';
 if(sh&&sh.side==='p'&&alive(sh)&&my&&!sh.acted){const bd=ships('e').some(e=>hdist(sh,e)===1),edge=onEdge(sh),rot=sh.mp<1&&!((sh.s.turn>=7||trOf(sh).freeTurn)&&!sh.turned)?'남은 이동 칸이 없어 돌 수 없어요':'',boardWhy=bd?'':'적 배 옆 1칸까지 다가가세요';
  const fireWhy=ships('e').some(e=>canFire(sh,e))?'':ships('e').some(e=>hdist(sh,e)<=rangeOf(sh)&&(sh.guns>0||hdist(sh,e)===1))?'배를 돌려 적을 포가 닿는 방향에 두세요':`적이 사거리 ${sh.guns>0?rangeOf(sh):1}칸 밖에 있어요`;
  nav+=`<button class="btn sm${rot?' dis':''}" data-n="rotL" aria-label="왼쪽으로 돌기"${blocked(rot,'왼쪽으로 돌기')}>↶ 왼쪽 회전</button><button class="btn sm${rot?' dis':''}" data-n="rotR" aria-label="오른쪽으로 돌기"${blocked(rot,'오른쪽으로 돌기')}>↷ 오른쪽 회전</button><button class="btn sm" data-n="ammo" title="포탄 바꾸기">${WIC(sh.ammo)?WIC(sh.ammo)+(AMK[sh.ammo]||'').replace(/^\S+ /,''):(AMK[sh.ammo]||'⚫ 철환')}</button>`;
  h+=`<button class="btn sm" data-n="move"${blocked(sh.mp>0?'':'남은 이동 칸이 없어요')}>이동</button><button class="btn sm${fireWhy?' dis':B.aim==='G:fire'?' main':''}" data-n="gun"${blocked(fireWhy,'포격할 적 배를 고르세요')}>포격</button><button class="btn sm${bd?' main':' dis'}" data-n="board"${blocked(boardWhy)}>백병전</button>`;
  weapons=wList(sh).map(k=>{const W=WD[k],why=weaponWhy(sh,k),l=wLeft(sh,k);return `<button class="btn sm${why?' dis':B.aim===k?' main':''}" data-n="wpn" data-w="${k}"${blocked(why,W.d)}>${WIC(k)||W.ic} ${W.ko}${l?` (${l})`:''}</button>`;}).join('');
  deck=`<button class="btn sm" data-n="repair">🔧 수리</button>${edge?'<button class="btn sm" data-n="flee" title="선택한 배만 빠져나가요">⛵ 이 배 이탈</button>':''}<button class="btn sm" data-n="wait">대기</button>`;}
 if(my&&pendingReserve('p').length)h+=`<button class="btn sm${B.turn>=2&&B.turn<=3?' main':''}" data-n="ambush" ${B.turn<2?'disabled':''}>난입 예비대 ${pendingReserve('p').length}척${B.turn<2?' (2~3턴)':''}</button>`;
 if(my){h+=`<button class="btn sm" data-n="commands" aria-haspopup="dialog">더보기</button><button class="btn sm main" data-n="end">턴 종료</button>`;orders=fleeBtn()+'<button class="btn sm" data-n="auto">자동전투 전술</button>';if(ships('p').some(x=>x.sig?.length)){const n=ships('p').reduce((tot,s)=>tot+(s.sig||[]).filter(x=>!sigWhy(s,x)).length,0);h+=`<button class="btn sm" data-n="sig">${JVSIG.icon('command',23)}직책 특화기${n?' '+n:''}</button>`;}}
 if(!B.over&&!B.auto&&(my||B.melAuto)){const mel=`<button class="btn sm${B.melAuto?' main':''}" data-n="melAuto">${B.melAuto?'1:1 자동 끄기':'1:1 자동 켜기'}</button>`;if(my)orders+=mel;else h+=mel;}
 B.cmdMenu=[['조함',nav],['특수 공격',weapons],['정비·대기',deck],['함대 명령',orders]].filter(x=>x[1]);
 b.innerHTML=h;const _h=b.parentNode.offsetHeight;if(_h!==btns._h){btns._h=_h;layout();}}
// v0.35.15 J 12-20: 함대 도주 — 기함이 전장 맨 가장자리 칸에 있을 때만 시도. 성공률 = 우리(가장 느린 배 이동력 + 항해 숙련) 대 적(가장 빠른 배 이동력)·가장 가까운 적 거리·붙은 적 수, 10~90%. 실패하면 다음 턴(적이 움직인 뒤)에 다시
function edgeDist(sh){const c=sh.q+(sh.r-(sh.r&1))/2;return Math.min(sh.r,ROWS-1-sh.r,c,COLS-1-c);}
function fleeFlag(){const P=ships('p');return P.find(x=>x.fi===0)||P[0]||null;}
function fleeInfo(){const fl=fleeFlag();if(!fl)return null;const P=ships('p'),E=ships('e');const near=edgeDist(fl)===0;
 const ch=E.filter(e=>!(B.blockT>=B.turn));const ours=Math.min(...P.map(mpOf))+P.reduce((t,x)=>t+(x.nav||300),0)/P.length/400;
 const theirs=ch.length?Math.max(...ch.map(mpOf))+.75:0;const adj=ch.filter(e=>hdist(e,fl)===1).length,md=ch.length?Math.min(...ch.map(e=>hdist(e,fl))):99;
 let p=ch.length?.5+.12*(ours-theirs)+.04*Math.min(5,md-3)-.08*adj-.03*Math.max(0,ch.length-1):.9;p=Math.max(.1,Math.min(.9,p));
 const wait=B.fleeTry!=null&&B.fleeTry>=B.turn;return {near,p,wait,ch:ch.length,ours,theirs};}
function fleeBtn(){const f=fleeInfo();if(!f)return '';const pct=Math.round(f.p*100);
 if(!f.near)return `<button class="btn sm dis" data-n="fleeAll" ${blocked('기함을 지도 가장자리로 옮기면 도주할 수 있어요')}>⛵ 도주 (기함 가장자리)</button>`;
 if(f.wait)return `<button class="btn sm dis" data-n="fleeAll" ${blocked('다음 턴에 다시 시도할 수 있어요')}>⛵ 도주 (다음 턴)</button>`;
 return `<button class="btn sm" data-n="fleeAll" title="쫓는 적 ${f.ch}척 · 성공률 ${pct}%">⛵ 도주 ${pct}%</button>`;}
async function fleeAll(){const f=fleeInfo();if(!f)return;if(!f.near)return toast('지도 가장자리에서 도주할 수 있습니다');if(f.wait)return toast('방금 도주에 실패했어요. 적이 움직인 뒤(다음 턴)에 다시 시도할 수 있어요');
 B.fleeTry=B.turn;const ok=Math.random()<f.p;
 if(ok){for(const x of B.ships.filter(x=>x.side==='p'&&!x.gone))x.gone='fled';sfx('sea_sail',.7);log(`⛵ 도주 성공! (성공률 ${Math.round(f.p*100)}%) 함대가 전장을 빠져나갔어요`);checkEnd();return;}
 sfx('ui_wrong',.6);log(`💢 도주 실패 (성공률 ${Math.round(f.p*100)}%) — 적이 길을 막았어요. 다음 턴에 다시 시도할 수 있어요`);info();}
function onEdge(sh){const c=sh.q+(sh.r-(sh.r&1))/2;return sh.r===0||sh.r===ROWS-1||c===0||c===COLS-1;}
// ---------- 입력 ----------
async function onTap(ev){if(!B||B.prep||busy||B.apRun||B.board||B.phase!=='p'||B.over||(B.auto&&B.lskSelect!=='target')||(B.lskSelect&&B.lskSelect!=='target'))return;const [x,y]=mapPoint(ev),lx=(x-mapX)/mapZ,ly=(y-mapY)/mapZ;const artShip=hitShip(lx,ly);const h=artShip?{q:artShip.q,r:artShip.r}:pxToHex(lx,ly);if(!navigable(h.q,h.r))return;
 const o=artShip||shipAt(h.q,h.r);const sel=B.sel;
 if(B.lskSelect==='target'&&B.aim?.startsWith('L:')){const id=B.aim.slice(2);if(o&&lskTargets(id).includes(o)){await legendCast(id,o);return;}toast('주황색으로 표시된 적 배를 누르거나 대상 선택을 취소하세요');return;}
 if(B.aim==='G:fire'){B.aim=null;if(o&&sel&&sel.side==='p'&&!sel.acted&&canFire(sel,o)){await fire(sel,o);done(sel);return;}info();return;}
 if(B.aim&&sel&&sel.side==='p'&&!sel.acted){const w=B.aim;B.aim=null;if(o&&wTargets(sel,w).includes(o)){await useW(sel,w,o);if(alive(sel))done(sel);else{info();checkEnd();}return;}info();if(!o||o.side==='e')return;}
 if(o&&o.side==='p'){B.sel=o;B.reach=o.acted?null:reach(o);sfx('ui_click',.4);info();return;}
 if(o&&o.side==='e'){if(sel&&sel.side==='p'&&!sel.acted&&canFire(sel,o)){await fire(sel,o);done(sel);return;}if(sel&&sel.side==='p'&&!sel.acted&&hdist(sel,o)===1){await grapple(sel,o);done(sel);return;}B.sel=o;B.reach=null;info();return;}
 if(sel&&sel.side==='p'&&!sel.acted&&B.reach){const t=B.reach[key(h.q,h.r)];if(t&&t.path.length){await movePlan(sel,t);sel.mp-=t.c;B.reach=reach(sel);info();}}}
async function onBtn(ev){const t=ev.target.closest('[data-n]');if(!t||!B)return;const k=t.dataset.n;
 if(k==='depthInfo'){if(B.depth)pop('<h3>게임용 수심대</h3><p>NOAA ETOPO1의 2분 간격 표본 기반 대략적 분류입니다. 역사적 실측값, 실제 항해 지도, 암초 표시는 아닙니다.</p><p><span style="color:#809740">■</span> 20m 이하: 대형선(내구 등급 9 이상) 이동비 +1<br><span style="color:#429591">■</span> 50m 이하: 얕은 바다<br><span style="color:#5b8ea5">■</span> 200m 이하: 대륙붕<br>그 외 깊은 바다·자료 없음은 기존 이동 규칙. 육지/고립 수역은 기존 진입 불가.</p><button class="btn sm" data-n="popx">닫기</button>');return;}if(k==='cameraL'||k==='cameraR'||k==='cameraReset'){if(!mapRotate(k==='cameraL'?-30:30,k==='cameraReset'))toast('전투 연출 또는 자동 진행이 끝나면 회전할 수 있습니다.',1800);return;}
 if(k==='cameraInspect'){if(!B.over&&!B.prep&&!B.board&&!busy&&!B.auto&&!B.apRun&&!B.lskRun&&B.sel){const sh=B.sel,owner=B;try{const m=await import('./jv_naval_inspect.js?v=1');if(B===owner&&B.sel===sh)await m.inspect(sh.id,sh.ko,()=>B===owner&&!B.over);}catch(e){toast('3D 선박 관찰을 열 수 없어요. 기존 전장을 이용해 주세요.',3500);}}return;}
 if(k==='zoomAll'||k==='zoomFocus'){if(!B.over&&!B.prep&&!B.board){if(k==='zoomAll')mapOverview();else if(B.sel){const center=mapCenter(),[x,y]=px(B.sel.q,B.sel.r);mapZoom(Math.max(1,mapZ),[x*mapZ+mapX,y*mapZ+mapY],center);mapEnsureVisible(B.sel,true);} }return;}
 if(k==='zoomIn'||k==='zoomOut'){if(!B.over&&!B.prep&&!B.board){const center=mapCenter();if(k==='zoomIn'&&B.sel){const [x,y]=px(B.sel.q,B.sel.r);mapZoom(mapZ*1.4,[x*mapZ+mapX,y*mapZ+mapY],center);}else mapZoom(mapZ*(k==='zoomIn'?1.4:1/1.4),center);}return;}
 if(B.prep){formAction(t);return;}
 if(k==='ambush'){if(canAmbushChoose())drawAmbush();return;}
 if(k==='ambushPlace'){if(canAmbushChoose()){const sh=pendingReserve('p').find(x=>x.fi===Number(t.dataset.fi)),target=B.ships[Number(t.dataset.target)],mode=t.dataset.mode;if(sh&&target&&target.side==='e'&&alive(target)&&['side','rear'].includes(mode)&&placeReserve(sh,target,mode)){pop('');B.sel=sh;B.reach=reach(sh);mapEnsureVisible(sh);info();checkEnd();}else toast('해당 위치는 이미 사용 중이에요.',1800);}return;}
 if(B.over){if(!B.result)return;if(k==='finish')finish();else prizeClick(t,k);return;}
 if(k==='rules'){if(B.lskSelect)return;pop(`<b>⚔ 해전 규칙</b><div style="font-size:13px;line-height:1.5">${RULES}</div><div class="row" style="justify-content:center"><button class="btn main" data-n="popx">닫기</button></div>`);return;}
 if(k==='commands'&&!busy&&!B.apRun&&!B.auto&&!B.lskSelect&&B.phase==='p'){
  pop(`<b>추가 전투 명령</b><div class="ncmdsheet">${B.cmdMenu.map(([label,buttons])=>`<section><b>${label}</b><div class="row">${buttons}</div></section>`).join('')}</div><button class="btn main" data-n="popx">닫기</button>`);
  const dialog=document.querySelector('.ncmdsheet')?.closest('.pcard');dialog?.setAttribute('role','dialog');dialog?.setAttribute('aria-modal','true');dialog?.setAttribute('aria-label','추가 전투 명령');dialog?.querySelector('[data-n=popx]')?.focus();return;
 }
 if(t.closest('.ncmdsheet')&&!t.dataset.why)pop('');
 if(k==='popx'){if(B.lskSelect==='list')legendCancel();else{pop('');tryLegend();}return;}
 // v0.35.14: 자동 끄기는 언제든 받음(진행 중인 한 동작만 끝나고 멈춤, 남은 자동 명령은 실행 안 함)
 if(k==='melAuto'){B.melAuto=!B.melAuto;log(B.melAuto?'🤖 1:1 자동을 켰어요. 붙으면 1대1 여부를 알아서 정하고 1대1도 자동으로 싸워요':'⏸ 1:1 자동을 껐어요. 다음 백병부터 직접 골라요');info();return;}
 if(k==='auto'&&B.auto){B.auto=false;B.autoOffT=B.turn;log('⏸ 자동 전투를 껐어요. 지금 하던 동작이 끝나면 직접 명령할 수 있어요');info();return;}
 if(k==='lsk'){if(B.lskSelect){if(B.lskSelect!=='casting')legendCancel();}else{B.lskSelect='queued';drawLegend();tryLegend();}return;}
 if(['lskup','lskdown','lskapply','lskoff'].includes(k)){if(B.lskSelect!=='list'||B.lskRun||busy)return;
  if(k==='lskapply'){setLegendOrder(true,priorityOrder(B.lskDraft));legendCancel();return;}
  if(k==='lskoff'){setLegendOrder(false,B.lskDraft);legendCancel();return;}
  const q=B.lskDraft,i=q.indexOf(t.dataset.k),j=i+(k==='lskup'?-1:1);if(i>=0&&j>=0&&j<q.length){[q[i],q[j]]=[q[j],q[i]];setLegendOrder(B.lskOrderOn===true,q);lskPop();}return;
 }
 if(k==='lskship'){if(B.lskSelect!=='list'||busy||B.apRun||B.phase!=='p')return;const a=lskShip(t.dataset.k);if(!a)return;legendSelectShip(a);lskPop();info();return;}
 if(k==='lskuse'){if(B.lskSelect!=='list'||busy||B.apRun||B.phase!=='p')return;const id=t.dataset.k,T0=LT()[id],why=lskOk(id,true);if(why||!T0||!FOC_SUP.has(id))return;if(T0.tg){pop('');B.lskSelect='target';B.aim='L:'+id;toast(`${T0.ic} ${T0.ko} — 주황 점선 적을 누르세요`);info();return;}await legendCast(id);return;}
 if(busy||B.apRun||B.auto||B.lskSelect||B.phase!=='p')return;const sh=B.sel;
 if(t.dataset.why)return toast(t.dataset.why);
 if(k==='end'){B.sel=null;B.reach=null;await enemyPhase();return;}
 if(k==='fleeAll'){if(B.auto)return;await fleeAll();return;}
 if(k==='auto'){tacPop();return;}
 if(k==='sig'){if(!t.closest('#nPop')){B.sigScroll=0;B.sigFi=B.sel?.side==='p'?B.sel.fi:null;}sigSheet();return;}
 if(k==='sigship'){B.sigFi=+t.dataset.fi;B.sigScroll=0;const box=document.querySelector('#nPop .pcard');if(box)box.scrollTop=0;sigSheet();return;}
 if(k==='sigcast'||k==='sigtarget'){await sigCommand(t,k==='sigtarget');return;}
 if(k==='skip'){skipPop();return;}
 if(!sh||sh.side!=='p'||sh.acted)return;
 if(k==='rotL'||k==='rotR'){const free=freeTurn(sh);if(!free&&sh.mp<1)return toast('이동 칸이 없어 돌 수 없어요');sh.f=(sh.f+(k==='rotR'?1:5))%6;if(free)sh.turned=1;else sh.mp--;sfx('sea_creak',.4);B.reach=reach(sh);info();return;}
 if(k==='move'){B.aim=null;B.reach=reach(sh);toast('지도에서 표시된 이동 칸을 누르세요');info();return;}
 if(k==='gun'){B.aim=B.aim==='G:fire'?null:'G:fire';if(B.aim)toast('주황 점선이 표시된 적 배를 고르세요');info();return;}
 if(k==='ammo'){const L=ammoList(sh);sh.ammo=L[(L.indexOf(sh.ammo)+1)%L.length];sfx('ui_click',.4);info();return;}
 if(k==='wpn'){const w=t.dataset.w,W=WD[w];if(!wReady(sh,w))return toast(`${W.ko}: ${wLeft(sh,w)==='✕'?'이번 해전에선 이미 썼어요':wLeft(sh,w)+'턴 뒤에 다시 쓸 수 있어요'}`);
  if(w==='dragon'){if(!dfTargets(sh).length)return toast('뱃머리 앞 2칸 안에 적이 없어요');await dragonFire(sh);done(sh);return;}
  if(W.k==='self'){await useW(sh,w);if(W.free){info();}else done(sh);return;}
  if(!wTargets(sh,w).length)return toast(`${W.ko}: 닿는 적이 없어요 (${W.r[0]===W.r[1]?W.r[0]:W.r[0]+'~'+W.r[1]}칸${W.bow?', 뱃머리 앞':''})`);
  B.aim=B.aim===w?null:w;if(B.aim)toast(`${W.ic} ${W.ko} — 주황 점선 적을 누르세요`);info();return;}
 if(k==='wait'){done(sh);return;}
 if(k==='dragon'){if(!dfReady(sh))return toast(`용머리 화염은 ${sh.dfT-B.turn}턴 뒤에 다시 쓸 수 있어요`);if(!dfTargets(sh).length)return toast('뱃머리 앞 2칸 안에 적이 없어요');await dragonFire(sh);done(sh);return;}
 if(k==='repair'){battleRepair(sh);done(sh);return;}
 if(k==='flee'){sh.gone='fled';sfx('sea_sail',.6);log(`⛵ ${sh.ko} 전장에서 빠져나감`);done(sh);checkEnd();return;}
 if(k==='board'){const es=ships('e').filter(e=>hdist(sh,e)===1).sort((a,b)=>a.crew-b.crew);if(es[0]){await grapple(sh,es[0]);done(sh);}return;}}
function skipButton(overlay){const t=document.getElementById('nSkip');if(t)t.hidden=overlay||!skipOpen()||!!B.noSkip||busy||!!B.apRun||!!B.auto;}
function pop(h){formPointerReset();skipButton(!!h);const p=document.getElementById('nPop');document.getElementById('nRules').hidden=!!h||!!B?.over;document.getElementById('nAutoOff').hidden=!B?.auto||!!B?.over;p.innerHTML=h?`<div class="npop"><div class="pcard">${h}</div></div>`:'';}
function done(sh){B.aim=null;sh.acted=true;sh.mp=0;B.reach=null;if(B.sel===sh){const nx=ships('p').find(x=>!x.acted);B.sel=nx||null;B.reach=nx?reach(nx):null;if(!B.auto)mapEnsureVisible(nx);}info();checkEnd();}
// ---------- 움직임·포격 ----------
// J 12-19 최무선: 전 함대가 제자리에서 돌아 적을 옆구리에 두고 → 동시 발사 → 원래 자세로 (tg=null이면 되돌림)
async function broadTurn(L,tg){const a0=L.map(x=>x.ang!=null?x.ang:x.f*60);const a1=L.map((x,j)=>{if(!tg)return x.f*60;const th=hexAngle(x,tg);const c=[th+90,th-90].map(v=>((v-a0[j]+540)%360)-180);return a0[j]+(Math.abs(c[0])<=Math.abs(c[1])?c[0]:c[1]);});
 const d=L.map((x,j)=>tg?a1[j]-a0[j]:((a1[j]-a0[j]+540)%360)-180);if(tg)sfx('sea_sail',.4);const n=B.fast?1:28;
 for(let i=1;i<=n;i++){const k=i/n,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;L.forEach((x,j)=>{if(alive(x))x.ang=a0[j]+d[j]*e;});await sleep(16);}
 if(!tg)L.forEach(x=>{x.ang=null;});else await sleep(B.fast?0:120);}
async function moveAlong(sh,path){busy=true;for(const [q,r,f] of path){const [x0,y0]=px(sh.q,sh.r),[x1,y1]=px(q,r);const a0=sh.f*60;let a1=f*60;let da=((a1-a0+540)%360)-180;const n=B.fast?1:10;
  for(let i=1;i<=n;i++){const k=i/n;sh.anim=[x0+(x1-x0)*k,y0+(y1-y0)*k];sh.ang=a0+da*k;await sleep(16);}sh.q=q;sh.r=r;sh.f=f;sh.anim=null;sh.ang=null;}busy=false;sfx('sea_sail',.25);}
async function movePlan(sh,step){if(freeTurn(sh)&&!step.ft)sh.turned=1;await moveAlong(sh,step.path);}
function capt(sh){return sh.side==='p'?(sh.gunSk||400):sh.gun*(sh.noCap?.75:1);}
async function fire(a,b,opt){opt=opt||{};busy=true;const [x1,y1]=px(a.q,a.r),[x2,y2]=px(b.q,b.r);const d=opt.force?Math.min(hdist(a,b),rangeOf(a)):hdist(a,b);const arc=opt.force?'side':arcOf(a,b);
 if(!opt.force&&sigAvoid(a,b)){await sleep(320);busy=false;return;}
 // 사격 방식 = 배마다 (WP). 이물 포는 2연사, 산탄은 부채꼴. 2연사 명중 +8%, 5연속 발 수 +15%·명중 −5%, 전열 = 5연속 뒤 절반 한 번 더 ★
 const grape=a.ammo==='grape',chain=a.ammo==='chain',hot=a.ammo==='hot';const wp=wpOf(a).p;const pat=opt.pat||(grape?'fan':(arc==='bow'&&!allArc(a))?'two':wp==='line'?'five':wp);
 let vol=Math.max(1,Math.round((a.guns||.5)*(arc==='bow'?.35:1)*1.2*(1+(a.relB||0))));if(pat==='five')vol=Math.round(vol*1.15);if(opt.half)vol=Math.max(1,Math.ceil(vol/2));if(opt.extra)vol=Math.max(1,Math.round(vol*opt.extra));
 let hit=.55+(a.accB||0)+capt(a)/1000*.35-.07*(d-1)+accMod(a,b)+(pat==='two'?.08:pat==='five'?-.05:0);if(b.id==='yeoldu')hit-=.15;if(!opt.force&&!opt.extra&&!B.lskRun)hit+=formMod(a,'hit',0);const sharp=!opt.half&&!opt.extra&&!opt.force&&sigOf(a,'aim');if(sharp){hit+=sharp.power;sigUse(a,sharp);}hit=Math.max(.1,Math.min(.95,hit));if(B&&B.sure)hit=1;
 if(hot&&!opt.half)a.mp=Math.max(0,(a.mp||0)-1);let hits=0;for(let i=0;i<vol;i++)if(Math.random()<hit)hits++;
 const ang=Math.atan2(y2-y1,x2-x1);const gs=gunSnd(a);
 const shots=pat==='five'?5:pat==='three'?3:pat==='two'?2:1;
 // 발사 시각(초) = 효과음 cannon_bow2·side3·volley5·grape 의 포성 자리 (ElevenLabs 12-18)
 const TT=pat==='five'?[0,.17,.34,.51,.69]:pat==='three'?[0,.15,.31]:pat==='two'?[0,.28]:[0];
 sfx(pat==='five'?'cannon_volley5':pat==='three'?'cannon_side3':pat==='two'?'cannon_bow2':'cannon_grape',.9);if(chain)setTimeout(()=>sfx2('wpn_chain','cannon_whistle'),120);if(hot)sfx2('wpn_hot','cannon_burn');
 const px2=-Math.sin(ang),py2=Math.cos(ang);// 뱃전 따라 늘어선 포문
 const nHit=Math.ceil(shots*hits/vol),encounter=B,flight=B.fast?5:380,whistleAt=B.fast?1:grape?90:180;
 setTimeout(()=>{if(B===encounter&&!B.over)sfx('cannon_whistle',.24);},whistleAt);
 addFloat(x1,y1-hs*.55,(pat==='fan'?'💥 산탄!':opt.half?'🎇 전열 두 번째 일제 사격':pat==='five'?'💥×5 일제 사격':pat==='three'?'💥×3 연사':'💥×2 연사')+(chain?' ⛓':hot?' 🔴':''),'#ffe08a');
 for(let i=0;i<shots;i++){const sp=shots>1?(i/(shots-1)-.5):0,mx=x1+Math.cos(ang)*hs*.45+px2*sp*hs*.7,my=y1+Math.sin(ang)*hs*.45+py2*sp*hs*.7;
  addFx({i:0,x:mx,y:my,sz:hs*(pat==='fan'?1.3:.9),rot:ang,dur:260,add:true});addFx({i:1,x:mx,y:my,sz:hs*(pat==='fan'?1.4:.9),dur:900,grow:true});
  if(pat==='fan'){for(let k=0;k<9;k++){const sa=ang+(k/8-.5)*.55,L=Math.hypot(x2-x1,y2-y1)*rnd(.85,1.12);addFx({i:9,x:mx,y:my,x2:x1+Math.cos(sa)*L,y2:y1+Math.sin(sa)*L,sz:hs*.28,rot:sa,dur:330+k*12,fade:false,arc:hs*.15});}
  }
  else{const ofx=rnd(-hs*.25,hs*.25)+px2*sp*hs*.5,ofy=rnd(-hs*.25,hs*.25)+py2*sp*hs*.5;addFx({i:2,w:chain?4:undefined,wk:chain?1.8:1,x:mx,y:my,x2:x2+ofx,y2:y2+ofy,sz:hs*.45,rot:ang,dur:380,fade:false,arc:hs*.4});
   setTimeout(()=>{if(B===encounter&&!B.over)volleyImpact(b,x2,y2,ofx,ofy,i<nHit,i===0||i===nHit);},flight);}
  if(i<shots-1)await sleep((TT[i+1]-TT[i])*1000);}
 await sleep(380);
 if(B!==encounter||B.over)return;
 let hd=0,cd=0;for(let i=0;i<hits;i++){hd+=grape?rnd(1,3):rnd(5,10);cd+=grape?rnd(2,4):rnd(0,1.4);}hd=Math.round(hd*shellMul(a)*(trOf(b).armor||1)*(chain?.5:1)*(b.shieldT>=B.turn&&B.phase!==b.side?.65:1)*(opt.mul||1)*atkM(a)*(b.side==='p'&&B.ironT>=B.turn?.4:1));cd=Math.round(cd*shellMul(a)*(trOf(b).crewArm||1)*(opt.mul||1)*atkM(a));
 if(pat==='fan'){for(let k=0;k<7;k++){const ofx=rnd(-hs*.6,hs*.6),ofy=rnd(-hs*.6,hs*.6);addFx({i:k<Math.ceil(7*hits/Math.max(1,vol))?6:4,x:x2+ofx,y:y2+ofy,sz:hs*.5,dur:500,grow:true});}
  if(hits){hullImpact(b,.76);shakeImpact(b);}else impactFoley('impact_water','cannon_splash',.82);
 }
 if(!opt.force&&!opt.extra&&!B.lskRun){hd=Math.round(hd*formMod(a,'shot')*formMod(b,'armor'));cd=Math.round(cd*formMod(b,'crew'));}
 const ward=!opt.force&&a.side==='e'&&(hd||cd)&&sigOf(b,'armor');if(ward){hd=Math.round(hd*(1-ward.power));cd=Math.round(cd*(1-ward.power));sigUse(b,ward);}
 cd=sigCrewLoss(a,b,cd,opt);
 const hp0=b.hp,crew0=b.crew;b.hp=Math.max(0,b.hp-hd);b.crew=Math.max(0,b.crew-cd);if(!opt.force&&!opt.extra)fcDamage(a,b,hp0-b.hp,crew0-b.crew,true);if(hits&&!grape&&Math.random()<(.12+(pat==='five'?.05:0))*(hot?2:1)*hits/vol)burn(b,2);if(hits&&chain){b.chainT=a.side==='p'?B.turn:B.turn+1;}
 addFloat(x2,y2-hs*.3,hits?`-${hd}${cd?` 👥-${cd}`:''}`:'빗나감',hits?'#ffb0a0':'#cfe6ff');
 log(`${a.side==='p'?'🔵':'🔴'} ${a.ko} ${arc==='bow'?'이물 포':'옆구리 포'}${chain?' 쇠사슬탄':hot?' 달군 철환':''} ${vol}발 → ${hits}발 맞음${hits?` (내구 −${hd}${cd?`, 선원 −${cd}`:''})`:''}`);
 if(a.side==='p'){B.st.shots+=vol;B.st.hits+=hits;}
 // v0.35.18 J 12-20: 포격으로 선원이 1명 이상에서 0명이 되면 선체가 남아도 바로 침몰(같은 sink 경로 · 나포 후보 아님). 백병전 등 다른 원인의 0명은 그대로
 await sleep(500);if(!b.gone&&(b.hp<=0||(crew0>0&&b.crew<=0))){if(b.hp>0)log(`☠ ${b.ko} 선원이 포격에 모두 쓰러져 배가 가라앉아요`);await sink(b);}busy=false;
 if(!B?.over&&!opt.force&&!opt.extra&&!opt.half&&alive(b)&&alive(a)){
  if(wp==='line'&&!grape&&arc!=='bow'){await sleep(250);await fire(a,b,{half:1,pat:'five'});}
  else{const extra=a.guns>0&&sigOf(a,'volley');if(extra){sigUse(a,extra);await sleep(250);await fire(a,b,{extra:extra.power,pat:'two'});}}
 }}
function impactFoley(key,fallback,gain){sfx(J().sfxHas?.(key)?key:fallback,gain);}
let oakHit=0;
function hullImpact(b,gain){
 const material=wpOf(b).t,metal=material==='iron'||material==='plated'||b.side==='p'&&B.ironT>=B.turn;
 impactFoley(metal?'impact_iron':(++oakHit%2?'impact_oak1':'impact_oak2'),'cannon_hit',gain);
}
function shakeImpact(b){const seq=(b.soundShake||0)+1;b.soundShake=seq;b.shake=1;setTimeout(()=>{if(b.soundShake===seq)b.shake=0;},190);}
function volleyImpact(b,x,y,ox,oy,hit,lead){
 if(hit){addFx({i:6,x:x+ox,y:y+oy,sz:hs*.9,dur:600,grow:true});hullImpact(b,lead?.87:.36);shakeImpact(b);}
 else{addFx({i:4,x:x+ox*1.6,y:y+oy*1.6,sz:hs*.8,dur:650,grow:true});impactFoley('impact_water','cannon_splash',lead?.84:.33);}
}
async function sink(b){b.gone='sunk';b.sinkT=performance.now();const [x,y]=px(b.q,b.r);addFx({i:10,x,y,sz:hs*1.4,dur:1400,grow:true});addFx({i:4,x,y,sz:hs*1.5,dur:1200,grow:true});sfx('cannon_mast',.8);log(`💥 ${b.ko} 가라앉음!`);if(b.side==='e')B.st.sunk++;await sleep(900);checkEnd();}
// ---------- 용머리 화염 (거북선·열두 척 전용) ★ 앞 2칸 부채꼴, 3턴에 한 번, 맞은 배에는 반드시 불이 붙음 ----------
const isDragon=sh=>sh&&(sh.id==='geobukseon'||sh.id==='yeoldu');
function dfTargets(a){return ships(a.side==='p'?'e':'p').filter(b=>{const d=hdist(a,b);if(d<1||d>2)return false;const ang=hexAngle(a,b);return Math.abs(((ang-a.f*60)%360+540)%360-180)<=50;});}
const dfReady=a=>isDragon(a)&&B.turn>=(a.dfT||0);
async function dragonFire(a){const tg=dfTargets(a);if(!tg.length)return false;busy=true;a.dfT=B.turn+3;const [x,y]=px(a.q,a.r);const ang=visualHeading(a.f*60);
 B.df={x:x+Math.cos(ang)*hs*.45,y:y+Math.sin(ang)*hs*.45,ang,t0:performance.now()};sfx('naval_dragonfire',.9);log(`🐉 ${a.ko} 용머리에서 불길을 뿜어요!`);
 await sleep(520);const big=a.id==='yeoldu'?1.3:1;
 for(const b of tg){const hd=2*Math.round(rnd(4,8)*big),cd=2*Math.round((b.crew*rnd(.12,.18)+rnd(3,6))*big);const hp0=b.hp,crew0=b.crew;b.hp=Math.max(0,b.hp-hd);b.crew=Math.max(0,b.crew-cd);fcDamage(a,b,hp0-b.hp,crew0-b.crew);b.fire=Math.max(b.fire||0,2);
  b.shake=1;setTimeout(()=>b.shake=0,300);const [bx,by]=px(b.q,b.r);addFloat(bx,by-hs*.3,`-${hp0-b.hp} 👥-${crew0-b.crew} 🔥`,'#ffb070');log(`🔥 ${b.ko} 내구 −${hp0-b.hp}, 선원 −${crew0-b.crew}, 불붙음!`);}
 if(a.side==='p')B.st.df=(B.st.df||0)+1;await sleep(600);B.df=null;for(const b of tg)if(b.hp<=0)await sink(b);busy=false;return true;}
function drawDF(t){const d=B.df;if(!d)return;const im=img(`${A0}fx/jv_fx_dragonfire.webp`);const fr=Math.min(7,Math.floor((t-d.t0)/140));const L=hs*3.3;cx.save();cx.translate(d.x,d.y);cx.rotate(d.ang);
 if(im.ok)cx.drawImage(im,fr*192,0,192,192,-L*.04,-L/2,L,L);else{cx.globalAlpha=Math.max(0,1-fr/8);cx.fillStyle='#ff8a30';cx.beginPath();cx.moveTo(0,0);cx.lineTo(L,-L*.25);cx.lineTo(L,L*.25);cx.fill();}cx.restore();}
// ---------- 배마다 다른 무기 (J 12-18, 설계안 v0.1) ★ 수치는 첫 값 ----------
const WP={hyeopseon:{p:'two',w:['arrow','row'],t:'nimble'},jounseon:{p:'two',w:['smoke'],t:'cargo'},byeongseon:{p:'two',w:['arrow','raid'],t:'jmarine'},maengseon:{p:'three',w:['hwacha'],t:'jmarine'},
 panokseon:{p:'five',w:['hwacha','mortar'],t:'tall'},geobukseon:{p:'five',w:['dragon','ram'],t:'iron'},shachuan:{p:'two',w:['smoke'],t:'flat'},fuchuan:{p:'three',w:['xbow'],t:'highside'},
 guangchuan:{p:'three',w:['xbow','arrow'],t:'canton'},baochuan:{p:'five',w:['xbow','flag'],t:'huge'},kobaya:{p:'two',w:['horoku','row'],t:'nimble'},sekibune:{p:'two',w:['horoku','raid'],t:'wako'},
 atakebune:{p:'five',w:['horoku','shield'],t:'plated'},shuinsen:{p:'three',w:['smoke'],t:'mixsail'},prau:{p:'two',w:['arrow','spin'],t:'nimble'},jong:{p:'three',w:['xbow'],t:'thick'},
 korakora:{p:'two',w:['ram','row'],t:'manyoars'},dhow:{p:'two',w:['naphtha','wind'],t:'lateen'},sambuk:{p:'two',w:['smoke'],t:'lateen'},cog:{p:'two',w:['cxbow'],t:'castle'},
 galley:{p:'two',w:['ram','push'],t:'oarship'},caravel:{p:'two',w:['chain','wind'],t:'lateen'},carrack:{p:'three',w:['cxbow','shield'],t:'castle'},pinnace:{p:'two',w:['chain','spin'],t:'nimble'},
 galleon:{p:'five',w:['chain','mortar'],t:'thick'},galleass:{p:'five',w:['ram','row'],t:'oarship'},fluyt:{p:'two',w:['smoke'],t:'cargo'},indiaman:{p:'five',w:['chain','hot'],t:'armedmer'},
 frigate:{p:'five',w:['chain','wind'],t:'fastsail'},shipofline:{p:'line',w:['hot','mortar'],t:'tier3'},cheolli:{p:'three',w:['smoke','wind'],t:'far'},yeoldu:{p:'line',w:['dragon','hwacha','flag'],t:'crane'}};
const PATK={two:'💥×2 2연사',three:'💥×3 3연사',five:'💥×5 5연속 일제 사격',line:'🎇 전열 일제 사격'};
// 고유 특성: dodge 적 명중 −, armor 받는 피해 ×, crewArm 선원 피해 ×, mel 백병 ×, hookDef 갈고리 막기, hookAtk 갈고리 걸기, mp 이동 +, noHead 맞바람 손해 없음, oars 바람 무시, freeTurn 공짜 돌기, acc 명중 +, rng 사거리 +, fleetAcc 우리 배 모두 명중 +, fireShort 불 1턴 짧게
const TR={nimble:{ko:'작고 날쌤',d:'적 명중 −15%',dodge:.15},cargo:{ko:'짐배',d:'선원 피해 −15%',crewArm:.85},jmarine:{ko:'조선 수군',d:'백병 +10%',mel:1.1},tall:{ko:'높은 판옥',d:'적 갈고리 −30%',hookDef:.3},
 iron:{ko:'철갑 등',d:'갈고리 안 걸림 · 받는 피해 −20%',hookImm:1,armor:.8},flat:{ko:'바닥 평평',d:'한 번 공짜로 돎',freeTurn:1},highside:{ko:'높은 뱃전',d:'적 갈고리 −15%',hookDef:.15},canton:{ko:'광동 수군',d:'명중 +5%',acc:.05},
 huge:{ko:'거대한 배',d:'불이 1턴 짧게 탐',fireShort:1},wako:{ko:'왜구 기습',d:'갈고리 +25%',hookAtk:.25},plated:{ko:'철판 덮개',d:'받는 피해 −10% · 백병 +20%',armor:.9,mel:1.2},mixsail:{ko:'섞은 돛',d:'맞바람 손해 없음',noHead:1},
 thick:{ko:'두꺼운 판',d:'받는 피해 −10%',armor:.9},manyoars:{ko:'노꾼 많음',d:'이동 +1',mp:1},lateen:{ko:'세모 돛',d:'맞바람 손해 없음',noHead:1},castle:{ko:'높은 성루',d:'적 갈고리 −15%',hookDef:.15},
 oarship:{ko:'노 배',d:'바람 상관없이 이동',oars:1},armedmer:{ko:'무장 상선',d:'적 갈고리 −15% · 받는 피해 −5%',hookDef:.15,armor:.95},fastsail:{ko:'빠른 돛',d:'이동 +1',mp:1},tier3:{ko:'3층 포갑판',d:'사거리 +1',rng:1},
 far:{ko:'멀리 가는 배',d:'이동 +1',mp:1},crane:{ko:'학익진',d:'우리 배 모두 명중 +10% · 받는 피해 −20%',fleetAcc:.1,armor:.8}};
// 무기: k tgt(적 고르기)/self(제자리)/ammo(탄) · cd 다시 쓰기 턴 · r [최소,최대] 칸 · free = 행동을 쓰지 않음
const WD={ram:{ic:'🐏',ko:'충각 돌격',k:'tgt',cd:3,r:[1,2],bow:1,d:'앞쪽 2칸 안 적을 들이받음. 내구 20~35 · 선원 3~6 · 적 이동 −1 · 우리 내구 −5. 2칸 달려가면 ×1.3'},
 row:{ic:'🌊',ko:'노 젓기 돌진',k:'self',cd:3,free:1,d:'이번 턴 이동 +3, 다음 턴 이동 −1'},
 raid:{ic:'⚔',ko:'뱃전 기습',k:'tgt',cd:4,r:[1,1],d:'갈고리 없이 바로 백병전. 적 선원 약 5%를 먼저 쓰러뜨림(우리 선원이 더 많을 때)'},
 push:{ic:'🪨',ko:'밀어내기',k:'tgt',cd:2,r:[1,1],d:'붙은 적을 한 칸 밀어냄. 막히면 내구 −15'},
 hwacha:{ic:'🚀',ko:'신기전 화차',k:'tgt',cd:4,r:[1,3],d:'3칸 안 한 곳과 둘레 적 모두 선원 6~12 · 불 30%'},
 mortar:{ic:'💣',ko:'박격포',k:'tgt',cd:3,r:[2,4],d:'2~4칸 방향 상관없이. 명중 45% · 내구 18~28 · 불 25%'},
 arrow:{ic:'🏹',ko:'불화살',k:'tgt',cd:2,r:[1,2],d:'2칸. 내구 2~5 · 불 60%(2턴)'},
 horoku:{ic:'🏺',ko:'호로쿠 불단지',k:'tgt',cd:2,r:[1,1],d:'붙은 적에게. 선원 8~14 · 불 50%'},
 naphtha:{ic:'🏺',ko:'나프타 불단지',k:'tgt',cd:2,r:[1,1],d:'붙은 적에게. 선원 8~14 · 불 50%(3턴)'},
 dragon:{ic:'🐉',ko:'용머리 화염',k:'dragon',cd:3,d:'앞쪽 2칸 부채꼴 · 맞은 배에 반드시 불이 붙어요'},
 xbow:{ic:'🎯',ko:'쇠뇌 연발',k:'tgt',cd:2,r:[1,3],d:'3칸. 선원 4~8 · 같은 줄 뒤 배도 절반'},
 cxbow:{ic:'🎯',ko:'성루 석궁',k:'tgt',cd:2,r:[1,3],d:'3칸. 선원 4~8 · 같은 줄 뒤 배도 절반'},
 chain:{ic:'⛓',ko:'쇠사슬탄',k:'ammo',d:'내구 피해 절반 · 적 다음 이동 −2'},
 hot:{ic:'🔴',ko:'달군 철환',k:'ammo',d:'불 날 확률 ×2 · 이번 턴 이동 −1'},
 smoke:{ic:'🌫',ko:'연막',k:'self',cd:4,free:1,d:'2턴 동안 이 배를 노리는 적 명중 −40%'},
 shield:{ic:'🛡',ko:'방패 세우기',k:'self',cd:3,d:'적 차례 동안 받는 피해 −35% (행동 끝)'},
 flag:{ic:'🚩',ko:'깃발 신호',k:'self',cd:5,free:1,d:'2턴 동안 우리 배 모두 명중 +10%'},
 spin:{ic:'🪝',ko:'닻 내려 급회전',k:'self',cd:2,free:1,d:'제자리에서 뒤로 확 돎(이동 칸 안 씀)'},
 wind:{ic:'⛵',ko:'바람 잡기',k:'self',cd:3,free:1,d:'이번 턴 이동 +2(맞바람이면 +1)'},
 mend:{ic:'🔨',ko:'응급 수리',k:'self',cd:99,d:'한 판에 1번. 내구를 20% 되찾고 불을 끔 (행동 끝)'},
 fship:{ic:'🔥',ko:'화공선',k:'tgt',cd:99,r:[1,3],d:'한 판에 1번. 불배를 띄워 다음 턴에 그 둘레 배 모두 내구 −25 · 불(우리 배도 맞을 수 있음)'}};
const wpOf=sh=>WP[sh.id]||{p:'three',w:[],t:null};
const trOf=sh=>TR[wpOf(sh).t]||{};
function wList(sh){const w=wpOf(sh).w.filter(k=>WD[k].k!=='ammo');const ro=sh.s&&sh.s.role;if((ro==='군'||ro==='균')&&!w.includes('mend'))w.push('mend');/* J 12-19: 화공선(물길에 불배가 남음) → 응급 수리 */return w;}
function ammoList(sh){return ['ball','grape',...wpOf(sh).w.filter(k=>WD[k].k==='ammo')];}
const AMK={ball:'⚫ 철환',grape:'💥 산탄',chain:'⛓ 쇠사슬탄',hot:'🔴 달군 철환'};
function wReady(sh,k){if(k==='dragon')return dfReady(sh);if(k==='fship'||k==='mend')return !(sh.cd&&sh.cd[k]);return !(sh.cd&&sh.cd[k]>B.turn);}
function wLeft(sh,k){if(k==='dragon')return Math.max(0,(sh.dfT||0)-B.turn);if(k==='fship'||k==='mend')return sh.cd&&sh.cd[k]?'✕':0;return Math.max(0,((sh.cd&&sh.cd[k])||0)-B.turn);}
function useCd(sh,k){sh.cd=sh.cd||{};sh.cd[k]=(k==='fship'||k==='mend')?1:B.turn+WD[k].cd;}
function inBow(a,b){const ang=hexAngle(a,b);return Math.abs(((ang-a.f*60)%360+540)%360-180)<=50;}
function wTargets(a,k){const W=WD[k];if(!W||W.k!=='tgt')return [];const foes=ships(a.side==='p'?'e':'p');return foes.filter(b=>{const d=hdist(a,b);if(d<W.r[0]||d>W.r[1])return false;if(W.bow&&!inBow(a,b))return false;if(k==='raid'&&!(a.crew>b.crew))return false;if(k==='ram'&&d===2&&!rampath(a,b))return false;return true;});}
function rampath(a,b){return nbrs(b.q,b.r).find(([q,r])=>hdist(a,{q,r})===1&&navigable(q,r)&&!shipAt(q,r))||null;}
function nbrs(q,r){return DIRS.map(([dq,dr])=>[q+dq,r+dr]);}
// 명중·피해 보정
function accMod(a,b){let m=0;const ta=trOf(a),tb=trOf(b);m+=(ta.acc||0)-(tb.dodge||0);if(b.smokeT>=B.turn)m-=.4;if(B.flagT&&B.flagT[a.side]>=B.turn)m+=.1;if(ships(a.side).some(x=>trOf(x).fleetAcc))m+=.1;if(a.side==='e'&&B.dreadT>=B.turn)m-=.2;return m;}
function soft(a){return a.side==='e'&&J().prot&&J().prot()?.7:1;}
function hurt(a,b,hd,cd,tag){const tb=trOf(b);let ar=(tb.armor||1)*(b.shieldT>=B.turn&&b.shieldT!==undefined&&B.phase!==b.side?.65:1)*soft(a);hd=Math.round(hd*ar*atkM(a));cd=Math.round(cd*(tb.crewArm||1)*soft(a)*atkM(a));
 const hp0=b.hp,crew0=b.crew;b.hp=Math.max(0,b.hp-hd);b.crew=Math.max(0,b.crew-cd);fcDamage(a,b,hp0-b.hp,crew0-b.crew);if(hd||cd){b.shake=1;setTimeout(()=>b.shake=0,260);}const [x,y]=px(b.q,b.r);addFloat(x,y-hs*.3,`${hd?'-'+hd:''}${cd?` 👥-${cd}`:''}${tag||''}`||'0','#ffb070');return [hd,cd];}
function burn(b,n){n=n||2;if(trOf(b).fireShort)n=Math.max(1,n-1);b.fire=Math.max(b.fire||0,n);}
function proj(a,b,fi,sz,dur,arc,w){const [x1,y1]=px(a.q,a.r),[x2,y2]=px(b.q,b.r);const ang=Math.atan2(y2-y1,x2-x1);addFx({i:fi,w,wk:w!=null?1.7:1,x:x1,y:y1,x2,y2,sz:hs*sz,rot:ang,dur,fade:false,arc:hs*(arc||.2)});}
const EMW={'💥':5,'🔥':7};function emo(x,y,s,sz,dur){fxE.push({x,y,s,w:EMW[s],sz:hs*(sz||.8),t0:performance.now(),dur:dur||700});}
const fxE=[];function drawEmo(t){for(let i=fxE.length-1;i>=0;i--){const f=fxE[i];const k=(t-f.t0)/f.dur;if(k>1){fxE.splice(i,1);continue;}if(f.w!=null&&wfxDraw(f.w,f.x,f.y-k*hs*.2,f.sz*1.5*(1+k*.4),0,Math.max(0,1-k*k)))continue;cx.save();cx.globalAlpha=Math.max(0,1-k*k);cx.font=`${Math.round(f.sz*(1+k*.4))}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(f.s,f.x,f.y-k*hs*.2);cx.restore();}
 if(B.fships)for(const f of B.fships){const [x1,y1]=px(f.q0,f.r0),[x2,y2]=px(f.tq,f.tr);const k=.55+.08*Math.sin(t/200);if(!wfxDraw(8,x1+(x2-x1)*k,y1+(y2-y1)*k-hs*.1,hs*1.2,Math.atan2(y2-y1,x2-x1),1)){cx.save();cx.font=`${Math.round(hs*.7)}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('🔥',x1+(x2-x1)*k,y1+(y2-y1)*k-hs*.1);cx.restore();}}}
const wlog=(a,s)=>log(`${a.side==='p'?'🔵':'🔴'} ${a.ko} ${s}`);
async function useW(a,k,b){busy=true;const W=WD[k];const [ax,ay]=px(a.q,a.r);try{
 if(k==='dragon'){await dragonFire(a);return;}
 useCd(a,k);
 if(k==='row'){a.mp+=3;a.tiredT=B.turn+1;emo(ax,ay,'🌊',1);sfx2('wpn_row','sea_sail');wlog(a,'노 젓기 돌진! 이동 +3');B.reach=a.side==='p'?reach(a):null;return;}
 if(k==='wind'){const rel=((a.f-B.wind)%6+6)%6;const add=rel===0?2:1;a.mp+=add;emo(ax,ay,'⛵',1);sfx2('wpn_wind','sea_sail');wlog(a,`바람 잡기! 이동 +${add}`);B.reach=a.side==='p'?reach(a):null;return;}
 if(k==='spin'){a.f=(a.f+3)%6;emo(ax,ay,'⚓',1);sfx2('wpn_spin','sea_anchor');wlog(a,'닻 내려 급회전!');B.reach=a.side==='p'?reach(a):null;return;}
 if(k==='smoke'){a.smokeT=B.turn+1;for(let i=0;i<4;i++)addFx({i:1,w:6,x:ax+rnd(-hs*.4,hs*.4),y:ay+rnd(-hs*.4,hs*.4),sz:hs*1.3,dur:1400,grow:true});sfx2('wpn_smoke','cannon_fuse');wlog(a,'연막을 피움 (2턴 동안 적 명중 −40%)');return;}
 if(k==='flag'){B.flagT=B.flagT||{};B.flagT[a.side]=B.turn+1;emo(ax,ay-hs*.3,'🚩',1.1,1200);sfx2('wpn_flag','town_courtdrum');wlog(a,'깃발 신호! 2턴 동안 우리 배 모두 명중 +10%');return;}
 if(k==='mend'){const h=Math.round(a.hpMax*.2);a.hp=Math.min(a.hpMax,a.hp+h);const f=a.fire;a.fire=0;emo(ax,ay,'🔨',1.1,1200);addFloat(ax,ay,'+'+h,'#8fe08f');sfx2('wpn_shield','port_crate');wlog(a,`응급 수리! 내구 +${h}${f?' · 불을 껐어요':''}`);return;}
 if(k==='shield'){a.shieldT=B.turn+(a.side==='p'?0:1);emo(ax,ay,'🛡',1.1,1200);sfx2('wpn_shield','port_crate');wlog(a,'방패를 세움 (적 차례 동안 피해 −35%)');return;}
 if(!b)return;if(['mortar','arrow','horoku','naphtha','xbow','cxbow'].includes(k)&&sigAvoid(a,b)){await sleep(300);return;}const [bx,by]=px(b.q,b.r);
 if(k==='ram'){let far=hdist(a,b)===2;if(far){const st=rampath(a,b);if(st){const f=DIRS.findIndex(([dq,dr])=>a.q+dq===st[0]&&a.r+dr===st[1]);await moveAlong(a,[[st[0],st[1],f<0?a.f:f]]);busy=true;}else far=false;}
  a.mp=0;const [x1,y1]=px(a.q,a.r);for(let i=0;i<8;i++){a.anim=[x1+(bx-x1)*.35*Math.sin(i/7*Math.PI),y1+(by-y1)*.35*Math.sin(i/7*Math.PI)];await sleep(28);}a.anim=null;
  sfx2('wpn_ram','cannon_hit');sfx('sea_creak',.7);addFx({i:6,x:(x1+bx)/2,y:(y1+by)/2,sz:hs*1.1,dur:600,grow:true});emo((x1+bx)/2,(y1+by)/2,'💥',1.2);
  const m=far?1.3:1;const [hd,cd]=hurt(a,b,rnd(20,35)*m,rnd(3,6)*m,' 🐏');b.slowT=a.side==='p'?B.turn:B.turn+1;hurt(b,a,5,0);wlog(a,`충각 돌격! ${b.ko} 내구 −${hd}${far?' (달려든 힘 ×1.3)':''}`);}
 else if(k==='raid'){sfx2('wpn_raid','melee_cry');const kk=boardLoss(b.crew*.1,b.crew-1);b.crew-=kk;emo(bx,by,'⚔',1.1);wlog(a,`뱃전 기습! 적 선원 ${kk}명이 먼저 쓰러짐`);await sleep(400);busy=false;await board(a,b,a.side!=='p');return;}
 else if(k==='push'){const dq=b.q-a.q,dr=b.r-a.r;const nq=b.q+dq,nr=b.r+dr;sfx2('wpn_push','sea_creak');if(hdist(a,{q:nq,r:nr})===2&&navigable(nq,nr)&&!shipAt(nq,nr)){const f=b.f;await moveAlong(b,[[nq,nr,f]]);busy=true;wlog(a,`${b.ko}를 밀어냄`);}else{const [hd]=hurt(a,b,15,0,' 🪨');wlog(a,`${b.ko}를 들이밀어 부딪힘! 내구 −${hd}`);}b.slowT=a.side==='p'?B.turn:B.turn+1;}
 else if(k==='hwacha'){sfx('naval_dragonfire',.9);for(let i=0;i<12;i++){const ox=rnd(-hs*.6,hs*.6),oy=rnd(-hs*.6,hs*.6);const [x1,y1]=[ax,ay];addFx({i:9,w:0,wk:2,x:x1,y:y1,x2:bx+ox,y2:by+oy,sz:hs*.3,rot:Math.atan2(by+oy-y1,bx+ox-x1),dur:420+i*25,fade:false,arc:hs*.5});}await sleep(560);
  const tg=ships(b.side).filter(x=>hdist(x,b)<=1);let tot=0;for(const x of tg){const [,cd]=hurt(a,x,0,rnd(6,12),'');tot+=cd;if(Math.random()<.3){burn(x,2);emo(...px(x.q,x.r),'🔥',.9);}addFx({i:6,x:px(x.q,x.r)[0],y:px(x.q,x.r)[1],sz:hs*.8,dur:500,grow:true});}wlog(a,`신기전 화차! 로켓이 ${tg.length}척에 쏟아짐 (선원 −${tot})`);}
 else if(k==='mortar'){sfx2('wpn_mortar','cannon_broadside');proj(a,b,2,.5,700,1.6);await sleep(720);const hit=(B&&B.sure)||Math.random()<.45+accMod(a,b)*.5;
  if(hit){hullImpact(b,.9);addFx({i:10,x:bx,y:by,sz:hs*1.2,dur:900,grow:true});const [hd]=hurt(a,b,rnd(18,28),rnd(0,2),'');let f='';if(Math.random()<.25){burn(b,2);f=', 불붙음';}wlog(a,`${a.s.role&&/판옥|맹|병|거북|열두/.test(a.ko)?'완구':'박격포'} 명중! ${b.ko} 내구 −${hd}${f}`);}
  else{addFx({i:4,x:bx+rnd(-hs,hs)*.6,y:by+rnd(-hs,hs)*.6,sz:hs,dur:700,grow:true});impactFoley('impact_water','cannon_splash',.76);wlog(a,'박격포가 빗나감');}}
 else if(k==='arrow'){sfx2('wpn_arrows','town_bow');for(let i=0;i<6;i++)proj(a,b,9,.25,360+i*30,.3,1);await sleep(450);const [hd]=hurt(a,b,rnd(2,5),rnd(0,2),'');let f='';if(Math.random()<.6+accMod(a,b)){burn(b,2);f=' 🔥 불붙음!';sfx2('wpn_firearrow_hit','cannon_burn');}wlog(a,`불화살! 내구 −${hd}${f}`);}
 else if(k==='horoku'||k==='naphtha'){sfx2('wpn_pot','cannon_fuse');proj(a,b,9,.5,380,.8,3);await sleep(420);addFx({i:10,w:7,wk:1.3,x:bx,y:by,sz:hs*.9,dur:700,grow:true});emo(bx,by,'🔥',1);const [,cd]=hurt(a,b,rnd(1,3),rnd(8,14),'');let f='';if(Math.random()<.5){burn(b,k==='naphtha'?3:2);f=' 🔥';}wlog(a,`${WD[k].ko}! 선원 −${cd}${f}`);}
 else if(k==='xbow'||k==='cxbow'){sfx2('wpn_xbow','town_bow');for(let i=0;i<5;i++){proj(a,b,9,.22,300+i*40,.05,2);}await sleep(420);const [,cd]=hurt(a,b,0,rnd(4,8),' 🎯');let s=`${WD[k].ko}! 선원 −${cd}`;
  const dq=b.q-a.q,dr=b.r-a.r,dd=hdist(a,b);const st=[Math.round(dq/dd),Math.round(dr/dd)];const c=shipAt(b.q+st[0],b.r+st[1]);if(c&&c.side===b.side){const [,c2]=hurt(a,c,0,Math.round(rnd(4,8)/2),' 🎯');s+=` · 뒤의 ${c.ko}도 −${c2}`;}wlog(a,s);}
 else if(k==='fship'){B.fships=B.fships||[];B.fships.push({side:a.side,q0:a.q,r0:a.r,tq:b.q,tr:b.r,tg:b,t:B.turn+1});sfx2('wpn_fireship','cannon_burn');wlog(a,`🔥 화공선을 ${b.ko} 쪽으로 띄움! 다음 턴에 터져요`);}
 if(a.side==='p')B.st.wpn=(B.st.wpn||0)+1;await sleep(350);for(const x of B.ships)if(alive(x)&&x.hp<=0)await sink(x);if(alive(a)&&a.hp<=0)await sink(a);
 }finally{busy=false;}}
async function fshipTick(){if(!B.fships||!B.fships.length)return;const now=B.fships.filter(f=>f.t<=B.turn);B.fships=B.fships.filter(f=>f.t>B.turn);for(const f of now){const c=f.tg&&alive(f.tg)?f.tg:{q:f.tq,r:f.tr};const [x,y]=px(c.q,c.r);
  sfx2('wpn_fireship_blast','cannon_mast');addFx({i:10,w:9,x,y,sz:hs*2,dur:1100,grow:true});emo(x,y,'🔥',1.6,1100);const hitL=B.ships.filter(s=>alive(s)&&hdist(s,c)<=1);for(const s of hitL){hurt({side:f.side},s,25,rnd(2,5),'');burn(s,2);}log(`💥 화공선이 터짐! ${hitL.map(s=>s.ko).join('·')||'아무도 안 맞음'}`);await sleep(700);for(const s of hitL)if(s.hp<=0)await sink(s);}}
function sfx2(a,b){const S2=window.JV&&JV.sfxHas;if(S2&&S2(a))sfx(a,.8);else sfx(b,.7);}
// 적·자동: 특수 무기 고르기 (true = 행동 씀)
async function aiW(e,stage){const foes=ships(e.side==='e'?'p':'e');if(!foes.length)return false;const L=wList(e).filter(k=>!(e.side==='p'&&e.tac&&e.tac.length&&(WD[k].k==='tgt'||k==='dragon')));
 for(const k of L){if(!wReady(e,k))continue;const W=WD[k];
  if(k==='dragon'){if(dfTargets(e).length){await dragonFire(e);return true;}continue;}
  if(W.k==='self'){if(k==='smoke'&&e.hp<e.hpMax*.5&&foes.some(p=>canFire(p,e))){await useW(e,k);continue;}
   if(k==='mend'&&(e.hp<e.hpMax*.45||(e.fire&&e.hp<e.hpMax*.7))){await useW(e,k);return true;}
   if(k==='shield'&&e.hp<e.hpMax*.6&&foes.some(p=>canFire(p,e))&&stage==='post'&&!foes.some(p=>canFire(e,p))){await useW(e,k);return true;}
   if(k==='flag'&&ships(e.side).length>=2&&foes.some(p=>hdist(p,e)<=4)){await useW(e,k);continue;}
   if((k==='row'||k==='wind')&&stage==='pre'&&Math.min(...foes.map(p=>hdist(p,e)))>3){await useW(e,k);continue;}
   if(k==='spin'&&stage==='post'&&!foes.some(p=>canFire(e,p))&&foes.some(p=>hdist(p,e)<=3)){await useW(e,k);continue;}continue;}
  const tg=wTargets(e,k).sort((a,b)=>a.hp-b.hp);if(!tg.length)continue;
  if(k==='fship'&&(e.side==='p'||Math.random()<.5)&&!tg.some(t=>ships(e.side).some(m=>m!==e&&hdist(m,t)<=1))){await useW(e,k,tg[0]);return true;}if(k==='fship')continue;
  if(k==='raid'&&!(powerOf(e)>powerOf(tg[0])*1.1))continue;
  if(k==='push'&&Math.random()<.6)continue;
  const can=foes.some(p=>canFire(e,p));if(can&&Math.random()<.35&&k!=='ram'&&k!=='hwacha')continue;
  await useW(e,k,tg[0]);return true;}
 return false;}
// ---------- 백병전 ----------
const UNIT={joseon:['joseon_sword','joseon_spear','joseon_archer'],japan:['japan_naginata','japan_archer'],ming:['ming_shield','ming_spear'],euro:['euro_crossbow','ba_spear','ba_axe'],ba:['ba_axe','ba_hook','ba_spear'],south:['malay_kris','ba_spear','ba_hook'],arab:['arab_saber','ba_spear','ba_axe'],africa:['africa_m'],america:['america_m'],oceania:['oceania_m'],india:['india_m'],arctic:['arctic_m']};
const HERO_UNIT={haeram:'joseon',akane:'japan',lin:'ming',gileanes:'euro',niccolo:'euro',graceomalley:'euro'};
const BOARD_DAMAGE=.5;
// 한 백병전에는 배경 하나만. 빠른 백병 계산은 순번을 소비하지 않는다.
const BOARD_SCENES=['rail','mast','gallery','two_decks'];
let boardSceneNext=0;
const boardSceneImage=id=>img(A0+'scene/jv_bg_board_'+id+'.webp');
function drawBoardScene(im,w,h,x0,y0){
 const iw=im?.naturalWidth,ih=im?.naturalHeight;
 if(!im?.ok||!iw||!ih)return false;
 const scale=Math.max(w/iw,h/ih),sw=w/scale,sh=h/scale;
 cx.save();cx.beginPath();cx.rect(x0,y0,w,h);cx.clip();
 cx.drawImage(im,(iw-sw)/2,(ih-sh)*.44,sw,sh,x0,y0,w,h);
 const shade=cx.createLinearGradient(0,y0,0,y0+h);
 shade.addColorStop(0,'rgba(12,19,24,.09)');shade.addColorStop(.42,'rgba(12,19,24,.02)');shade.addColorStop(1,'rgba(12,19,24,.23)');
 cx.fillStyle=shade;cx.fillRect(x0,y0,w,h);cx.restore();return true;
}
function nextBoardRound(bd,round,extra,single){
 if(single||round>=(extra?4:3)||Math.min(bd.p.crew,bd.e.crew)<6||Math.min(bd.mor.p,bd.mor.e)<=12)return false;
 if(extra&&round===1)return true;
 return Math.random()<(round===1?.75:round===2?.48:.35);
}
function boardLoss(raw,limit){
 // 선원 수로 제한한 기존 피해에 한 번만 적용. 반 명은 정수 반올림.
 return Math.round(Math.max(0,Math.min(limit,raw))*BOARD_DAMAGE);
}
function unitSet(side,sh){let k;
 if(side==='p')k=sh?.temp?'joseon':HERO_UNIT[S().hero]||'joseon';
 else{k=HERO_UNIT[sh.unit]||sh.unit;if(sh.duelWho&&window.JVRC?.nationOf){const nat=JVRC.nationOf(sh.duelWho);if(nat)k=JVRC.nationCulture(nat);}if(sh.duelSheet){const m=sh.duelSheet.match(/^gen_(joseon|japan|ming|south|arab|euro|africa|america|oceania|india|arctic)/);if(m)k=m[1];}if(!k&&sh.pt){const m=sh.pt.match(/^n_(joseon|japan|ming|south|arab|euro|africa|america|oceania|india|arctic|swahili|ryukyu)/);if(m)k=({swahili:'africa',ryukyu:'south'}[m[1]]||m[1]);}}
 return UNIT[k]||UNIT.ba;
}
// 갈고리 걸기 ★ (J 12-16): 붙기 전에 갈고리를 던져 걸려야 백병전. 확률 55% + (백병 숙련 − 적 항해)/20 + 선원 많으면 +10%, 적이 더 빠르면 −10% (15~90%)
function sigHook(a,b){return !B.lskRun&&!B.lskBd&&hdist(a,b)===1&&!trOf(b).hookImm&&sigOf(a,'hook');}
function hookChance(a,b){if(sigHook(a,b))return 1;const am=a.side==='p'?(a.melSk||400):a.mel,bn=b.side==='p'?(b.nav||300):(b.nav||300);let c=.55+(am-bn)/2000+(a.crew>b.crew?.1:0)-((b.s.spd||0)>(a.s.spd||0)?.1:0)+(trOf(a).hookAtk||0)-(trOf(b).hookDef||0)+(roleOf(a)?.hook||0);if(trOf(b).hookImm)return 0;if(b.side==='p'&&B.yuanT>=B.turn)return 0;const ordinary=Math.max(.1,Math.min(.9,c));return a.side==='p'&&B.zcgT>=B.turn?Math.min(1,ordinary*2):ordinary;}
async function grapple(a,b,auto){busy=true;const special=sigHook(a,b),ch=hookChance(a,b),ok=(B&&B.sure)||Math.random()<ch;if(special)sigUse(a,special);const [x1,y1]=px(a.q,a.r),[x2,y2]=px(b.q,b.r);
 B.rope={x1,y1,x2,y2,t0:performance.now(),ok};sfx('naval_grapple',.8);log(`🪝 ${a.side==='p'?'우리가':'적이'} 갈고리를 던져요… (걸릴 확률 ${Math.round(ch*100)}%)`);
 await sleep(700);if(!ok){B.rope.cut=performance.now();sfx('naval_rope_snap',.7);log(a.side==='p'?'🪝 갈고리가 빗나갔어요! 이번 차례는 끝':'🪝 적의 갈고리를 쳐냈어요!');await sleep(600);B.rope=null;busy=false;return false;}
 sfx('port_sack',.6);log('🪝 갈고리가 걸렸어요! 배를 끌어당겨요');B.rope.hold=1;
 // 두 배를 살짝 서로 끌어당기는 연출
 for(let i=0;i<10;i++){a.anim=[x1+(x2-x1)*.12*i/10,y1+(y2-y1)*.12*i/10];b.anim=[x2-(x2-x1)*.12*i/10,y2-(y2-y1)*.12*i/10];B.rope.x1=a.anim[0];B.rope.y1=a.anim[1];B.rope.x2=b.anim[0];B.rope.y2=b.anim[1];await sleep(45);}
 await sleep(250);B.rope=null;await board(a,b,auto,special);a.anim=null;b.anim=null;return true;}
function drawRope(t){const r=B.rope;if(!r)return;const k=Math.min(1,(t-r.t0)/600);const ex=r.x1+(r.x2-r.x1)*k,ey=r.y1+(r.y2-r.y1)*k-Math.sin(k*Math.PI)*hs*.8;
 cx.save();cx.strokeStyle=r.cut?'#c9a86a80':'#d8c08a';cx.lineWidth=2.2;cx.setLineDash(r.hold?[]:[5,3]);cx.beginPath();cx.moveTo(r.x1,r.y1);cx.quadraticCurveTo((r.x1+ex)/2,Math.min(r.y1,ey)-hs*.5,ex,ey);cx.stroke();cx.setLineDash([]);
 const gi=img(`${A0}fx/jv_fx_grapple.webp`);if(gi.ok){const ct=r.cut?Math.min(1,(t-r.cut)/500):0;const fr=r.cut?6:r.hold?(Math.floor(t/160)%2?5:4):Math.min(3,Math.floor(k*4));const sz=hs*(r.cut?1.8:1.6);cx.translate(ex,ey);if(!r.cut)cx.rotate(Math.atan2(r.y2-r.y1,r.x2-r.x1)+(r.x2<r.x1?Math.PI:0));if(r.x2<r.x1)cx.scale(-1,1);cx.globalAlpha=r.cut?1-ct*.6:1;cx.drawImage(gi,fr*192,0,r.cut?384:192,192,-sz*.6,-sz/2,r.cut?sz*2:sz,sz);}else{cx.font=`${Math.round(hs*.55)}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(r.cut?'✂':'🪝',ex,ey);}cx.restore();}
function beginBoard(a,b,Q,hookSkill=null){
 const p=a.side==='p'?a:b,e=a.side==='p'?b:a;
 B.board={p,e,t0:performance.now(),units:null,phase:'start',pm:B.nextPm||1,em:B.nextEm||1,att:a.side,half:B.nextHalf||0,scene:Q?null:BOARD_SCENES[boardSceneNext++%BOARD_SCENES.length]};B.nextPm=0;B.nextEm=0;B.nextHalf=0;
 if(b===p&&p.id==='yeoldu')B.board.em*=.8;
 B.board.off={p:offOf(p),e:offOf(e)};const fb=(J().fameB?J().fameB():0);
 B.board.mor={p:Math.min(95,60+Math.min(15,fb/100)+(B.board.pm>1?25:B.board.pm<1?-20:0)+(p.crew>e.crew*1.5?8:p.crew*1.5<e.crew?-8:0)),e:Math.min(95,55+(e.capt&&/검은 닻/.test(e.capt)?8:0)+(B.board.em<1?-20:0)+(e.crew>p.crew*1.5?8:e.crew*1.5<p.crew?-8:0))};
 {const ct=B.board.off.p.cap.tong||60,et=B.board.off.e.cap.tong||57;B.board.mor.p=Math.min(99,B.board.mor.p+Math.round((ct-60)*.4));B.board.mor.e=Math.min(99,B.board.mor.e+Math.round((et-57)*.4));}
 if(window.JVITEM){B.board.foeBA=e.flag==='blackanchor';B.board.mor.p=Math.min(99,B.board.mor.p+JVITEM.morB());const pr=JVITEM.preB();if(pr>0&&e.crew>1){const k=Math.max(1,Math.round(e.crew*pr));e.crew=Math.max(1,e.crew-k);log(`🏹 먼저 쏘기 — 적 선원 ${k}명이 쓰러졌어요`);}}
 if(B.cyB){B.cyB=0;if(e.crew>p.crew){const k=boardLoss(e.crew-p.crew,e.crew-1);e.crew-=k;log(`🗡 최영의 기세 — 적 선원 ${k}명이 먼저 쓰러졌어요 (선원 차이의 절반)`);}}
 const sigM=!B.lskBd&&!B.lskRun&&sigOf(p,'melee');if(sigM){B.board.sigMul=1+sigM.power;sigUse(p,sigM);}
 const extra=sigM||hookSkill,single=Q||!!(B.lskBd||B.lskRun);
 const c0={p:p.crew,e:e.crew};B.board.sp=Q?0:B.fast?.35:1;
 B.board.allies=Q?[]:boardAllies(p);
 if(extra&&!single)log(`✦ ${extra.who} · ${extra.name}: 싸울 선원이 남으면 다음 합을 이어 가요`);
 makeUnits();window.JVCHAR3D?.beginBoard(B.board);return {bd:B.board,c0,extra,single};
}
async function board(a,b,auto,hookSkill=null){// a가 b에 붙음
 const Q=!!B.bdQuiet;busy=true;const p=a.side==='p'?a:b,e=a.side==='p'?b:a;
 const {c0,extra,single}=beginBoard(a,b,Q,hookSkill);
 let res=null;
 for(let round=1;!res;round++){const bd=B.board,sp=bd.sp;bd.round=round;bd.phase='fight';bd.loss=null;bd.visual=boardVisual(bd,powerOf(p,bd.pm),powerOf(e,bd.em));bd.t0=performance.now();
  const encounter=B,active=()=>B===encounter&&B.board===bd&&!B.over;
  // 실제로 칼이 닿은 뒤에만 도전한다. 한 합 만에 끝나는 전투에도 기회가 있다.
  const eligible=!single&&!B.fast&&(!B.auto||B.melAuto)&&window.JVDUEL&&!e.noCap&&p.crew>0&&e.crew>0&&!bd.duelled;
  const callAt=eligible&&round===1?RT.charge+Math.round(rnd(360,900)):RT.charge;
  await sleep(RT.charge*sp);if(!active())return null;
  if(round===1&&eligible&&Math.random()<foeDuelP(e)){
   await sleep((callAt-RT.charge)*sp);if(!active())return null;
   bd.phase='duel';bd.hold=callAt;boardSoundStop();
   const ch=await askFoeDuel(e);if(!active())return null;
   if(ch==='duel'){
    const hot=!B.melAuto?hotOn(p):null;
    const won=await duel(e,hot&&Math.random()<HOT_P?hot:null);if(!active())return null;
    if(won){bd.pm*=1.35;bd.em*=.6;bd.mor.e=Math.max(0,bd.mor.e-8);log('⚔ 백병전 도중 1대1 승리! 적 선원들의 기세가 꺾였어요');}
    else{bd.pm*=.75;bd.mor.p=Math.max(0,bd.mor.p-6);log('💢 백병전 도중 1대1 패배… 우리 선원들의 기세가 꺾였어요');}
   }else{bd.pm*=.9;bd.em*=1.1;log('🛡 1대1을 피하고 백병전을 이어 가요');}
   bd.phase='fight';bd.t0=performance.now()-callAt*sp;bd.hold=null;
  }
  const hit=boardHit(bd);
  const elapsed=sp?(performance.now()-bd.t0)/sp:0;
  await sleep(Math.max(0,(RT.impact-elapsed)*sp));if(!active())return null;
  applyBoardHit(bd,hit,c0);
  await sleep((RT.clear-RT.impact+500)*sp);if(!active())return null;
  const outcome=boardOutcome(bd,c0,a===p);res=outcome.res;
  if(outcome.rout){bd.phase=outcome.rout;log(outcome.rout==='rout_e'?'🏳 적 선원들이 무기를 버리고 항복해요!':'💨 우리 선원들 사기가 꺾여 물러나요…');await sleep(900*sp);}
  if(res||!nextBoardRound(bd,round,extra,single))break;
  bd.phase='between';log(`⚔ 양쪽 모두 버티고 있어요. ${round+1}합을 이어 가요`);await sleep(500*sp);
 }
 if(!res)res=a===p?'repel':'erepel';
 const encounter=B,result=settleBoard(p,e,res,c0,Q);B.board.phase=res==='p'&&e.gone!=='captured'?'surrendered':res;if(!Q)boardSoundStop();await sleep(Q?0:1100);if(B!==encounter)return null;B.board=null;busy=false;if(!Q)checkEnd();return result;}
function boardHit(bd){
 const {p,e}=bd,pp=powerOf(p,bd.pm,bd),ep=powerOf(e,bd.em,bd);
 return {p:boardLoss(ep*rnd(.10,.18)*(bd.half?.5:1)*(B.starT>=B.turn?.8:1),p.crew),e:boardLoss(pp*rnd(.10,.18),e.crew)};
}
function applyBoardHit(bd,hit,c0){
 const {p,e}=bd,pl=hit.p,el=hit.e;
 p.crew=Math.max(0,p.crew-pl);e.crew=Math.max(0,e.crew-el);fcDamage(e,p,0,pl);fcDamage(p,e,0,el,true);bd.loss=hit;unitsFall(bd);
 const morale=(old,lost,other,before)=>Math.max(0,Math.min(99,old-Math.min(22,lost/Math.max(1,before)*46)-(lost>0&&lost>other*1.3?2:0)+(other>0&&other>lost*1.3?2:0)));
 bd.mor.p=morale(bd.mor.p,pl,el,c0.p);bd.mor.e=morale(bd.mor.e,el,pl,c0.e);
}
function boardOutcome(bd,c0,attacker){
 const {p,e}=bd;
 const overwhelmed=(crew,opponent,original)=>opponent>0&&(crew<=2||crew<=opponent*.10&&crew<=original*.55);
 const routed=(crew,original,mor)=>crew<=original*.55&&mor<=10;
 if(e.crew===0||overwhelmed(e.crew,p.crew,c0.e))return {res:'p'};
 if(p.crew===0||overwhelmed(p.crew,e.crew,c0.p))return {res:'e'};
 if(routed(e.crew,c0.e,bd.mor.e))return {res:'p',rout:'rout_e'};
 if(routed(p.crew,c0.p,bd.mor.p))return {res:attacker?'repel':'e',rout:'rout_p'};
 return {res:null};
}
// 나포 기준은 출전 직전 실제 함대의 일반 티어 평균(반올림). 임시 왕명 호위선 제외.
function captureShipTier(id){return (typeof SHIP_GRADE!=='undefined'&&SHIP_GRADE[id])||5;}
function captureFleetTier(fleet=S()?.fleet||[]){const own=fleet.filter(f=>!f.escort&&J().SHIP[f.id]);return own.length?Math.round(own.reduce((n,f)=>n+captureShipTier(f.id),0)/own.length):1;}
function captureChance(id,tier=B?.captureTier??captureFleetTier()){const d=captureShipTier(id)-tier;return d<0?.50:d===0?.25:d===1?.10:.01;}
function settleBoard(p,e,res,c0,Q){
 const [x,y]=px(e.q,e.r);
 if(res==='p'&&!e.gone){const chance=captureChance(e.id),captured=Math.random()<chance;e.gone=captured?'captured':'surrendered';B.st.boarded.push(e);B.st.board++;if(captured){B.st.cap.push(e);if(!Q)sfx('jingle_title',.7);log(`🏴 ${e.ko} 나포 성공! (확률 ${Math.round(chance*100)}%)`);addFloat(x,y,'나포!','#ffe27a');}else{log(`🏳 ${e.ko} 항복 · 나포 실패 (확률 ${Math.round(chance*100)}%)`);addFloat(x,y,'항복 · 나포 실패','#e7d8b4');}}
 else if(res==='e'){p.gone='captured';sfx('ui_wrong',.7);log(`💀 ${p.ko}를 적에게 빼앗겼어요…`);}
 else if(res==='repel')log(`⚔ 승부가 안 나 배를 떼어 냈어요 (선원 우리 ${p.crew} : 적 ${e.crew})`);else log(`🛡 적의 승선을 막아 냈어요 (선원 우리 ${p.crew} : 적 ${e.crew})`);
 B.st.melee=1;return {res,pl:c0.p-p.crew,el:c0.e-e.crew,p,e};}
// 적이 먼저 붙으면 적 선장이 1대1을 걸어옴 (J 12-19) ★ 확률: 보통 40%, 검은 닻·두목 70%
function foeDuelP(e){return (e.capt&&/검은 닻|두목/.test(e.capt))?.7:.4;}
function askFoeDuel(e){const encounter=B;if(B.melAuto){const c=melDecide(e);log(c==='duel'?'🤖 1:1 자동 — 걸어온 1대1을 받아요':'🤖 1:1 자동 — 1대1을 피하고 막아요');return Promise.resolve(c);}return new Promise(res=>{sfx('melee_cry',.6);pop(`<div class="nclash-duel"><b>🤺 ${iga(e.capt||'적 선장')} 1대1을 걸어왔어요!</b><small>${e.ko}의 지휘관이 싸우는 선원들 사이에서 외쳐요. 「나와라!」</small><div class="row"><button class="btn sm main" data-bd="duel">🤺 받는다</button><button class="btn sm" data-bd="go">🛡 피하고 막는다</button><button class="btn sm" data-bd="auto">1:1 자동 켜기</button></div></div>`);
 const card=scr.querySelector('#nPop .pcard:has(.nclash-duel)');if(card){card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','백병전 1대1 도전');card.querySelector('[data-bd="duel"]')?.focus({preventScroll:true});}
 const h=ev=>{const t=ev.target.closest('[data-bd]');if(!t)return;scr.removeEventListener('click',h);if(B!==encounter||B.over)return res('go');pop('');if(t.dataset.bd==='auto'){B.melAuto=true;info();return res(melDecide(e));}res(t.dataset.bd);};scr.addEventListener('click',h);});}
// 호전적인 동료 (J 12-19): 그 배 직책에 있으면 명령을 기다리지 않고 1대1에 나섬 ★ 확률 60%, 적이 걸어오면 무조건 받음. 성격은 사료의 용맹·다혈 기록 바탕(일부 각색)
const HOT=['cheokjungyeong','choeyeong','yeongaesomun','gyebaek','barbarossa','turgutreis','stortebeker','madoseok','bidam','kunjali'],HOT_P=.6;
function hotOn(sh){const s=S();if(!sh||sh.side!=='p')return null;const f=(s.fleet||[])[sh.fi||0]||{};const ids=Object.values(f.posts||{}).concat(sh.fi?[]:Object.values(s.fpost||{}));let b=null;
 for(const id of ids){if(!HOT.includes(id)||!(window.JVCOMP&&JVCOMP.C[id]))continue;const v=window.JVSTAT?JVSTAT.st(id)[1]:0;if(!b||v>b.v)b={id,v};}return b?b.id:null;}
function iga(n){const c=(n||'').charCodeAt((n||'').length-1);return n+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?'이':'가');}
// v0.35.18 J 12-20: 1:1 자동 — 이 해전에서 켰을 때만. 1대1을 걸지·받을지는 우리 선장 무력과 적 지휘관 무력을 견줘 정하고, 1대1은 자동 일기토로. 해전이 끝나면 꺼짐
function melDecide(e){const p=B.board&&B.board.p;const o=p?offOf(p):null,w=p&&S().fleet?.[p.fi]?.posts?.bos;const my=Math.max(o?.cap?.mu||50,window.JVSIG?.duelFor(w,S(),p?.fi)?o?.bos?.mu||0:0),fo=(e.cap&&e.cap.mu)||57;return my>=fo?'duel':'go';}
function duel(e,sub){const encounter=B;return new Promise(res=>{if(B?.board)B.board.duelled=true;const foe={id:'nav_'+(e.unit||'ba'),ko:e.capt||'적 선장',st:(e.cap.st||[e.cap.tong||57,e.cap.mu||57,40,36,52]),tr:['fire'],sheet:e.duelSheet||'ba_wako',pt:e.pt||'ba_wako',who:e.duelWho,line:'바다는 우리 것이다!'};
 scr.classList.remove('on');try{JVDUEL.start(null,{foe,nav:1,duelFi:B?.board?.p?.fi,...(sub?{sub}:{}),...(B&&B.melAuto?{autoOn:1}:{}),...(B?.auto&&B.melAuto?{autoReturn:1}:{}),onBack:w=>{if(B===encounter&&!B.over){scr.classList.add('on');try{J().playBgm(B.bgm||lastBattleBgm||'battle1');}catch(e){}}res(!!w);}});}catch(err){if(B===encounter&&!B.over)scr.classList.add('on');res(false);}});}
// ---------- 백병전 v2 (v0.6.0, J 12-16) ----------
// 선원 10명 = 유닛 1명(한쪽 최대 24명, 넘으면 1명이 더 많은 선원). 한 합: 돌격 → 근접전·후열 사격 → 피해를 입은 병사가 쓰러짐. 최대 3합, 백병 특화 성공 시 최대 4합. 연출 없는 함대 백병 기술은 1합으로 처리.
// 힘 = 선원 × 백병 숙련 × 지휘(선장 무력·통솔, 갑판장 무력) × 사기 ★. 사기 10 이하이고 해당 백병전에서 선원 45% 이상 손실이면 항복·도주.
function offOf(sh){const s=S(),side=sh.side;if(side==='e'){const c=sh.cap||{};if(sh.noCap)return {cap:{ko:'선장 없음',mu:20,tong:20},bos:{ko:'적 갑판장',mu:48,tong:40,che:50}};return {cap:{ko:sh.capt||'적 선장',mu:c.mu||57,tong:c.tong||57},bos:{ko:'적 갑판장',mu:48,tong:40,che:50}};}
 const fi=sh.fi||0,f=(s.fleet||[])[fi]||{},po=f.posts||{};const H=J().HEROES.find(h=>h.id===s.hero)||{};const hst=(window.JVDUEL&&JVDUEL.DH[s.hero])?JVDUEL.DH[s.hero].st:[70,70,70,70,70];
 const IB=id=>window.JVITEM?JVITEM.stB(id):[0,0,0,0,0];const who=id=>{if(!id)return null;if(id==='hero'){const b=IB('hero');return {ko:H.ko,mu:hst[1]+b[1],tong:hst[0]+b[0],che:hst[4]+b[4]};}const c=window.JVCOMP&&JVCOMP.C[id];if(!c)return null;const b=IB(id);return {ko:c.ko,mu:c.st[1]+b[1],tong:c.st[0]+b[0],che:c.st[4]+b[4]};};
 const cap=who(po.cap)||(fi===0?who('hero'):{ko:'일반 선장',mu:51,tong:60});const bos=who(po.bos)||{ko:'일반 갑판장',mu:50,tong:40,che:50,gen:1};return {cap,bos};}
function offMul(o){return Math.max(.7,1+(o.cap.mu-60)/150+(o.cap.tong-60)/300+(o.bos.mu-50)/180+((o.bos.che||50)-50)/400-(o.bos.gen?.05:0));}// ★ v0.6.1 무력 크게
function morMul(m){return .6+Math.max(0,m)/100*.6;}
function powerOf(sh,mul,bd=B.board){const sk=(sh.side==='p'?(sh.melSk||400):sh.mel);const o=bd&&bd.off?bd.off[sh.side]:offOf(sh);const mor=bd&&bd.mor?bd.mor[sh.side]:60;
 const ib=sh.side==='p'&&window.JVITEM?1+JVITEM.melB(bd&&bd.foeBA):1;const tb=sh.side==='p'&&window.JVTECH?JVTECH.melMul():1;return sh.crew*(.6+sk/1000*.8)*offMul(o)*morMul(mor)*ib*tb*deckMul(sh)*(mul||1)*(bd?.p===sh?(bd.sigMul||1)*(!B.lskRun&&!B.lskBd?formMod(sh,'mel'):1):1)*(sh.side==='p'&&B.yuanT>=B.turn?1.5:1)*(sh.side==='e'&&B.zcgT>=B.turn?.75:1)*(sh.side==='p'&&B.starT>=B.turn?1.5:1)*atkM(sh);}

// ---------- 척준경 「홀로 적진에」 연출 (J 12-19) ----------
function animTo(sh,x2,y2,ms){return new Promise(res=>{const [x1,y1]=sh.anim||px(sh.q,sh.r);if(B.fast||!ms){sh.anim=[x2,y2];return res();}const a0=sh.ang!=null?sh.ang:sh.f*60;const [vx,vy]=unprojected(x2-x1,y2-y1),th=Math.atan2(vy,vx)*180/Math.PI+90;const d=((th-a0+540)%360)-180;const t0=performance.now();
 (function st(){const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;sh.anim=[x1+(x2-x1)*e,y1+(y2-y1)*e];sh.ang=a0+d*Math.min(1,k*3);if(k<1)requestAnimationFrame(st);else res();})();});}
function drawLeap(t){const L=B&&B.leap;if(!L)return;const k=Math.min(1,(t-L.t0)/L.dur);cx.save();
 if(k<1){const x=L.x1+(L.x2-L.x1)*k,y=L.y1+(L.y2-L.y1)*k-Math.sin(Math.PI*k)*hs*1.6;
  cx.strokeStyle='rgba(255,226,122,.75)';cx.lineWidth=hs*.12;cx.lineCap='round';cx.beginPath();for(let j=0;j<=12;j++){const kk=Math.max(0,k-.35)+(k-Math.max(0,k-.35))*j/12;const xx=L.x1+(L.x2-L.x1)*kk,yy=L.y1+(L.y2-L.y1)*kk-Math.sin(Math.PI*kk)*hs*1.6;j?cx.lineTo(xx,yy):cx.moveTo(xx,yy);}cx.stroke();
  cx.shadowColor='#ffe27a';cx.shadowBlur=hs*.6;cx.font=`${Math.round(hs*.95)}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('🤺',x,y);}
 else{const q=Math.min(1,(t-L.t0-L.dur)/700);if(q>=1){B.leap=null;cx.restore();return;}cx.globalAlpha=1-q;cx.strokeStyle='#ffe27a';cx.lineWidth=hs*.14*(1-q)+1;for(const r of [.5,.9]){cx.beginPath();cx.arc(L.x2,L.y2,hs*(r+q*1.4),0,Math.PI*2);cx.stroke();}
  cx.fillStyle='rgba(255,240,180,'+(.5*(1-q))+')';cx.beginPath();cx.arc(L.x2,L.y2,hs*(.4+q),0,Math.PI*2);cx.fill();}
 cx.restore();}
function kneelScene(cn,shipKo){if(B.fast)return 0;if(window.JVCUT&&JVCUT.has('cheok_kneel'))return JVCUT.show('cheok_kneel','척준경',{ic:'⚔',ko:'무릎을 꿇어라',line:`${shipKo}의 선장 ${cn}이 칼끝 앞에 항복했어요`},2200);let d=document.getElementById('cjkScene');if(!d){d=document.createElement('div');d.id='cjkScene';document.body.appendChild(d);const st=document.createElement('style');st.textContent='#cjkScene{position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);z-index:9999;background:rgba(20,12,8,.88);border:3px solid #c9a24a;border-radius:16px;padding:14px 26px;text-align:center;color:#fff3d0;pointer-events:none;animation:cjkIn .3s ease-out;box-shadow:0 0 30px rgba(0,0,0,.6)}#cjkScene .pic{font-size:64px;line-height:1.1;letter-spacing:6px}#cjkScene .pic span{display:inline-block;animation:cjkPt .9s ease-in-out infinite alternate}#cjkScene b{display:block;font-size:19px;margin-top:6px}#cjkScene small{opacity:.85}@keyframes cjkIn{from{opacity:0;transform:translate(-50%,-50%) scale(.8)}}@keyframes cjkPt{to{transform:translateX(-8px)}}';document.head.appendChild(st);}
 d.innerHTML=`<div class="pic">🧎<span>🗡️</span>🤺</div><b>「${cn}, 무릎을 꿇어라.」</b><small>${shipKo}의 선장이 칼끝 앞에 무릎을 꿇었어요</small>`;d.style.display='block';setTimeout(()=>{d.style.display='none';},2000);return 2000;}
function atkM(sh){if(!B)return 1;let m=1;if(B.stortT>=B.turn)m*=sh.side==='p'?1.3:.7;if(B.cjkT>=B.turn)m*=sh.side==='p'?1.5:.5;if(B.salsuT>=B.turn)m*=sh.side==='p'?1.3:.6;return m;}
// 실제 탑승 직책만 사용. 연출용이라 선원/피해/난수에는 손대지 않는다.
const BOARD_ART='duel/jv_duel_';
function boardAllies(sh){
 if(sh?.side!=='p'||sh.temp||!Number.isInteger(sh.fi))return [];
 const s=S(),f=s.fleet?.[sh.fi];if(!f)return [];
 const active=new Set((s.party||[]).filter(m=>m&&!m.fl&&!m.home).map(m=>m.id||m));
 const assigned={...(sh.fi===0?s.fpost:{}),...f.posts};
 const out=[],seen=new Set();
 const add=(id,role)=>{
  if(!id||seen.has(id)||(id!=='hero'&&!active.has(id)))return;
  const key=id==='hero'?s.hero:id,c=window.JVCOMP?.C?.[key];
  const ko=id==='hero'?J().HEROES.find(x=>x.id===key)?.ko:c?.ko;
  const mu=window.JVSTAT?.st?.(id)?.[1]??(id==='hero'?window.JVDUEL?.DH?.[key]?.st?.[1]:c?.st?.[1])??0;
  if(!ko)return;
  const sheet=window.JVRC?.dsheet?.(key);
  if(!sheet||!(/^[a-z0-9_]+$/).test(sheet))return;
  seen.add(id);out.push({id,ko,role,mu,sheet});
 };
 const heroElsewhere=(s.fleet||[]).some((ship,i)=>i!==sh.fi&&Object.values(ship.posts||{}).includes('hero'));
 add(assigned.cap||(sh.fi===0&&!heroElsewhere?'hero':null),'선장');
 add(assigned.bos,'갑판장');
 for(const id of new Set(Object.values(assigned)))add(id,'전투 동료');
 return out.sort((a,b)=>b.mu-a.mu).slice(0,2).map((a,i)=>({...a,side:'p',ally:true,ix:i,im:img(A0+BOARD_ART+a.sheet+'.webp?v='+(a.sheet==='yisunsin'?425:a.sheet==='choeyeong'?6:5))}));
}
const UMAX=40;
function makeUnits(){const bd=B.board;const per=Math.max(5,Math.ceil(Math.max(bd.p.crew,bd.e.crew)/UMAX));bd.per=per;
 const mk=(side,sh)=>{const set=unitSet(side,sh);const n=Math.max(1,Math.ceil(sh.crew/per));const arr=[];for(let i=0;i<n;i++)arr.push({sheet:set[i%set.length],side,i,dead:0,ph:Math.random()*6,jx:Math.random(),jy:Math.random()});return arr;};
 bd.units=mk('p',bd.p).concat(mk('e',bd.e));
 for(const side of ['p','e']){
  const crew=bd.units.filter(u=>u.side===side),lead=side==='p'?bd.allies:[];
  crew.forEach(u=>u.ranged=/archer|crossbow/.test(u.sheet));
  const front=lead.concat(crew.filter(u=>!u.ranged)),rear=crew.filter(u=>u.ranged);
  for(const [line,pack] of [[front,0],[rear,1]])line.forEach((u,i)=>{
   u.slot=i;u.rear=pack;u.lanes=Math.min(5,line.length);u.lane=i%u.lanes;u.rank=Math.floor(i/u.lanes);
  });
 }
}
function liveU(side,bd=B.board){return bd.units.filter(u=>u.side===side&&!u.dead);}
// 이번 합에 쓰러질 유닛 수 = 남은 선원을 유닛 수로 다시 셈
function unitsFall(bd=B.board){for(const side of ['p','e']){const sh=side==='p'?bd.p:bd.e;const want=sh.crew<=0?0:Math.max(1,Math.ceil(sh.crew/bd.per));const us=liveU(side,bd);
  const k=Math.max(0,us.length-want);const pick=us.slice().sort(()=>Math.random()-.5).slice(0,k);for(const u of pick)u.dead=bd.round;}}
const RT={charge:650,impact:2900,clear:3800};// 한 합 타임라인(ms)
// 백병전 음향: 실제 병사의 모션 전환에서 짧은 소리를 겹친다.
// 하나의 버스가 여러 함선의 교전을 함께 섞어 최대 동시 소리 수를 제한한다.
// 별도 난수는 전투력/피해/나포 등 게임의 Math.random 순서를 바꾸지 않는다.
const BOARD_FOLEY={ctx:null,bus:null,comp:null,owner:null,bed:null,sources:new Set(),seen:new WeakMap(),next:{},seed:0x8fdab341,load:0,volume:-1,bedVolume:-1,intensity:0};
function boardSoundRand(){let x=BOARD_FOLEY.seed;x^=x<<13;x^=x>>>17;x^=x<<5;BOARD_FOLEY.seed=x>>>0;return BOARD_FOLEY.seed/4294967296;}
function boardSoundSample(names){const sheets=window.SFX?.sh||[];const ready=names.flatMap(name=>{const sheet=sheets.find(o=>o.buf&&o.off?.[name]);return sheet?[{name,buf:sheet.buf,off:sheet.off[name]}]:[];});return ready.length?ready[Math.floor(boardSoundRand()*ready.length)]:null;}
function boardSoundStop(){
 const a=BOARD_FOLEY,ctx=a.ctx;if(!a.bus&&!a.sources.size)return;
 try{a.bus?.gain.setTargetAtTime(0,ctx.currentTime,.012);}catch(e){}
 for(const n of a.sources){try{n.src.stop(ctx.currentTime+.04);}catch(e){}}
 // Capture old nodes so a later fight cannot accidentally disconnect the new bus.
 const bus=a.bus,comp=a.comp;
 if(bus)setTimeout(()=>{try{bus.disconnect();comp?.disconnect();}catch(e){}},100);
 a.sources=new Set();a.bed=null;a.ctx=null;a.bus=null;a.comp=null;a.owner=null;a.seen=new WeakMap();a.next={};a.load=0;a.volume=-1;a.bedVolume=-1;
}
function boardSoundPlay(names,volume,pan=0,loop=false){
 const a=BOARD_FOLEY,ctx=a.ctx,sample=boardSoundSample(names);
 if(!a.bus||!ctx||!sample||(!loop&&a.sources.size>=10))return null;
 let src,g,p,n;
 try{
  const [start,dur,seamless]=sample.off;if(!(dur>0)||start+dur>sample.buf.duration+.05)return null;
  src=ctx.createBufferSource();src.buffer=sample.buf;g=ctx.createGain();
  src.playbackRate.value=loop?1:.92+boardSoundRand()*.16;
  g.gain.value=loop?0:volume;
  src.connect(g);if(ctx.createStereoPanner&&!loop){p=ctx.createStereoPanner();p.pan.value=Math.max(-.65,Math.min(.65,pan));g.connect(p);p.connect(a.bus);}else g.connect(a.bus);
  n={src,g,p};a.sources.add(n);
  // Ends of the sample clips must not disconnect a bus from a newer encounter.
  const group=a.sources;src.onended=()=>{group.delete(n);try{src.disconnect();g.disconnect();p?.disconnect();}catch(e){}};
  if(loop){src.loop=true;src.loopStart=start+(seamless?0:.05);src.loopEnd=start+dur-(seamless?0:.10);src.start(0,start);g.gain.setTargetAtTime(volume,ctx.currentTime,.12);}
  else src.start(0,start,dur);
  return n;
 }catch(e){if(n)a.sources.delete(n);try{src?.disconnect();g?.disconnect();p?.disconnect();}catch(err){}return null;}
}
function boardSoundSync(){
 const a=BOARD_FOLEY,enc=B,ctx=window.SFX?.ctx,vol=Number(J()?.AU?.sfx)||0;
 const boards=enc?.fleetBoard?.length?enc.fleetBoard.map(o=>o.bd):enc?.board?.sp?[enc.board]:[];
 const running=boards.filter(b=>b.sp&&(b.phase==='fight'||b.phase==='between'));
 // Quiet/fast simulated battles, decisions, duels, hidden tabs and muted settings
 // have no persistent sounds and cannot keep the previous encounter's ambience.
 if(!enc||enc.over||enc.fast||!running.length||!ctx||vol<=0||!scr?.classList.contains('on')||document.hidden){boardSoundStop();return;}
 if(a.owner!==enc||a.ctx!==ctx){boardSoundStop();try{
  a.ctx=ctx;a.owner=enc;a.bus=ctx.createGain();a.bus.gain.value=vol*.87;
  if(ctx.createDynamicsCompressor){a.comp=ctx.createDynamicsCompressor();a.comp.threshold.value=-17;a.comp.knee.value=19;a.comp.ratio.value=3;a.comp.attack.value=.008;a.comp.release.value=.14;a.bus.connect(a.comp);a.comp.connect(ctx.destination);}else a.bus.connect(ctx.destination);
  a.volume=vol;
 }catch(e){boardSoundStop();return;}}
 if(ctx.state==='suspended'&&performance.now()>=a.load){a.load=performance.now()+1000;try{ctx.resume()?.catch(()=>{});}catch(e){}}
 if(ctx.state!=='running')return;
 if(a.volume!==vol){a.volume=vol;a.bus.gain.setTargetAtTime(vol*.87,ctx.currentTime,.035);}
 const count=running.reduce((total,b)=>total+(b.units||[]).filter(u=>!u.dead&&!u.rear).length+(b.allies||[]).length,0);
 a.intensity=Math.min(1,Math.max(0,(count-2)/28));
 // Very quiet real crowd ambience underneath precise individual effects;
 // a new load is retried on following frames, not silently abandoned.
 const v=running.some(b=>b.phase==='fight')?.13+a.intensity*.09:.065;
 if(!a.bed){a.bed=boardSoundPlay(['naval_melee_mass'],v,0,true);if(a.bed)a.bedVolume=v;}
 else if(Math.abs(v-a.bedVolume)>.007){a.bedVolume=v;a.bed.g.gain.setTargetAtTime(v,ctx.currentTime,.08);}
}
function boardSoundFemale(u){
 if(!u?.ally||!u.id)return false;
 const id=u.id==='hero'?S()?.hero:u.id,person=J()?.HEROES?.find(h=>h.id===id)||window.JVCOMP?.C?.[id];
 return !!(person&&(person.sex==='여'||person.sex==='female'||/^여(?:성|\s|$)/.test(person.who||'')));
}
function boardSoundEvent(kind,actors,now,G){
 if(!actors.length)return false;
 const a=BOARD_FOLEY;if(now<(a.next[kind]||0))return false;
 const p=actors[Math.floor(boardSoundRand()*actors.length)],female=boardSoundFemale(p.u),pan=(2*(p.x-G.x0)/Math.max(1,G.w)-1)*.58;
 let keys,gain,gap;
 switch(kind){
  case 'charge': keys=female?['melee_fcry']:['melee_cry','melee_grunt'];gain=.38;gap=480;break;
  case 'swing': keys=['melee_spear'];gain=.25;gap=255-a.intensity*115;break;
  case 'clash': keys=['melee_clash','impact_parry','impact_blade'];gain=.44;gap=240-a.intensity*100;break;
  case 'guard': keys=['impact_parry','melee_clash'];gain=.32;gap=400-a.intensity*170;break;
  case 'voice': keys=female?['melee_fcry']:['melee_cry','melee_grunt','melee_grunt'];gain=.29;gap=690-a.intensity*230;break;
  case 'fall': keys=['melee_fall','impact_blade'];gain=.34;gap=250;break;
  case 'hurt': keys=female?['melee_fcry']:['melee_grunt'];gain=.39;gap=460;break;
  case 'arrow': keys=['wpn_arrows','wpn_xbow'];gain=.18;gap=490-a.intensity*160;break;
 }
 // Shared gap for competing impacts and for all human calls; avoids phasing
 // and stacked cries when multiple panels show the same animation frame.
 const group=kind==='clash'||kind==='guard'||kind==='fall'?'metal':kind==='charge'||kind==='voice'||kind==='hurt'?'human':kind;
 if(now<(a.next[group]||0))return false;
 const n=boardSoundPlay(keys,gain*(.86+boardSoundRand()*.26),pan);
 if(!n)return false;
 a.next[kind]=now+gap*(.88+boardSoundRand()*.24); // audio-only jitter
 a.next[group]=Math.max(a.next[group]||0,now+(group==='metal'?108:group==='human'?275:0));
 return true;
}
function boardSoundFrame(bd,G,el,people){
 const a=BOARD_FOLEY,now=performance.now();if(!a.bus||a.ctx?.state!=='running'||bd.phase!=='fight'||!bd.sp)return;
 let state=a.seen.get(bd);if(!state||state.round!==bd.round||el<state.el){state={round:bd.round,el,frames:new WeakMap(),charge:false};a.seen.set(bd,state);}
 state.el=el;
 const ev={charge:[],swing:[],clash:[],guard:[],voice:[],fall:[],hurt:[],arrow:[]};
 for(const p of people){
  const {u,f,dead,shot}=p,old=state.frames.get(u);state.frames.set(u,{f,dead,shot});
  if(!state.charge&&el<RT.charge&&!dead&&!u.rear)ev.charge.push(p);
  if(dead){if(!old?.dead&&u.dead===bd.round&&el>=RT.impact&&el<RT.impact+300){ev.fall.push(p);ev.hurt.push(p);}continue;}
  if(el>=RT.impact)continue;
  if(u.rear){if(old&&old.shot<0&&shot>=0)ev.arrow.push(p);continue;}
  if(el<RT.charge||!old||old.f===f)continue;
  if(f===3){ev.swing.push(p);if(boardSoundRand()<.5)ev.voice.push(p);}
  else if(f===4){ev.clash.push(p);if(boardSoundRand()<.38)ev.voice.push(p);}
  else if(f===6){ev.guard.push(p);}
 }
 if(ev.charge.length&&boardSoundEvent('charge',ev.charge,now,G))state.charge=true;
 // Actual defeated units take priority over incidental hits and cries.
 for(const k of ['fall','hurt','clash','guard','swing','voice','arrow'])boardSoundEvent(k,ev[k],now,G);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)boardSoundStop();});
window.addEventListener('pagehide',boardSoundStop);

function bdGeom(){const w=Math.min(W*.9,H*1.7),h=Math.min(H*.66,w*.5),x0=(W-w)/2,y0=(H-h)/2-H*.03;return {w,h,x0,y0};}
const boardEase=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k);};
function boardVisual(bd,pp,ep){
 const pn=Math.max(0,bd.p.crew),en=Math.max(0,bd.e.crew);
 if(!pn||!en)return {kind:'line',side:null};
 const large=pn>=en?'p':'e',small=large==='p'?'e':'p';
 const ratio=Math.max(pn,en)/Math.min(pn,en),sp=small==='p'?pp:ep,lp=large==='p'?pp:ep;
 // 소수가 총 백병 전력까지 우세한 경우, 단순 인원수보다 실제 교전 전력을 반영.
 if(ratio>=1.3&&sp>=lp*1.25&&sp>0)return {kind:'break',side:small};
 if(ratio>=1.35&&lp>=sp)return {kind:'ring',side:large};
 return {kind:'line',side:null};
}
function boardActor(u,G,bd,el,fight,sz){
 const {x0,y0,w,h}=G,sg=u.side==='p'?1:-1,fl=u.side==='p'?0:1;
 const lane=(u.lane+.5)/Math.max(1,u.lanes),jitter=((u.jy??.5)-.5)*.026;
 const wing=lane<.5?-1:1,mode=bd.visual||{kind:'line',side:null},adv=mode.side===u.side;
 const order=Math.min(u.rank,6);
 const leadGap=u.ally&&u.ix===1?-.041:0;
 const home=u.rear?Math.max(.042,.125-order*.027):u.ally?.265+leadGap:.188-order*.020;
 let dst=u.rear?home:u.ally?.495:u.rank===0?.435:.393-Math.min(u.rank-1,6)*.032;
 let lineY=.625+lane*.285+jitter;
 const baseY=u.rear?.625+lane*.285+jitter:lineY+(u.rank%2)*.018;
 const t=Math.max(0,el-RT.charge);
 const push=boardEase(t/(RT.impact-RT.charge-240));
 let bend=0,advance=0,face=sg,withdraw=0;
 if(!u.rear&&mode.kind==='ring'){
  if(adv){
   // 추가 대열은 두 날개를 펼쳐 적 전열의 옆·뒤를 향한다.
   const wrap=!u.ally&&(u.rank>0)&&(u.lane===0||u.lane===u.lanes-1||u.rank>=2);
   if(wrap){
    dst=.47+Math.min(u.rank,4)*.015;advance=.10+Math.min(u.rank,4)*.009;
    const wideY=wing<0?.61+order*.012:.925-order*.011;
    bend=wideY-lineY;withdraw=1;
   }else if(u.ally){dst=.50;lineY=.724+u.ix*.088;}
   else if(!u.rank){dst=.463;}
  }else{
   dst=u.ally?.469:Math.max(.34,.432-order*.025);
   lineY=.766+(lane-.5)*.16+jitter;
  }
 }
 if(!u.rear&&mode.kind==='break'){
  if(adv){
   // 소수 정예가 중앙으로 모이고 선봉부터 상대 대열을 통과한다.
   dst=u.ally?.505:u.rank===0?.475:.422-order*.024;
   advance=u.ally?.155:u.rank===0?.116:.085;
   lineY=.766+(lane-.5)*.155+jitter+(u.ally?(u.ix===0?-.027:.028):0);
  }else{
   dst=u.ally?.45:Math.max(.30,.43-order*.027);
   const edge=wing<0?.637:.900;
   bend=(edge-lineY)*.72;advance=-.085;withdraw=1;
  }
 }
 if(u.ally&&!u.rear){dst+=leadGap;if(mode.kind==='line')lineY=.720+u.ix*.115;}
 const ends=y0+h*lineY,base=y0+h*(u.ally&&!u.rear?.720+u.ix*.115:baseY);
 const k=u.rear?0:boardEase((el-u.rank*30)/(RT.charge-u.rank*19)),fade=boardEase((el-RT.impact)/(RT.clear-RT.impact));
 const dead=u.dead&&(u.dead<bd.round||!fight||el>=RT.impact);
 const fell=dead&&u.dead===bd.round&&fight&&el<RT.impact+205;
 let x=x0+w*(fl+sg*home),y=base,f=0,shot=-1;
 if(dead){x=x0+w*(fl+sg*(dst+advance));y=ends+bend*h;f=fell?7:8;if(fell)x-=sg*sz*.10;}
 else if(fight&&el<RT.charge&&!u.rear){x+=sg*w*(dst-home)*k;y+=(ends-base)*k;f=u.ally?3:1+Math.floor(el/112+u.lane)%2;}
 else if(fight&&el<RT.impact){
  // 사수는 출발할 때부터 사격·장전 자세만 취하며 위치를 바꾸지 않는다.
  const tick=Math.max(0,el-(u.rear?0:RT.charge)-u.lane*67-u.rank*31);
  const beat=Math.floor(tick/142+(u.rear?0:u.side==='e'?3:0))%8;
  f=(u.rear?[3,3,4,5,5,0,0,0]:u.ally?[3,4,5,1,1,1,2,0]:[3,4,5,6,6,6,0,0])[beat];
  if(u.rear){const age=tick%1136-284;if(age>=0&&age<380)shot=age/380;}
  else{
   const phase=withdraw&&push>.2&&push<.78;
   if(phase&&!u.ally)f=advance>0?1+Math.floor(el/112)%2:6;
   x=x0+w*(fl+sg*(dst+advance*push))+sg*sz*(f===4?.14:f===3?-.06:0);
   y=ends+bend*h*push;
   if(mode.kind==='ring'&&adv&&advance>0&&push>.80)face=-sg;
  }
 }else if(fight&&!u.rear){
  x=x0+w*(fl+sg*(dst+advance+(home-dst-advance)*fade));y=ends+bend*h+(base-ends-bend*h)*fade;
  f=fade<1?(u.ally?2:1+Math.floor(el/130)%2):0;
 }
 return {u,x,y,f,dead,shot,sg:face};
}
function boardArrow(x,y,tx,ty,p){
 const X=x+(tx-x)*p,Y=y+(ty-y)*p-Math.sin(p*Math.PI)*Math.abs(tx-x)*.21;
 const dx=tx-x,dy=ty-y-Math.cos(p*Math.PI)*Math.abs(dx)*.66,a=Math.atan2(dy,dx),l=Math.abs(dx)*.045;
 cx.strokeStyle='#f3db9acc';cx.lineWidth=Math.max(1,devicePixelRatio*.75);cx.beginPath();cx.moveTo(X-Math.cos(a)*l,Y-Math.sin(a)*l);cx.lineTo(X,Y);cx.stroke();
 cx.fillStyle='#fff0be';cx.beginPath();cx.arc(X,Y,Math.max(.8,devicePixelRatio*.65),0,Math.PI*2);cx.fill();
}
function drawBoardPeople(bd,G,el,fight){
 const {x0,y0,w,h}=G,d=devicePixelRatio,sz=Math.min(h*.185,w*.095);
 for(const a of bd.allies||[])if(!a.ready&&a.im.ok)a.ready=!!(a.im.naturalWidth>=9&&a.im.naturalWidth%9===0);
 const people=bd.units.concat((bd.p.crew>0&&bd.phase!=='rout_p'?bd.allies:[]).filter(a=>a.ready)).map(u=>boardActor(u,G,bd,el,fight,sz))
  .sort((a,b)=>(b.dead?1:0)-(a.dead?1:0)||(a.u.ally?1:0)-(b.u.ally?1:0)||a.y-b.y);
 boardSoundFrame(bd,G,el,people);
 cx.save();cx.beginPath();cx.rect(x0+2,y0+h*.254,w-4,h*.742);cx.clip();
 if(!window.JVCHAR3D?.drawBoard?.(bd,G,people,sz,el,fight,cx))for(const {u,x,y,f,dead,sg} of people){
  const im=u.ally?u.im:img(`${A0}units/jv_unit_${u.sheet}.webp?v=4`);
  if(!im.ok)continue;
  const ih=im.naturalHeight,cw=im.naturalWidth/9;
  // Unit body height, not the size of the transparent tile or the weapon.
  // Duel and crew sheets keep one equal human height on their deck.
  const art=window.JVUNITART?.metrics(u.ally?'duel':'units',u.sheet);
  const height=sz*.86,scale=height/(art?.[0]||ih*.84),anchor=art?.[1]??cw/2,foot=art?.[2]?.[f]??ih*.91;
  const [l,t,r,b]=art?.[3]?.[f]||[0,0,cw,ih];
  const left=sg>0?anchor-l:r-anchor,right=sg>0?r-anchor:anchor-l;
  const px=Math.max(x0+3+left*scale,Math.min(x,x0+w-3-right*scale));
  const py=Math.max(y0+h*.254+2+(foot-t)*scale,Math.min(y,y0+h*.996-2-(b-foot)*scale));
  cx.save();cx.translate(px,py);cx.scale(sg,1);cx.globalAlpha=dead?.84:1;
  if(!dead){cx.fillStyle='#160f1563';cx.beginPath();cx.ellipse(0,-height*.015,height*.23,height*.042,0,0,7);cx.fill();}
  if(u.ally)cx.filter='saturate(.90)';
  cx.drawImage(im,f*cw,0,cw,ih,-anchor*scale,-foot*scale,cw*scale,ih*scale);cx.restore();
 }
 for(const {u,x,y,shot,sg} of people)if(shot>=0){const origin=window.JVCHAR3D?.boardArrowOrigin?.(bd,u);boardArrow(origin?.x??x+sg*sz*.24,origin?.y??y-sz*.51,x+sg*w*.46,y-sz*.25,shot);}
 if(fight&&el>=RT.charge&&el<RT.impact)for(const {u,x,y,f,sg} of people){
  if(u.rear||u.rank||f!==4)continue;
  const X=x+sg*sz*.32,Y=y-sz*.45;
  cx.strokeStyle='#fff0acbd';cx.lineWidth=Math.max(1,d);cx.beginPath();cx.moveTo(X-sz*.045,Y);cx.lineTo(X+sz*.045,Y);cx.moveTo(X,Y-sz*.048);cx.lineTo(X,Y+sz*.048);cx.stroke();
 }
 for(const {u,x,y} of people)if(u.ally){
  cx.font=`bold ${Math.round(Math.max(8*d,Math.min(11*d,h*.04)))}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';
  cx.lineWidth=Math.max(2*d,h*.012);cx.strokeStyle='#1b1511';cx.fillStyle='#ffe6aa';
  cx.strokeText(u.ko,x,y+sz*.07,w*.10);cx.fillText(u.ko,x,y+sz*.07,w*.10);
 }
 cx.restore();
}
function drawBoard(t,bd=B.board,G=bdGeom(),compact=false){if(!bd.off||!bd.units)return;const {w,h,x0,y0}=G;
 if(!compact){cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(0,0,W,H);}
 // 그림이 늦거나 없으면 첫 표시부터 이 싸움이 끝날 때까지 나무 배경을 쓴다.
 if(bd.sceneArt===undefined){const art=bd.scene?boardSceneImage(bd.scene):null;bd.sceneArt=art?.ok?art:null;}
 if(!drawBoardScene(bd.sceneArt,w,h,x0,y0)){
  const g=cx.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,'#94643a');g.addColorStop(1,'#5a3a1e');cx.fillStyle=g;cx.fillRect(x0,y0,w,h);
  cx.strokeStyle='rgba(0,0,0,.25)';cx.lineWidth=1;for(let y=y0+h*.2;y<y0+h;y+=h*.1){cx.beginPath();cx.moveTo(x0,y);cx.lineTo(x0+w,y);cx.stroke();}
 }
 cx.strokeStyle='#c9a86a';cx.lineWidth=3;cx.strokeRect(x0,y0,w,h);
 // 선원 이름/숫자, 지휘, 사기는 각각 독립한 줄로 표시. 막대는 사기 글자가 끝난 뒤의 별도 칸.
 cx.save();
 const ph=bd.phase,D=devicePixelRatio,pad=Math.max(7*D,w*.025),gap=Math.max(7*D,w*.025),panelW=(w-pad*2-gap)/2;
 const headH=h*.252;
 const phase=ph==='p'?'🏴 나포!':ph==='surrendered'?'🏳 항복 · 나포 실패':ph==='e'?'💀 빼앗김…':ph==='repel'||ph==='erepel'?'배를 떼어 냄':ph==='rout_e'?'🏳 적이 항복!':ph==='rout_p'?'💨 우리 선원이 무너짐…':ph==='duel'?'🤺 승선한 지휘관의 1대1 도전':ph==='between'?`⚔ ${bd.round+1}합 준비`:`⚔ 백병전 ${bd.round||1}합`;
 cx.fillStyle='#23190fe8';cx.fillRect(x0+2,y0+2,w-4,headH);cx.strokeStyle='#d4ad67';cx.beginPath();cx.moveTo(x0+2,y0+headH);cx.lineTo(x0+w-2,y0+headH);cx.stroke();
 cx.textBaseline='middle';cx.textAlign='center';cx.fillStyle='#fff0bd';cx.font=`bold ${Math.max(10*D,h*.057)}px sans-serif`;
 cx.fillText(compact?`${bd.p.fi+1}번 함선 · ${phase}`:phase,x0+w/2,y0+h*(compact?.056:.042),w-pad*2);
 const side=(sd,i)=>{
  const sh=sd==='p'?bd.p:bd.e,o=bd.off[sd],m=Math.max(0,Math.min(100,Math.round(bd.mor[sd]))),X=x0+pad+i*(panelW+gap);
  cx.textAlign='left';cx.fillStyle=sd==='p'?'#c8e9ff':'#ffc9b8';cx.font=`bold ${Math.max(9*D,h*.048)}px sans-serif`;
  cx.fillText(`${sd==='p'?'아군':'적군'} · ${sh.ko} · ${sh.crew}명`,X,y0+h*(compact?.14:.101),panelW);
  if(!compact){cx.fillStyle='#f0dcb0';cx.font=`${Math.max(8*D,h*.039)}px sans-serif`;
  cx.fillText(`선장 ${o.cap.ko} · 갑판장 ${o.bos.ko} · 지휘 ×${offMul(o).toFixed(2)}`,X,y0+h*.153,panelW);}
  cx.fillStyle='#ffe7b5';cx.font=`bold ${Math.max(9*D,h*.044)}px sans-serif`;
  const label=`사기 ${m}%`,lx=Math.min(panelW*.52,Math.max(cx.measureText('사기 100%').width+6*D,panelW*.32)),cy=y0+h*.209;
  cx.fillText(label,X,cy,lx-3*D);
  const barH=Math.max(4*D,Math.min(h*.027,8*D));navBar(X+lx,cy-barH/2,panelW-lx,barH,m/100,'mor',sd);
 };
 side('p',0);side('e',1);cx.restore();
 if(!compact){cx.textAlign='center';cx.fillStyle='#e8d7b0';cx.font=`${Math.round(h*.045)}px sans-serif`;cx.fillText(`작은 병사 1명 = 선원 ${bd.per}명`,x0+w/2,y0+h*.97);}
 const sp=bd.sp||1,el=bd.hold??Math.max(0,(t-bd.t0)/sp),inFight=ph==='fight'||ph==='duel';
 drawBoardPeople(bd,G,el,inFight);
 // 잃은 수
 if(inFight&&el>RT.impact&&bd.loss){cx.save();cx.textAlign='center';cx.font=`bold ${Math.round(h*.065)}px sans-serif`;const k=Math.min(1,(el-RT.impact)/700);cx.globalAlpha=1-Math.max(0,k-.6)/.4*.5;cx.lineWidth=4;cx.strokeStyle='#000';
  const ty=y0+h*.342-k*h*.045;cx.fillStyle='#ffb0a0';cx.strokeText(`−${bd.loss.p}명`,x0+w*.3,ty);cx.fillText(`−${bd.loss.p}명`,x0+w*.3,ty);cx.strokeText(`−${bd.loss.e}명`,x0+w*.7,ty);cx.fillText(`−${bd.loss.e}명`,x0+w*.7,ty);cx.restore();}}
function drawFleetBoard(t){
 const panels=B.fleetBoard,n=panels.length,D=devicePixelRatio;
 cx.fillStyle='#101b25';cx.fillRect(0,0,W,H);
 const gap=5*D,margin=7*D,top=32*D,bottom=7*D;
 const cols=n===1?1:W>=H?(n>=5?3:2):2,rows=Math.ceil(n/cols);
 const w=(W-2*margin-(cols-1)*gap)/cols,h=(H-top-bottom-(rows-1)*gap)/rows;
 cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#ffe2a0';cx.font=`bold ${Math.min(18*D,W/24)}px serif`;
 cx.fillText(`생즉사 사즉생 · ${n}척 동시 백병전`,W/2,top/2,W-2*margin);
 for(let i=0;i<n;i++){
  const row=Math.floor(i/cols),col=i%cols,count=Math.min(cols,n-row*cols);
  const x0=(W-count*w-(count-1)*gap)/2+col*(w+gap),y0=top+row*(h+gap);
  cx.save();cx.beginPath();cx.rect(x0,y0,w,h);cx.clip();
  drawBoard(t,panels[i].bd,{w,h,x0,y0},true);cx.restore();
 }
}
// ---------- 적 차례 ----------
async function enemyPhase(){if(B.turn>=2){if(B.turn>=3||B.auto)reserveAuto('p',true);reserveAuto('e',B.turn>=3);}B.phase='e';B.sel=null;info();log('🔴 적 차례');await sleep(400);
 if(B.blockT>=B.turn){log('⚓ 호르무즈 봉쇄 — 적 배가 움직이지도 공격하지도 못해요');for(const e of ships('e')){const [ex,ey]=px(e.q,e.r);emo(ex,ey,'⚓',.8,900);}await sleep(700);}
 else for(const e of ships('e')){if(!B||B.over)return;e.turned=0;e.mp=mpOf(e);await aiTurn(e);await sleep(150);}
 if(!B||B.over)return;await fireTick();newTurn();}
// v0.35.18 J 12-20: 백병 판단 — 적 AI와 자동 전투 아군이 같은 규칙을 각자 편에서 씀 ★
// 상대보다 선원이 많거나 비슷하고 백병 힘이 adv배 이상·갈고리 확률 hookMin 이상일 때만 붙음. 다가가는 자리에서 받을 포격이 선체의 risk를 넘거나 선체가 lowHp 아래면 다가가지 않고 포격·움직임
const BD_AI={adv:1.3,hookMin:.2,risk:.45,lowHp:.3,shot:3.5};
function bdAdv(e,t){if(!e||!t||!alive(t)||!alive(e))return 0;if(e.id==='yeoldu'||t.id==='yeoldu'){if(!(e.crew>t.crew))return 0;}else if(e.crew<t.crew*.9)return 0;const r=powerOf(e)/Math.max(1,powerOf(t));if(r<BD_AI.adv||hookChance(e,t)<BD_AI.hookMin)return 0;return r;}
function bdRisk(e,g){let d=0;for(const p of ships(e.side==='e'?'p':'e'))if(p!==e&&canFire(p,g))d+=(p.guns||2)*BD_AI.shot*(e.id==='yeoldu'?1:shellMul(p));return d/Math.max(1,e.hp);}
async function bdGo(e,t){if(e.bdT===B.turn)return false;e.bdT=B.turn;await grapple(e,t,true);return true;}
// v0.35.18 J 12-20: 해전 스킵 — 첫 턴, 아무 배도 움직이기 전에만. 힘 비교(배 수·지금 내구·선원·포술·지휘/항해·장비 효과)로 유리·불리·피해 위험을 먼저 보여 주고, 확인하면 연출 없이 같은 결과 창(over)으로. 유리해도 승리·무피해 보장 없음 ★
// 나포·교체는 하지 않음(적은 가라앉거나 달아남). 이야기 결전·튜토리얼 해전은 막고 까닭을 보여 줌
const SKIP={k:7,pMin:.06,pMax:.94,fire:.6};
function skipOpen(){return B&&!B.over&&B.turn===1&&B.phase==='p'&&!B.skipDone&&!B.enemyStarts&&!ships('p').some(x=>x.acted||x.turned||x.mp<mpOf(x));}
function sidePow(side){let f=0,m=0;for(const sh of ships(side)){const gun=side==='p'?(sh.gunSk||300):(sh.gun||300),nav=side==='p'?(sh.nav||200):(sh.nav||300);f+=Math.max(1,sh.hp)*(1+(sh.guns||2)*.1)*(.6+gun/1000)*(1+(sh.accB||0)+(sh.relB||0)*.5)*(.9+nav/2500)*shellMul(sh);m+=powerOf(sh);}return {f,m,n:ships(side).length,crew:ships(side).reduce((a,x)=>a+x.crew,0),hp:ships(side).reduce((a,x)=>a+x.hp,0),hpMax:ships(side).reduce((a,x)=>a+x.hpMax,0)};}
function skipEst(){const P=sidePow('p'),E=sidePow('e');const share=SKIP.fire*P.f/Math.max(1,P.f+E.f)+(1-SKIP.fire)*P.m/Math.max(1,P.m+E.m);const p=Math.max(SKIP.pMin,Math.min(SKIP.pMax,1/(1+Math.exp(-SKIP.k*(share-.5)))));return {P,E,share,p};}
function compareSea(x){
 const P=x.P,E=x.E,v=(a,b)=>Math.abs(a-b)<.5?'비슷':a>b?'우리 우세':'적 우세';
 return {level:x.p>=.7?'유리':x.p>=.45?'비슷':'불리',fire:v(P.f,E.f),melee:v(P.m,E.m),risk:x.share>=.65?'작음':x.share>=.45?'보통':'큼'};
}
function seaRiskHTML(opt={},escape=null,firstOnMiss='e'){
 const x=seaEstimate(opt);if(!x)return '';
 const C=compareSea(x);
 const run=escape!==null?'<br>지금 회피 실패 시 '+(firstOnMiss==='e'?'적이 먼저 움직여요.':'우리가 먼저 움직여요.'):'';
 return `<p class="sea-risk-summary"><b>교전 전 전력: ${C.level}</b> · 포격 ${C.fire} · 백병 ${C.melee}<br><small>전력 비교 기준이며 직접 싸울 때의 승률은 아니에요.${run}<br>전투 중에는 기함을 가장자리로 옮겨야 함대 도주를 시도할 수 있어요.</small></p>`;
}
function skipHTML(x){const P=x.P,E=x.E;const {level:lv,risk}=compareSea(x);
  return `<b>⏩ 결과 바로 보기 — 힘 비교</b><table style="width:100%;font-size:14px;margin:6px 0"><tr><td></td><td><b>우리</b></td><td><b>적</b></td></tr><tr><td>배</td><td>${P.n}척</td><td>${E.n}척</td></tr><tr><td>내구</td><td>${Math.round(P.hp)}/${Math.round(P.hpMax)}</td><td>${Math.round(E.hp)}/${Math.round(E.hpMax)}</td></tr><tr><td>선원</td><td>${P.crew}명</td><td>${E.crew}명</td></tr><tr><td>포격 힘</td><td>${Math.round(P.f)}</td><td>${Math.round(E.f)}</td></tr><tr><td>백병 힘</td><td>${Math.round(P.m)}</td><td>${Math.round(E.m)}</td></tr></table><p>판세 <b>${lv}</b> · 스킵 승률 약 <b>${Math.round(x.p*100)}%</b> · 피해 위험 <b>${risk}</b><br><small>유리해도 질 수 있고, 이겨도 배와 선원이 상해요. 적 배를 나포·교체하려면 직접 싸우세요.</small></p><div class="row" style="justify-content:center;gap:6px"><button class="btn main" data-skp="go">⏩ 결과 바로 보기</button><button class="btn" data-skp="no">취소 — 직접 싸움</button></div>`;}
function skipPop(){if(!skipOpen())return;if(B.noSkip){pop(`<b>⏩ 결과 바로 보기</b><p>${B.noSkip}</p><div class="row" style="justify-content:center"><button class="btn main" data-skp="no">확인</button></div>`);}
 else pop(skipHTML(skipEst()));
 const h=ev=>{const t=ev.target.closest('[data-skp]');if(!t)return;scr.removeEventListener('click',h);pop('');if(t.dataset.skp==='go')skipGo();};scr.addEventListener('click',h);}
function skipGo(){if(!skipOpen()||B.noSkip||busy)return false;B.skipDone=1;B.auto=false;const x=skipEst(),win=Math.random()<x.p,sh=x.share,P=ships('p'),E=ships('e');B.st.quick=1;B.st.quickEstimate=x;
 const hurtP=(lo,hi,cl,ch)=>{for(const m of P){const f=rnd(lo,hi);m.hp=Math.max(1,Math.round(m.hp-m.hpMax*f));const loss=m.crew*rnd(cl,ch),fire=loss*SKIP.fire,melee=loss*(1-SKIP.fire);m.crew=Math.max(1,Math.round(m.crew-fire-melee*BOARD_DAMAGE));}};
 if(win){const d=Math.max(.04,Math.min(.6,(1-sh)*.9));hurtP(d*.6,d*1.2,d*.3,d*.7);if(sh<.45&&P.length>1&&Math.random()<(.5-sh)*1.5){const v=P.slice(1)[Math.random()*(P.length-1)|0];v.gone='sunk';}
  for(const e of E){e.gone='sunk';B.st.sunk++;}B.st.shots=B.st.hits=0;log('⏩ 빠른 결과 — 이겼어요');over('win');}
 else{hurtP(.45,.8,.3,.5);for(const m of P.slice(1))if(Math.random()<.25+(.5-Math.min(.5,sh))*.6){m.gone='captured';}P[0].hp=Math.max(1,Math.min(P[0].hp,Math.round(P[0].hpMax*.15)));log('⏩ 빠른 결과 — 졌어요');over('lose');}
 return win;}
// v0.35.18 J 12-20: 자동전투 전술 — 배마다 공격 기술 1~3개 우선순위. 행동할 때마다 1→2→3 중 지금 쓸 수 있는 첫 기술(실제 재사용 대기·대상 검사 그대로), 없으면 평소 이동·포격. 도주·나포·건너뛰기는 하지 않음
const tacAtk=sh=>wList(sh).filter(k=>WD[k]&&(WD[k].k==='tgt'||k==='dragon'));
function tacReady(sh,k){if(!wReady(sh,k))return false;if(k==='dragon')return dfTargets(sh).length>0;return wTargets(sh,k).length>0;}
async function tacUse(sh){if(sh.side!=='p'||!sh.tac||!sh.tac.length||!alive(sh))return false;for(const k of sh.tac){if(!tacAtk(sh).includes(k)||!tacReady(sh,k))continue;if(k==='dragon'){await dragonFire(sh);return true;}const tg=wTargets(sh,k).sort((a,b)=>a.hp-b.hp);await useW(sh,k,tg[0]);B.tacLog=(B.tacLog||[]).concat([[sh.ko,k,B.turn]]);return true;}return false;}
function tacHTML(sel){const P=ships('p');return `<b>🤖 자동전투 — 전술 선택</b><p><small>배마다 쓸 공격 기술을 누른 순서대로 1·2·3 (최대 3개). 행동할 때 1번부터 지금 쓸 수 있는 기술을 쓰고, 쓸 수 있는 게 없으면 평소처럼 움직이고 포를 쏩니다. 내구나 선원이 위험하면 먼저 뒤로 빠지고, 전투에서 이탈하지는 않아요.</small></p><label class="btn sm" style="display:inline-flex;align-items:center;gap:7px"><input type="checkbox" data-tac-duel ${B.melAuto?'checked':''}> 백병전 1:1도 자동으로</label>`+P.map((sh,i)=>{const L=tacAtk(sh),o=sel[i]||[];return `<div class="pcard" style="margin:5px 0;padding:6px"><b>${sh.fi===0?'⚑ ':''}${sh.ko}</b>${L.length?`<div class="row" style="flex-wrap:wrap;gap:5px;margin-top:4px">${L.map(k=>{const n=o.indexOf(k);return `<button class="btn sm${n>=0?' main':''}" data-tac="${i}" data-tk="${k}" style="min-height:36px">${n>=0?`<b>${n+1}</b> `:''}${WIC(k)||WD[k].ic} ${WD[k].ko}${wReady(sh,k)?'':` <small>(${wLeft(sh,k)})</small>`}</button>`;}).join('')}</div>`:`<div><small>기본 행동: 이동·포격 — 이 배에는 쓸 수 있는 공격 기술이 없어요</small></div>`}</div>`;}).join('')+`<div class="row" style="justify-content:center;gap:6px;margin-top:6px"><button class="btn main" data-tac="go">▶ 자동전투 시작</button><button class="btn" data-tac="no">취소</button></div>`;}
function tacPop(){if(B.auto||B.over)return;const P=ships('p');const sel=P.map(sh=>(sh.tac||[]).filter(k=>tacAtk(sh).includes(k)));pop(tacHTML(sel));B.tacOpen=1;
 let melAuto=!!B.melAuto;
 const h=async ev=>{if(ev.target.matches('[data-tac-duel]')){melAuto=ev.target.checked;return;}const t=ev.target.closest('[data-tac]');if(!t||!B)return;const v=t.dataset.tac;
  if(v==='no'){scr.removeEventListener('click',h);B.tacOpen=0;pop('');return;}
  if(v==='go'){scr.removeEventListener('click',h);B.tacOpen=0;pop('');P.forEach((sh,i)=>sh.tac=sel[i].slice());if(B.auto||B.over||B.phase!=='p'||busy)return;B.aim=null;B.melAuto=melAuto;B.auto=true;log('🤖 자동전투 시작 — 고른 전술 순서대로 싸워요');info();await autoPlayer();return;}
  const i=+v,k=t.dataset.tk,o=sel[i];const n=o.indexOf(k);if(n>=0)o.splice(n,1);else if(o.length<3)o.push(k);pop(tacHTML(sel));const toggle=scr.querySelector('[data-tac-duel]');if(toggle)toggle.checked=melAuto;};
 scr.addEventListener('click',h);}
// 자동전투에서만: 위험해진 배는 먼저 거리를 벌리고, 안전해지면 다시 고른 전술을 따른다.
function autoFragile(x){
 if(!x)return false;
 const hp=x.hp/Math.max(1,x.hpMax),crew=x.crew/Math.max(1,x.crewMax);
 return x.autoGuard?hp<.49||crew<.42:hp<=.34||crew<=.30;
}
function guardPlan(sh,foes){
 if(!sh.mp)return null;
 const friends=ships('p').filter(x=>x!==sh&&!autoFragile(x));
 const assess=(p)=>{
  const near=Math.min(...foes.map(e=>hdist(p,e)));let danger=0,covered=0;
  for(const e of foes){
   const d=hdist(p,e),rng=rangeOf(e);
   // 사격각은 지금만 믿지 않는다. 적도 다음에 선회하고 한 칸 가까워질 수 있다.
   danger+=(d===1?18:d===2?7:0)+(e.guns>0&&d<=rng+1?1.9*(rng+2-d)+(canFire(e,p)?5.5:0):0);
   if(d<=rng+2&&friends.some(x=>hdist(x,e)<d&&hdist(x,p)<=4))covered++;
  }
  return {danger,score:Math.min(near,6)*2.4-danger+Math.min(2,covered)*1.7};
 };
 const old=assess(sh);let pick=null,best=old.score;
 if(old.danger<=0)return null;
 for(const st of Object.values(reach(sh))){
  const end=st.path.at(-1);if(!end||end[0]===sh.q&&end[1]===sh.r)continue;
  const [q,r,f]=end,ghost={...sh,q,r,f},at=assess(ghost);
  if(at.danger>=old.danger-.15)continue;
  // 도중에 적 바로 옆을 지나는 항로는 같은 점수의 먼 쪽보다 뒤로 둔다.
  const passes=st.path.reduce((n,[x,y])=>n+(foes.some(e=>hdist({q:x,r:y},e)===1)?1:0),0);
  const sc=at.score-st.c*.23-passes*.7;
  if(sc>best+.08){best=sc;pick=st;}
 }
 return pick;
}
function battleRepair(sh){
 const rep=Math.round(sh.hpMax*(.06+(sh.rep||300)/1000*.06));const gain=Math.min(sh.hpMax-sh.hp,rep);
 sh.hp+=gain;const [x,y]=px(sh.q,sh.r);addFloat(x,y,'+'+gain,'#7fe08a');sfx('port_crate',.6);
}
async function guardTurn(sh,foes){
 const b=B,short=sh.crew<=sh.crewMax*.30;
 const move=guardPlan(sh,foes);
 if(move){
  log(`↩ ${sh.ko} · ${short?'선원 부족':'내구 위험'}으로 뒤로 빠져요`);
  await movePlan(sh,move);
  if(B!==b||!B)return 'paused';
  sh.mp=Math.max(0,sh.mp-move.c);
  if(!B.auto||B.lskSelect)return 'paused';
 }
 if(B!==b||!B.auto||!alive(sh))return 'paused';
 if(autoSigRepair(sh))return;
 if(wList(sh).includes('mend')&&wReady(sh,'mend')&&(sh.hp<sh.hpMax*.40||sh.fire&&sh.hp<sh.hpMax*.70)){await useW(sh,'mend');return;}
 if(sh.hp<sh.hpMax*.46){if(!move&&!sh.autoGuardReported)log(`🛠 ${sh.ko} · 물러날 안전한 칸이 없어 수리해요`);sh.autoGuardReported=1;battleRepair(sh);return;}
 if(move&&foes.some(e=>hdist(sh,e)<=1&&alive(e))){return;}
 if(foes.every(e=>!alive(e)||hdist(sh,e)>1)&&await tacUse(sh))return;
 const tg=foes.filter(e=>alive(e)&&hdist(sh,e)>1&&canFire(sh,e)).sort((a,b)=>a.hp-b.hp)[0];
 if(tg){sh.ammo='ball';await fire(sh,tg);return;}
}
async function aiTurn(e,pl){const foes=ships(e.side==='e'?'p':'e');if(!foes.length)return;
 if(pl&&e.side==='p'){e.autoGuard=autoFragile(e);if(e.autoGuard)return guardTurn(e,foes);e.autoGuardReported=0;if(autoSigRepair(e))return;}
 if(await tacUse(e))return;
 // 1) 바로 옆에 백병으로 확실히 이길 배가 있으면 무기보다 먼저 붙기 (가장 유리한 쪽)
 const adj=foes.filter(p=>hdist(e,p)===1).map(p=>[p,bdAdv(e,p)]).filter(x=>x[1]).sort((u,v)=>v[1]-u[1])[0];
 if(adj&&await bdGo(e,adj[0]))return;
 if(await aiW(e,'pre'))return;if(!alive(e))return;
 // 1-2) 가까운 배 중 백병 우위인 목표 (선체가 너무 상했으면 안 다가감)
 const bt=e.hp>=e.hpMax*BD_AI.lowHp?foes.filter(p=>bdAdv(e,p)).sort((u,v)=>hdist(e,u)-hdist(e,v))[0]:null;
 // 2) 지금 쏠 수 있으면 쏘기 (이동 먼저 해서 더 좋은 자리 찾기)
 const R=reach(e);let best=null,bs=-1e9;for(const k in R){const [q,r]=k.split(',').map(Number);const st=R[k];const ghost={...e,q,r,f:st.f};
  let sc=0;const tg=foes.filter(p=>canFire(ghost,p));if(tg.length)sc+=100+Math.max(...tg.map(p=>(1-p.hp/p.hpMax)*40));
  const nd=Math.min(...foes.map(p=>hdist(ghost,p)));const bdHere=bt&&hdist(ghost,bt)===1&&bdRisk(e,ghost)<=BD_AI.risk;if(bdHere)sc+=160;else{sc-=Math.abs(nd-2)*8;if(nd===1&&!(powerOf(e)>powerOf(foes.find(p=>hdist(ghost,p)===1))*1.2))sc-=30;}
  if(e.hp<e.hpMax*.25)sc+=nd*6;sc-=st.c*.5;if(sc>bs){bs=sc;best=st;}}
 if(best&&best.path.length){await movePlan(e,best);if(pl&&(!B?.auto||B.lskSelect)){e.mp=Math.max(0,e.mp-best.c);return 'paused';}}
 if(await tacUse(e))return;if(bt&&alive(bt)&&hdist(e,bt)===1&&bdAdv(e,bt)&&await bdGo(e,bt))return;
 if(await aiW(e,'post'))return;if(!alive(e))return;
 const tg=foes.filter(p=>canFire(e,p)).sort((a,b)=>a.hp-b.hp)[0];
 if(tg){const AL=ammoList(e);e.ammo=(tg.crew>e.crew*1.2||hdist(e,tg)>2)?(AL.includes('chain')&&Math.random()<.3?'chain':AL.includes('hot')&&Math.random()<.4?'hot':'ball'):(Math.random()<.4?'grape':'ball');await fire(e,tg);return;}
 const adj2=foes.filter(p=>alive(p)&&hdist(e,p)===1&&e.crew>=p.crew).sort((a,b)=>a.crew-b.crew)[0];if(adj2&&powerOf(e)>powerOf(adj2)*1.05&&hookChance(e,adj2)>.2){await bdGo(e,adj2);}}
async function autoPlayer(){if(!B||B.apRun||B.lskSelect)return;const battle=B;battle.apRun=1;try{await autoLoop();}finally{if(B===battle){B.apRun=0;if(!B.auto&&!B.over&&B.phase==='p'){B.sel=ships('p').find(x=>!x.acted)||null;B.reach=B.sel?reach(B.sel):null;}if(!B.over)info();}}}
async function autoLoop(){if(B?.turn>=2)reserveAuto('p',B.turn>=3);while(B&&B.auto&&B.phase==='p'&&!B.over&&!B.lskSelect){await lskAuto();if(!B||B.over||!B.auto||B.lskSelect)break;let sh=ships('p').find(x=>!x.acted);if(!sh&&await lskAutoEnd())sh=ships('p').find(x=>!x.acted);if(!B||B.over||!B.auto||B.lskSelect)break;if(!sh){B.sel=null;await enemyPhase();continue;}B.sel=sh;sh.mp=sh.mp??mpOf(sh);info();if(!B.auto)break;
  const r=await aiTurn(sh,true);if(!B||B.over||r==='paused')break;if(alive(sh))done(sh);else{info();checkEnd();}await sleep(100);}}
async function fireTick(){await fshipTick();for(const sh of B.ships.filter(alive)){if(sh.fire){const d=Math.round(sh.hpMax*.04);sh.hp=Math.max(0,sh.hp-d);sh.fire--;if(trOf(sh).fireShort&&sh.fire>0&&!sh._fs){sh._fs=1;sh.fire--;}if(!sh.fire)sh._fs=0;const [x,y]=px(sh.q,sh.r);addFloat(x,y,'🔥-'+d,'#ffb070');if(sh.hp<=0)await sink(sh);}}}
function newTurn(){if(B.over)return;B.turn++;if(B.turn%3===0&&Math.random()<.5){B.wind=(B.wind+(Math.random()<.5?1:5))%6;log('🌬 바람이 바뀌었어요');}
 B.phase='p';if(B.auto&&B.turn>=2)reserveAuto('p',B.turn>=3);let rdy=0;for(const sh of ships('p')){sh.acted=false;sh.turned=0;sh.mp=mpOf(sh);sh.sigArms={};if(sh.cd)for(const k in sh.cd)if(k!=='fship'&&k!=='mend'&&sh.cd[k]===B.turn)rdy=1;if(sh.dfT===B.turn)rdy=1;}if(rdy)setTimeout(()=>sfx2('wpn_cooldown_ready','ui_click'),300);for(const sh of ships('e'))sh.acted=false;
 B.sel=ships('p')[0]||null;B.reach=B.sel?reach(B.sel):null;if(!B.auto)mapEnsureVisible(B.sel);info();if(!B.auto)log(`${B.turn}턴 — 우리 차례`);if(B.auto)autoPlayer();}
// ---------- 전설 액티브 스킬 (J 12-18, 표 = jv_lsk.js JVLSK.T) ----------
const LT=()=>(window.JVLSK&&JVLSK.T)||{};
// 공격형은 함대의 실제 교전 피해로만 충전. 한 턴 양방향 최대 55점, 작은 피해는 비례 보상.
const FOC={big:100,store:200,atkCap:30,defCap:25};
const SUPPORT_SPAN={euljimundeok:2,kimyusin:2,zhengchenggong:2,murakami:3,kukiyoshitaka:3,turgutreis:1,albuquerque:1,gajahmada:1,stortebeker:2,yudayou:1};
const FOC_SUP=new Set(Object.keys(SUPPORT_SPAN));
function fcMax(id){return FOC.big;}
function fcOf(id){return B?Math.min(FOC.store,B.focus||0):0;}
function fcDamage(a,b,hp,crew,basic=false){
 if(!B||B.over||B.lskRun||B.lskBd||!a||!b||a.side===b.side||a.temp||a.bought||b.temp||b.bought||!(hp>0||crew>0)||!window.JVLSK)return;
 if(!lskList().some(id=>!FOC_SUP.has(id)&&!B.lskU?.[id]&&lskShip(id)))return;
 if(B.fcRound?.t!==B.turn)B.fcRound={t:B.turn,p:0,e:0,basic:0};
 const r=B.fcRound;
 const norm=Math.max(0,hp)/Math.max(1,b.hpMax)+Math.max(0,crew)/Math.max(1,b.crewMax);
 const points=(x,base,cap)=>x<.035?Math.floor(x*180):Math.min(cap,base+Math.floor((x-.035)*55));
 const offense=()=>Math.max(points(r.p,24,FOC.atkCap),r.basic||0);
 const total=()=>offense()+Math.min(offense(),points(r.e,20,FOC.defCap));
 const before=total();r[a.side]=Math.min(1,r[a.side]+norm);
 if(basic&&a.side==='p')r.basic=Math.min(FOC.atkCap,(r.basic||0)+1);
 const n=total()-before;if(n<=0)return;
 B.focus=Math.min(FOC.store,(B.focus||0)+n);
}
function skillCadenceWhy(id){
 if(!FOC_SUP.has(id)&&B.lskU?.[id])return '이번 해전에서 사용 완료 (전투당 1회)';
 if(!FOC_SUP.has(id)&&B.lskTurn===B.turn)return '이번 턴에 공격형 전설 기술을 이미 썼어요';
 if(FOC_SUP.has(id)){const t=B.lskReady?.[id]||0;if(B.turn<t)return `재사용 대기 · ${t}턴부터 가능`;return '';}
 if(B.turn===1)return '공격형 기술은 첫 턴에 쓸 수 없어요';
 const n=fcOf(id),m=fcMax(id);return n<m?`${m} 필요 · 지금 ${n} · 일반 포격이나 백병전으로 채워요`:'';
}
function fcBar(id,big){if(FOC_SUP.has(id)){const t=B.lskReady?.[id]||0;return ` <small class="fcm">${t>B.turn?`${t}턴부터`:lskOk(id)?'조건 필요':'게이지 무료 · 준비'}</small>`;}const v=fcOf(),m=FOC.store,ready=v>=FOC.big;
 const percent=Math.round(v/m*100);
 return `<span class="fcg${v>=m?' full':ready?' charge':''}${big?' big':''}" role="meter" aria-valuemin="0" aria-valuemax="${m}" aria-valuenow="${v}" aria-label="필살 게이지 ${v}/${m}" title="필살 게이지 ${v}/${m} · 공격형은 100 소모"><i style="width:${percent}%"></i><u style="left:50%" aria-hidden="true"></u><b>${v}/${m}</b></span>`;}
{const c=document.createElement('style');c.textContent='.fcg{position:relative;display:inline-block;vertical-align:middle;width:64px;height:16px;border-radius:5px;background:#1b2a4a;border:1px solid #0d1630;overflow:hidden;margin-left:4px}.fcg.big{width:100%;height:22px;margin:4px 0}.fcg i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#59d8be,#208785)}.fcg.charge i{background:linear-gradient(#f5d276,#9e611e)}.fcg.full i{background:linear-gradient(#fff4ba,#e2b23c 55%,#aa702a)}.fcg.full{border-color:#f6d77a;box-shadow:0 0 0 1px #f6d77a}.fcg u{position:absolute;top:0;bottom:0;width:1px;background:#0d163088}.fcg b{position:relative;display:block;text-align:center;font-size:11px;line-height:16px;color:#fff;text-shadow:0 1px 2px #000;white-space:nowrap}.fcg.big b{font-size:13px;line-height:22px}.fcm{color:#7a4a12;font-weight:700}.yscards{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;margin:6px 0;max-height:52vh;overflow:auto}.yscard{border:1.5px solid #b9a77f;border-radius:7px;background:#fffaf0;padding:5px 7px;font-size:13px;line-height:1.45}.yscard.w{border-color:#2a7a3a;background:#effaf0}.yscard.l{border-color:#9b2d20;background:#fff0ec}.yscard.i{opacity:.75;border-style:dashed}.yscard b.r{float:right}';document.head.appendChild(c);}
// 그 장수가 배치된 배에서만 발동한다. 기함 공용 직책도 기함 승선으로 본다.
function lskShip(id){const t=LT()[id],s=S();if(!t||!s||!B)return null;const who=t.hero?'hero':id;
 if(t.hero?t.hero!==s.hero:!(s.party||[]).some(m=>m?.id===id&&!m.home&&!m.fl))return null;
 let fi=(s.fleet||[]).findIndex(f=>Object.values(f.posts||{}).includes(who));
 if(fi<0&&(t.hero||Object.values(s.fpost||{}).includes(who)))fi=0;
 return fi<0?null:B.ships.find(x=>x.side==='p'&&x.fi===fi&&!x.bought&&!x.temp&&alive(x))||null;}
function legendSelectShip(a){B.sel=a;B.reach=a.acted?null:reach(a);}
function lskList(){if(!window.JVLSK)return [];return JVLSK.has('b');}
function lskOk(id,selected=false){const t=LT()[id];if(!t)return '없는 스킬';const a=lskShip(id);if(!a)return `${JVLSK.nm(id)}의 배가 전장에 없어요. 출항 전에 직책을 배치하세요`;if(selected&&B.sel!==a)return `${a.ko} 선택 후 사용`;const cadence=skillCadenceWhy(id);if(cadence)return cadence;
 const E=ships('e'),P=ships('p');
 if(id==='yisunsin'&&!E.length)return '붙을 적 배가 없어요';
 if(id==='choemuseon'&&!P.some(x=>!x.acted))return '아직 행동하지 않은 배가 없어요';
 if(id==='cheokjungyeong'&&!E.some(e=>!e.noCap))return '선장이 남은 적 배가 없어요';
 if(id==='choeyeong'&&!E.some(e=>hdist(a,e)<=3))return '최영의 배 3칸 안에 적이 없어요';
 if(id==='yeongaesomun'&&!E.some(e=>hdist(a,e)<=3))return '연개소문의 배 3칸 안에 적이 없어요';
 if(id==='gajahmada'&&!P.some(x=>x.hp<x.hpMax||x.fire))return '고칠 배나 끌 불이 없어요';
 if(id==='kimyusin'&&B.starT>=B.turn)return '이미 지휘 효과가 적용 중이에요';
 if(id==='chenzuyi'&&E.length<2)return '적이 2척 이상일 때 써요';
 if(id==='drake'&&!E.length)return '적이 없어요';
 if(id==='kunjali'&&!E.some(e=>hdist(a,e)===1))return '쿤잘리의 배에 붙은 적이 없어요';
 if(id==='qijiguang'&&!lskTargets(id).length)return '척계광이 탄 배에 붙은 적 배가 없어요';
 if(id==='yudayou'&&!E.some(e=>!e.noCap))return '선장이 남은 적 배가 없어요';
 if(id==='h_akane'&&!E.some(e=>hdist(a,e)<=4))return '4칸 안에 적이 없어요';
 if(id==='h_lin'&&E.length<2)return '적이 2척 이상일 때 써요';
 if(id==='h_lin'&&!lskTargets(id).length)return '돈이 모자라거나 돌려세울 배가 없어요';
 if(id==='turgutreis'&&!P.some(x=>x.acted))return '이번 턴에 이미 움직인 배가 없어요';
 return '';}
function adjFoes(){return ships('e').filter(e=>ships('p').some(p=>hdist(p,e)===1));}
function lskTargets(id){const t=LT()[id];const a=lskShip(id);if(!t||!a)return [];if(t.tg==='r3')return ships('e').filter(e=>hdist(a,e)<=3);if(t.tg==='r4')return ships('e').filter(e=>hdist(a,e)<=4);if(id==='h_lin')return ships('e').filter(e=>!(e.capt&&/두목/.test(e.capt))&&S().gold>=e.crew*20);if(t.tg==='adj')return ships('e').filter(e=>hdist(a,e)===1);if(id==='yudayou')return ships('e').filter(e=>!e.noCap);return ships('e');}
function addCrew(n){let left=n;for(const x of ships('p').sort((u,v)=>(v.crewMax-v.crew)-(u.crewMax-u.crew))){const k=Math.min(left,Math.max(0,x.crewMax-x.crew));if(k>0){x.crew+=k;x.addC=(x.addC||0)+k;left-=k;const [px1,py1]=px(x.q,x.r);addFloat(px1,py1,'👥+'+k,'#9fe0a0');}if(!left)break;}return n-left;}
// 내구·선원 막대 (J 12-19 「예쁘게, 그라데이션」): 둥근 틀 + 세로 광택 + 내구 비율에 따라 초록→노랑→빨강
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath();}
function hpCol(f){const L=[[0,[214,58,46]],[.3,[232,160,48]],[.6,[150,206,70]],[1,[64,200,110]]];let i=0;while(i<L.length-2&&f>L[i+1][0])i++;const [a,ca]=L[i],[b,cb]=L[i+1],t=Math.max(0,Math.min(1,(f-a)/(b-a)));return ca.map((v,k)=>Math.round(v+(cb[k]-v)*t));}
const NBI={};function navBar(x,y,w,h,f,kind,side){if(!(w>2&&h>1))return;const r=Math.max(0,Math.min(h/2,6*devicePixelRatio)),pad=Math.max(1,h*.14);cx.save();
 // 틀: 우리 = 금빛, 적 = 붉은 쇠
 const fg=cx.createLinearGradient(0,y-pad,0,y+h+pad);if(side==='p'){fg.addColorStop(0,'#f4d98a');fg.addColorStop(.5,'#a8792c');fg.addColorStop(1,'#5a3c12');}else{fg.addColorStop(0,'#9a5a50');fg.addColorStop(.5,'#4a1f1a');fg.addColorStop(1,'#1e0c0a');}
 const NB=window.JVNBAR&&JVNBAR[(kind==='hp'?'hp_':'cr_')+(side==='p'?'p':'e')];let fim=null;if(NB){fim=NBI[NB.u];if(!fim){fim=NBI[NB.u]=new Image();fim.src=NB.u;}if(!(fim.complete&&fim.naturalWidth))fim=null;}
 if(fim){const [s0,s1,s2,s3]=NB.s,FW=w/(s2-s0),FH=h/(s3-s1);cx.drawImage(fim,x-s0*FW,y-s1*FH,FW,FH);}
 else{rr(x-pad,y-pad,w+pad*2,h+pad*2,r+pad);cx.fillStyle=fg;cx.fill();rr(x,y,w,h,r);cx.fillStyle='#120d0a';cx.fill();}
 if(f>0){const c=kind==='hp'?hpCol(f):kind==='mor'?[219,163,67]:[86,160,240],lt=c.map(v=>Math.min(255,v+70)),dk=c.map(v=>Math.round(v*.55));const g=cx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,`rgb(${lt})`);g.addColorStop(.45,`rgb(${c})`);g.addColorStop(1,`rgb(${dk})`);
  cx.save();rr(x,y,w,h,r);cx.clip();cx.fillStyle=g;cx.fillRect(x,y,w*f,h);
  // 광택 + 끝선
  const gl=cx.createLinearGradient(0,y,0,y+h*.5);gl.addColorStop(0,'rgba(255,255,255,.55)');gl.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=gl;cx.fillRect(x,y,w*f,h*.5);
  cx.fillStyle='rgba(255,255,255,.75)';cx.fillRect(x+w*f-Math.max(1,h*.12),y,Math.max(1,h*.12),h);
  // 눈금 4칸
  cx.fillStyle='rgba(0,0,0,.28)';for(let i=1;i<4;i++)cx.fillRect(x+w*i/4,y+h*.2,Math.max(1,devicePixelRatio*.8),h*.6);cx.restore();}
 cx.restore();}
function lskCut(t,who,id){if(B.fast)return 0;if(window.JVCUT&&id){if(FOC_SUP.has(id)){sfx('wpn_flag',.56);return JVCUT.show(id,who,{...t,mini:true},1060);}if(t.vo)try{J().sfx(t.vo,1);}catch(e){}return JVCUT.show(id,who,t,JVCUT.has(id)?2300:1850);}if(!t.line&&!t.d)return 0;let d=document.getElementById('lskcut');if(!d){d=document.createElement('div');d.id='lskcut';document.body.appendChild(d);const st=document.createElement('style');st.textContent='#lskcut{position:fixed;left:0;right:0;top:32%;height:28%;z-index:9500;display:none;align-items:center;justify-content:center;flex-direction:column;background:linear-gradient(100deg,#0000 0,#5a0d0de6 12%,#8a1a12f0 50%,#5a0d0de6 88%,#0000 100%);color:#ffe9b0;text-shadow:0 2px 6px #000;pointer-events:none;animation:lskIn .35s ease-out}#lskcut b{font-size:clamp(20px,4.2vw,44px);letter-spacing:.08em}#lskcut i{font-style:normal;font-size:clamp(14px,2.4vw,26px);margin-top:6px}#lskcut small{opacity:.8;margin-top:4px}@keyframes lskIn{from{transform:translateX(-60%) skewX(-12deg);opacity:0}to{transform:none;opacity:1}}';document.head.appendChild(st);}
 d.innerHTML=`<small>${who}</small><b>${t.ic} ${t.ko}</b>${t.line?`<i>「${t.line}」</i>`:''}<small>${t.d||''}</small>`;d.style.display='flex';d.style.animation='none';void d.offsetWidth;d.style.animation='';if(t.vo)try{J().sfx(t.vo,1);}catch(e){}setTimeout(()=>{d.style.display='none';},2100);return 2100;}
/* J 12-19: 상위 전설 스킬 장면 그림(JVCUT 'sc_'+id) — 효과가 벌어지는 순간 2.2초 */
function lskScene(id){if(!B||B.fast||!window.JVCUT||!JVCUT.has('sc_'+id))return 0;const t=LT()[id]||{};try{sfx2('sc_'+id,'wpn_flag');}catch(e){}return JVCUT.show('sc_'+id,JVLSK.nm(id),{ic:t.ic,ko:t.ko,line:t.sl||''},2200)+150;}
const ZCG_ART=A0+'fx/jv_cut_zhengchenggong_banner.webp',zcgMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
async function zhengRally(t){
 const encounter=B;
 if(!B.fast){
  const cut=scr.querySelector('#nZcgCut'),el=cut.querySelector('img');
  el.src=ZCG_ART;cut.hidden=false;
  sfx('wpn_flag',.7);
  try{await sleep(1060);}finally{if(B===encounter)cut.hidden=true;}
 }
 if(B!==encounter||B.over)return;
 B.zcgT=B.turn+1;B.zcgFlash=performance.now();info();
 if(!B.fast){
  if(!zcgMotion.matches)for(const sh of [...ships('p'),...ships('e')]){const [x,y]=px(sh.q,sh.r);emo(x-hs*.45,y,'🚩',.83,1250);}
 }
}
const SC_OWN={yisunsin:1,choemuseon:1,cheokjungyeong:1};
function lskBanner(id){const t=LT()[id];const a=lskShip(id);const [x,y]=a?px(a.q,a.r):[W/2,H/2];emo(x,y-hs*.5,'⭐',1.4,1400);addFloat(x,y-hs*.9,`${JVLSK.nm(id)} 「${t.ko}」!`,'#ffe27a');sfx2('wpn_flag','town_courtdrum');}
// 전설·주인공 스킬은 빗나가지 않음 (J 12-19): 쓰는 동안 B.sure → 포격·박격·갈고리 반드시 맞음
async function lskUse(id,tg){if(!B||B.lskRun||B.board)return false;const encounter=B;B.lskRun=1;B.sure=1;try{return await lskUse0(id,tg);}finally{if(B===encounter){B.sure=0;B.lskRun=0;}}}
async function lskUse0(id,tg){const t=LT()[id];const why=lskOk(id,true);if(why){toast(why);return false;}if(t.tg&&!lskTargets(id).includes(tg))return false;const a=lskShip(id);busy=true;if(!FOC_SUP.has(id))B.lskTurn=B.turn;B.lskU=B.lskU||{};B.lskU[id]=(B.lskU[id]||0)+1;if(FOC_SUP.has(id)){B.lskReady??={};B.lskReady[id]=B.turn+SUPPORT_SPAN[id]+2;}else B.focus=Math.max(0,fcOf()-fcMax(id));/* J 12-19: 모든 액티브 스킬은 컷인이 완전히 사라진 뒤 시작 */const encounter=B;if(id!=='zhengchenggong'){const cw=lskCut(t,JVLSK.nm(id),id);await sleep(cw?cw+(FOC_SUP.has(id)?0:150):0);if(B!==encounter||B.over)return true;if(!FOC_SUP.has(id)){lskBanner(id);await sleep(B.fast?0:450);if(!SC_OWN[id])await sleep(lskScene(id));if(B!==encounter||B.over)return true;}}
 const E=ships('e'),P=ships('p');let msg='';
 try{
 if(id==='yisunsin'){/* J 12-19: 전 함대가 적 배 1척씩 맡아 붙고 백병전. 우리 힘 ×1.5, 선원이 적보다 적으면 차이에 비례해 더 ★ */
  const used=new Set(),landing=new Set();const pairs=[];for(const x of P.slice().sort((u,v)=>v.crew-u.crew).slice(0,5)){const c=E.filter(e=>alive(e)&&!used.has(e)).sort((u,v)=>hdist(x,u)-hdist(x,v));for(const e of c){let spot=hdist(x,e)<=1?[x.q,x.r,x.f]:null;for(let d=0;d<6&&!spot;d++){const q=e.q+DIRS[d][0],r=e.r+DIRS[d][1];if(navigable(q,r)&&!shipAt(q,r)&&!landing.has(key(q,r)))spot=[q,r,(d+3)%6];}if(spot){used.add(e);landing.add(key(spot[0],spot[1]));pairs.push([x,e,spot]);break;}}}
  for(const [x,e,sp] of pairs){x.q=sp[0];x.r=sp[1];x.f=sp[2];x.ang=null;const [qx,qy]=px(x.q,x.r);emo(qx,qy,'⚔',1.2,900);}
  if(pairs.length){sfx2('wpn_raid','naval_oars');await sleep(B.fast?0:600);await sleep(lskScene(id));}
  /* J 12-20 (9차): 효과 70% — 힘 배율의 더해지는 부분만 ×0.7(×1.5 → ×1.35, 최대 ×2.25 → ×1.875). 모든 백병전을 한꺼번에 계산해 한 화면에 카드로 보여 줌 */
  const encounter=B;const R=await fleetBoard(pairs);if(B!==encounter||!B)return true;
  if(R.length){await ysSheet(R,P.filter(x=>!pairs.some(q=>q[0]===x)));if(B!==encounter)return true;for(const r of R)if(r.h>0){const [hx,hy]=px(r.x.q,r.x.r);addFloat(hx,hy,'🩹+'+r.h,'#a8f0b0');}}msg=`${R.length}척이 적 배에 동시에 붙어 백병전`;}

 else if(id==='choemuseon'){const L=P.filter(x=>!x.acted);await broadTurn(L,tg);await sleep(lskScene(id));busy=false;await Promise.all(L.map((x,i)=>sleep(B.fast?0:i*70).then(()=>alive(tg)?fire(x,tg,{force:1,mul:2}):null)));busy=true;await broadTurn(L,null);for(const x of L){x.acted=true;x.mp=0;}msg=`${L.length}척이 ${tg.ko}에 동시 일제 사격`;}
 else if(id==='cheokjungyeong'){const L=E.filter(e=>!e.noCap);const f=L.find(e=>e.capt&&/검은 닻|두목|간부/.test(e.capt))||L.sort((u,v)=>(v.hpMax-u.hpMax)||(v.crew-u.crew))[0];const cn=f.capt||'적 선장';
  // 1) 우리 배가 적 기함 쪽으로 — 한 칸 사이를 두고(거리 2) 섬
  const home=[a.q,a.r,a.f];let spot=null,best=1e9;for(let q=0;q<40;q++)for(let r=0;r<40;r++){if(!navigable(q,r))continue;const o=shipAt(q,r);if(o&&o!==a)continue;const dd=hdist({q,r},f);if(dd!==2&&dd!==1)continue;const sc=(dd===2?0:100)+hdist({q,r},a);if(sc<best){best=sc;spot=[q,r];}}
  if(spot&&(spot[0]!==a.q||spot[1]!==a.r)){sfx('sea_sail',.5);const [tx,ty]=px(spot[0],spot[1]);await animTo(a,tx,ty,900);a.q=spot[0];a.r=spot[1];a.anim=null;}
  // 2) 홀로 날아올라 적 기함 위에 착지
  const [ax,ay]=px(a.q,a.r),[ex,ey]=px(f.q,f.r);sfx2('wpn_raid','melee_cry');B.leap={x1:ax,y1:ay,x2:ex,y2:ey,t0:performance.now(),dur:B.fast?1:650};await sleep(B.fast?0:650);sfx2('melee_clash','cannon_mast');addFx({i:5,x:ex,y:ey,sz:hs*1.6,dur:700,grow:true});emo(ex,ey-hs*.3,'💥',1.2,600);await sleep(B.fast?0:600);
  // 3) 적장을 꿇리고 칼을 들이댐
  emo(ex,ey-hs*.4,'🧎',1.1,2000);sfx2('melee_fall','ui_wrong');f.noCap=1;addFloat(ex,ey,'선장 항복!','#ffb0a0');await sleep(kneelScene(cn,f.ko));
  // 4) 적 기함 전장 이탈 (가까운 가장자리로)
  const [gx,gy]=[ex+(ex<W/2?-1:1)*W*.6,ey];sfx('sea_sail',.6);log(`🏳 ${f.ko} — 선장 ${cn}이 무릎을 꿇고 배를 물렸어요`);await animTo(f,gx,gy,B.fast?0:1100);f.anim=null;f.gone='fled';
  // 5) 우리 배는 원래 자리로
  if(a.q!==home[0]||a.r!==home[1]){const [hx,hy]=px(home[0],home[1]);await animTo(a,hx,hy,800);a.q=home[0];a.r=home[1];a.anim=null;}a.ang=null;a.f=home[2];
  B.cjkT=B.turn+1;for(const x of P){if(!alive(x))continue;const [sx,sy]=px(x.q,x.r);emo(sx,sy,'⚡',.9,1000);}msg=`${f.ko}에 홀로 뛰어들어 ${cn}을 꿇리고 쫓아냈어요 — 2턴 동안 우리 피해 ×1.5, 받는 피해 절반`;}
 else if(id==='kanggamchan'){let hp=0,cr=0;for(const e of E){const h=Math.max(1,Math.round(e.hpMax*.12)),c=Math.min(e.crew-1,Math.round(e.crew*.08));e.hp-=h;e.crew-=Math.max(0,c);hp+=h;cr+=Math.max(0,c);const [ex,ey]=px(e.q,e.r);emo(ex,ey,'🌊',1.2,1100);addFloat(ex,ey,'-'+h,'#9fd0ff');}sfx2('wpn_wind','sea_waves');B.floodT=B.turn+1;msg=`물 폭탄! 적 ${E.length}척 내구 −${hp}, 선원 −${cr} · 2턴 동안 적 이동 −2`;}
 else if(id==='euljimundeok'){B.salsuT=B.turn+1;for(const e of E){const [ex,ey]=px(e.q,e.r);emo(ex,ey,'😵',.9,1100);}msg='2턴 동안 적 공격력 ×0.6, 우리 공격력 ×1.3';}
 else if(id==='kimyusin'){for(const x of P){const [sx,sy]=px(x.q,x.r);emo(sx,sy,'🌠',1,1100);}B.starT=B.turn+1;msg='2턴 동안 우리 함대 백병 전투력 +50%, 백병전 선원 피해 −20%';}
 else if(id==='yeongaesomun'){B.nextPm=1.8;busy=false;await board(a,tg,B.auto);if(!B)return true;busy=true;let k=0;if(B&&!B.over&&alive(a)&&a.side==='p'&&(!alive(tg)||tg.side==='p')){const t2=ships('e').filter(e=>hdist(a,e)<=3).sort((u,v)=>hdist(a,u)-hdist(a,v))[0];if(t2){const [ax,ay]=px(a.q,a.r);emo(ax,ay,'🗡',1.2,900);log('🗡 다섯 자루 칼 — 다음 배로 건너가요');B.nextPm=1.5;busy=false;await board(a,t2,B.auto);if(!B)return true;busy=true;k=1;}}if(B){a.acted=true;a.mp=0;}msg=k?'두 척에 잇달아 백병전':'';}
 else if(id==='choeyeong'){B.nextPm=2;B.cyB=1;busy=false;await board(a,tg,B.auto);if(!B)return true;busy=true;B.cyB=0;a.acted=true;a.mp=0;msg='';}
 else if(id==='qijiguang'){B.yuanT=B.turn+2;const sh=a;log('🛡 원앙진 — 3턴 동안 백병전 힘 +50%, 적 갈고리가 안 걸려요');busy=false;await board(sh,tg,B.auto);if(!B)return true;busy=true;sh.acted=true;sh.mp=0;msg='';}
 else if(id==='zhengchenggong'){await zhengRally(t);if(B!==encounter||B.over)return true;msg='2턴 동안 적 백병전 힘 75%, 우리 갈고리 성공 확률 ×2';}
 else if(id==='murakami'){B.muraT=B.turn+2;for(const x of P)if(!x.acted)x.mp+=2;if(B.sel)B.reach=reach(B.sel);msg='3턴 동안 우리 이동 +2, 적 이동 −1';}
 else if(id==='kukiyoshitaka'){B.ironT=B.turn+2;for(const x of P){const [sx,sy]=px(x.q,x.r);emo(sx,sy,'⛓',.9,1000);}msg='3턴 동안 우리 배가 받는 포격 피해 −60%';}
 else if(id==='turgutreis'){const L=P.filter(x=>x.acted);for(const x of L){x.acted=false;x.turned=0;x.mp=mpOf(x);}B.sel=L[0]||B.sel;if(B.sel)B.reach=reach(B.sel);msg=`${L.length}척이 한 번 더 움직여요`;}
 else if(id==='barbarossa'){let tot=0;for(const e of E){const k=Math.min(e.crew-1,Math.round(e.crew*.1));if(k>0){e.crew-=k;tot+=k;const [ex,ey]=px(e.q,e.r);emo(ex,ey,'😱',1,1100);addFloat(ex,ey,'👥-'+k,'#ffb0a0');}}B.dreadT=B.turn+1;msg=`적 선원 ${tot}명이 바다로 뛰어내림, 2턴 동안 적 명중 −20%`;}
 else if(id==='drake'){const L=E.slice().sort((u,v)=>hdist(a,u)-hdist(a,v)).slice(0,2);for(const e of L){proj(a,e,9,.5,420,.6);}await sleep(450);for(const e of L){burn(e,2);hurt(a,e,15,0,' 🔥');}msg=`${L.map(e=>e.ko).join('·')}에 불이 붙음`;}
 else if(id==='chenzuyi'){const e=E.slice().sort((u,v)=>u.crew-v.crew)[0];e.gone='fled';const [ex,ey]=px(e.q,e.r);emo(ex,ey,'🏴',1.2,1200);msg=`${e.ko}가 겁을 먹고 달아났어요`;}
 else if(id==='albuquerque'){B.blockT=B.turn;for(const e of E){const [ex,ey]=px(e.q,e.r);emo(ex,ey,'⚓',.9,1100);}msg='이번 적 차례에 적 배가 움직이지도 공격하지도 못해요';}
 else if(id==='kunjali'){const L=E.filter(e=>hdist(a,e)===1);busy=false;for(const e of L)for(let i=0;i<3&&alive(e);i++)await fire(a,e,{force:1});busy=true;a.acted=true;a.mp=0;msg=`둘레 ${L.length}척에 3번씩 포격`;}
 else if(id==='h_haeram'){const L=E.slice().sort((u,v)=>v.hp-u.hp);let n=0;for(let i=0;i<5;i++){const e=L.filter(alive)[i%Math.max(1,L.filter(alive).length)];if(!e)break;
  let spot=null;for(let d=0;d<6&&!spot;d++){const q=e.q+DIRS[d][0],r=e.r+DIRS[d][1];if(navigable(q,r)&&!shipAt(q,r))spot=[q,r,(d+3)%6];}if(!spot)continue;
  const t=mkShip('geobukseon','p',{q:spot[0],r:spot[1],f:spot[2],fi:-1,temp:1,ko:'거북선 '+(i+1)+'호',capt:'수군도안무처치사',gunSk:700,melSk:600,nav:600});t.crew=t.crewMax;B.ships.push(t);const [tx,ty]=px(t.q,t.r);emo(tx,ty,'🐢',1.2,900);sfx2('wpn_ram','naval_oars');await sleep(350);
  busy=false;try{await dragonFire(t);if(alive(e)&&e.hp>0&&hdist(t,e)===1)await useW(t,'ram',e);}catch(x){}busy=true;n++;
  await sleep(250);const k=B.ships.indexOf(t);if(k>=0)B.ships.splice(k,1);for(const x of B.ships)if(alive(x)&&x.hp<=0)await sink(x);}
  msg=`전라도 수군도안무처치사의 거북선 ${n}척이 치고 물러났어요`;}
 else if(id==='h_akane'){let spot=null;for(let d=0;d<6&&!spot;d++){const q=tg.q+DIRS[d][0],r=tg.r+DIRS[d][1];if(navigable(q,r)&&(!shipAt(q,r)||shipAt(q,r)===a))spot=[q,r,(d+3)%6];}if(spot&&hdist(a,tg)>1){a.q=spot[0];a.r=spot[1];a.f=spot[2];const [x,y]=px(a.q,a.r);emo(x,y,'🗡',1.2,900);sfx2('wpn_raid','naval_oars');await sleep(350);}
  B.nextPm=1.35;B.nextEm=.6;busy=false;await board(a,tg,true);if(!B)return true;busy=true;a.acted=true;a.mp=0;msg='';}
 else if(id==='h_lin'){const cost=tg.crew*20;S().gold-=cost;tg.side='p';tg.bought=1;tg.fi=-1;tg.acted=true;const [x,y]=px(tg.q,tg.r);emo(x,y,'💰',1.3,1200);sfx2('port_coin','ui_coin');msg=`${J().NY(cost)}을 주고 ${tg.ko}를 우리 편으로 돌려세웠어요`;}
 else if(id==='h_graceomalley'){const bd=(tg.f+3)%6;let spot=null;for(const d of [bd,(bd+1)%6,(bd+5)%6,(bd+2)%6,(bd+4)%6,tg.f]){const q=tg.q+DIRS[d][0],r=tg.r+DIRS[d][1];if(navigable(q,r)&&(!shipAt(q,r)||shipAt(q,r)===a)){spot=[q,r,(d+2)%6];break;}}
  if(spot){a.q=spot[0];a.r=spot[1];a.f=spot[2];const [x,y]=px(a.q,a.r);emo(x,y,'🍀',1.2,900);sfx2('wpn_wind','sea_sail');await sleep(350);}tg.smokeT=0;tg.shieldT=-1;busy=false;for(let i=0;i<2&&alive(tg);i++)await fire(a,tg,{force:1});busy=true;a.acted=true;a.mp=0;msg=`${tg.ko} 뒤로 돌아 옆구리 일제 사격 두 번`;}
 else if(id==='gajahmada'){for(const x of P){const h=Math.round(x.hpMax*.3);x.hp=Math.min(x.hpMax,x.hp+h);x.fire=0;const [sx,sy]=px(x.q,x.r);addFloat(sx,sy,'+'+h,'#7fe08a');}msg='우리 배 내구 30% 회복, 불 꺼짐';}
 else if(id==='stortebeker'){B.stortT=B.turn+1;for(const x of P){const [sx,sy]=px(x.q,x.r);emo(sx,sy,'🍺',.9,1000);}msg='2턴 동안 우리 공격력 +30%, 적 공격력 −30%';}
 else if(id==='yudayou'){tg.noCap=1;const [ex,ey]=px(tg.q,tg.r);emo(ex,ey,'⚔',1.2,1200);addFloat(ex,ey,'선장 쓰러짐!','#ffb0a0');msg=`${tg.ko}의 선장 ${tg.capt||''}을 쓰러뜨렸어요 — 이 배는 선장이 없어요`;tg.capt='선장 없음';}
 if(!B)return true;log(`⭐ ${JVLSK.nm(id)} 「${t.ko}」${msg?' — '+msg:''}`);B.st.lsk=(B.st.lsk||0)+1;
 await sleep(400);if(!B)return true;for(const x of B.ships)if(alive(x)&&x.hp<=0)await sink(x);
 }finally{busy=false;}
 if(!B)return true;if(B.sel&&B.sel.acted){const nx=ships('p').find(x=>!x.acted);B.sel=nx||null;B.reach=nx?reach(nx):null;}info();checkEnd();return true;}
// 같은 프레임에 최대 다섯 실제 교전 상태를 표시. 피해와 나포는 공통 백병 로직으로 한 번씩만 정산.
async function fleetBoard(pairs){
 const encounter=B,Q=!!B.fast,panels=[],R=[];
 B.lskBd=1;B.bdQuiet=1;busy=true;
 const active=()=>B===encounter&&!B.over;
 try{
  for(const [x,e] of pairs.slice(0,5)){
   if(!alive(x)||!alive(e))continue;
   const c0=x.crew,e0=e.crew,k=x.crew<e.crew?1+Math.min(1,(e.crew-x.crew)/Math.max(1,x.crew))*.5:1;
   const pm=ysPm(k);B.nextPm=pm;B.nextHalf=1;
   const setup=beginBoard(x,e,Q);B.board=null;
   const bd=setup.bd;bd.round=1;bd.phase='fight';bd.visual=boardVisual(bd,powerOf(x,bd.pm,bd),powerOf(e,bd.em,bd));
   panels.push({bd,c0,e0,initial:setup.c0,pm,hit:boardHit(bd)});
  }
  if(!panels.length)return R;
  const t0=performance.now();for(const o of panels)o.bd.t0=t0;
  if(!Q)B.fleetBoard=panels;
  if(!Q){await sleep(RT.charge);if(!active())return R;await sleep(RT.impact-RT.charge);}
  if(!active())return R;
  for(const o of panels){applyBoardHit(o.bd,o.hit,o.initial);o.res=boardOutcome(o.bd,o.initial,true).res||'repel';}
  if(!Q){await sleep(RT.clear-RT.impact+500);if(!active())return R;}
  for(const o of panels){
   const {bd,c0,e0,pm,res}=o,x=bd.p,e=bd.e;
   settleBoard(x,e,res,o.initial,true);bd.phase=res==='p'&&e.gone!=='captured'?'surrendered':res;
   let h=0;if(!x.gone&&x.crew<c0){h=Math.max(0,Math.min(x.crewMax-x.crew,Math.round((c0-x.crew)*.2)));if(h>0){x.crew+=h;x.healed=(x.healed||0)+h;}}
   x.acted=true;x.mp=0;R.push({x,e,pm,res,pl:c0-x.crew,el:e0-e.crew,h,c0,e0});
  }
  if(!Q){boardSoundStop();await sleep(1100);}
  return R;
 }finally{if(B===encounter){boardSoundStop();B.lskBd=0;B.bdQuiet=0;B.board=null;B.fleetBoard=null;}}
}
function ysPm(k){return +(1+(1.5*k-1)*.7).toFixed(3);}
/* 이순신 함대 백병 결과판: 짝지은 배끼리 카드 한 장씩, 결과·선원 손실은 한 번만. 교전 없는 배는 지금 상태만 */
function ysSheet(R,idle){if(!B||B.fast)return Promise.resolve();const lab={p:'🏴 나포',e:'💀 빼앗김',repel:'⚔ 떼어 냄',erepel:'🛡 막아 냄'};
 const card=r=>`<div class="yscard ${r.res==='p'?'w':r.res==='e'?'l':''}"><b>${r.x.ko}</b> ⚔ ${r.e.ko}<b class="r"> ${r.res==='p'&&r.e.gone!=='captured'?'🏳 항복 · 나포 실패':lab[r.res]||r.res}</b><br><small>힘 ×${r.pm.toFixed(2)} · 우리 선원 ${r.c0}→${r.x.crew} (−${r.pl}${r.h?`, 🩹 ${r.h}명 바로 회복`:''}) · 적 선원 ${r.e0}→${r.e.crew} (−${r.el})</small></div>`;
 const ic=x=>`<div class="yscard i"><b>${x.ko}</b><b class="r">교전 없음</b><br><small>내구 ${Math.round(x.hp/x.hpMax*100)}% · 선원 ${x.crew}/${x.crewMax}</small></div>`;
 const w=R.filter(r=>r.res==='p'&&r.e.gone==='captured').length;
 return new Promise(res=>{pop(`<b>⚔ 생즉사 사즉생 — 함대 백병전</b> <small>${R.length}곳에서 동시에 · 나포 ${w}척</small><div class="yscards">${R.map(card).join('')}${idle.map(ic).join('')}</div><div class="row" style="justify-content:center"><button class="btn main" data-bd="ysok">확인</button></div>`);
  let t=null;const end=()=>{scr.removeEventListener('click',h);clearTimeout(t);pop('');res();};const h=ev=>{if(ev.target.closest('[data-bd="ysok"]'))end();};scr.addEventListener('click',h);if(B.auto)t=setTimeout(end,3500);});}
function drawLegend(){
 const e=document.getElementById('nLegend'),btn=document.getElementById('nLegendBtn'),g=document.getElementById('nLegendGauge');if(!e||!btn||!g)return;
 const L=B&&!B.over?lskList().filter(id=>lskShip(id)):[];e.hidden=!L.length;if(!L.length)return;
 const stage=B.lskSelect,attack=L.filter(id=>!FOC_SUP.has(id)),html=attack.length?fcBar():'';
 const ready=!stage&&B.phase==='p'&&!B.board&&!B.lskRun&&attack.some(id=>!lskOk(id)&&(!LT()[id]?.tg||lskTargets(id).length));
 btn.classList.toggle('is-ready',ready);
 if(g.innerHTML!==html)g.innerHTML=html;
 btn.textContent=stage==='queued'?'예약 취소':stage==='target'?'대상 선택 취소':stage==='list'?'선택 닫기':stage==='casting'?'기술 사용 중':'필살';
 btn.disabled=stage==='casting';btn.title=stage==='queued'?'아군이 조작할 수 있는 시점에 열려요':B.lskOrderOn?'필살 사용 순서 예약 중':'필살 우선순위 설정과 지원 기술';
}
function tryLegend(){
 if(!B||B.lskSelect!=='queued'||B.over||B.phase!=='p'||(B.enemyStarts&&B.turn===1)||busy||B.apRun||B.board||B.lskRun||document.querySelector('#nPop .npop'))return false;
 if(!lskList().some(id=>lskShip(id))){legendCancel();return false;}
 B.lskSelect='list';B.lskDraft=priorityOrder(B.lskOrder);B.aim=null;lskPop();drawLegend();btns();return true;
}
function legendResume(){if(!B||B.over)return;info();if(B.auto&&B.phase==='p'&&!B.apRun&&!B.lskSelect)void autoPlayer();}
function legendCancel(){
 if(!B||!B.lskSelect||B.lskSelect==='casting')return;
 const was=B.lskSelect;B.lskSelect=null;B.lskDraft=null;
 if(was==='list')pop('');if(was==='target')B.aim=null;
 legendResume();
}
async function legendCast(id,tg){
 const battle=B;if(!battle||busy||battle.apRun||!['list','target'].includes(battle.lskSelect))return;
 const why=lskOk(id,true);if(why){toast(why);return;}if(!FOC_SUP.has(id))return;if(LT()[id]?.tg&&!lskTargets(id).includes(tg))return;
 battle.lskSelect='casting';battle.aim=null;pop('');drawLegend();
 try{await lskUse(id,tg);}finally{if(B===battle){battle.lskSelect=null;legendResume();}}
}
// 필살 우선순위는 이 항해의 저장 데이터에만 들어간다.
function savedLegendOrder(s=S()){
 const x=s?.navalLegendOrder,valid=id=>typeof id==='string'&&Object.hasOwn(LT(),id)&&LT()[id].k==='b'&&!FOC_SUP.has(id);
 return {enabled:x?.enabled===true,ids:Array.isArray(x?.ids)?[...new Set(x.ids.filter(valid))]:[]};
}
function setLegendOrder(enabled,ids){
 const s=S(),prev=savedLegendOrder(s);
 const ordered=[...new Set(ids)],present=new Set(ordered),next=ordered.slice();
 // 잠시 함대에서 빠진 인물은 저장 목록의 자리를 잃지 않는다.
 const merged=prev.ids.map(id=>present.has(id)?next.shift():id).concat(next);
 s.navalLegendOrder={enabled,ids:merged};
 if(B){
  B.lskOrder=s.navalLegendOrder.ids.slice();B.lskOrderOn=enabled;
  // 교전 중 함대 상태는 건드리지 않고 이 탭 자동 저장의 설정만 갱신한다.
  try{
   const key=typeof currentAutoKey==='string'?currentAutoKey:null,raw=key&&localStorage.getItem(key),checkpoint=raw&&JSON.parse(raw);
   if(checkpoint?.hero===s.hero){checkpoint.navalLegendOrder=s.navalLegendOrder;localStorage.setItem(key,JSON.stringify(checkpoint));}
  }catch(e){/* 전투 종료 자동 저장에서 다시 반영 */}
 }else J().autosave?.();
}
function openLegendSettings(){
 const s=S();if(!s||B||document.querySelector('#jvLegendSettings[open]'))return;
 const active=document.activeElement,{enabled,ids}=savedLegendOrder(s),avail=lskList().filter(id=>!FOC_SUP.has(id));
 const draft=[...ids.filter(id=>avail.includes(id)),...avail.filter(id=>!ids.includes(id))];
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const dlg=document.createElement('dialog');dlg.className='jvh-dialog';dlg.id='jvLegendSettings';dlg.setAttribute('aria-labelledby','jvLegendSettingsTitle');
 dlg.style.cssText='width:min(520px,calc(100% - 22px));max-height:86dvh;box-sizing:border-box;border:2px solid #aa8751;border-radius:10px;background:#f5ead4;color:#372a1d;padding:10px;overscroll-behavior:contain';
 let on=enabled;
 function draw(){
  const top=dlg.scrollTop;
  dlg.innerHTML=`<header style="position:sticky;top:-10px;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#f5ead4;z-index:2"><b id="jvLegendSettingsTitle">필살기 사용 순서</b><button class="btn sm" type="button" data-lsp-close>닫기</button></header><p>공격형 필살기 순서는 옮기는 즉시 저장돼요. 자동 사용을 켜면 해전에서 쓸 수 있는 앞 순서부터 발동해요. 지원형과 항해 기술은 그대로예요.</p>
   <label style="display:block"><input type="checkbox" data-lsp-on ${on?'checked':''}> 이 순서로 자동 사용</label>
   <ol style="padding-left:24px">${draft.map((id,i)=>{const t=LT()[id],w=t.hero?'hero':id,fi=(s.fleet||[]).findIndex(f=>Object.values(f.posts||{}).includes(w)),ship=fi>=0?s.fleet[fi]:t.hero||Object.values(s.fpost||{}).includes(w)?s.fleet?.[0]:null;
    return `<li class="pcard" style="margin-top:6px;padding:5px 7px"><b>${esc(JVLSK.nm(id))} · ${esc(t.ko)}</b><br><small>${ship?esc(J().SHIP?.[ship.id]?.ko||'배치된 배'):'미배치 · 직책을 맡으면 사용 가능'}</small><div class="row" style="justify-content:flex-end;gap:5px"><button type="button" class="btn sm" data-lsp-move="${i}:-1" ${i===0?'disabled':''}>↑ 올리기</button><button type="button" class="btn sm" data-lsp-move="${i}:1" ${i===draft.length-1?'disabled':''}>↓ 내리기</button></div></li>`;}).join('')}</ol>
   ${draft.length?'':'<p>지금 정할 수 있는 공격형 필살기가 없어요. 앞으로 얻는 필살기는 목록 뒤에 추가돼요.</p>'}<button class="btn main" type="button" data-lsp-save>기본 순서 저장</button>`;
  dlg.scrollTop=top;
 }
 dlg.addEventListener('close',()=>{dlg.remove();if(active?.isConnected)active.focus();},{once:true});
 dlg.addEventListener('keydown',e=>e.stopPropagation());
 dlg.addEventListener('change',e=>{if(e.target.matches('[data-lsp-on]')&&S()===s&&!B){on=e.target.checked;setLegendOrder(on,draft);}});
 dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-lsp-close'))return dlg.close();
  if(b.hasAttribute('data-lsp-save')){if(S()!==s||B)return dlg.close();setLegendOrder(on,draft);dlg.close();toast('필살기 기본 순서를 저장했어요');return;}
  if(b.dataset.lspMove){const [i,n]=b.dataset.lspMove.split(':').map(Number),j=i+n;if(j<0||j>=draft.length)return;if(S()!==s||B)return;[draft[i],draft[j]]=[draft[j],draft[i]];setLegendOrder(on,draft);draw();const next=dlg.querySelector(`[data-lsp-move="${j}:${n}"]:not([disabled])`)||dlg.querySelector(`[data-lsp-move="${j}:${-n}"]:not([disabled])`);next?.focus();}
 });
 draw();document.body.append(dlg);dlg.showModal();
}
document.addEventListener('click',e=>{if(e.target.closest('[data-legend-settings]'))openLegendSettings();});
function priorityOrder(pref){
 const L=lskList().filter(id=>!FOC_SUP.has(id)&&lskShip(id));
 return [...new Set([...(pref||[]).filter(id=>L.includes(id)),...L])];
}
function orderCandidate(){
 if(!B?.lskOrderOn||fcOf()<FOC.big||B.turn===1||B.lskTurn===B.turn)return null;
 for(const id of priorityOrder(B.lskOrder)){
  if(lskOk(id))continue;const a=lskShip(id),t=LT()[id];
  let tg=null;
  if(t.tg){
   const list=lskTargets(id);
   if(!list.length)continue;
   if(id==='choeyeong')tg=list.slice().sort((u,v)=>v.crew-u.crew)[0];
   else if(id==='h_lin')tg=list.slice().sort((u,v)=>v.hp-u.hp)[0];
   else if(id==='h_akane'||id==='yeongaesomun')tg=list.slice().sort((u,v)=>u.crew-v.crew)[0];
   else if(id==='qijiguang')tg=list.slice().sort((u,v)=>powerOf(u)-powerOf(v))[0];
   else tg=list.slice().sort((u,v)=>u.hp-v.hp)[0];
  }
  return {id,a,tg};
 }
 return null;
}
async function castOrderedLegend(manual){
 const battle=B;if(!battle||battle.lskOrderBusy)return false;
 const choice=orderCandidate();if(!choice)return false;
 battle.lskOrderBusy=true;const prior=battle.sel;
 if(manual){battle.lskSelect='casting';drawLegend();btns();}
 try{legendSelectShip(choice.a);return await lskUse(choice.id,choice.tg);}
 finally{if(B===battle){battle.lskOrderBusy=false;if(manual){battle.lskSelect=null;if(prior&&alive(prior)&&!prior.acted)legendSelectShip(prior);if(!battle.over)legendResume();}}}
}
function tryOrderedLegend(){
 if(!B||B.over||B.auto||B.fast||B.prep||B.phase!=='p'||B.apRun||B.board||B.lskRun||B.lskOrderBusy||B.lskSelect||B.aim||busy||!B.lskOrderOn||fcOf()<FOC.big||B.lskTurn===B.turn||B.turn===1||document.querySelector('#nPop .npop'))return;
 // 프레임마다 후보를 반복 검사하지 않고 안전한 조작 시점에서만 확인.
 const now=performance.now();if(now-(B.lskOrderCheck||0)<350)return;B.lskOrderCheck=now;
 void castOrderedLegend(true).catch(e=>console.error(e));
}
function lskPop(){
 const L=lskList(),A=priorityOrder(B.lskDraft),P=L.filter(id=>FOC_SUP.has(id));
 if(!L.length)return;
 const old=document.querySelector('#nPop .pcard')?.scrollTop||0;
 B.lskDraft=A;
 const status=id=>lskOk(id)||'사용 가능';
 const item=(id,i)=>{const t=LT()[id],a=lskShip(id),used=!!B.lskU?.[id],why=status(id);return `<div class="lsk-priority-item"><div><b>${i+1}. ${t.ic} ${JVLSK.nm(id)} · ${t.ko}</b> <small>${a?.ko||'미배치'} · ${used?'사용 완료':why}</small><details><summary>효과</summary><small>${t.d}</small></details></div><div class="row"><button class="btn sm" data-n="lskup" data-k="${id}" aria-label="${JVLSK.nm(id)} 순서 올리기" ${i===0?'disabled':''}>↑</button><button class="btn sm" data-n="lskdown" data-k="${id}" aria-label="${JVLSK.nm(id)} 순서 내리기" ${i===A.length-1?'disabled':''}>↓</button></div></div>`;};
 const support=id=>{const t=LT()[id],a=lskShip(id),why=lskOk(id);return `<div class="lsk-priority-item"><div><b>${t.ic} ${t.ko}</b> <small>${JVLSK.nm(id)} · ${a?.ko||'미배치'}</small><small>${t.d}</small><small>${why||'게이지 소모 없음'}</small></div>${why?'':B.sel!==a?`<button class="btn sm" data-n="lskship" data-k="${id}">${a.ko} 선택</button>`:`<button class="btn sm main" data-n="lskuse" data-k="${id}">쓰기</button>`}</div>`;};
 pop(`<b>⭐ 필살 사용 순서</b><small style="display:block">공격형은 인물별 해전당 1회 · 한 턴에 하나 · 게이지 100 소모. 순서는 옮기는 즉시 저장돼요. 자동 사용을 켜면 조건을 만족하는 앞 순서부터 발동해요.</small>${A.length?fcBar(null,1):''}
 ${A.length?`<div class="lsk-priority-list">${A.map(item).join('')}</div><div class="row" style="justify-content:center;flex-wrap:wrap;gap:5px"><button class="btn main" data-n="lskapply">자동 사용 켜기</button>${B.lskOrderOn?'<button class="btn sm" data-n="lskoff">예약 해제</button>':''}</div>`:'<small>탑승한 공격형 필살 보유자가 없어요.</small>'}
 ${P.length?`<hr><b>지원형 · 게이지 소모 없음</b><small style="display:block">효과 종료 후 두 턴을 기다리면 다시 사용할 수 있어요.</small>${P.map(support).join('')}`:''}<div class="row" style="justify-content:center;margin-top:6px"><button class="btn sm" data-n="popx">닫기</button></div>`);
 const card=document.querySelector('#nPop .pcard');if(card){card.scrollTop=old;card.setAttribute('role','dialog');card.setAttribute('aria-label','필살 사용 순서');}
}
// 자동 전투: 조건 맞으면 씀 ★
async function lskAuto(){if(!window.JVLSK||!B||B.over)return;
 if(B.lskOrderOn){await castOrderedLegend(false);if(!B||B.over||B.lskSelect)return;}
 const P=ships('p'),E=ships('e');if(!E.length)return;
 for(const id of lskList()){if(B.lskSelect||B.apRun&&!B.auto)return;if(B.lskOrderOn&&!FOC_SUP.has(id)||lskOk(id))continue;const a=lskShip(id);let tg=null,go=false;
  if(id==='yisunsin')go=E.length>0&&!P.some(autoFragile)&&P.reduce((n,x)=>n+x.crew,0)>=E.reduce((n,x)=>n+x.crew,0)*.6;
  else if(id==='choemuseon'){go=P.filter(x=>!x.acted).length>=2&&P.every(x=>!x.acted);tg=E.slice().sort((u,v)=>u.hp-v.hp)[0];}
  else if(id==='cheokjungyeong')go=E.some(e=>!e.noCap)&&E.length>=1;
  else if(id==='choeyeong'){tg=lskTargets(id).sort((u,v)=>v.crew-u.crew)[0];go=!!tg&&!a.acted;}
  else if(id==='kanggamchan')go=E.length>=2||E.some(x=>x.hp>x.hpMax*.4);
  else if(id==='euljimundeok')go=adjFoes().length>0||B.turn===2;
  else if(id==='kimyusin')go=adjFoes().length>0||P.some(x=>!x.acted&&E.some(e=>hdist(x,e)<=Math.min(3,(x.mp||0)+1)));
  else if(id==='yeongaesomun'){tg=lskTargets(id).sort((u,v)=>u.crew-v.crew)[0];go=!!tg&&!a.acted;}
  else if(id==='qijiguang'){tg=lskTargets(id).sort((u,v)=>powerOf(u)-powerOf(v))[0];go=!!tg&&!a.acted;}
  else if(id==='zhengchenggong')go=adjFoes().length>0||E.reduce((n,e)=>n+e.crew,0)>P.reduce((n,x)=>n+x.crew,0);
  else if(id==='murakami')go=P.some(x=>!x.acted);
  else if(id==='barbarossa')go=E.some(e=>e.crew>=10);
  else if(id==='kukiyoshitaka')go=P.some(x=>x.hp<x.hpMax*.5);
  else if(id==='turgutreis')go=false;// autoLoop 끝에서 따로
  else if(id==='drake')go=E.filter(e=>hdist(a,e)<=5).length>=2;
  else if(id==='chenzuyi')go=E.length>=3;
  else if(id==='albuquerque')go=B.turn===2||P.some(x=>x.hp<x.hpMax*.5);
  else if(id==='kunjali')go=!a.acted&&E.some(e=>hdist(a,e)===1);
  else if(id==='h_haeram')go=E.length>=2||E.some(e=>e.hp>e.hpMax*.5);
  else if(id==='h_akane'){tg=lskTargets(id).sort((u,v)=>u.crew-v.crew)[0];go=!!tg&&!a.acted;}
  else if(id==='h_lin'){tg=lskTargets(id).sort((u,v)=>v.hp-u.hp)[0];go=!!tg&&E.length>=2;}
  else if(id==='h_graceomalley'){tg=E.slice().sort((u,v)=>u.hp-v.hp)[0];go=!!tg&&!a.acted;}
  else if(id==='gajahmada')go=P.some(x=>x.hp<x.hpMax*.4);
  else if(id==='stortebeker')go=adjFoes().length>0||B.turn===2;
  else if(id==='yudayou'){tg=E.filter(e=>!e.noCap).sort((u,v)=>v.crew-u.crew)[0];go=!!tg;}
  if(go&&!(autoFragile(a)&&['yeongaesomun','qijiguang','kunjali','yudayou'].includes(id))){legendSelectShip(a);await lskUse(id,tg);await sleep(200);if(!B||B.over)return;}}}
async function lskAutoEnd(){if(!window.JVLSK||!B||B.over)return false;if(!lskList().includes('turgutreis')||lskOk('turgutreis'))return false;
 if(ships('p').some(a=>ships('e').some(e=>canFire(a,e)))&&ships('e').length>=2){legendSelectShip(lskShip('turgutreis'));return await lskUse('turgutreis');}return false;}
// ---------- 끝 ----------
function checkEnd(){if(!B||B.over)return;const p=ships('p'),e=ships('e');
 if(!e.length&&!pendingReserve('e').length)return over('win');
 if(!p.length&&!pendingReserve('p').length){const fled=B.ships.some(x=>x.side==='p'&&x.gone==='fled');return over(fled?'flee':'lose');}}
function over(res){boardSoundStop();if(B)B.ships=B.ships.filter(x=>!x.bought&&!x.temp);B.over=res;B.auto=false;B.lskSelect=null;busy=false;drawLegend();const s=S();const st=B.st;if(res==='win')try{J().playBgm('victory');}catch(e){}
 // 우리 배 상태를 함대에 되돌리기
 const mine=B.ships.filter(x=>x.side==='p');let crew=0;const keep=[];
 for(const m of mine){if(m.gone==='sunk'||m.gone==='captured')continue;const f=s.fleet[m.fi];if(!f)continue;f.crewCount=Math.min(m.crewMax,m.crew);crew+=f.crewCount;f.hp=Math.max(.05,m.hp/m.hpMax);keep.push(f);}
 const shipLost=m=>m.gone==='sunk'||m.gone==='captured';
 const lostShips=mine.filter(shipLost).map(m=>m.ko);
 const cargoLost=res==='lose'?Object.values(s.cargo).reduce((n,o)=>n+(o.n||0),0):0;
 const rescued=keep.length===0;
 let gold=0,goods=[],taken=[];
 if(res==='win'){for(const e of B.ships.filter(x=>x.side==='e')){const v=J().shipPrice(e.s);gold+=Math.round(v*((e.gone==='captured'||e.gone==='surrendered')?.12:.05)*rnd(.8,1.2));}
  for(const e of st.boarded){if(Math.random()<.7){const G=J().marketGoods(J().PORTS[0]);goods.push([['비단','후추','은','구리','면포','차','칠기','유황'][Math.random()*8|0],Math.round(rnd(5,20))]);}}}
 if(!keep.length){// 배를 다 잃음 → 작은 배 한 척으로
  keep.push({id:'hyeopseon',hp:.5,posts:{}});crew=Math.max(crew,10);}
 if(window.JVSUP)JVSUP.sync();s.fleet=keep;s.ship=keep[0].id;J().FS();window.JVPOST?.norm();s.crew=Math.max(1,crew);crewSync();
 const wnN=(()=>{let w=mine.reduce((t,m)=>t+wndOf(m),0);const room=J().crewMax(J().FS())-s.crew-(s.wnd||0);w=Math.max(0,Math.min(w,room));s.wnd=(s.wnd||0)+w;return w;})();
 if(res==='lose'){for(const k in s.cargo)delete s.cargo[k];gold=-Math.round(s.gold*.3);}
 // 배가 상한 만큼 짐이 바다에 떨어짐 ★: 잃은 내구 비율(가라앉은 배는 100%) × 0.6
 let dropTxt='';if(res!=='lose'){let h0=0,lost=0;for(const m of mine){h0+=m.hpMax;lost+=(m.gone==='sunk'||m.gone==='captured')?m.hp0:Math.max(0,m.hp0-m.hp);}const fr=h0?Math.min(.9,lost/h0*.6):0;
  if(fr>.02){const d=[];for(const k in s.cargo){const o=s.cargo[k];const n=Math.round(o.n*fr);if(n>0){o.n-=n;d.push(`${k} ${n}`);if(o.n<=0)delete s.cargo[k];}}if(d.length)dropTxt=`<br>🌊 배가 부서지며 짐이 바다에 떨어졌어요: ${d.join(', ')} (${Math.round(fr*100)}%)`;}}
 s.gold=Math.max(0,s.gold+gold);
 let gtxt='';if(goods.length){const room=J().cap()-J().cargoUsed();let r=room;for(const [n,c] of goods){const t=Math.min(c,r);if(t<=0)continue;r-=t;const o=s.cargo[n]||{n:0,avg:0};o.avg=Math.round((o.avg*o.n)/(o.n+t));o.n+=t;s.cargo[n]=o;gtxt+=`${n} ${t}개 · `;}}
 s.navy=s.navy||{win:0,lose:0,flee:0,cap:0,sunk:0};s.navy[res==='win'?'win':res==='lose'?'lose':'flee']++;s.navy.cap+=st.cap.length;s.navy.sunk+=st.sunk;
 try{const fb=(res==='win'?10:res==='lose'?2:-3)+st.cap.length*3+st.sunk;J().addFB(fb,res==='win'?'해전 승리':res==='lose'?'해전 패배':'싸움에서 달아남');}catch(e){}
 try{if(window.JVSK){JVSK.battle('naval',res==='win');if(st.melee)JVSK.battle('melee',res==='win');}}catch(e){}

 const shipRows=mine.map(m=>{const lost=m.gone==='sunk'||m.gone==='captured',label=m.gone==='sunk'?'침몰':m.gone==='captured'?'빼앗김':m.gone==='fled'?'이탈':m.gone==='uncrewed'?'선원 없음':'생존';
  return `<tr><th scope="row">${m.fi===0?'⚑ ':''}${m.ko}<br><small>${label}</small></th><td>${m.c0} → ${lost?'—':m.crew}명</td><td>${Math.round(m.hp0/m.hpMax*100)}% → ${m.gone==='sunk'?'0%':Math.round(m.hp/m.hpMax*100)+'%'}</td></tr>`;}).join('');
 const endDamage=(start,end,unit)=>{const d=end-start;return `${start}→${end}${unit}${d===0?'':`<small>${d>0?'+':'−'}${Math.abs(d)}${unit}</small>`}`;};
 const impactRows=mine.map(m=>{
  const status=m.gone==='sunk'?'침몰':m.gone==='captured'?'빼앗김':m.gone==='fled'?'이탈':m.gone==='uncrewed'?'선원 없음':'생존';
  const hp=shipLost(m)?0:Math.round(m.hp/m.hpMax*100),oldHP=Math.round(m.hp0/m.hpMax*100),crew=shipLost(m)?0:m.crew;
  return `<tr><th scope="row">${m.fi===0?'기함':(m.fi+1)+'번 배'} · ${m.ko}<small>${status}</small></th><td>${endDamage(m.c0,crew,'명')}</td><td>${endDamage(oldHP,hp,'%')}</td></tr>`;
 }).join('');
 B.result={res,gold,gtxt,lostShips,cap:st.cap,boarded:st.boarded,dropTxt,shipRows,impactRows,cargoLost,rescued,injured:wnN,added:new Set(),choice:null};
 sfx(res==='win'?'jingle_legend':res==='lose'?'ui_wrong':'sea_sail',.8);battleResult();}
function fleetLimit(){return J().fleetMax||5;}
function trophyShip(e,old){return {id:e.id,hp:Math.max(.2,Math.min(1,e.hp/e.hpMax||0)),posts:{...(old?.posts||{})},crewCount:old?.crewCount||0,food:0,water:0};}
function battleResult(){
 const s=S(),r=B.result,st=B.st,{res,gold,gtxt,dropTxt}=r,room=fleetLimit()-s.fleet.length;
 const wins=res==='win',defeat=res==='lose',out=wins?'🏆 승리':defeat?'해전 패배':'⛵ 전투 이탈';
 const x=st.quickEstimate,C=x?compareSea(x):null;
 const fled=B.ships.filter(x=>x.side==='e'&&x.gone==='fled').length,failed=B.ships.filter(x=>x.side==='e'&&x.gone==='surrendered').length;
 const fired=st.shots?' · 포격 명중 '+st.hits+'/'+st.shots:'';
 const why=C?`전력을 비교해 판정했어요. 포격 ${C.fire} · 백병 ${C.melee} · 스킵 승률 약 ${Math.round(x.p*100)}%. ${wins?'승리':'패배'} 판정이 나왔어요.${wins?' 적 배 '+st.sunk+'척 침몰.':''}`
  :wins?`더 싸울 수 있는 적 배가 없어요. 침몰 ${st.sunk}척 · 나포 ${st.cap.length}척${failed?' · 항복 후 나포 실패 '+failed+'척':''}${fled?' · 적 이탈 '+fled+'척':''}${fired}.`
  :defeat?'더 싸울 수 있는 우리 배가 없어요.':'남은 배가 전장을 빠져나왔어요.';
 const reward=wins?'💰 전리품 '+J().NY(gold)+(gtxt?' · 📦 '+gtxt.replace(/ · $/,''):'')+(C?' · 스킵은 나포 없음':'')
  :defeat?'손실 · 돈 '+J().NY(-gold)+(r.cargoLost?' · 화물 '+r.cargoLost+'개':''):'전리품 없음';
 const capList=r.cap.map((e,i)=>'<div class="pcard" style="margin:6px 0"><b>'+e.ko+'</b> · <small>내구 '+Math.round(trophyShip(e).hp*100)+'%</small><div class="row">'+(e.taken?'<small>✓ 함대에 편입했어요</small>':(room>0?'<button class="btn sm main" data-n="take" data-ci="'+i+'">함대에 넣기</button>':'')+(wins?'<button class="btn sm'+(room<=0?' main':'')+'" data-n="swap" data-ci="'+i+'">기존 배와 교체</button>':''))+'</div></div>').join('');
 pop(`<b style="font-size:19px">${out}</b>${C?' <small>· 빠른 결과</small>':''}<p class="nresult-summary">${why}<br><b>${reward}</b>${dropTxt}</p>${r.impactRows?`<table class="nresult"><caption>우리 배 상태 (전투 전 → 종료)</caption><thead><tr><th scope="col">배</th><th scope="col">선원</th><th scope="col">내구</th></tr></thead><tbody>${r.impactRows}</tbody></table>`:''}<p class="nresult-cargo">현재 함대 선원 ${s.crew}명${r.injured?' · 이번 전투 부상병 '+r.injured+'명':''}${r.rescued?' · 새 배 한 척으로 돌아와요.':''}</p>${capList?'<b>나포한 배</b> <small>함대 빈자리 '+Math.max(0,room)+'척 · 반영하지 않은 나포선은 값의 30%에 팔아요.</small>'+capList:''}<button class="btn main nresult-rsp" data-n="finish">바다로 돌아가기</button>`);
}
function swapFit(e,i){
 const s=S(),r=B.result,old=s.fleet[i];
 if(!old||!J().SHIP[old.id]||!J().SHIP[e.id]||old.escort||r.added.has(old))return {why:'교체할 수 없는 배예요.'};
 // FS와 직책 계산은 표본 함대의 키/직책도 정리하므로 복사본으로만 미리 계산한다.
 const fleet=s.fleet,p=s.fpost,ship=s.ship,itm=s.itm,n=itm?.n;
 const next=fleet.map((f,j)=>j===i?{...trophyShip(e,f),k:'captured-preview:'+i+':'+e.id}:{...f,posts:{...(f.posts||{})}});
 let storage,crew,sup;
 try{s.fleet=next;s.fpost={...p};const fs=J().FS();storage=J().cap(fs);crew=J().crewMax(fs);sup=window.JVSUP?next.reduce((t,x)=>t+JVSUP.capOf(x),0):J().supMax(fs);}
 finally{s.fleet=fleet;s.fpost=p;s.ship=ship;if(itm)itm.n=n;else if(s.itm)delete s.itm;}
 const problems=[];if(J().cargoUsed()>storage)problems.push('짐 '+(J().cargoUsed()-storage)+'개를 더 실을 공간이 없어요');
 if(s.crew+(s.wnd||0)>crew)problems.push('선원·부상병을 모두 태울 공간이 없어요');
 if(Math.max(s.food||0,s.water||0)>sup+1e-6)problems.push('식량과 물을 모두 옮길 공간이 없어요');
 return {why:problems.join(' · '),storage,crew,sup};
}
function prizeSwap(e,ci,i=null){
 const r=B.result,s=S(),label=(f,j)=>(j===0?'기함 · ':(j+1)+'번 배 · ')+J().SHIP[f.id].ko;
 const old=i==null?null:s.fleet[i],fit=old?swapFit(e,i):null;
 const rows=s.fleet.map((f,j)=>{
  const why=f.escort?'왕명 호위선':r.added.has(f)?'이번 전투의 나포선':'';
  return '<div class="row" style="margin:5px 0"><b>'+label(f,j)+'</b> <small>내구 '+Math.round((f.hp??1)*100)+'%</small> '+(why?'<small>'+why+' · 교체 불가</small>':'<button class="btn sm" data-n="swapPick" data-ci="'+ci+'" data-fi="'+j+'">이 배 선택</button>')+'</div>';
 }).join('');
 r.choice=old?{ci,i,old}:null;
 pop('<b style="font-size:18px">⚓ '+e.ko+'로 기존 배 교체</b><p><small>기존 배는 포기하고 보상금은 받지 않아요. 배에 끼운 장비는 창고로 돌리고, 선원과 직책은 새 배로 옮겨요.</small></p>'+rows+
  (old?'<p><b>'+label(old,i)+' → '+e.ko+'</b><br><small>교체 후 짐칸 '+(fit.storage??'—')+' · 선원 정원 '+(fit.crew??'—')+'</small></p>'+(fit.why?'<p class="warnT">'+fit.why+'</p>':''):'<p><small>포기할 배를 선택하세요.</small></p>')+
  '<div class="row" style="justify-content:center">'+(old&&!fit.why?'<button class="btn main" data-n="swapConfirm">이 배를 포기하고 교체</button>':'')+'<button class="btn" data-n="swapCancel">취소</button></div>');
}
function prizeClick(t,k){
 const s=S(),r=B.result;if(k==='swapCancel'){r.choice=null;battleResult();return;}
 if(k==='swapConfirm'){
  const pick=r.choice;if(r.res!=='win'||!pick||s.fleet[pick.i]!==pick.old)return;
  const e=r.cap[pick.ci];if(!e||e.taken)return;const fit=swapFit(e,pick.i);if(fit.why)return prizeSwap(e,pick.ci,pick.i);
  if(window.JVSUP)JVSUP.sync();
  const f=trophyShip(e,pick.old);s.fleet[pick.i]=f;e.taken=1;r.added.add(f);r.choice=null;
  if(window.JVSUP){s.supSig=null;JVSUP.sync();}if(window.JVITEM)JVITEM.norm();if(window.JVPOST)JVPOST.norm();J().FS();crewSync();
  toast(J().SHIP[pick.old.id].ko+' 대신 '+e.ko+'를 함대에 넣었어요',2200);sfx('ui_levelup',.6);battleResult();return;
 }
 if(!['take','swap','swapPick'].includes(k))return;const ci=Number(t.dataset.ci),e=r.cap[ci];if(!e||e.taken)return;
 if(k==='take'){if(s.fleet.length>=fleetLimit())return;const f=trophyShip(e);e.taken=1;s.fleet.push(f);r.added.add(f);sfx('ui_levelup',.6);battleResult();}
 else if(r.res==='win')prizeSwap(e,ci,k==='swapPick'?Number(t.dataset.fi):null);
}
function finish(){boardSoundStop();if(!B)return;scr.querySelector('#nZcgCut').hidden=true;scr.querySelector('#nZcgState').hidden=true;const s=S();const r=B.result||{};let sold=0;for(const e of (r.cap||[]))if(!e.taken)sold+=Math.round(J().shipPrice(e.s)*.3);if(sold){s.gold+=sold;toast(`나포한 배를 팔아 ${J().NY(sold)}을 받았어요`,2600);}
 cancelAnimationFrame(raf);scr.classList.remove('on','quick-sea');const cb=onDoneCb;const res=B.over;B=null;pop('');
 try{J().autosave();}catch(e){}if(cb)cb(res,r);}
// ---------- 시작 ----------
// opt: {foes:[{id,crew?,capt?,unit?,pt?,duelSheet?,cap?}], first:'p'|'e', title, fast, onDone(res,result)}
function skipLock(opt={}){const t=S()?.tut?.g;return opt.noSkip||(t&&!t.done?'튜토리얼 해전이라 직접 싸워 봐야 해요':null);}
const FORM={
 base:{name:'기본 배치',icon:'○',desc:'기존 배치 · 보정 없음'},
 column:{name:'종렬',icon:'⋮',desc:'첫 턴 이동 +1칸 · 포격 명중 −5%p',mp:1,hit:-.05,slots:[[3,4],[2,4],[1,4],[2,3],[1,5]]},
 line:{name:'횡렬',icon:'━',desc:'포격 명중 +5%p · 첫 턴 이동 −1칸',mp:-1,hit:.05,slots:[[2,4],[2,2],[2,6],[2,1],[2,7]]},
 wedge:{name:'쐐기',icon:'›',desc:'백병 힘 +10% · 받는 포격 내구 피해 +8%',mel:1.1,armor:1.08,slots:[[3,4],[2,3],[2,5],[1,2],[1,6]]},
 wings:{name:'학익',icon:'⌁',desc:'포격 내구 피해 +8% · 백병 힘 −8%',shot:1.08,mel:.92,slots:[[1,4],[2,2],[2,6],[3,1],[3,7]]},
 escort:{name:'호위',icon:'◈',desc:'받는 포격 내구 피해 −10% · 포격 내구 피해 −8%',armor:.9,shot:.92,slots:[[1,4],[2,4],[2,3],[2,5],[3,4]]},
 loose:{name:'분산',icon:'⁙',desc:'받는 포격 선원 피해 −10% · 포격 명중 −4%p',crew:.9,hit:-.04,slots:[[2,4],[1,1],[3,7],[3,2],[1,6]]}
};
function formMod(sh,key,fallback=1){
 const f=B?.formation;return sh?.side==='p'&&!sh.temp&&!sh.reserveTurn&&f?.count>1&&B.turn<=(key==='mp'?1:2)?FORM[f.id][key]??fallback:fallback;
}
function startPlacement(side,c,r){return offToAx(side==='p'?c+1:c+COLS-BASE_COLS-1,Math.min(ROWS-2,Math.max(1,r*2)));}
function baseSlot(side,i){const col=side==='p'?1:BASE_COLS-2,slot=i%5,row=Math.min(BASE_ROWS-1,1+slot*2),extra=Math.floor(i/5);return [col+(side==='p'?-extra:extra),row];}
function formSlots(id,rows){if(id==='base')return rows.map((x,i)=>baseSlot('p',i));const a=FORM[id].slots.slice(0,rows.length);for(let i=a.length;i<rows.length;i++){const [c,r]=baseSlot('p',i);a.push([c,r]);}return a;}
function formShip(sh){return (sh.fi===0?'⚑ 기함':(sh.fi+1)+'번 배')+' · '+sh.ko;}
const formStyles=(c,r)=>`left:${26+(c-1)*23+(r%2)*4}%;top:${17+(r-1)*10.8}%`;
function formArt(id){const i=Math.max(0,Object.keys(FORM).indexOf(id)-1);return `--fx:${(i%3)*50}%;--fy:${i>=3?100:0}%`;}
function formHull(sh){return `<img src="${navalSprite(sh.id)}" alt="" draggable="false" onerror="this.src='${A0}ships/jv_ship_${sh.id}_side.webp';this.onerror=null">`;}
function formPreview(id,rows,order){
 return `<span class="nform-chart" aria-hidden="true" style="${formArt(id)}">${formSlots(id,rows).map(([c,r],i)=>`<span class="nform-dot" style="${formStyles(c,r)}">${formHull(rows.find(x=>x.fi===order[i]))}</span>`).join('')}</span>`;
}
function formCaptainJobs(prep){
 return prep.order.map(i=>({i,k:'cap',n:'선장',w:i===0?'hero':S().fleet[i]?.posts?.cap,label:'출전 직책'}));
}
function formDraw(){
 const p=B.prep,rows=ships('p'),coords=formSlots(p.id,rows),officers=formCaptainJobs(p),old=document.querySelector('#nPop .pcard')?.scrollTop||0;
 p.hidden=false;scr.querySelector('.nform-reopen').hidden=true;
 const markers=coords.map(([c,r],i)=>{const sh=rows.find(v=>v.fi===p.order[i]);return `<button class="btn sm nform-mapspot ${i===p.pick?'main':''}" data-n="formSlot" data-slot="${i}" style="${formStyles(c,r)}" aria-pressed="${i===p.pick}" aria-label="자리 ${i+1} · ${formShip(sh)}" title="${formShip(sh)}">${formHull(sh)}<span>${sh.fi===0?'⚑':sh.fi+1}</span></button>`;}).join('');
 pop(`<div class="nform"><div class="nform-head"><div><small>⚓ 출전 해도</small><h2>해전 준비 · 진형 배치</h2></div><button class="btn sm" data-n="formHide">닫기</button></div><p><small>진형을 고른 뒤 배를 끌거나 자리 두 곳을 누르면 서로 바뀌어요. 오른쪽이 적 방향이에요.</small></p>
 <div class="nform-cards">${Object.entries(FORM).filter(([id])=>id!=='base').map(([id,v])=>`<button class="btn sm nform-card ${id===p.id?'main':''}" data-n="formShape" data-form="${id}" aria-pressed="${id===p.id}">${formPreview(id,rows,p.order)}<b>${v.name}</b><small>${v.desc}</small></button>`).join('')}</div>
 <small><b>${FORM[p.id].name}</b> · ${rows.length===1?'한 척은 진형 보정 없음':FORM[p.id].desc} · 진형 보정은 2턴 종료까지(이동은 첫 턴만). 빠른 해전에는 적용 안 돼요.</small>
 <div class="nform-layout"><div class="nform-sea nform-chart" style="${formArt(p.id)}" aria-label="아군 시작 배치">${markers}</div><div class="nform-ships">${p.order.map((fi,i)=>{
  const w=officers[i].w,n=w==='hero'?J().HEROES.find(h=>h.id===S().hero)?.ko:window.JVCOMP?.C?.[w]?.ko;
  return `<div class="nform-shiprow"><button class="btn sm ${i===p.pick?'main':''}" data-n="formSlot" data-slot="${i}" aria-pressed="${i===p.pick}">${formShip(rows.find(v=>v.fi===fi))}</button>${n?`<button type="button" class="pw-person-link" data-n="formCaptain" data-person="${i}" title="선장 인물 정보">${n}</button>`:''}</div>`;
 }).join('')}</div></div>
 <div class="row nform-foot"><button class="btn" data-n="formCancel">${S().inPort==null?'전투 취소 · 바다로':'전투 취소 · 항구로'}</button><button class="btn" data-n="formShape" data-form="base">기본 배치</button><button class="btn main" data-n="formGo">이 배치로 전투 시작</button></div></div>`);
 const dialog=document.querySelector('#nPop .pcard');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','해전 준비 · 진형 배치');dialog.scrollTop=old;
}
function formAction(t){
 const p=B.prep,k=t.dataset.n,rows=ships('p');
 const back=scr.querySelector('.nform-reopen');
 if(k==='formCaptain'){if(!B.prep)return;const jobs=formCaptainJobs(B.prep),at=Number(t.dataset.person);return window.JVPOST?.openPerson(jobs[at]?.w,{opener:t,jobs,at});}
 if(k==='formOpen'){formDraw();scr.querySelector('[data-n=formHide]')?.focus({preventScroll:true});return;}
 if(k==='formHide'){p.hidden=true;pop('');document.getElementById('nRules').hidden=true;skipButton(true);back.hidden=false;back.focus({preventScroll:true});return;}
 if(p.hidden)return;
 if(k==='formCancel'){
  const state=S(),cb=onDoneCb;onDoneCb=null;formPointerReset(true);back.hidden=true;
  cancelAnimationFrame(raf);raf=0;busy=false;B=null;scr.classList.remove('on','quick-sea');pop('');
  if(cb)cb('cancelled',{});else {J().playBgm(state.inPort==null?state.sea:J().portMusic?.(J().PORTS[state.inPort])||state.sea);toast('전투를 시작하지 않았어요.',2200);}
  return;
 }
 if(k==='formGo'){back.hidden=true;
  formSlots(p.id,rows).forEach(([c,r],i)=>Object.assign(rows.find(x=>x.fi===p.order[i]),startPlacement('p',c,r)));
  B.formation={id:p.id,count:rows.length};B.prep=null;for(const x of rows)x.mp=mpOf(x);p.begin();return;
 }
 if(k==='formShape'&&Object.hasOwn(FORM,t.dataset.form)){p.id=t.dataset.form;p.pick=-1;if(p.id==='base')p.order=rows.map(x=>x.fi);formDraw();document.querySelector(`[data-form="${p.id}"]`)?.focus({preventScroll:true});}
 if(k==='formSlot'){const x=+t.dataset.slot;if(!Number.isInteger(x)||x<0||x>=rows.length)return;
  if(p.pick===-1)p.pick=x;else{[p.order[x],p.order[p.pick]]=[p.order[p.pick],p.order[x]];p.pick=-1;}formDraw();document.querySelector(`[data-slot="${x}"]`)?.focus({preventScroll:true});}
}
// Optional fictional ambush specialists use the existing trait registry. No strategic save field is written.
const AMBUSH_TRAIT='ambush_reserve';
function officerHasAmbush(w){if(!w)return false;try{return (JVTR.list(w)||[]).some(t=>(Array.isArray(t)?t[0]:t)===AMBUSH_TRAIT)}catch(e){return false}}
function ambushOfficer(f,i){const officers=[...(i===0?['hero']:[]),...Object.values(f.posts||{}).filter(x=>typeof x==='string')];return officers.find(officerHasAmbush)||null;}
function ambushEnemy(o){const officers=[o.officer,o.captId,o.cap?.id,...Object.values(o.posts||{})].filter(x=>typeof x==='string'&&window.JVCOMP?.C?.[x]);return officers.find(officerHasAmbush)||null;}
function markReserve(sh,w){if(w&&!sh.gone){sh.reserve=true;sh.reserveWho=w;sh.reserveTurn=0;}}
function canAmbushChoose(){return !!B&&!B.prep&&!B.over&&!busy&&!B.auto&&!B.apRun&&!B.lskSelect&&B.phase==='p'&&B.turn>=2&&B.turn<=3&&pendingReserve('p').length>0}
function reserveCell(sh,t,mode){if(!t||!alive(t)||t.side===sh.side)return null;const dirs=mode==='rear'?[3]:[2,4,1,5];for(const dist of [2,3,1,4])for(const offset of dirs){const d=DIRS[(t.f+offset)%6],q=t.q+d[0]*dist,r=t.r+d[1]*dist;if(navigable(q,r)&&!shipAt(q,r))return {q,r,f:(Math.round(hexAngle({q,r},t)/60)+6)%6}}return null}
function reserveHome(sh){for(let c0=1;c0<COLS;c0++)for(let r=1;r<ROWS-1;r++){const c=sh.side==='p'?c0:COLS-1-c0,p=offToAx(c,r);if(navigable(p.q,p.r)&&!shipAt(p.q,p.r))return {...p,f:sh.side==='p'?0:3}}return null}
function placeReserve(sh,t,mode,allowHome=false){if(!eligibleReserve(sh)||B.turn<2||B.turn>3&&!allowHome)return false;const spot=reserveCell(sh,t,mode)||(allowHome?reserveHome(sh):null);if(!spot)return false;Object.assign(sh,spot,{reserve:false,reserveTurn:B.turn,acted:false,turned:0,sigArms:{}});sh.mp=mpOf(sh);const [x,y]=px(sh.q,sh.r);addFloat(x,y-hs*.75,'난입!','#ffe2a0');log(sh.ko+' 난입 예비대 합류 ('+B.turn+'턴)');return true}
function reserveAuto(side,force=false){if(B.turn<2)return;const targets=ships(side==='p'?'e':'p');for(const sh of pendingReserve(side)){let did=false;for(const t of targets){if(placeReserve(sh,t,'rear')||placeReserve(sh,t,'side')){did=true;break}}if(!did&&force)placeReserve(sh,null,'side',true);}}
function drawAmbush(){const list=pendingReserve('p'),en=ships('e');pop('<h3>난입 예비대 · '+B.turn+'턴</h3><p>적선의 측면이나 후방을 선택해 등장합니다. 3턴 종료 전 미선택 예비대는 가능한 자리에 자동 합류합니다.</p>'+list.map(sh=>'<article class="pcard"><b>'+sh.ko+'</b><small> · '+(window.JVCOMP?.C?.[sh.reserveWho]?.ko||'난입 특성')+'</small>'+en.map(t=>'<div class="row"><span>'+t.ko+'</span>'+['side','rear'].map(m=>'<button class="btn sm" data-n="ambushPlace" data-fi="'+sh.fi+'" data-target="'+B.ships.indexOf(t)+'" data-mode="'+m+'" '+(reserveCell(sh,t,m)?'':'disabled')+'>'+(m==='side'?'측면':'후방')+'</button>').join('')+'</div>').join('')+'</article>').join('')+'<button class="btn sm" data-n="popx">닫기</button>');}

function prepareBattle(opt,useReserve=false){
 const s=S(),_ns=skipLock(opt),pref=savedLegendOrder(s);
 J().FS();crewSync();
 const w=J().windAt(s.sea,s.day);const wd=Math.round((((w.to-90)%360)+360)%360/60)%6;
 B={lskOrder:pref.ids,lskOrderOn:pref.enabled,captureTier:captureFleetTier(s.fleet),noSkip:_ns,enemyStarts:opt.first==='e',c0:s.crew,ships:[],turn:1,phase:'p',wind:wd,sel:null,reach:null,fast:!!opt.fast,auto:false,over:null,st:{shots:0,hits:0,sunk:0,cap:[],boarded:[],board:0,melee:0}};
 // 우리 함대
 const hs0=s.fleet;const heroSt=(window.JVDUEL&&JVDUEL.DH[s.hero])?JVDUEL.DH[s.hero].st:[70,70,70,70,70];
 const skH=s.skill||{};
 hs0.forEach((f,i)=>{const m=mkShip(f.id,'p',{fi:i});const spd=J().shipSpeedGrade?.(f,i,s);if(Number.isFinite(spd)&&spd!==m.s.spd)m.s={...m.s,spd};m.sig=window.JVSIG?.forShip(s,i)||[];if(window.JVITEM){const X=JVITEM.shipFx(i).fx;m.hpMax=J().shipMaxHP(m.s,X.hull);m.crewMax=Math.round(m.crewMax*(1+X.crew));m.rngB=X.rng;m.accB=X.acc;m.relB=X.rel;}if(window.JVSTAT)m.accB=(m.accB||0)+JVSTAT.accAdd(i);if(window.JVTECH){m.accB=(m.accB||0)+JVTECH.accAdd();m.relB=(m.relB||0)+JVTECH.relAdd();}m.crew=f.crewCount||0;if(!m.crew)m.gone='uncrewed';m.hp=Math.max(1,Math.round(m.hpMax*(f.hp==null?1:f.hp)));m.hp0=m.hp;
  m.gunSk=Math.max(skH.gun||100,300);m.melSk=Math.max(skH.mel||100,300);m.nav=skH.nav||200;m.rep=skH.rep||200;m.cap={tong:heroSt[0],mu:heroSt[1]};if(i===0)m.capt=(J().HEROES.find(h=>h.id===s.hero)||{}).ko;
  const [c,r]=baseSlot('p',i);const ax=startPlacement('p',c,r);m.q=ax.q;m.r=ax.r;m.f=0;if(useReserve)markReserve(m,ambushOfficer(f,i));B.ships.push(m);});
 (opt.foes||[{id:'kobaya'}]).forEach((o,i)=>{const m=mkShip(o.id,'e',o);m.flag=o.flag||'blackanchor';if(o.crew)m.crew=o.crew;const [c,r]=baseSlot('e',i);const ax=startPlacement('e',c,r);m.q=ax.q;m.r=ax.r;m.f=3;if(useReserve)markReserve(m,ambushEnemy(o));B.ships.push(m);});
 B.terrain=coastArena(s);B.depth=arenaDepth(s,B.terrain);for(const x of B.ships){x.c0=x.crew;x.mp=mpOf(x);}if(useReserve&&B.ships.some(eligibleReserve))B.noSkip=true;
}
function seaEstimate(opt={}){
 if(B||!S())return null;
 const Jv=J(),state=S();let copy;
 try{copy=typeof structuredClone==='function'?structuredClone(state):JSON.parse(JSON.stringify(state));}
 catch(e){try{copy=JSON.parse(JSON.stringify(state));}catch(err){return null;}}
 try{Jv.S=copy;prepareBattle(opt);return ships('p').length&&ships('e').length?skipEst():null;}
 finally{B=null;Jv.S=state;}
}
function seaSkipPreview(opt={}){
 if(B||skipLock(opt)||opt.first==='e')return '';
 const estimate=seaEstimate(opt);return estimate?skipHTML(estimate):'';
}
function quickSea(opt={}){
 if(B||skipLock(opt)||opt.first==='e')return false;
 ui();prepareBattle(opt);if(!ships('p').length||!ships('e').length){B=null;return false;}
 onDoneCb=opt.onDone||null;busy=false;scr.classList.add('on','quick-sea');return skipGo();
}
// Normal commissioned battle tracks: shuffle exactly one full cycle before any repeat.
let lastBattleBgm=null,battleBgmBag=[],battleBgmPlayed=new Set();
function navalBattleMusic(){
 const valid=k=>typeof k==='string'&&typeof BGM!=='undefined'&&Object.hasOwn(BGM,k)&&typeof BGM[k]==='string'&&!!BGM[k];
 const defaults=['battle1','battle2'],configured=Array.isArray(window.JVNAV_BGM_TRACKS)?window.JVNAV_BGM_TRACKS:defaults;
 let list=[...new Set(configured.filter(valid))];if(!list.length)list=defaults.filter(valid);if(!list.length)list=['battle1'];
 const available=new Set(list);
 // If the playlist changes, discard removed songs and weave only new, unplayed songs into this cycle.
 battleBgmBag=battleBgmBag.filter(k=>available.has(k));
 for(const k of list)if(!battleBgmPlayed.has(k)&&!battleBgmBag.includes(k)){
  battleBgmBag.splice(Math.floor(Math.random()*(battleBgmBag.length+1)),0,k);
 }
 if(!battleBgmBag.length){
  battleBgmPlayed.clear();battleBgmBag=list.slice();
  for(let i=battleBgmBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[battleBgmBag[i],battleBgmBag[j]]=[battleBgmBag[j],battleBgmBag[i]];}
 }
 // Avoid immediate repeats across cycle boundaries (when two or more songs are available).
 if(battleBgmBag.length>1&&battleBgmBag[0]===lastBattleBgm){const j=1+Math.floor(Math.random()*(battleBgmBag.length-1));[battleBgmBag[0],battleBgmBag[j]]=[battleBgmBag[j],battleBgmBag[0]];}
 lastBattleBgm=battleBgmBag.shift();battleBgmPlayed.add(lastBattleBgm);return lastBattleBgm;
}
function start(opt){if(window.sceneWait&&!(B&&!B.over)&&(storyOn()||duelOn()))return sceneWait(()=>storyOn()||duelOn(),()=>start(opt));ui();try{window.closePops&&closePops();}catch(e){}img(`${A0}fx/jv_fx_grapple.webp`);img(`${A0}fx/jv_fx_dragonfire.webp`);opt=opt||{};if(!opt.fast){lskList().forEach(id=>window.JVCUT?.warm?.(id));if(lskList().includes('zhengchenggong'))img(ZCG_ART);}scr.querySelector('#nZcgCut').hidden=true;scr.querySelector('#nZcgState').hidden=true;if(!opt.fast)BOARD_SCENES.forEach(boardSceneImage);const s=S();onDoneCb=opt.onDone||null;
 const notice=document.getElementById('nSigNotice');if(notice){clearTimeout(notice._t);notice.hidden=true;}mapReset();scr.querySelector('.nform-reopen').hidden=true;prepareBattle(opt,true);img(NAV_ART+'ocean.webp');for(const sh of B.ships)img(navalSprite(sh.id));if(!opt.fast)ships('p').forEach(boardAllies);scr.classList.remove('quick-sea','nboard-live','nfleet-board');scr.classList.add('on');layout();mapOverview();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
 B.bgm=opt.bgm||navalBattleMusic();try{J().playBgm(B.bgm);}catch(e){}
 B.sel=ships('p')[0]||null;if(!B.sel&&!pendingReserve('p').length){over('lose');return B;}
 const battle=B,begin=()=>{if(B!==battle||B.over)return;opt.onBegin?.();B.reach=B.sel?reach(B.sel):null;info();mapOverview();log(opt.title||'⚔ 적 함대와 맞섰어요!');pop('');
  if(opt.first==='e'){B.sel=null;B.reach=null;B.phase='e';info();setTimeout(()=>{if(B===battle&&!B.over)enemyPhase();},600);}
 };
 const guided=S()?.tut?.g&&!S().tut.g.done;
 if(!opt.fast&&!guided&&ships('p').length){B.prep={id:'base',order:ships('p').map(x=>x.fi),pick:-1,begin};info();formDraw();document.querySelector('#nPop [data-n=formShape]')?.focus({preventScroll:true});}
 else begin();
 return B;}
const RULES=`• <b>출전 진형</b>: 시작 전에 배치와 자리를 고를 수 있어요. 진형 보정은 2턴 종료까지(이동은 첫 턴만)이며, 한 척과 빠른 해전에는 적용 안 돼요.<br>• <b>전장 26×18</b>: 가로·세로가 각각 두 배로 넓어진 육각 해도예요. 기본 확대에서 기존 함선 크기를 유지해요. 끌어서 이동하고, 전체 버튼으로 모든 칸을 보며, ◎로 선택 함선에 돌아와요. 두 손가락 또는 PC 마우스 휠로 확대·축소할 수 있어요.<br>• <b>⭐ 전설 스킬</b>: 공격형은 첫 턴 이후에 사용하며, 일반 포격과 백병전으로 피해를 주면 게이지가 차요. 최대 200까지 모으고 쓸 때 100을 소모해요. 지원형은 처음부터 쓸 수 있고, 효과가 끝난 뒤 두 턴을 기다려요. 공격형은 인물마다 해전당 1회, 한 턴에 하나만 써요. 필살 버튼에서 사용 순서를 정하고 예약하면 조건을 만족하는 공격형부터 자동으로 발동해요. 지원형은 게이지 없이 반복 사용해요.<br>• <b>배마다 무기가 달라요</b>: 사격 방식(2연사 명중 +8% · 3연사 · 5연속 발 수 +15% · 전열 일제 사격 두 번), 특수 무기 버튼(몇 턴에 한 번, 버튼에 남은 턴), 고유 특성(배 정보 ✦). 군·균 배는 🔥 화공선을 한 판에 1번 띄울 수 있어요. 적도 자기 배 무기를 써요.<br>
• 차례마다 우리 배를 하나씩 골라 <b>이동 → 행동 1번</b>(포격 · 갈고리 · 수리 · 대기 · 이탈).<br>
• <b>이동</b>: 앞으로 1칸 = 1, 60° 돌기 = 1. 이동 칸 = 2 + 속도÷3, 바람을 등지면 +1, 맞바람이면 −1(맞바람 7 이상은 손해 없음). 선회 7 이상인 배는 차례마다 한 번 공짜로 돎. 항해 숙련 Lv6 이상 +1.<br>
• <b>포격</b>: 화포는 <b>옆구리</b>로 쏨. 이물 쪽은 1/3만, 고물 쪽은 못 쏨(거북선·열두 척은 사방). 사거리 2칸 + 화포 4 이상 +1, 8 이상 +1. 명중은 포술 숙련·거리로 정해짐.<br>
• <b>⚫ 철환</b> = 배 몸체 피해 · <b>💥 산탄</b> = 선원 피해(사거리 −1). 철환은 가끔 불을 냄(몇 턴 동안 내구가 줄어듦).<br>
• <b>🪝 갈고리</b>(이웃 칸): 갈고리가 걸려야 백병전이 시작됨. 걸릴 확률 약 55% (백병 숙련이 높고 선원이 많으면 ↑, 적 배가 더 빠르면 ↓, 15~90%). 빗나가면 그 차례는 끝.<br>• <b>⚔ 백병전</b>: 양쪽에 싸울 선원과 기세가 남으면 다음 합으로 넘어가요. 보통 최대 3합, 백병 특화가 실제로 발동하면 최대 4합이에요. 첫 합에 부대가 맞붙은 뒤 적 지휘관이 무작위로 1대1을 걸 수 있어요. 자동전투에서는 전술 선택의 ‘백병전 1:1도 자동으로’를 켜야 이 도전을 처리해요. 합마다 받는 선원 피해는 이전의 절반이에요. 선원 피해나 사기 차이만으로 바로 나포하지 않고, 적 전력이 무너지면 나포해요. 선원 수 × 백병 숙련 × 선장 무력·통솔로 겨룸. 적 전력이 무너지면 배를 <b>나포</b>해요.<br>
• <b>🐉 화염</b>(거북선·열두 척만): 뱃머리 앞 2칸 부채꼴의 적 모두에게 불길. 선원과 내구에 피해를 주고 반드시 불이 붙어요. 3턴에 한 번.<br>• <b>✦ 직책 특화기</b>: 지정 직책에 배치된 인물의 명령을 직접 선택해요. 자동전투에서는 AI가 골라요. 전투 화면의 직책 특화기에서 효과와 최근 발동을 볼 수 있어요. 사용한 기술은 다음 턴부터 다시 쓸 수 있어요.<br>• <b>⛵ 함대 도주</b>: 기함을 가장자리로 옮겨 시도. 성공률은 서로의 속도, 우리 항해 숙련, 적과의 거리를 반영해요(10~90%). 실패하면 다음 턴에 다시 시도할 수 있어요. 가장자리에서 <b>이 배 이탈</b>을 누르면 선택한 배만 전장에서 빼요. 함대가 전장을 떠나면 전리품은 없어요.<br>
• 배가 상하면 상한 만큼 실은 짐 일부가 바다에 떨어짐.<br>• 이기면 전리품(돈·짐)을 얻어요. 적 항복 시 출전 함대 평균 티어(반올림, 호위선 제외)보다 낮으면 50%, 동급 25%, +1티어 10%, +2 이상 1%로 나포해 함대에 넣거나 30% 값에 팔아요. 나포 실패해도 항복은 승리로 계산해요. 지면 짐을 모두 잃고 돈 30%를 잃음. 상한 배는 항구 조선소에서 수리.`;
function abort(){boardSoundStop();if(!B)return false;try{busy=false;if(!B.over)B.over='fled';pop('');finish();}catch(e){console.error(e);B=null;scr.classList.remove('on');}return true;}
window.JVNAV={_viewGeometry:{projected,unprojected,flat,hexAngle,visualHeading,px,pxToHex,bounds:BOARD_BOUNDS,baseBounds:BASE_BOUNDS,cols:COLS,rows:ROWS,offToAx,inMap,navigable,coastArena,seaTile,arenaDepth,arenaGeo,depthBand,stepCost,viewport:()=>({W,H,hs,ox,oy,mapZ,mapX,mapY,mapMinZ,mapBot,mapYaw}),screenToHex:(x,y)=>pxToHex((x-mapX)/mapZ,(y-mapY)/mapZ),hexToScreen:(q,r)=>{const [x,y]=px(q,r);return [x*mapZ+mapX,y*mapZ+mapY]},navalSprite,arcOf,inBow},captureFleetTier,captureChance,layoutEditable:()=>!!(B&&B.phase==='p'&&!B.over&&!B.board&&!busy&&!B.auto&&!B.apRun&&!B.lskSelect&&!B.lskRun),unitSet,start,abort,quickSea,seaSkipPreview,seaRiskHTML,skipLock,_foeDuelP:foeDuelP,_hotOn:hotOn,HOT,get B(){return B},_lsk:lskUse,lskOk,lskShip,_hook:hookChance,_pow:(x)=>powerOf(x,1),_ePhase:enemyPhase,WP,WD,TR,_useW:(a,k,b)=>useW(a,k,b),wTargets:(a,k)=>wTargets(a,k),_fire:(a,b)=>fire(a,b),_ai:(e)=>aiTurn(e),info:()=>info(),fcOf,fcMax,FOC,FOC_SUP,ysPm,lskList,_lskAuto:()=>lskAuto(),skipPop,skipGo,skipEst,skipOpen,SKIP,tacPop,tacAtk,tacUse,bdAdv,bdRisk,BD_AI,_board:(a,b)=>board(a,b,true),dragonFire,dfTargets,reach,canFire,mpOf,hdist,RULES};
})();
