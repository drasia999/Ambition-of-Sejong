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
 // Anchor to a real layout slot, never to the transient contents below it.
 // Facility headers are re-rendered on transactions; the same button is
 // reinserted in the same slot rather than choosing a new screen coordinate.
 function shown(e){return !!e&&e.isConnected&&e.getClientRects().length>0;}
 function slot(){
   const role=d.querySelector('#postw.on .pw-profile-overlay .pw-profile-card>header')||d.querySelector('#postw.on .pwmodal .pwfoot')||d.querySelector('#postw.on .pwh');if(shown(role))return role;
   const overlays=[...d.querySelectorAll('.sg-cover,.shipv')].filter(shown);
   const top=overlays.sort((a,b)=>(parseInt(getComputedStyle(a).zIndex)||0)-(parseInt(getComputedStyle(b).zIndex)||0)).pop();
   const head=top?.querySelector('.sg-head,.svhd');if(shown(head))return head;
   const battle=d.querySelector('#navw.on:not(.quick-sea) .ntop');if(shown(battle))return battle;
   const harbor=d.querySelector('#panel.port.on:not(.pscenic) .port-quick');if(shown(harbor))return harbor;
   const sea=d.querySelector('#hud.on #hudTL');if(shown(sea)){let cell=sea.querySelector('.jv-fs-sea-slot');if(!cell){cell=d.createElement('span');cell.className='jv-fs-sea-slot';sea.append(cell);}return cell;}
   return d.body;
 }
 function position(){
   const host=slot(),docked=host!==d.body;
   if(fixed.parentElement!==host)host.append(fixed);
   fixed.classList.toggle('jv-fs-docked',docked);
   if(!docked){
     const scenic=!!d.querySelector('#panel.pscenic.on');
     fixed.classList.toggle('jv-fs-scenic',scenic);
   }else fixed.classList.remove('jv-fs-scenic');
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
 new MutationObserver(records=>{if(!fixed.isConnected&&!d.querySelector('dialog[open]')){if(timer)clearTimeout(timer);sync();return;}if(records.some(r=>!(r.target instanceof Element)||!r.target.closest(own)))schedule();}).observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open']});
 window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule);
 d.addEventListener('fullscreenchange',schedule);d.addEventListener('webkitfullscreenchange',schedule);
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
