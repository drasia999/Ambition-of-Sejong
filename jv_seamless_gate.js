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
 function warn(region,ops={}){
  if(region?.id==null||typeof ops.toast!=='function')return false;
  const state=ops.state??null,id=String(region.id),key=shown.get(id),time=Date.now();
  if(key&&key.state===state&&time-key.time<3500)return true;
  shown.set(id,{time,state});
  const detail=(typeof ops.describe==='function'&&ops.describe(region.id))||'<small>먼저 관련 이야기를 진행하거나 이어지는 항로를 열어야 해요.</small>';
  if(typeof ops.sfx==='function')ops.sfx('ui_locked',.6);
  const label=typeof ops.name==='function'?ops.name(region):region.ko;
  ops.toast(`🔒 「${esc(label||'이 해역')}」에는 아직 갈 수 없어요.<br>${detail}`,6500);
  return true;
 }
 root.JVSEAMLESSGATE={candidate,warn};
})(typeof window==='object'?window:globalThis);
