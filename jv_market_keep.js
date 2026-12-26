(function(){
'use strict';
// Reconcile the existing market panel, never replace its shelves, tile
// buttons, active dialog, or scroll containers after a successful purchase.
function key(n){
 if(n.nodeType!==1)return '';
 if(n.matches('.sg-cell'))return 'cell:'+n.querySelector('[data-sg-key]')?.dataset.sgKey;
 if(n.id)return 'id:'+n.id;
 for(const cls of ['pwrap','pmain','pbody','prail','pfoot','mgrid-stage','sg-shelf','sg-grid'])if(n.classList.contains(cls))return 'structure:'+cls+(n.dataset.mgridPort?':'+n.dataset.mgridPort:'');
 for(const a of ['data-sg-key','data-mgrid-scene','data-trade-route-advice','data-tab','data-mgrid-act','data-buy','data-buyall','data-sell','data-sellall','data-calc']){
  if(n.hasAttribute(a))return a+':'+n.getAttribute(a)+':'+(n.getAttribute('data-mgrid-n')||'');
 }
 return '';
}
function compatible(a,b){return a.nodeType===b.nodeType&&(a.nodeType!==1||a.tagName===b.tagName&&key(a)===key(b))}
function patch(a,b){
 if(a.nodeType!==1){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}
 if(a.tagName==='TEMPLATE'){if(a.innerHTML!==b.innerHTML)a.innerHTML=b.innerHTML;return}
 const attrs=new Set([...b.attributes].map(x=>x.name));
 for(const v of [...a.attributes])if(!attrs.has(v.name)&&v.name!=='aria-expanded')a.removeAttribute(v.name);
 for(const v of [...b.attributes])if(v.name!=='aria-expanded'&&a.getAttribute(v.name)!==v.value)a.setAttribute(v.name,v.value);
 if(a.matches('input,textarea,select'))return;
 const next=[...b.childNodes];let cur=a.firstChild;
 for(const n of next){
  let hit=cur&&compatible(cur,n)?cur:null;
  if(!hit&&key(n))for(let x=cur;x;x=x.nextSibling)if(compatible(x,n)){hit=x;break}
  if(!hit){hit=n.cloneNode(true);a.insertBefore(hit,cur)}
  else {if(hit!==cur)a.insertBefore(hit,cur);patch(hit,n)}
  cur=hit.nextSibling;
 }
 while(cur){const n=cur.nextSibling;cur.remove();cur=n}
}
function refresh(root,html){
 const t=document.createElement('template');t.innerHTML=html;
 const old=root.querySelector(':scope > .pwrap'),next=t.content.querySelector('.pwrap');
 if(!old||!next||old.querySelector('.pmain')?.dataset.facility!=='market'||next.querySelector('.pmain')?.dataset.facility!=='market')return false;
 const current=old.querySelector('.mgrid-stage'),fresh=next.querySelector('.mgrid-stage');
 if(!current||!fresh||current.dataset.mgridPort!==fresh.dataset.mgridPort)return false;
 const view=root.querySelector(':scope > .sg-market-cover'),chosen=old.querySelector('.sg-slot[aria-expanded="true"]'),active=document.activeElement;
 const scrolls=[...old.querySelectorAll('.pbody,.sg-shelf')].map(e=>[e,e.scrollTop,e.scrollLeft]);
 const dialog=view?.querySelector('.sg-content'),dialogScroll=dialog&&[dialog.scrollTop,dialog.scrollLeft];
 patch(old,next);
 if(view&&chosen?.isConnected){
  const detail=dialog?.querySelector('.shop-market-detail'),replacement=chosen.closest('.sg-cell')?.querySelector('[data-sg-info]')?.content.querySelector('.shop-market-detail');
  if(detail&&replacement)patch(detail,replacement);
  if(dialogScroll){dialog.scrollTop=dialogScroll[0];dialog.scrollLeft=dialogScroll[1]}
 }
 for(const [e,y,x] of scrolls)if(e.isConnected){e.scrollTop=y;e.scrollLeft=x}
 if(active?.isConnected&&document.activeElement!==active)active.focus({preventScroll:true});
 return true;
}
window.JVMARKETKEEP={refresh};
})();
