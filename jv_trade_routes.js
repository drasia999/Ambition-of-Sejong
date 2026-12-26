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
function button(){return '<button type="button" class="btn sm" data-trade-route-advice="1">🧭 교역 항로 TOP 3 물어보기</button><div data-trade-route-results aria-live="polite"></div>'}
function show(j,a,host){if(!a){host.innerHTML='<p>기함 교역 담당관을 배치한 뒤 물어보세요.</p>';return}
 const t=find(j,a);host.innerHTML='<p><b>'+esc(a.who)+'</b> · 교역 능력 '+a.sc+'<br><small>직접 방문한 개방 항구의 오늘 시세와 재고, 빈 짐칸·금 보유량 기준. '+(a.sc<90?'담당관의 판단이 부정확할 수 있어요. ':'')+'항해 중 시세 변동·보급비 제외.</small></p>'+ (t.length?t.map((r,i)=>'<div class="pcard" style="padding:6px;margin:4px 0"><b>'+('#'+(i+1))+' '+esc(r.from.ko)+' → '+esc(r.to.ko)+'</b><br>'+esc(r.good.n)+' '+r.n+'개 · '+esc(j.NY(r.buy))+' → '+esc(j.NY(r.sell))+'<br><b class="up">예상 매매 차익 '+esc(j.NY(r.profit))+'</b> · <small>약 '+Math.round(r.distance)+'km'+(r.verified?' (해로 추정)':' (직선 기준)')+'</small></div>').join(''):'<p>현재 아는 항구·자금·재고로는 이익이 나는 항로를 찾지 못했어요.</p>');
}
window.JVTRADEROUTES={rank,find,button,show};
})();

