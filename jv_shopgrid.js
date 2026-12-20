// Common icon shelves. The details live beneath the originals so buy/sell and comparison handlers keep their event scope.
(function(){
'use strict';
const tileSel='.sg-slot', overlaySel='.sg-cover';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let active=null,peek=null,held=null,skip=null,lastTouch=0,quick=null;
const QUICK_MS=320;
let id=0;
function render(list,opt={}){
 if(!list?.length)return '';
 const label=esc(opt.label||'상품');
 return `<div class="sg-shelf">${opt.guide===false?'':`<small class="sg-instr sg-instr-pc">아이콘 위에 마우스를 올리면 정보를 보고, 누르면 자세히 볼 수 있어요.</small><small class="sg-instr sg-instr-touch">아이콘을 누르거나 길게 누르면 상품 정보가 떠요.</small>`}<div class="sg-grid" role="group" aria-label="${label}" data-sg-theme="${esc(opt.theme||'standard')}"${opt.theme==='yard'||opt.ship?' data-sg-ships':''}>${list.map((e,k)=>`<div class="sg-cell"><button type="button" class="sg-slot" data-sg-key="${esc(e.key??k)}" ${e.quickSell?'data-sg-quick="sell" ':''}${[1,2,3].includes(e.profit)?`data-sg-profit="${e.profit}" `: ''}aria-label="${esc(e.name)} 상세 정보${e.priceLabel?', '+esc(e.priceLabel):''}" aria-haspopup="dialog" aria-expanded="false" data-sg-name="${esc(e.name)}"><span class="sg-icon" aria-hidden="true">${e.icon||'<span class="sg-empty">◆</span>'}</span></button>${e.price?`<small class="sg-price" aria-hidden="true">${esc(e.price)}</small>`:''}<template data-sg-info>${e.detail||''}</template>${e.hover?`<template data-sg-peek>${e.hover}</template>`:''}</div>`).join('')}</div></div>`;
}
const cell=b=>b.closest('.sg-cell');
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
function cancelQuick(){if(quick){clearTimeout(quick.timer);quick=null;}}
function close(){
 cancelQuick();if(!active)return;
 const {box,tile,scrollers}=active;active=null;box.remove();tile.setAttribute('aria-expanded','false');
 if(tile.isConnected){for(const [n,t,l] of scrollers){n.scrollTop=t;n.scrollLeft=l;}tile.focus({preventScroll:true});}
 clearPeek();
}
function open(b){
 if(!b.isConnected||active?.tile===b&&active.box.isConnected)return;
 clearPeek();close();
 const box=document.createElement('div');box.className='sg-cover';
 const paper=document.createElement('section');paper.className='sg-paper';paper.setAttribute('role','dialog');paper.setAttribute('aria-modal','true');const title='sgTitle'+(++id);paper.setAttribute('aria-labelledby',title);
 const head=document.createElement('header');head.className='sg-head';
 const back=document.createElement('button');back.type='button';back.className='sg-back';back.textContent='닫기';back.setAttribute('aria-label','상품 정보 닫기');
 const name=document.createElement('strong');name.id=title;name.textContent=b.dataset.sgName;
 const c=document.createElement('div');c.className='sg-content';c.append(cell(b).querySelector('[data-sg-info]').content.cloneNode(true));
 head.append(name,back);paper.append(head,c);box.append(paper);
 const scrollers=[];for(let e=b.parentElement;e;e=e.parentElement)if(e.scrollHeight>e.clientHeight||e.scrollWidth>e.clientWidth)scrollers.push([e,e.scrollTop,e.scrollLeft]);
 // Outside the grid so grid geometry never changes while the details are open.
 b.closest('.sg-shelf').append(box);active={box,tile:b,scrollers};b.setAttribute('aria-expanded','true');
 back.addEventListener('click',e=>{e.stopPropagation();close();});
 box.addEventListener('click',e=>{if(e.target===box){e.stopPropagation();close();}});
 back.focus({preventScroll:true});
}
function clearHold(){if(held){clearTimeout(held.timer);held=null;}}
document.addEventListener('pointerover',e=>{const b=e.target.closest?.(tileSel);if(b&&e.pointerType==='mouse'&&Date.now()-lastTouch>700)showPeek(b);});
document.addEventListener('pointerout',e=>{const b=e.target.closest?.(tileSel);if(b&&peek?.tile===b&&!b.contains(e.relatedTarget))clearPeek();});
document.addEventListener('focusin',e=>{if(e.target.matches?.(tileSel)&&e.target.matches(':focus-visible')&&Date.now()-lastTouch>700)showPeek(e.target);else if(e.target!==peek?.tile)clearPeek();});
document.addEventListener('scroll',clearPeek,true);addEventListener('resize',clearPeek);
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest?.(tileSel);skip=null;
 if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
 lastTouch=Date.now();const multi=held&&held.id!==e.pointerId;clearHold();if(!b||multi||!e.isPrimary)return;
 const s={tile:b,id:e.pointerId,x:e.clientX,y:e.clientY,timer:0};s.timer=setTimeout(()=>{if(held!==s||!b.isConnected)return;skip=true;held=null;open(b);},530);held=s;
},true);
document.addEventListener('pointermove',e=>{if(held?.id===e.pointerId&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>10)clearHold();},true);
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>{if(held?.id===e.pointerId)clearHold();},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest?.(tileSel)&&Date.now()-lastTouch<1000)e.preventDefault();},true);
document.addEventListener('click',e=>{
 // Releasing the long press can generate a click on the newly mounted backdrop.
 // A separate tap clears this flag on its pointerdown and is never swallowed.
 if(skip&&e.detail>0){skip=null;e.preventDefault();e.stopImmediatePropagation();return;}
 const b=e.target.closest?.(tileSel);
 if(!b){cancelQuick();return;}
 e.preventDefault();e.stopPropagation();
 if(e.detail>0&&b.dataset.sgQuick==='sell'){
  if(quick?.tile===b&&Date.now()-quick.at<=QUICK_MS){
   cancelQuick();clearPeek();b.dispatchEvent(new CustomEvent('jv-shop-quick-sell',{bubbles:true}));return;
  }
  cancelQuick();
  quick={tile:b,at:Date.now(),timer:setTimeout(()=>{cancelQuick();open(b);},QUICK_MS)};
  return;
 }
 cancelQuick();open(b);
},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')cancelQuick();
 if(!active?.box.isConnected){active=null;return;}if(!active.box.contains(e.target))return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
 if(e.key==='Tab'){const buttons=[...active.box.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(x=>x.getClientRects().length);if(!buttons.length)return;
  if((e.shiftKey&&e.target===buttons[0])||(!e.shiftKey&&e.target===buttons.at(-1))){e.preventDefault();buttons[e.shiftKey?buttons.length-1:0].focus();}
 }
},true);
window.JVSHOPGRID={render,close};
})();
