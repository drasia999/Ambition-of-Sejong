/* Optional ambient paint on outdoor scenes. No game-state writes or synthetic
   weather: rain is added only when the shared port atmosphere says it rains. */
(()=>{
'use strict';
if(window.JVNATURELIFE)return;window.JVNATURELIFE={version:1};
const d=document, mq=matchMedia('(prefers-reduced-motion: reduce)');
const A='assets/ui/jv_nature_', controls='button,a,input,textarea,select,label,summary,[role=button],[role=link],.sg-slot,.sg-cell,.mgrid-card,.mgrid-slot,[data-tab],canvas';
const MODALS='dialog[open],.sg-cover,.shipv,.awask,.flwin,.lskwin,#story.on,#duel.on,#navw.on,.shop-market-detail,.warew';
// Verified water lanes from the existing hand-painted port backgrounds.
const lanes={hanyang:[.38,.72,.79],ganghwa:[.37,.72,.86],haeju:[.32,.72,.85],jeju:[.32,.73,.86],busanpo:[.38,.72,.85],hakata:[.36,.65,.80],sakai:[.43,.60,.86],quanzhou:[.37,.69,.88],fuzhou:[.32,.70,.86],guangzhou:[.32,.69,.85],calicut:[.33,.65,.85],lisbon:[.36,.69,.87],london:[.38,.71,.85],barcelona:[.38,.66,.84],constantinople:[.34,.66,.85]};
const art={flag:1,boat:1,flowers:4,fisher:4,hat:1,cover:4};
const words={
 flag:['바람이 제법 부네요.'],
 boat:['어이, 저쪽 배 조심하시오!','오늘은 고기가 좀 잡히려나.'],
 flowers:['나비가 날아간다.','꽃잎이 살짝 흔들린다.'],
 fisher:['쉿! 모처럼 입질이 왔소.','이런, 물고기가 놀랐잖소!','오늘 저녁은 생선국이겠군.'],
 hat:['내 모자! 어이쿠, 바람이야!','저 모자 좀 잡아 주시오!'],
 cover:['아이고, 물건이 젖겠다!','비가 와도 장사는 해야지요.']
};
const hash=s=>[...String(s)].reduce((h,c)=>(h*33+c.charCodeAt(0))>>>0,5381);
const item=(kind,x,y,size,dx=0,dy=0)=>({kind,x,y,size,dx,dy});
function install(){
 const panel=d.querySelector('#panel'),pin=d.querySelector('#panelIn');if(!panel||!pin)return;
 let current=null,layer=null,raf=0,resize=null,active=[],bubble=null,bubbleTimer=0;
 const cache=new Map(),last=new Map(),net=()=>panel.dataset.jvWeather;
 function plan(){
  if(mq.matches||d.hidden||!panel.matches('.port.on'))return null;
  const s=window.JV?.S,p=s?.inPort!=null?JV.PORTS[s.inPort]:null;
  if(!p)return null;
  const port=p.ko||p.i||'',v=hash(port),rain=['rain','squall'].includes(net()),phase=panel.dataset.jvPhase||'day';
  const market=pin.querySelector('.mgrid-stage'),main=pin.querySelector('.pmain'),facility=main?.dataset.facility;
  if(market&&innerWidth>=680&&market.getBoundingClientRect().width>=480){
   const reg=market.dataset.mgridRegion;
   // East Asian attire is used only in an East Asian painted street. Other
   // regions still receive props/animals that need no region-specific costume.
   const arr=[item('hat',.36,.31,.115,.20,.12)];
   if(!rain&&phase!=='night'&&reg==='east')arr.push(item('fisher',.56,.64,.19));
   if(rain&&reg==='east')arr.push(item('cover',.37,.79,.26));
   return {host:market,source:market,tag:'market:'+reg+':'+rain+':'+phase,items:arr,fit:'stretch',seed:v};
  }
  const training=pin.querySelector('.jv-training-scene');
  if(training&&facility==='train'&&!rain&&phase!=='night'){
   return {host:training,source:training,tag:'training-flowers',items:[item('flowers',.90,.97,.16)],fit:'stretch',seed:v};
  }
  const scenic=pin.querySelector('.jv-scenic-view'),kind=scenic?.closest('.jv-scenic-layout')?.dataset.scenicKind;
  if(scenic&&kind==='investment'&&facility==='yard'){
   // The shipyard's painted scene has dock at the right. This spot remains
   // in the frame in the wide (but not the tightly cropped narrow) layout.
   const arr=[item('flag',.76,.33,.17),item('hat',.74,.52,.12,-.15,.11)];
   if(!rain&&phase!=='night')arr.push(item('flowers',.92,.97,.12));
   return {host:scenic,source:scenic,tag:'yard:'+rain+':'+phase,items:arr,fit:'cover',pos:[1,1],seed:v};
  }
  if(panel.matches('.port.on:is(.pview,.pscenic)')){
   const src=panel.style.backgroundImage,key=JV.portKey(p),lane=lanes[key],paint=window.PBG?.now?.(key);
   if(!lane||!src||typeof paint!=='string'||!paint.startsWith('data:image/jpeg')||!src.includes(paint))return null;
   // Only put the boat into the water of verified harbor images.
   return {host:panel,source:panel,tag:'harbor:'+port+':'+rain+':'+phase,items:[item('boat',lane[0],Math.min(.94,lane[2]+.045),.105,lane[1]-lane[0],0)],fit:'harbor',seed:v};
  }
  return null;
 }
 function crop(el,px=.5,py=.5,aspect=16/9){const r=el.getBoundingClientRect(),w=Math.max(r.width,r.height*aspect),h=w/aspect;return{x:r.left+(r.width-w)*px,y:r.top+(r.height-h)*py,w,h};}
 function same(p){return current?.host===p.host&&current.tag===p.tag&&layer?.isConnected;}
 function clear(){layer?.remove();if(current&&current.host!==panel)resize?.unobserve(current.host);current=null;layer=null;active=[];if(bubble)bubble.hidden=true;}
 function schedule(){if(!raf)raf=requestAnimationFrame(paint);}
 function make(p){
  clear();current=p;layer=d.createElement('div');layer.className='jv-nature-layer';layer.dataset.natureScene=p.tag;layer.setAttribute('aria-hidden','true');
  if(p.host===panel)panel.insertBefore(layer,pin);else p.host.append(layer);
  if(p.host!==panel)resize?.observe(p.host);
  active=p.items.map((it,i)=>{alpha(it.kind);const e=d.createElement('span');e.className='jv-nature-sprite jv-nature-'+it.kind;e.dataset.natureKind=it.kind;e.style.setProperty('--nature-img','url("'+A+it.kind+'.webp")');e.style.setProperty('--nature-delay',(-(p.seed%11)+i*3)+'s');layer.append(e);return {it,e};});
 }
 function paint(){
  raf=0;const p=plan();if(!p){clear();return;}if(!same(p))make(p);
  const r=p.host.getBoundingClientRect(),s=p.fit==='stretch'?{x:r.left,y:r.top,w:r.width,h:r.height}:crop(p.source,...(p.pos||[.5,.5]));
  for(const {it,e} of active){
   // Sprite sheets are square cells. Match design proportions by scene height.
   const pos=factor=>{const size=s.h*it.size*factor,y=s.y-r.top+s.h*it.y-size,dy=s.h*it.dy;let x=s.x-r.left+s.w*it.x-size*.5,dx=s.w*it.dx;
    if(it.kind==='boat'){const end=Math.min(r.width-size,x+dx);x=Math.max(0,x);dx=end-x;}
    const fits=size>=18&&(it.kind!=='boat'||dx>=size*.6)&&Math.min(x,x+dx)>=0&&Math.max(x,x+dx)+size<=r.width&&Math.min(y,y+dy)>=0&&Math.max(y,y+dy)+size<=r.height&&!(p.tag.startsWith('yard:')&&r.height<180);
    return fits?{size,x,y,dx,dy}:null;};
   const layout=(it.kind==='boat'&&pos(1.15))||pos(1);
   e.hidden=!layout;if(!layout)continue;const {size,x,y,dx,dy}=layout;
   e.style.setProperty('--nature-size',size+'px');e.style.setProperty('--nature-left',x+'px');e.style.setProperty('--nature-top',y+'px');e.style.setProperty('--nature-dx',dx+'px');e.style.setProperty('--nature-dy',dy+'px');
  }
 }
 // Alpha-aware tap interactions in normal scene panels, never consume an
 // existing actor or control gesture. The scenic whole-screen port menu
 // remains untouched; clicking the panorama still opens the port menu.
 function alpha(kind){
  let a=cache.get(kind);if(a)return a.ready?a:null;a={ready:false};cache.set(kind,a);
  const im=new Image();im.onload=()=>{try{const c=d.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const b=g.getImageData(0,0,c.width,c.height).data;a.w=c.width;a.h=c.height;a.p=new Uint8Array(c.width*c.height);for(let i=0;i<a.p.length;i++)a.p[i]=b[i*4+3];a.ready=true;}catch(_){}};im.src=A+kind+'.webp';return null;
 }
 function hit(x,y,t){
  if(!current||panel.matches('.pscenic')||!t?.closest||!panel.contains(t)||t.closest(controls)||d.querySelector(MODALS)||window.JVLIFEREACT?.hitAt?.(x,y,t))return null;
  for(const {it,e} of active.slice().reverse()){
   const r=e.getBoundingClientRect(),st=getComputedStyle(e);if(e.hidden||+st.opacity<.35||x<r.left||x>=r.right||y<r.top||y>=r.bottom)continue;
   const a=alpha(it.kind);if(!a||!r.width||!r.height)continue;
   const n=art[it.kind]||1,frame=n>1?Math.round((parseFloat(st.backgroundPositionX)||0)*(n-1)/100):0,u=Math.floor((frame+(x-r.left)/r.width)*a.w/n),v=Math.floor((y-r.top)/r.height*a.h);
   if(u>=0&&v>=0&&u<a.w&&v<a.h&&a.p[v*a.w+u]>80)return e;
  }return null;
 }
 function say(e){
  const k=e.dataset.natureKind,t=Date.now(),prev=last.get(k)||{t:0,i:-1};if(t-prev.t<1000)return;const i=(prev.i+1)%words[k].length;last.set(k,{t,i});
  if(!bubble){bubble=d.createElement('div');bubble.className='jv-nature-speech';bubble.setAttribute('role','status');d.body.append(bubble);}
  bubble.hidden=false;bubble.textContent=words[k][i];
  const r=e.getBoundingClientRect(),b=bubble.getBoundingClientRect();bubble.style.left=Math.max(5,Math.min(innerWidth-b.width-5,r.left+r.width/2-b.width/2))+'px';bubble.style.top=Math.max(5,Math.min(innerHeight-b.height-5,r.top-b.height-5))+'px';
  clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>bubble.hidden=true,2300);
  if(!mq.matches)e.animate?.([{translate:'0 0'},{translate:'0 -3px'},{translate:'0 0'}],{duration:350});
 }
 let down=null,ids=new Set(),claim=null;
 addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType!=='touch')return;ids.add(e.pointerId);if(ids.size!==1){down=null;return;}const a=hit(e.clientX,e.clientY,e.target);down=a?{id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),a}:null;},{capture:true,passive:true});
 addEventListener('pointermove',e=>{if(down?.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>9)down=null;},{capture:true,passive:true});
 function up(e){ids.delete(e.pointerId);const p=down;down=null;if(e.type==='pointerup'&&p?.id===e.pointerId&&!ids.size&&performance.now()-p.time<390&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<9&&hit(e.clientX,e.clientY,e.target)===p.a){claim={x:e.clientX,y:e.clientY,t:performance.now()};say(p.a);}}
 addEventListener('pointerup',up,{capture:true,passive:true});addEventListener('pointercancel',up,{capture:true,passive:true});
 addEventListener('click',e=>{if(!claim)return;const c=claim;claim=null;if(performance.now()-c.t<450&&Math.hypot(e.clientX-c.x,e.clientY-c.y)<12&&!e.target.closest(controls)){e.preventDefault();e.stopImmediatePropagation();}},true);
 resize=window.ResizeObserver?new ResizeObserver(schedule):null;resize?.observe(panel);
 const observer=new MutationObserver(schedule);observer.observe(pin,{childList:true});observer.observe(panel,{attributes:true,attributeFilter:['class','style','data-jv-weather','data-jv-phase']});
 window.addEventListener('resize',schedule,{passive:true});pin.addEventListener('scroll',schedule,{capture:true,passive:true});
 d.addEventListener('visibilitychange',()=>{down=null;ids.clear();claim=null;schedule();});mq.addEventListener?.('change',schedule);
 // Warm the alpha cache only for the scenes currently used.
 setTimeout(()=>active.forEach(a=>alpha(a.it.kind)),800);
 schedule();
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
