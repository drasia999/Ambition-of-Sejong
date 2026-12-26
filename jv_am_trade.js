/* 카리브 첫 원정: 교역·정박 기록. 항로와 이야기 조건은 JVAM에서 관리한다. */
(function(){
'use strict';
const J=()=>window.JV, S=()=>J()?.S;
const P={am_dominica:'샘물 만',am_boriken:'얕은물 포구',am_hispaniola:'붉은 절벽 포구',lisbon:'리스본'};
function portId(p){const k=p?.key||p?.id;return p?.ko==='리스본'?'lisbon':Object.hasOwn(P,k)?k:Object.keys(P).find(id=>P[id]===p?.ko)||null;}
const integer=n=>Number.isSafeInteger(n)&&n>=0?n:0;
function state(){
 const s=S();if(!s)return null;
 const a=s.amTrade||(s.amTrade={});
 a.stock ||= {};a.visits ||= {};a.entries ||= [];
 return a;
}
function cargoUnits(){
 const a=S()?.amTrade?.stock;
 return integer(a?.iron)+integer(a?.cotton);
}
function ledger(){
 const a=S()?.amTrade||{}, entries=(a.entries||[]).map(e=>({...e}));
 return {stock:{iron:integer(a.stock?.iron),cotton:integer(a.stock?.cotton)},visits:{...a.visits},
  barter:!!a.barter,ironBought:integer(a.ironBought),bought:integer(a.bought),lisbonSale:integer(a.lisbonSale),
  returned:!!a.returned,entries,net:entries.reduce((n,e)=>n+e.amount,0)};
}
function onPort(p){
 const id=portId(p);
 if(!id||id==='lisbon'&&!S()?.amTrade)return;
 const a=state();if(!a)return;
 if(id==='lisbon'){if(Object.keys(a.visits).length)a.returned=true;return;}
 if(a.visits[id]==null)a.visits[id]=S().day;
}
function record(id,label,amount){
 if(!id||!Number.isSafeInteger(amount))return false;
 const a=state();if(!a||a.entries.some(e=>e.id===id))return false;
 a.entries.push({id,label:String(label),amount,day:S().day});return true;
}
// 새 결제가 끝난 시점에서만 호출한다. 중단한 항로를 재개할 때는 결제가 없으므로 호출하지 않는다.
function recordNext(label,amount){
 if(!Number.isSafeInteger(amount)||!amount)return false;
 const a=state();if(!a)return false;
 let n=integer(a.seq);
 do{n++;}while(a.entries.some(e=>e.id==='expense:'+n));
 a.seq=n;return record('expense:'+n,label,amount);
}
const fmt=n=>J().NY?J().NY(n):n+'냥';
function plan(key,p){
 const a=ledger(), id=portId(p), s=S();if(!s)return null;
 const base=Object.values(s.cargo||{}).reduce((n,e)=>n+integer(e.n),0);
 const room=Math.max(0,Math.floor(J().capOf()-base-cargoUnits()));
 const gold=integer(s.gold);
 if(key==='iron'&&id==='lisbon'){
  const max=3-a.ironBought,n=Math.max(0,Math.min(max,room,Math.floor(gold/24)));
  return {n,unit:24,max,title:'철도구',why:max<=0?'이번 원정에서 살 수 있는 철도구는 3개까지예요.':!n?(room?'돈이 모자라요.':'짐칸이 가득 찼어요.'):''};
 }
 if(key==='cotton'&&id==='am_boriken'){
  const max=2-a.bought,n=Math.max(0,Math.min(max,room,Math.floor(gold/32)));
  return {n,unit:32,max,title:'섬 면포',why:max<=0?'이번 원정의 판매분 2개를 이미 샀어요.':!n?(room?'돈이 모자라요.':'짐칸이 가득 찼어요.'):''};
 }
 if(key==='sell'&&id==='lisbon'){
  const n=Math.min(a.stock.cotton,6-a.lisbonSale);
  return {n,unit:75,max:n,title:'섬 면포',why:!n?'팔 섬 면포가 없어요.':''};
 }
 if(key==='barter'&&id==='am_dominica'){
  return {n:a.barter||a.stock.iron<2||room<2?0:1,unit:0,max:1,title:'철도구 2개와 섬 면포 4개 교환',
   why:a.barter?'교환을 마쳤어요.':a.stock.iron<2?'철도구가 2개 필요해요.':room<2?'교환 뒤 짐칸이 2칸 더 필요해요.':''};
 }
 return null;
}
function trade(key,quantity,p){
 const a=plan(key,p),s=S();if(!a||!s||!a.n)return false;
 const n=integer(quantity);
 if(n<1||n>a.n)return false;
 const t=state(), q=t.stock, countBefore=integer(t[key==='iron'?'ironBought':key==='cotton'?'bought':'lisbonSale']);
 if(key==='barter'){
  q.iron=integer(q.iron)-2;q.cotton=integer(q.cotton)+4;t.barter=true;
  record('barter','철도구 2개를 섬 면포 4개로 교환',0);
  window.JVAM?.onBarter?.();
 }else{
  const sell=key==='sell', amount=n*a.unit*(sell?1:-1);
  const good=key==='iron'?'iron':'cotton',field=key==='iron'?'ironBought':sell?'lisbonSale':'bought';
  q[good]=integer(q[good])+n*(sell?-1:1);t[field]=countBefore+n;s.gold+=amount;
  record(key+':'+countBefore,a.title+' '+n+'개 '+(sell?'판매':'구매'),amount);
 }
 J().toast?.(key==='barter'?'교환했어요.':a.title+' '+n+'개'+(key==='sell'?'를 팔았어요.':'를 샀어요.'));
 J().autosave?.();return true;
}
function card(p,tab){
 const id=portId(p);if(!id||!['main','market'].includes(tab)||!S())return '';
 const a=ledger();
 const keys=id==='lisbon'?['iron','sell']:id==='am_dominica'?['barter']:id==='am_boriken'?['cotton']:[];
 const products=keys.map(key=>{
  const q=plan(key,p);const buttons=key==='barter'?(q.n?'<button class="btn sm main" data-amtrade="barter" data-amqty="1">교환하기</button>':''):[...Array(Math.max(0,q.n)).keys()].map(k=>'<button class="btn sm main" data-amtrade="'+key+'" data-amqty="'+(k+1)+'">'+(k+1)+'개 '+(key==='sell'?'팔기 · +':'사기 · −')+fmt((k+1)*q.unit)+'</button>').join(' ');
  const icon='<img alt="" src="assets/am_carib/jv_item_am_'+(key==='iron'?'iron_tool':'cotton')+'.png">';
  const hover='<p><b>'+q.title+'</b></p>'+(q.unit?'<p>개당 '+fmt(q.unit)+'</p>':'')+(q.why?'<p>'+q.why+'</p>':'');
  return {key:'amtrade:'+key,name:q.title,sort:{price:q.unit,qty:q.n},icon,detail:hover+'<div class="mgrid-actions">'+buttons+'</div>',hover};
 });
 const rows=window.JVSHOPGRID?products.length?JVSHOPGRID.render(products,{label:'카리브 원정 교역품'}):'':products.map(x=>'<div class="amtrade-row">'+x.icon+x.detail+'</div>').join('');
 const note=id==='am_dominica'?'샘물 만에 정박했어요. 섬 주민과 교환할 수 있어요.':id==='am_boriken'?'얕은물 포구에 정박했어요. 섬 면포를 살 수 있어요.':id==='am_hispaniola'?'붉은 절벽 포구에 정박했어요. 첫 원정을 마치는 데 꼭 들를 필요는 없어요.':'철도구는 첫 원정에 가져갈 수 있어요. 섬 면포를 가져오면 이곳에서 팔아요.';
 const esc=v=>String(v).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
 const events=a.entries.length?'<ul>'+a.entries.map(e=>'<li>'+esc(e.label)+' · '+(e.amount>0?'+':e.amount<0?'−':'')+fmt(Math.abs(e.amount))+'</li>').join('')+'</ul>':'<p>아직 적힌 거래가 없어요.</p>';
 return '<section class="pcard amtrade"><b>카리브 원정 교역</b><p>'+note+'</p><small>가진 물건: 철도구 '+a.stock.iron+'개 · 섬 면포 '+a.stock.cotton+'개</small>'+rows+'<details><summary>원정 장부 · 순수입 '+(a.net>=0?'+':'−')+fmt(Math.abs(a.net))+'</summary>'+events+'</details></section>';
}
document.addEventListener('click',e=>{
 const el=e.target.closest?.('[data-amtrade]');const s=S(),j=J();if(!el||s?.inPort==null)return;
 if(trade(el.dataset.amtrade,Number(el.dataset.amqty),j.PORTS[s.inPort]))j.portUI(j.curTab);
});
window.JVAMTRADE={card,onPort,ledger,record,recordNext,cargoUnits};
})();
