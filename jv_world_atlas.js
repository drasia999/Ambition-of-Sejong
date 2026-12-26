/* 세계지도 확장 항로. 이름과 항로는 게임용이며 현지 이야기는 아직 넣지 않았다. */
(() => {
'use strict';
const J=()=>window.JV,S=()=>J()?.S;
const k=p=>p?.key||p?.ko||'';
const BR='sa_east_cove',REEF='sa_east_reef',CN='am_hispaniola';
const D=(window.JVWORLD_DOCKS||[]);
const P=new Set([BR,REEF,...D.map(d=>d.key)]);
const byRegion={23:[BR,REEF]};
for(const d of D)(byRegion[d.region]??=[]).push(d.key);
function isAtlasPort(p){return P.has(k(p));}
function atlasState(write=false){const s=S();if(!s)return null;return write?(s.newWorldAtlas??={visits:{},paid:[]}):s.newWorldAtlas;}
const caribbeanReady=()=>window.JVAM?.state?.().eastRouteKnown===true;
const seen=(p)=>Object.hasOwn(atlasState()?.visits||{},p);
const allSeen=(id)=>byRegion[id]?.every(seen)||false;
function pByKey(id){return J()?.PORTS?.find(p=>k(p)===id);}
const A=[];
function both(from,to,name,dayA,dayB,opts={}){
 A.push({from,to,id:opts.id||from+'_'+to,name,days:dayA,fixed:opts.fixed!==false,...opts});
 const {id,...returnOpts}=opts;
 A.push({from:to,to:from,id:id?(id==='sa_east_out'?'sa_east_return':id+'_return'):to+'_'+from,name:opts.nameBack||name+' 귀항',days:dayB,fixed:opts.fixed!==false,...returnOpts,allow:opts.back||(()=>true),via:opts.viaBack||(opts.via||[]).slice().reverse()});
}
both(CN,BR,'남쪽으로 내려가는 항로',18,20,{id:'sa_east_out',nameBack:'북서쪽으로 돌아가는 항로',allow:caribbeanReady,via:[[-62.5,18.5],[-51.5,13],[-42.0,2.7],[-35.4,-4.7]],viaBack:[[-34.4,-4.2],[-40.1,5],[-52.8,14.8],[-63,20.5]]});
both(BR,REEF,'브라질 연안',4,4,{id:'sa_east_coast',fixed:false});
both(REEF,'wx_patagonia_1','남대서양 남하',19,22,{allow:()=>allSeen(23),via:[[-34,-22],[-45,-29.5],[-53.5,-39],[-58.5,-46]]});
both('wx_patagonia_1','wx_patagonia_2','마젤란 해협 항로',5,5,{sameRegionPassage:true,via:(window.JVWORLD_MAGELLAN||[]).slice().reverse(),viaBack:window.JVWORLD_MAGELLAN||[]});
both('wx_patagonia_2','wx_sa_west_2','칠레 연안 지나 페루로',21,23,{via:[[-80,-48],[-78,-36],[-75,-25],[-76,-18]]});
both('사카이','wx_japan_east_1','기이반도 바깥 물길',5,5,{via:[[135.02,33.85],[136.05,33.30],[138.1,33.83]]});
both('wx_japan_east_2','마쓰마에','동일본에서 에조로',8,9,{via:[[142.45,38.1],[143.4,40.6],[142.1,42.85],[140.15,41.32]]});
both('테르나테','wx_arafura_1','남쪽 큰 땅으로',9,10,{via:[[127,0],[129,-5],[131,-8],[133,-10.5]]});
both('wx_arafura_2','wx_australia_east_1','북해안에서 동해안으로',8,9,{via:[[138.9,-10],[142.8,-10],[145.8,-12.5],[146.3,-15]]});
both('wx_arafura_1','wx_australia_west_1','북서쪽 해안을 돌아',22,23,{via:[[124,-12.5],[122,-16],[116,-23],[113.7,-29]]});
both('wx_australia_east_2','wx_australia_west_2','남쪽 바닷길',10,10,{via:[[149,-38],[146,-39.8],[141.2,-39.8],[136.3,-37]]});
both('리스본','wx_africa_west_1','서아프리카 연안으로',11,12,{via:[[-15,32],[-20,24],[-20,18]]});
both(CN,'wx_na_east_1','카리브에서 북쪽 해안으로',10,11,{allow:caribbeanReady,via:[[-73,22.5],[-75,26.5],[-75.7,30.5],[-74.8,33.6]]});
both('wx_japan_east_2','wx_mariana_1','서태평양 섬길',13,14,{via:[[143,30],[145,24],[145,18]]});
both('마쓰마에','wx_kamchatka_1','북태평양으로',15,16,{via:[[143,41],[150,43],[155,47],[158,50]]});
both('wx_mariana_2','wx_hawaii_1','태평양 가운데로',31,34,{via:[[152,19],[168,25],[181,28],[194,25],[201,23]]});
for(const row of (window.JVNORTH_LINKS||[]))both(...row);
for(const [r,ports] of Object.entries(byRegion)){
 if(r==='23'||r==='28'||+r>=31)continue;
 const [f,t]=ports;
 if(f&&t)both(f,t,'이 해역 안의 연안 항로',5,5,{fixed:false});
}
function isKnown(p){
 const t=k(p);if(!P.has(t))return false;if(S()?.adminChartAll)return true;
 if(seen(t))return true;
 // 열린 바다의 일반 표시와 별개로, 접속 항구에 도달하거나 같은 해역을 밟아야 알게 된다.
 const s=S();const at=J()?.PORTS?.[s?.inPort];
 if(at&&A.some(x=>x.from===k(at)&&x.to===t&&(!x.allow||x.allow())))return true;
 return (byRegion[p.region]||[]).some(x=>seen(x)&&A.some(y=>y.from===x&&y.to===t&&(!y.allow||y.allow())));
}
function routeGate(from,to){
 const f=k(from), t=k(to);
 if(!P.has(f)&&!P.has(t))return;
 if(f===t)return true;
 const l=A.find(x=>x.from===f&&x.to===t);
 if(l){if(S()?.adminChartAll||!l.allow||l.allow())return true;if(f===CN)return '얕은물 포구에서 카리브 귀항길을 기록하면 이 항로를 이용할 수 있어요.';return '출발 해역의 다른 정박지도 먼저 확인하세요.';}
 if(t===BR)return '붉은 절벽 포구에서 사구 만으로 출항하세요. 얕은암초 포구는 사구 만을 거쳐 갈 수 있어요.';
 if(f===REEF&&t===CN)return '먼저 사구 만에 정박한 뒤 붉은 절벽 포구로 출항하세요.';
 return '이 목적지는 직항이 없어요. 항구의 확장 항로에서 이어지는 정박지를 확인하세요.';
}
// Return approved stops, never a new direct leg. Execution re-checks each stop separately.
function connections(from,to,{coast,extra=[],allow}={}){
 if(!from||!to||from.i===to.i||routeLeg(from,to))return null;
 const edges=new Map(),ports=new Map((J()?.PORTS||[]).map(p=>[k(p),p]));
 const link=(f,t,days)=>{if(!f||!t||f===t||allow&&!allow(f,t))return;const row=edges.get(f.i)||[];row.push({p:t,days});edges.set(f.i,row);};
 for(const e of A){
  const f=ports.get(e.from),t=ports.get(e.to);
  if(f&&t&&routeGate(f,t)===true)link(f,t,Math.max(1,e.days||1));
 }
 // Add the already-authored Atlantic legs and ordinary linked coasts only.
 for(const [f,t,days] of extra)link(f,t,days);
 if(coast){
  const gates=new Map();
  for(const e of A)for(const id of [e.from,e.to]){const p=ports.get(id);if(p&&!isAtlasPort(p)&&!p.key?.startsWith('am_'))gates.set(p.i,p);}
  for(const p of [from,to])if(!isAtlasPort(p)&&!p.key?.startsWith('am_'))gates.set(p.i,p);
  for(const f of gates.values())for(const t of gates.values()){
   if(f===t)continue;const d=coast(f,t);if(Number.isFinite(d)&&d>0)link(f,t,d);
  }
 }
 if(coast){
  const gates=new Set(A.flatMap(e=>[e.from,e.to]));
  for(const id of gates){
   const p=ports.get(id);if(!p)continue;
   if(p!==from&&p.region===from.region)linkCoast(from,p);
   if(p!==to&&p.region===to.region)linkCoast(p,to);
  }
 }
 function linkCoast(f,t){const d=coast(f,t);if(Number.isFinite(d)&&d>0)link(f,t,d);}
 const best=new Map(),q=[{p:from,stops:[from],n:0}];best.set(from.i,0);
 while(q.length){
  q.sort((a,b)=>b.n-a.n);const x=q.pop();if(best.get(x.p.i)!==x.n)continue;
  if(x.p.i===to.i)return x.stops.length>2?x.stops:null;
  for(const e of edges.get(x.p.i)||[]){
   const n=x.n+e.days+1;if((best.get(e.p.i)??Infinity)<=n)continue;
   best.set(e.p.i,n);q.push({p:e.p,stops:[...x.stops,e.p],n});
  }
 }
 return null;
}
function routeLeg(from,to){
 if(!from||!to||from.i===to.i)return;
 const row=A.find(x=>x.from===k(from)&&x.to===k(to));if(!row)return;
 const {id,name,days,fixed,sameRegionPassage}=row;return {id,name,days,fixed,sameRegionPassage,waypoints:[[from.lon,from.lat],...(row.via||[]),[to.lon,to.lat]]};
}
function onArrival(p,{silent=false}={}){
 if(!isAtlasPort(p)||silent)return;
 const a=atlasState(true);a.visits??={};
 if(!Object.hasOwn(a.visits,k(p)))a.visits[k(p)]=S().day;
}
function onSupplyPaid(from,to,leg,amount){
 if(!isAtlasPort(from)&&!isAtlasPort(to)||!Number.isSafeInteger(amount)||amount<1)return;
 const a=atlasState(true);a.paid??=[];
 a.paid.push({id:leg.id,day:S().day,amount});
 if(a.paid.length>80)a.paid.splice(0,a.paid.length-80);
}
const esc=x=>String(x||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function render(p,tab){
 const from=k(p);if(tab!=='main')return '';
 const links=A.filter(x=>x.from===from);if(!links.length)return '';
 const rows=links.map(row=>{const q=pByKey(row.to);if(!q)return '';const why=routeGate(p,q);return '<div class="row" style="flex-wrap:wrap;gap:6px"><button class="btn sm'+(why===true?' main':'')+'" data-atlas-port="'+q.i+'">⚓ '+esc(q.ko)+' 항로 보기</button><small>'+esc(row.name)+(why===true?'':' · '+esc(why))+'</small></div>';}).join('');
 return '<section class="pcard atlas-port"><b>세계지도 확장 항로</b><p>항구를 고르면 예상 날짜와 보급 비용을 확인할 수 있어요.</p>'+rows+'</section>';
}
document.addEventListener('click',e=>{const d=e.target.closest?.('[data-atlas-port]');if(!d||!S()||S().inPort==null)return;
 const src=J().PORTS[S().inPort],dst=J().PORTS[+d.dataset.atlasPort];if(!A.some(x=>x.from===k(src)&&x.to===k(dst)))return;J().awAsk?.(dst);});
window.JVATLAS={isAtlasPort,isKnown,routeGate,routeLeg,connections,onArrival,onSupplyPaid,render,state:()=>atlasState(),routes:()=>A.map(({id,from,to,name,days,fixed,sameRegionPassage})=>({id,from,to,name,days,fixed,sameRegionPassage}))};
})();
