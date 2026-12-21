/* Global fullscreen controls. Existing JVFS keeps native API and iOS fallback;
   existing JVTOUCH keeps sea/battle map gestures. */
(() => {
 'use strict';
 const d=document, own='.jv-fs-global,.jv-fs-modal';
 const ui='button,a[href],input,textarea,select,label,summary,[role=button],[role=link],[contenteditable=true],[onclick],.sg-slot,.sg-cell,.fp-ship,.ptab,[data-tab],[data-shipview],[data-items],[data-char],[data-post]';
 const make=cls=>{const b=d.createElement('button');b.type='button';b.className='btn '+cls;b.dataset.fs='1';b.textContent='⛶';b.title='전체화면 켜기';b.setAttribute('aria-label',b.title);return b;};
 const fixed=make('jv-fs-global');fixed.id='jvGlobalFS';d.body.append(fixed);
 function labels(){
   const on=!!window.JVFS?.isFS(),label=on?'전체화면 끄기':'전체화면 켜기';
   d.querySelectorAll(own).forEach(b=>{if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);if(b.title!==label)b.title=label;if(b.textContent!==(on?'🗗':'⛶'))b.textContent=on?'🗗':'⛶';});
 }
 function position(){
   const v=window.visualViewport,w=fixed.offsetWidth||38,h=fixed.offsetHeight||38,W=v?.width||innerWidth,H=v?.height||innerHeight,ox=v?.offsetLeft||0,oy=v?.offsetTop||0;
   const safe=getComputedStyle(fixed),s=k=>Math.max(8,parseFloat(safe.getPropertyValue('--fs-safe-'+k))||0);
   const l=ox+s('left'),r=ox+W-s('right')-w,t=oy+s('top'),b=oy+H-s('bottom')-h;
   const port=!!d.querySelector('#panel.port.on'),nav=!!d.querySelector('#navw.on');
   const first=port&&W/H>1.2?[[l,b],[r,t],[l,t],[r,b]]:nav?[[r,oy+H*.23],[l,t],[r,t],[l,b],[r,b]]:[[r,t],[l,t],[l,b],[r,b]];
   const choices=[...first,[r,oy+H*.26],[l,oy+H*.26],[r,oy+H*.52],[l,oy+H*.52],[r,oy+H*.72],[l,oy+H*.72]];
   let best=null;
   for(const [i,[x,y]] of choices.entries()){
     if(x<ox||y<oy||x+w>ox+W||y+h>oy+H)continue;
     let score=i*3;
     for(const dx of [4,w/2,w-4])for(const dy of [4,h/2,h-4]){
       const e=d.elementsFromPoint(x+dx,y+dy).find(n=>!n.closest(own));if(!e)continue;
       if(e.closest(ui))score+=100;
       if(e.closest('header,.phead,.pfoot,.pstat,.nbar,.ntop,.port-quick,.prail,#hudL,#hudR,.sg-head,.svhd,.nlegend'))score+=24;
       if(e.closest('dialog,.pcard,.pbody,.svin,p,h1,h2,h3,.nlog'))score+=7;
     }
     if(!best||best.score>score)best={x,y,score};
   }
   if(best){fixed.style.left=best.x+'px';fixed.style.top=best.y+'px';fixed.style.right='auto';fixed.style.bottom='auto';}
 }
 let timer=0;
 function sync(){
   timer=0;const open=Array.from(d.querySelectorAll('dialog[open]'));
   for(const dlg of open)if(!dlg.querySelector('.jv-fs-modal')){
     const b=make('jv-fs-modal'),head=dlg.querySelector(':scope > header');
     if(head)head.append(b);else{const row=d.createElement('div');row.className='jv-fs-modal-row';row.append(b);dlg.prepend(row);}
   }
   if(fixed.hidden!==(open.length>0))fixed.hidden=open.length>0;
   if(!fixed.hidden)position();labels();
 }
 function schedule(){if(!timer)timer=setTimeout(sync,100);}
 new MutationObserver(records=>{if(records.some(r=>!(r.target instanceof Element)||!r.target.closest(own)))schedule();}).observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open']});
 window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule);
 d.addEventListener('fullscreenchange',schedule);d.addEventListener('webkitfullscreenchange',schedule);
 d.addEventListener('scroll',schedule,{capture:true,passive:true});
 // Count only nearby, short, single-finger taps on non-control surfaces.
 // Existing sea and naval canvases are excluded: they use the delayed JVTOUCH
 // gesture, which avoids issuing a move or attack when entering fullscreen.
 let down=null,prev=null,active=new Set(),suppress=null;
 const cancel=()=>{down=null;prev=null;};
 function surface(t){
   if(!(t instanceof Element)||t.closest(ui+',canvas,#story.on,#duel.on'))return null;
   if(t.matches('.sg-cover,.shipv,.awask,[data-svclose]'))return null;
   return t.closest('dialog[open],[role=dialog],[role=alertdialog],.sg-cover,.shipv,.awask,.scr.on,#navw.on')||d.body;
 }
 window.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch')return;active.add(e.pointerId);
   if(active.size!==1){cancel();return;}const host=surface(e.target);if(!host||window.JVLIFEREACT?.hitAt(e.clientX,e.clientY,e.target)){cancel();return;}
   down={host,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};
 },{capture:true,passive:true});
 window.addEventListener('pointermove',e=>{if(down?.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>12)cancel();},{capture:true,passive:true});
 function end(e){
   if(e.pointerType!=='touch')return;const a=down;active.delete(e.pointerId);down=null;
   if(e.type!=='pointerup'||!a||a.id!==e.pointerId||active.size||performance.now()-a.t>240||Math.hypot(e.clientX-a.x,e.clientY-a.y)>12){prev=null;return;}
   const now=performance.now(),near=prev&&prev.host===a.host&&now-prev.t<=270&&Math.hypot(a.x-prev.x,a.y-prev.y)<=33,count=near?prev.count+1:1;
   prev={host:a.host,x:a.x,y:a.y,t:now,count};
   if(count===3){prev=null;suppress={x:e.clientX,y:e.clientY,t:now};window.JVFS?.go();}
 }
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,end,{capture:true,passive:true});
 window.addEventListener('click',e=>{if(!suppress)return;const s=suppress;suppress=null;if(performance.now()-s.t<400&&Math.hypot(e.clientX-s.x,e.clientY-s.y)<18&&!e.target.closest(ui)){e.preventDefault();e.stopImmediatePropagation();}},true);
 sync();
})();
