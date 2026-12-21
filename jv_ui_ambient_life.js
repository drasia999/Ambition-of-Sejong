/* Small, painted, decorative loops. No simulation state, game time or button
   handlers are changed. Grounded art points are measured on the respective
   16:9 paintings and mapped through the same centered/cover cropping. */
(()=>{
'use strict';
const ART={
 cat:'assets/ui/jv_life_cat.webp', dog:'assets/ui/jv_life_dog.webp',
 bird:'assets/ui/jv_life_bird.webp', foliage:'assets/ui/jv_life_foliage.webp',
 pottery:'assets/ui/jv_life_pottery.webp', courtship:'assets/ui/jv_life_courtship.webp'
};
const mq=matchMedia('(prefers-reduced-motion: reduce)');
const pt=(kind,x,y,size,dx=0,dy=0,delay=0)=>({kind,x,y,size,dx,dy,delay});
const EAST=new Set(['joseon','ming','japan','ryukyu','south']);
function install(){
 const panel=document.querySelector('#panel'),pin=document.querySelector('#panelIn');
 if(!panel||!pin)return;
 let layer=null,host=null,key='',raf=0,sprites=[],observed=null;
 const resize=window.ResizeObserver?new ResizeObserver(schedule):null;
 resize?.observe(panel);
 function clear(){
  if(layer?.isConnected)layer.remove();
  if(observed&&observed!==panel)resize?.unobserve(observed);
  observed=null;layer=null;host=null;key='';sprites=[];
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(paint);}
 // Assets are independent sprites; the authored image itself never moves.
 const cover=(el,posX=.5,posY=.5)=>{
  const r=el.getBoundingClientRect(),w=Math.max(r.width,r.height*16/9),h=w*9/16;
  return {x:r.left+(r.width-w)*posX,y:r.top+(r.height-h)*posY,w,h};
 };
 const stretch=el=>{const r=el.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height};};
 function plan(){
  if(mq.matches||!panel.matches('.port.on'))return null;
  const main=pin.querySelector('.pmain'),facility=main?.dataset.facility,region=main?.dataset.tavernRegion;
  const stage=pin.querySelector('.mgrid-stage');
  if(stage&&stage.getBoundingClientRect().width>=490&&innerWidth>=680){
   const r=stage.dataset.mgridRegion;
   const cat=pt('cat',.56,.94,.105,0,0,-.5);
   const dog=pt('dog',.38,.965,.105,.17,-.025,-5);
   const bird=pt('bird',.42,.205,.055,.145,-.075,-12);
   const foliage=pt('foliage',.055,.215,.15,0,0,-1);
   const items=[bird];
   if(['east','arab','europe'].includes(r))items.push(cat);
   else items.push(dog);
   if(['america','ocean'].includes(r))items.push(foliage);
   if(window.JVLOCALACTOR?.region(window.JV?.PORTS?.[window.JV?.S?.inPort])==='joseon')items.push(pt('courtship',.385,.73,.22,0,0,-8));
   return {host:stage,source:stage,fit:'stretch',tag:'market:'+r,items};
  }
  const supply=pin.querySelector('.jv-supply-paint');
  if(supply&&facility==='supply'){
   const east=region==='joseon';
   // Both warehouse paintings share clear stones in the lower-right half.
   return {host:supply,source:supply,pos:[.65,.5],tag:'supply:'+region,
    items:[pt('cat',east ? .69 : .72,.93,.115,0,0,-.8),...(east?[pt('pottery',.60,.82,.25,0,0,-6)]:[])]};
  }
  const view=pin.querySelector('.jv-scenic-view');
  const investment=view?.closest('.jv-scenic-layout')?.dataset.scenicKind==='investment';
  if(view&&investment&&['main','yard'].includes(facility)){
   if(facility==='yard')return {host:view,source:view,pos:[1,1],tag:'yard-invest',items:[
      pt('dog',.67,.94,.12,.11,0,-3),pt('bird',.48,.17,.065,.17,.01,-8),pt('foliage',.90,.18,.15,0,0,-1)]};
   return {host:view,source:view,pos:[.72,1],tag:'industry-invest',items:[
      ...(region==='joseon'?[pt('pottery',.78,.89,.26,0,0,-9)]:[]),pt('cat',.66,.96,.09,0,0,-1)]};
  }
  if(view&&facility==='inn'){
   const body=view.closest('.pbody');
   const own=getComputedStyle(view).backgroundImage.includes('jv_bg_tavern_');
   if(body&&view.getBoundingClientRect().height>=165){
    // Match either the older body painting or the new separate room painting.
    // Only one quiet cat in the unoccupied floor, not another pair of people
    // alongside the nearer indoor residents.
    const spots={japan:[.68,.96],joseon:[.54,.96],ming:[.56,.95],south:[.53,.94],
      arab:[.69,.94],india:[.69,.94],swahili:[.69,.94],europe:[.61,.93]};
    const [x,y]=spots[region]||spots.europe;
    return {host:view,source:own?view:body,pos:own?[region==='japan' ? .6 : .5,1]:[.5,.42],tag:'tavern:'+region,
      items:[pt('cat',x,y,.105,0,0,-2)]};
   }
  }
  const full=panel.matches('.port.on:is(.pscenic,.pview)');
  if(full||view&&['main','train'].includes(facility)&&!investment){
   // Only where an actual harbor backdrop is already painted. Never put
   // decorative birds on the terrain-map placeholder or on an indoor panel.
   const src=panel.style.backgroundImage;
   if(src&&(/data:image\/jpeg|assets\/ports\/|assets\/am_carib\//.test(src))){
    return {host:full?panel:view,source:panel,tag:full?'harbor-full':'harbor-view',
     items:[pt('bird',.35,.18,.046,.29,-.055,-9)]};
   }
  }
  return null;
 }
 function make(p){
  const full=p.host===panel;
  layer=document.createElement('div');layer.className='jv-life-layer';
  layer.setAttribute('aria-hidden','true');layer.dataset.lifeScene=p.tag;
  if(full)panel.insertBefore(layer,pin);else p.host.append(layer);
  sprites=p.items.map(item=>{
   const a=document.createElement('span');a.className='jv-life-sprite jv-life-'+item.kind;
   a.setAttribute('aria-hidden','true');
   a.style.setProperty('--life-art',`url("${ART[item.kind]}")`);
   a.style.setProperty('--life-delay',item.delay+'s');
   layer.append(a);return a;
  });
  host=p.host;key=p.tag;
  if(host!==panel){observed=host;resize?.observe(host);}
 }
 function paint(){
  raf=0;
  const p=plan();if(!p){clear();return;}
  if(!layer?.isConnected||key!==p.tag||host!==p.host){clear();make(p);}
  const hr=host.getBoundingClientRect();
  const src=p.fit==='stretch'?stretch(p.source):cover(p.source,...(p.pos||[.5,.5]));
  // For a narrow investment strip the yard picture uses 160% auto rather
  // than cover. Do not invent a ground coordinate beyond the visible crop.
  const narrowInvest=p.tag.endsWith('-invest')&&hr.height<170;
  for(let i=0;i<p.items.length;i++){
   const it=p.items[i],a=sprites[i],size=src.h*it.size;
   let left=src.x-hr.left+src.w*it.x-size*.5,
     top=src.y-hr.top+src.h*it.y-size,
     dx=src.w*it.dx,dy=src.h*it.dy;
   const moving=it.kind==='bird'||it.kind==='dog';
   if(it.kind==='bird'){
    // A cropped sky can retain the visible part of a straight flight path.
    // Never shift a ground actor; this clipping is for air alone.
    const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
    const endX=left+dx,endY=top+dy;
    if(endX>=0&&left<=hr.width-size&&Math.max(top,endY)>=0){
     left=clamp(left,0,Math.max(0,hr.width-size));
     top=clamp(top,0,Math.max(0,hr.height-size));
     dx=clamp(endX,0,Math.max(0,hr.width-size))-left;
     dy=clamp(endY,0,Math.max(0,hr.height-size))-top;
    }
   }
   const pad=it.kind==='foliage'?size*.4:0;
   // All of the movement path (not just the first pose) must fit. This also
   // avoids drawing a partly cropped animal into the neighboring UI column.
   const fits=!narrowInvest&&size>=(it.kind==='bird'?10:15)&&
    (it.kind!=='bird'||Math.abs(dx)>=size*1.15)&&
    Math.min(left,left+dx)>=-pad&&Math.max(left,left+dx)+size<=hr.width+pad&&
    Math.min(top,top+dy)>=0&&Math.max(top,top+dy)+size<=hr.height+pad;
   a.hidden=!fits;
   if(!fits)continue;
   a.style.setProperty('--life-left',left+'px');a.style.setProperty('--life-top',top+'px');
   a.style.setProperty('--life-size',size+'px');
   a.style.setProperty('--life-dx',(moving?dx:0)+'px');a.style.setProperty('--life-dy',(moving?dy:0)+'px');
  }
 }
 const observer=new MutationObserver(schedule);
 // portUI replaces #panelIn's direct child. Our nested decorative additions
 // are outside this observer, so they cannot cause recursive observer churn.
 observer.observe(pin,{childList:true});
 observer.observe(panel,{attributes:true,attributeFilter:['class','style']});
 window.addEventListener('resize',schedule,{passive:true});
 pin.addEventListener('scroll',schedule,{passive:true,capture:true});
 document.addEventListener('visibilitychange',schedule);
 window.addEventListener('pageshow',schedule);
 if(mq.addEventListener)mq.addEventListener('change',schedule);else mq.addListener(schedule);
 schedule();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});
else install();
})();
