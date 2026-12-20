/* Searchable world-sea directory. It only reports status; it never opens a route. */
(() => {
 'use strict';
 const group={open:'열림',route:'여기서 출항 가능',locked:'잠김'};
 const tabs={all:'전체',ready:'갈 수 있음',locked:'잠김'};
 const shortId=i=>String(i).padStart(2,'0');
 const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

 const legend='점선은 해역 구분선, 바닷길의 끝이 아님 · ⌂ 보급 마을은 식량과 물만 채울 수 있어요.';
 const ATL=[['리스본','am_dominica'],['am_dominica','am_boriken'],['am_boriken','am_hispaniola']];
 const labels={open:group.open,route:group.route,locked:group.locked};
 const label=e=>e.kind==='locked'&&e.indirect?'출항지·조건 확인':labels[e.kind];
 let graphCache=null;
 function graph(ports,atlas){
  if(graphCache?.ports===ports&&graphCache.atlas===atlas)return graphCache;
  const byName=new Map();for(const p of ports)if(p.kind!=='find'){byName.set(p.ko,p);if(p.key)byName.set(p.key,p);}
  const edges=[],seen=new Set(),out=new Map();
  function add(a,b,id,fixed){
   const f=byName.get(a),t=byName.get(b);if(!f||!t||f===t)return;
   const sig=f.i+':'+t.i;if(seen.has(sig))return;seen.add(sig);
   const e={f,t,id,fixed};edges.push(e);if(!out.has(f.i))out.set(f.i,[]);out.get(f.i).push(e);
  }
  for(const e of atlas?.routes?.()||[])add(e.from,e.to,e.id,e.fixed!==false);
  for(const [a,b] of ATL)add(a,b,'caribbean',a==='리스본');
  const entryRegions=new Set(edges.filter(e=>e.fixed&&e.f.region!==e.t.region).map(e=>e.t.region));
  return graphCache={ports,atlas,edges,out,entryRegions};
 }
 function entryRegions(ports,atlas){return graph(ports,atlas).entryRegions;}
 function guide(region,{ports,atlas,state,gate}){
  const g=graph(ports,atlas);if(!g.entryRegions.has(region))return null;
  const inbound=g.edges.filter(e=>e.fixed&&e.f.region!==region&&e.t.region===region);
  const here=ports[state.inPort],open=new Set(state.open||[]),visited=new Set(state.seenPorts||[]);
  const intro=new Set(g.edges.filter(e=>!atlas?.isAtlasPort(e.f)&&!e.f.key?.startsWith('am_')).map(e=>e.f.i));
  const labels=new Map(),q=[];
  const put=(p,cost,chain,prev)=>{
   if((labels.get(p.i)?.cost??Infinity)<=cost)return;
   const row={p,cost,chain,prev};labels.set(p.i,row);q.push(row);
  };
  const distance=p=>Math.hypot(Math.abs(Number(p.lat)-Number(state.lat)),Math.abs(((Number(p.lon)-Number(state.lon)+540)%360)-180))*0.025||0;
  const score=p=>p.i===here?.i?0:visited.has(p.i)&&open.has(p.region)?3:open.has(p.region)?(p.region===state.sea?4:8):32;
  for(const e of g.edges){
   const p=e.f;
   if(p.region!==region&&(intro.has(p.i)||visited.has(p.i)||p.i===here?.i))put(p,score(p)+distance(p),[],p);
  }
  let best=null;
  const why=new Map(),restriction=e=>{
   if(!why.has(e))why.set(e,gate(e.f,e.t)||'');
   return why.get(e);
  };
  const rank=e=>e.f.region===e.t.region ? .8 : 1.25;
  while(q.length){
   q.sort((a,b)=>b.cost-a.cost);const at=q.pop();
   if(labels.get(at.p.i)!==at)continue;
   for(const e of g.out.get(at.p.i)||[]){
    if(e.t.region===region&&!inbound.includes(e))continue;
    const blocked=restriction(e),step={...e,blocked};
    const cost=at.cost+rank(e)+(blocked?5.5:0);
    const chain=[...at.chain,step];
    if(e.t.region===region){if(!best||cost<best.cost)best={start:at.prev,steps:chain,cost};continue;}
    if(!best||cost<best.cost)put(e.t,cost,chain,at.prev);
   }
  }
  if(best)return best;
  const e=inbound.slice().sort((a,b)=>score(a.f)-score(b.f))[0];
  return e?{start:e.f,steps:[{...e,blocked:restriction(e)}]}:null;
 }
 function guideHTML(plan,state){
  const last=plan?.steps.at(-1);if(!last)return '';
  const chain=[plan.start,...plan.steps.map(e=>e.t)];
  const blocked=plan.steps.filter(e=>e.blocked);
  const shown=chain.length>8?[...chain.slice(0,3).map(p=>h(p.ko)),'…',...chain.slice(-4).map(p=>h(p.ko))]:chain.map(p=>h(p.ko));
  const hints=blocked.map(e=>e.id?.startsWith('sa_east_reef_wx_patagonia_1')?'사구 만과 얕은암초 포구에 모두 입항한 뒤 출항하세요.':e.blocked);
  const condition=[...new Set(hints)].filter(Boolean).map(t=>'<li>'+h(t)+'</li>').join('');
  const at=state.inPort===plan.start.i;
  return '<div class="wv-route-guide"><small>'+(at?'이 항구에서 항로 순서를 따라가세요.':'지금 있는 곳에서 직항을 이용할 수 없으면 아래 출항지와 조건을 확인하세요.')+'</small>'+
   '<div><b>이 해역으로 들어가는 출항지</b>: '+h(last.f.ko)+'</div>'+
   '<div><b>추천 항로</b>: '+shown.join(' → ')+'</div>'+
   (condition?'<div><b>도중에 필요한 조건</b></div><ul>'+condition+'</ul>':'')+
   '<small>중간 항구에 입항한 뒤 「세계지도 확장 항로」 또는 대서양 원정 항로를 확인하세요.</small></div>';
 }
  let owner,mode='all',selected=null,key='',ctx=null;
 const css=document.createElement('style');
 css.textContent='.wv-directory{display:block!important;padding:7px 9px!important;margin:4px 0}.wv-directory summary{cursor:pointer}.wv-dir-actions{display:flex;flex-wrap:wrap;gap:4px;margin:5px 0}.wv-dir-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:4px;max-height:178px;overflow:auto;overscroll-behavior:contain;padding:2px}.wv-dir-list button{text-align:left;white-space:normal;overflow-wrap:anywhere;padding:4px 6px}.wv-dir-list small{display:block;color:inherit;opacity:.8}.wv-dir-list [data-wv-kind=open]{border-left:4px solid #2e7051}.wv-dir-list [data-wv-kind=route]{border-left:4px solid #287187}.wv-dir-list [data-wv-kind=locked]{border-left:4px solid #8d765a}.wv-dir-detail{padding:5px 2px;line-height:1.42}.wv-dir-legend{margin-top:3px}.wv-route-guide{margin:5px 0;padding:4px 6px;border-left:3px solid #287187;overflow-wrap:anywhere}.wv-route-guide ul{margin:0;padding-left:20px}@media(max-height:440px){.wv-dir-list{max-height:122px}}';
 document.head.append(css);
 function mount(){return '<details class="pcard wv-directory" open><summary><b>해역 목록</b> <small data-wv-summary></small></summary><div class="wv-dir-legend"><small>'+legend+'</small></div><div data-wv-body></div></details>';}
 function update(context,entries){
  const root=document.querySelector('.wv-directory');if(!root)return;
  ctx=context;
  if(owner!==context.state){owner=context.state;mode='all';selected=null;key='';}
  const s=entries.find(e=>e.id===selected);
  const count={all:entries.length,ready:entries.filter(e=>e.kind!=='locked').length,locked:entries.filter(e=>e.kind==='locked').length};
  const summary=root.querySelector('[data-wv-summary]');
  const step=Math.min(3,1+Math.max(0,Number(context.state?.tier)||0));
  const tt=(step===3&&!count.locked?'3단계 완료 · 모든 해역 열림 ('+count.all+'/'+count.all+')':'해역 '+step+'단계 · 전체 '+count.all+' · 갈 수 있음 '+count.ready);
  if(summary.textContent!==tt)summary.textContent=tt;
  if(!count.locked&&mode==='locked')mode='all';
  const detail=s?context.detail(s):'';
  const roster=entries.map(e=>e.id+'='+e.kind+'='+e.indirect+'='+e.name).join('|');
  const redraw=mode+'#'+selected+'#'+roster+'#'+detail;
  const body=root.querySelector('[data-wv-body]');
  if(key===redraw&&body.hasChildNodes())return;
  const oldFocus=document.activeElement;
  const focus=oldFocus?.closest('.wv-directory')?(oldFocus.dataset.wvKindTab?['data-wv-kind-tab',oldFocus.dataset.wvKindTab]:oldFocus.dataset.wvItem?['data-wv-item',oldFocus.dataset.wvItem]:null):null;
  const scroll=body.querySelector('.wv-dir-list')?.scrollTop||0;
  key=redraw;
  const active=e=>mode==='all'||(mode==='locked'?e.kind==='locked':e.kind!=='locked');
  body.innerHTML='<div class="wv-dir-actions" aria-label="해역별 표시">'+Object.keys(tabs).filter(k=>k!=='locked'||count.locked>0).map(k=>`<button type="button" class="btn sm ${k===mode?'main':''}" aria-pressed="${k===mode}" data-wv-kind-tab="${k}">${tabs[k]} ${count[k]}</button>`).join('')+'</div>'+
   '<div class="wv-dir-list" aria-label="세계 해역명">'+entries.filter(active).map(e=>`<button class="btn sm ${e.id===selected?'main':''}" type="button" data-wv-item="${e.id}" data-wv-kind="${e.kind}" aria-pressed="${e.id===selected}">${shortId(e.id)} ${h(e.name)}<small>${label(e)}</small></button>`).join('')+'</div>'+
   '<div class="wv-dir-detail" aria-live="polite">'+(s?`<b>${h(s.name)}</b> · ${label(s)}<br>`+detail:'<small>해역을 고르면 지도 위치와 항로 또는 해금 조건을 보여줘요.</small>')+'</div>';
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
 window.JVWORLDDIR={mount,update,entryRegions,guide,guideHTML};
})();
