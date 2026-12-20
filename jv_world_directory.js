/* Searchable world-sea directory. It only reports status; it never opens a route. */
(() => {
 'use strict';
 const group={open:'열림',route:'여기서 출항 가능',locked:'잠김'};
 const tabs={all:'전체',ready:'갈 수 있음',locked:'잠김'};
 const shortId=i=>String(i).padStart(2,'0');
 const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 let owner,mode='all',selected=null,key='',ctx=null;
 const css=document.createElement('style');
 css.textContent='.wv-directory{display:block!important;padding:7px 9px!important;margin:4px 0}.wv-directory summary{cursor:pointer}.wv-dir-actions{display:flex;flex-wrap:wrap;gap:4px;margin:5px 0}.wv-dir-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:4px;max-height:178px;overflow:auto;overscroll-behavior:contain;padding:2px}.wv-dir-list button{text-align:left;white-space:normal;overflow-wrap:anywhere;padding:4px 6px}.wv-dir-list small{display:block;color:inherit;opacity:.8}.wv-dir-list [data-wv-kind=open]{border-left:4px solid #2e7051}.wv-dir-list [data-wv-kind=route]{border-left:4px solid #287187}.wv-dir-list [data-wv-kind=locked]{border-left:4px solid #8d765a}.wv-dir-detail{padding:5px 2px;line-height:1.42}@media(max-height:440px){.wv-dir-list{max-height:122px}}';
 document.head.append(css);
 function mount(){return '<details class="pcard wv-directory" open><summary><b>해역 목록</b> <small data-wv-summary></small></summary><div data-wv-body></div></details>';}
 function update(context,entries){
  const root=document.querySelector('.wv-directory');if(!root)return;
  ctx=context;
  if(owner!==context.state){owner=context.state;mode='all';selected=null;key='';}
  const s=entries.find(e=>e.id===selected);
  const count={all:entries.length,ready:entries.filter(e=>e.kind!=='locked').length,locked:entries.filter(e=>e.kind==='locked').length};
  const summary=root.querySelector('[data-wv-summary]');
  const tt='전체 '+count.all+' · 갈 수 있음 '+count.ready;
  if(summary.textContent!==tt)summary.textContent=tt;
  const detail=s?context.detail(s):'';
  const roster=entries.map(e=>e.id+'='+e.kind+'='+e.name).join('|');
  const redraw=mode+'#'+selected+'#'+roster+'#'+detail;
  const body=root.querySelector('[data-wv-body]');
  if(key===redraw&&body.hasChildNodes())return;
  const oldFocus=document.activeElement;
  const focus=oldFocus?.closest('.wv-directory')?(oldFocus.dataset.wvKindTab?['data-wv-kind-tab',oldFocus.dataset.wvKindTab]:oldFocus.dataset.wvItem?['data-wv-item',oldFocus.dataset.wvItem]:null):null;
  const scroll=body.querySelector('.wv-dir-list')?.scrollTop||0;
  key=redraw;
  const active=e=>mode==='all'||(mode==='locked'?e.kind==='locked':e.kind!=='locked');
  body.innerHTML='<div class="wv-dir-actions" aria-label="해역별 표시">'+Object.keys(tabs).map(k=>`<button type="button" class="btn sm ${k===mode?'main':''}" aria-pressed="${k===mode}" data-wv-kind-tab="${k}">${tabs[k]} ${count[k]}</button>`).join('')+'</div>'+
   '<div class="wv-dir-list" aria-label="세계 해역명">'+entries.filter(active).map(e=>`<button class="btn sm ${e.id===selected?'main':''}" type="button" data-wv-item="${e.id}" data-wv-kind="${e.kind}" aria-pressed="${e.id===selected}">${shortId(e.id)} ${h(e.name)}<small>${group[e.kind]}</small></button>`).join('')+'</div>'+
   '<div class="wv-dir-detail" aria-live="polite">'+(s?`<b>${h(s.name)}</b> · ${group[s.kind]}<br>`+detail:'<small>해역을 고르면 지도 위치와 항로 또는 해금 조건을 보여줘요.</small>')+'</div>';
  body.querySelector('.wv-dir-list').scrollTop=scroll;
  if(focus)body.querySelector(`[${focus[0]}="${focus[1]}"]`)?.focus({preventScroll:true});
  root.onclick=e=>{
   const t=e.target.closest('[data-wv-kind-tab],[data-wv-item],[data-wv-depart]');
   if(!t||!ctx)return;
   e.stopPropagation();
   if(t.dataset.wvKindTab){mode=t.dataset.wvKindTab;ctx.redraw();return;}
   if(t.dataset.wvItem){selected=Number(t.dataset.wvItem);ctx.select(selected);return;}
   if(t.dataset.wvDepart!=null)ctx.depart(Number(t.dataset.wvDepart));
  };
 }
 window.JVWORLDDIR={mount,update};
})();
