(function(){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function noise(seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967295}
function rank(rows,skill,day){const error=Math.max(0,90-Math.min(90,Math.max(0,skill)))/90*.9;return rows.map(r=>({...r,score:r.profit*(1+error*(2*noise([day,r.from.i,r.to.i,r.good.n].join('|'))-1))})).sort((a,b)=>b.score-a.score||b.profit-a.profit||a.distance-b.distance)}
function distance(a,b){const p=Math.PI/180,d=(b[0]-a[0])*p,y1=a[1]*p,y2=b[1]*p;return 6371*2*Math.asin(Math.min(1,Math.sqrt(Math.sin((y2-y1)/2)**2+Math.cos(y1)*Math.cos(y2)*Math.sin(d/2)**2)))}
function find(j,a){const s=j.S,room=Math.max(0,j.capOf()-j.cargoUsed()),gold=s.gold;if(!room||gold<=0)return [];
 const ports=[...new Set([...(s.seenPorts||[]),s.inPort].filter(i=>i!=null))].map(i=>j.PORTS[i]).filter(q=>q&&q.dock?.length&&q.kind!=='find'&&s.open?.includes(q.region)&&!window.JVHAMLET?.listed?.(q)&&!window.JVLANG?.locked?.(q)&&j.marketGoods(q).length);
 const priced=new Map(),qcache=new Map(),routes=new Map(),rows=[];
 const quote=(g,q)=>{const k=q.i+'|'+g.n;if(!priced.has(k))priced.set(k,j.priceOf(g,q,s.day));return priced.get(k)};
 const quota=(g,q)=>{const k=q.i+'|'+g.n;if(!qcache.has(k))qcache.set(k,j.marketQuota(g,q));return qcache.get(k)};
 const connected=(x,y)=>{const k=x.region+'|'+y.region;if(!routes.has(k))routes.set(k,x.region===y.region||!!j.route(x.region,[y.region],true));return routes.get(k)};
 for(const from of ports)for(const good of j.marketGoods(from)){const buy=quote(good,from).buy,stock=quota(good,from).buyRemaining;if(!buy||!stock)continue;const max=Math.min(room,stock,Math.floor(gold/buy));if(max<=0)continue;for(const to of ports){if(from===to||!connected(from,to))continue;const sell=quote(good,to).sell,n=Math.min(max,quota(good,to).sellRemaining);if(n<=0||!(sell>buy))continue;rows.push({from,to,good,buy,sell,n,profit:n*(sell-buy),distance:distance([from.lon,from.lat],[to.lon,to.lat])})}}
 const output=[],seen=new Set(),planet=window.JVPLANET;
 for(const r of rank(rows,a.sc,s.day)){const k=r.from.i+'|'+r.to.i;if(seen.has(k))continue;let d=r.distance,verified=false;if(planet?.ready){const path=planet.plan([[r.from.lon,r.from.lat],[r.to.lon,r.to.lat]]);if(!path)continue;d=path.slice(1).reduce((sum,p,i)=>sum+distance(path[i],p),0);verified=true}output.push({...r,distance:d,verified});seen.add(k);if(output.length===3)break}
 return output;
}
function button(){return '<div class="row" style="justify-content:flex-start;margin:4px 0;gap:6px"><button type="button" class="btn main" data-trade-route-advice="1" aria-haspopup="dialog" aria-label="교역 조언 TOP 3">🧭 교역 조언 · TOP 3</button></div>'}
function confidence(skill){return Math.floor(10+Math.min(90,Math.max(0,Number(skill)||0)))}
function goodsIcon(j,good){
 const name=good.n,sz=44;
 let painted=window.JVWARE?.icon?.(name,sz)||'';
 // The original sprite sheet may still be decoding when the first advice
 // is opened. Known classic goods already have painted cells in that atlas.
 const i=j.GOODS.findIndex(g=>g.n===name);
 if((!painted||painted.includes('gico emo'))&&i>=0&&i<89){
  const col=i%10,row=Math.floor(i/10);
  painted='<span class="gico" style="width:'+sz+'px;height:'+sz+'px;background:url(assets/ui/jv_goods_icons.webp?v=1) '+(-col*sz)+'px '+(-row*sz)+'px/'+(sz*10)+'px '+(sz*9)+'px no-repeat"></span>';
 }
 return '<span class="jv-advice-good-icon" aria-hidden="true" style="display:flex;flex:none;width:48px;height:48px;align-items:center;justify-content:center">'+(painted||'<span class="gico emo">📦</span>')+'</span>';
}
function show(j,a,host){if(!a){host.innerHTML='<p>기함 교역 담당관이 아직 배치되지 않았어요.</p><p>교역상을 배치하면 이익이 날 항로를 최대 세 개 추천해 줘요.</p><button type="button" class="btn main" data-route-advice-assign>⚓ 교역 담당관 배치</button>';return}
 const t=find(j,a);host.innerHTML='<p><b>'+esc(a.who)+'</b> · <b class="jv-advice-confidence">신뢰도 '+confidence(a.sc)+'%</b><br><small>현재 시세 기준 판단의 추정 지표예요. 실제 수익을 보장하지 않아요.<br>직접 방문한 개방 항구의 오늘 시세·재고, 빈 짐칸·금 보유량 기준. 항해 중 시세 변동·보급비 제외.</small></p>'+ (t.length?t.map((r,i)=>'<div class="pcard" style="padding:6px;margin:4px 0" data-advice-good="'+esc(r.good.n)+'"'+(window.JVLISTSORT?.attrs({name:r.good.n,gold:r.profit,qty:r.n,distance:r.distance})||'')+'><b>'+('#'+(i+1))+' '+esc(r.from.ko)+' → '+esc(r.to.ko)+'</b><div style="display:flex;gap:7px;align-items:center;margin:3px 0">'+goodsIcon(j,r.good)+'<div style="min-width:0"><b>'+esc(r.good.n)+'</b> '+r.n+'개 · '+esc(j.NY(r.buy))+' → '+esc(j.NY(r.sell))+'<br><b class="up">예상 매매 차익 '+esc(j.NY(r.profit))+'</b> · <small>약 '+Math.round(r.distance)+'km'+(r.verified?' (해로 추정)':' (직선 기준)')+'</small></div></div></div>').join(''):'<p>현재 아는 항구·자금·재고로는 이익이 나는 항로를 찾지 못했어요.</p>');
}
let routeDialog=null;
function open(read,onAssign){
 if(routeDialog?.isConnected){routeDialog.close?.();routeDialog.remove();}
 const d=document.createElement('dialog');d.className='jv-route-advice-dialog';d.setAttribute('aria-labelledby','jv-route-advice-title');d.setAttribute('aria-modal','true');
 const prior=document.activeElement;
 d.innerHTML='<div class="pcard" style="margin:0;padding:10px"><header class="row" style="justify-content:space-between;align-items:center;gap:8px;position:sticky;top:0;background:#f3e9cf;padding:3px;z-index:1"><h2 id="jv-route-advice-title" style="margin:0;font-size:18px">🧭 교역 조언 TOP 3</h2><button type="button" class="btn sm" data-route-advice-close>닫기</button></header><div data-trade-route-results role="status" aria-live="polite" style="min-height:48px"><p>교역 항로를 계산하고 있어요.</p></div></div>';
 const style={width:'min(92vw,520px)',maxHeight:'85vh',overflow:'auto',border:'2px solid #94734b',borderRadius:'8px',padding:'0',background:'#f3e9cf',color:'#271c12',boxSizing:'border-box',zIndex:'2147483000'};
 Object.assign(d.style,style);document.body.append(d);routeDialog=d;
 function close(){if(d.open&&typeof d.close==='function')d.close();d.remove();if(routeDialog===d)routeDialog=null;if(prior?.isConnected)prior.focus({preventScroll:true});}
 d.addEventListener('close',()=>{d.remove();if(routeDialog===d)routeDialog=null;if(prior?.isConnected)prior.focus({preventScroll:true});});
 d.addEventListener('click',e=>{if(e.target.closest('[data-route-advice-close]')||e.target===d){close();return}if(e.target.closest('[data-route-advice-assign]')){close();onAssign?.();}});
 try{if(typeof d.showModal==='function')d.showModal();else{d.setAttribute('open','');Object.assign(d.style,{position:'fixed',inset:'50% auto auto 50%',transform:'translate(-50%,-50%)',boxShadow:'0 0 0 100vmax #0009'});d.setAttribute('role','dialog');}}catch(_){d.setAttribute('open','');Object.assign(d.style,{position:'fixed',inset:'50% auto auto 50%',transform:'translate(-50%,-50%)',boxShadow:'0 0 0 100vmax #0009'});}
 d.querySelector('[data-route-advice-close]').focus({preventScroll:true});
 requestAnimationFrame(()=>setTimeout(()=>{if(!d.isConnected)return;try{read(d.querySelector('[data-trade-route-results]'));}catch(e){d.querySelector('[data-trade-route-results]').textContent='교역 조언을 불러오지 못했어요. 잠시 뒤 다시 시도하세요.';}},0));return d;
}
window.JVTRADEROUTES={rank,find,button,show,open,confidence};
})();

