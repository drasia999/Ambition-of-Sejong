// Common icon shelves. The details live beneath the originals so buy/sell and comparison handlers keep their event scope.
(function(){
'use strict';
const tileSel='.sg-slot', overlaySel='.sg-cover';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let active=null,peek=null,held=null,skip=null,lastTouch=0,quick=null;
const QUICK_MS=320,TOUCH_QUICK_MS=440;
let lastQuickTouch=0,lastQuickTile=null;
let id=0;
function render(list,opt={}){
 if(!list?.length)return '';
 const label=esc(opt.label||'상품'),sort=window.JVLISTSORT?.shelf(list,opt);if(sort)list=sort.list;
 return `<div class="sg-shelf">${sort?.bar||''}${opt.guide===false?'':`<small class="sg-instr sg-instr-pc">아이콘 위에 마우스를 올리면 정보를 보고, 누르면 자세히 볼 수 있어요.</small><small class="sg-instr sg-instr-touch">아이콘을 누르거나 길게 누르면 상품 정보가 떠요.</small>`}<div class="sg-grid" role="group" aria-label="${label}" data-sg-theme="${esc(opt.theme||'standard')}"${sort?.attrs||''}${opt.theme==='yard'||opt.ship?' data-sg-ships':''}>${list.map((e,k)=>`<div class="sg-cell"${sort?.rowAttrs(e)||''}><button type="button" class="sg-slot" data-sg-key="${esc(e.key??k)}" ${e.quickBuy?'data-sg-quick="buy" ':e.quickSell?'data-sg-quick="sell" ':''}${[1,2,3].includes(e.profit)?`data-sg-profit="${e.profit}" `: ''}aria-label="${esc(e.name)} 상세 정보${e.priceLabel?', '+esc(e.priceLabel):''}" aria-haspopup="dialog" aria-expanded="false" data-sg-name="${esc(e.name)}"><span class="sg-icon" aria-hidden="true">${e.icon||'<span class="sg-empty">◆</span>'}</span></button>${e.price?`<small class="sg-price" aria-hidden="true">${esc(e.price)}</small>`:''}${e.meta||''}<template data-sg-info>${e.detail||''}</template>${e.hover?`<template data-sg-peek>${e.hover}</template>`:''}</div>`).join('')}</div></div>`;
}
const cell=b=>b.closest('.sg-cell');
// Keep the section at the top of the reader stable as descriptions change length.
const anchorSel='[data-detail-anchor],.jvsig-profile,.cbio,.csec,.qtc-group>h4,.sg-content h4,.rc-profile-body h4';
function anchorKey(el){
 if(el.matches('.jvsig-profile'))return 'signature';
 if(el.matches('.cbio'))return 'bio';
 return el.dataset.detailAnchor||el.firstChild?.textContent?.trim()||el.textContent.trim();
}
function captureScroll(box){
 const top=box.scrollTop,r=box.getBoundingClientRect();
 const sections=[...box.querySelectorAll(anchorSel)].map(el=>({key:anchorKey(el),y:el.getBoundingClientRect().top-r.top+top}));
 const a=sections.filter(x=>x.y<=top+16).at(-1);
 return {top,left:box.scrollLeft,key:a?.key,offset:a?top-a.y:0};
}
function restoreScroll(box,s){
 if(!box||!s)return;
 const r=box.getBoundingClientRect(),el=s.key&&[...box.querySelectorAll(anchorSel)].find(e=>anchorKey(e)===s.key);
 box.scrollTop=el&&s.top>0?box.scrollTop+el.getBoundingClientRect().top-r.top+s.offset:s.top;
 box.scrollLeft=s.left;
}
const navStyle=document.createElement('style');navStyle.textContent=`
:is(.sg-head,.cpicknav) .sg-step{box-sizing:border-box;flex:none;margin:0;width:38px;min-height:40px;padding:0;border:0;background:url('assets/ui/shop-grid/button.webp') center/100% 100% no-repeat;color:#493016;font:bold 24px/1 sans-serif;cursor:pointer}
:is(.sg-head,.cpicknav) .sg-step:disabled{opacity:.38;cursor:default}
body:has(#charw.on,.sg-cover,.rc-profile[open]) #jv-notice-fly{visibility:hidden}
.sg-head{gap:4px}.sg-head strong{flex:1;text-align:center}.sg-head .sg-back{min-width:53px;padding:3px 8px 3px 14px}
.cpicknav{display:flex;align-items:center;gap:4px;min-width:0}.cpicknav .cpicks{flex:1;min-width:0}.cpicknav .sg-step{width:30px;min-height:36px}
`;document.head.append(navStyle);
function navButton(dir,step){
 const n=document.createElement('button');n.type='button';n.className='sg-step';n.textContent=dir<0?'‹':'›';n.setAttribute('aria-label',dir<0?'이전 상세 정보':'다음 상세 정보');
 n.addEventListener('click',e=>{e.stopPropagation();step(dir);});return n;
}

function clearPeek(){peek?.box.remove();peek=null;}
function showPeek(b){
 if(active?.box.isConnected||peek?.tile===b)return;
 clearPeek();
 const box=document.createElement('div');box.className='sg-peek';box.setAttribute('role','tooltip');box.id='sgPeek'+(++id);
 const name=document.createElement('strong');name.textContent=b.dataset.sgName;box.append(name);
 const tp=cell(b).querySelector('[data-sg-peek]');if(tp)box.append(tp.content.cloneNode(true));
 else{const m=document.createElement('small');m.textContent='누르면 자세히 볼 수 있어요.';box.append(m);}
 document.body.append(box);const r=b.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;
 const x=r.right+9+w<=innerWidth-6?r.right+9:r.left-w-9>=6?r.left-w-9:Math.min(Math.max(r.left,6),innerWidth-w-6);
 const y=Math.min(Math.max(r.top,6),innerHeight-h-6);
 box.style.left=x+'px';box.style.top=y+'px';peek={box,tile:b};
}
const quickKind=b=>['buy','sell'].includes(b?.dataset.sgQuick)?b.dataset.sgQuick:null;
function cancelQuick(){if(quick){clearTimeout(quick.timer);quick=null;}}
function quickTap(b,ms,second=false){
 const kind=quickKind(b);if(!kind)return;
 if(quick?.tile===b&&(second||Date.now()-quick.at<=ms)){cancelQuick();clearPeek();b.dispatchEvent(new CustomEvent('jv-shop-quick-'+kind,{bubbles:true}));return;}
 cancelQuick();
 quick={tile:b,at:Date.now(),timer:setTimeout(()=>{cancelQuick();if(b.isConnected)open(b);},ms)};
}
function close(){
 cancelQuick();if(!active)return;
 const {box,tile,scrollers}=active;active=null;box.querySelector('.sg-content')?._artResize?.disconnect();box.remove();tile.setAttribute('aria-expanded','false');
 if(tile.isConnected){for(const [n,t,l] of scrollers){n.scrollTop=t;n.scrollLeft=l;}tile.focus({preventScroll:true});}
 clearPeek();
}
// Repeat the actual tile artwork at reading size. Do not copy the cell, its
// quantity badge, price, or interactive button into the read-only visual.
function renderDetail(b,c,paper){
 c._artResize?.disconnect();
 const fragment=cell(b).querySelector('[data-sg-info]').content.cloneNode(true);
 const grid=b.closest('.sg-grid'), theme=grid.dataset.sgTheme;
 const artwork=b.querySelector('.sg-icon')?.firstElementChild;
 const ownArt=grid.hasAttribute('data-sg-ships')||['supply','token'].includes(theme)||
  fragment.querySelector('.sg-ship-art,.qtc-card,.rc-profile,.cbio');
 const showArt=!!(artwork&&!artwork.matches('.sg-empty')&&!ownArt);
 paper.classList.toggle('sg-paper-illustrated',showArt);
 c.classList.toggle('sg-has-art',showArt);
 if(!showArt){c.replaceChildren(fragment);return;}
 const visual=document.createElement('div');visual.className='sg-detail-visual';visual.setAttribute('aria-hidden','true');
 const plate=document.createElement('div');plate.className='sg-detail-plate';
 const copy=document.createElement('div');copy.className='sg-detail-copy';
 const art=artwork.cloneNode(true);art.classList.add('sg-detail-art');
 art.querySelectorAll('.mgrid-qty,.sg-price,.mgrid-meta,.qtc-shared').forEach(n=>n.remove());
 // The sprite uses inline pixel or percentage background positioning;
 // retain its original size and scale the whole rendered element as one.
 const r=artwork.getBoundingClientRect(),w=artwork.offsetWidth||r.width||44,h=artwork.offsetHeight||r.height||44;
 art.style.width=w+'px';art.style.height=h+'px';art.style.maxWidth='none';art.style.maxHeight='none';art.style.flex='none';
 art.style.boxSizing='border-box';
 if(art.tagName==='IMG'){art.alt='';art.style.objectFit='contain';}
 // Equipment detail already repeats a small copy of its icon; replace that
 // with the larger visual, preserving the adjacent title and properties.
 fragment.querySelector('.dh>.iic')?.remove();
 const first=fragment.firstElementChild;
 if(first?.tagName===artwork.tagName&&first.getAttribute('style')===artwork.getAttribute('style')&&artwork.hasAttribute('style'))first.remove();
 plate.append(art);visual.append(plate);copy.append(fragment);c.replaceChildren(visual,copy);
 const resize=()=>{const factor=Math.min(plate.clientWidth/w,plate.clientHeight/h,4);if(factor>0)art.style.transform='translate(-50%,-50%) scale('+factor+')';};
 if('ResizeObserver'in window){c._artResize=new ResizeObserver(resize);c._artResize.observe(plate);}
 requestAnimationFrame(resize);resize();
}
function open(b){
 if(!b.isConnected||active?.tile===b&&active.box.isConnected)return;
 clearPeek();close();
 const box=document.createElement('div');box.className='sg-cover';
 const paper=document.createElement('section');paper.className='sg-paper';paper.setAttribute('role','dialog');paper.setAttribute('aria-modal','true');const title='sgTitle'+(++id);paper.setAttribute('aria-labelledby',title);
 const head=document.createElement('header');head.className='sg-head';
 const back=document.createElement('button');back.type='button';back.className='sg-back';back.textContent='닫기';back.setAttribute('aria-label','상품 정보 닫기');
 const name=document.createElement('strong');name.id=title;name.textContent=b.dataset.sgName;
 const c=document.createElement('div');c.className='sg-content';renderDetail(b,c,paper);
 const tiles=[...b.closest('.sg-grid').querySelectorAll(tileSel)];
 let at=tiles.indexOf(b);
 function step(dir){
  const next=tiles[at+dir];if(!next?.isConnected)return;
  const pos=captureScroll(c);active.tile.setAttribute('aria-expanded','false');active.tile=next;next.setAttribute('aria-expanded','true');at+=dir;
  name.textContent=next.dataset.sgName;renderDetail(next,c,paper);restoreScroll(c,pos);update();
 }
 const prev=navButton(-1,step),next=navButton(1,step);
 function update(){prev.disabled=at<=0;next.disabled=at>=tiles.length-1;}
 update();head.append(prev,name,next,back);paper.append(head,c);box.append(paper);
 const scrollers=[];for(let e=b.parentElement;e;e=e.parentElement)if(e.scrollHeight>e.clientHeight||e.scrollWidth>e.clientWidth)scrollers.push([e,e.scrollTop,e.scrollLeft]);
 // Outside the grid so grid geometry never changes while the details are open.
 // Market details span both painted shelves. Mount above their independent
 // stacking contexts so the cargo labels and icons cannot cover the advice.
 const market=b.closest('.mgrid-stage');
 if(market){box.classList.add('sg-market-cover');(market.closest('#panelIn')||market).append(box);}
 else b.closest('.sg-shelf').append(box);
 active={box,tile:b,scrollers};b.setAttribute('aria-expanded','true');
 back.addEventListener('click',e=>{e.stopPropagation();close();});
 box.addEventListener('click',e=>{if(e.target===box){e.stopPropagation();close();}});
 back.focus({preventScroll:true});
}
function clearHold(){if(held){if(held.second&&quick===held.second)cancelQuick();clearTimeout(held.timer);held=null;}}
document.addEventListener('pointerover',e=>{const b=e.target.closest?.(tileSel);if(b&&e.pointerType==='mouse'&&Date.now()-lastTouch>700)showPeek(b);});
document.addEventListener('pointerout',e=>{const b=e.target.closest?.(tileSel);if(b&&peek?.tile===b&&!b.contains(e.relatedTarget))clearPeek();});
document.addEventListener('focusin',e=>{if(e.target.matches?.(tileSel)&&e.target.matches(':focus-visible')&&Date.now()-lastTouch>700)showPeek(e.target);else if(e.target!==peek?.tile)clearPeek();});
document.addEventListener('scroll',clearPeek,true);addEventListener('resize',clearPeek);
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest?.(tileSel);skip=null;
 if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
 lastTouch=Date.now();const multi=held&&held.id!==e.pointerId;clearHold();if(!b||multi||!e.isPrimary)return;
 const second=quickKind(b)&&quick?.tile===b&&Date.now()-quick.at<=TOUCH_QUICK_MS?quick:null;
 if(second)clearTimeout(second.timer); // a second finger-down already started
 const s={tile:b,id:e.pointerId,x:e.clientX,y:e.clientY,timer:0,second};s.timer=setTimeout(()=>{if(held!==s||!b.isConnected)return;skip=true;held=null;if(second)cancelQuick();open(b);},530);held=s;
},true);
document.addEventListener('pointermove',e=>{if(held?.id===e.pointerId&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>10)clearHold();},true);
document.addEventListener('pointercancel',e=>{if(held?.id===e.pointerId)clearHold();},true);
document.addEventListener('pointerup',e=>{
 const h=held;if(!h||h.id!==e.pointerId)return;
 if(quickKind(h.tile)&&h.tile.isConnected&&Math.hypot(e.clientX-h.x,e.clientY-h.y)<=10&&h.tile.contains(document.elementFromPoint(e.clientX,e.clientY))){
  // Count physical taps, not delayed Safari synthesized clicks. The second
  // finger-down pauses the pending detail so it cannot open under the finger.
  clearTimeout(h.timer);held=null;lastQuickTouch=Date.now();lastQuickTile=h.tile;skip=true;e.preventDefault();quickTap(h.tile,TOUCH_QUICK_MS,!!h.second);return;
 }
 clearHold();
},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest?.(tileSel)&&Date.now()-lastTouch<1000)e.preventDefault();},true);
document.addEventListener('click',e=>{
 // Releasing the long press can generate a click on the newly mounted backdrop.
 // A separate tap clears this flag on its pointerdown and is never swallowed.
 if(skip&&e.detail>0){skip=null;e.preventDefault();e.stopImmediatePropagation();return;}
 const b=e.target.closest?.(tileSel);
 if(!b){cancelQuick();return;}
 e.preventDefault();e.stopPropagation();
 if(e.detail>0&&quickKind(b)){
  if(b===lastQuickTile&&Date.now()-lastQuickTouch<700)return; // synthesized duplicate
  quickTap(b,QUICK_MS);return;
 }
 cancelQuick();open(b);
},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')cancelQuick();
 if(!active?.box.isConnected){active?.box.querySelector('.sg-content')?._artResize?.disconnect();active=null;return;}if(!active.box.contains(e.target))return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
 if(e.key==='Tab'){const buttons=[...active.box.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(x=>x.getClientRects().length);if(!buttons.length)return;
  if((e.shiftKey&&e.target===buttons[0])||(!e.shiftKey&&e.target===buttons.at(-1))){e.preventDefault();buttons[e.shiftKey?buttons.length-1:0].focus();}
 }
},true);
window.JVSHOPGRID={render,close,captureScroll,restoreScroll,navButton};
})();
