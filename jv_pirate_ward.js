/* 해적 경계 깃발과 작은 검은 닻 무리의 퇴각. 이야기·의뢰 함대는 제외. */
(() => {
 'use strict';
 const J=()=>window.JV, I=()=>window.JVITEM;
 const ID='wx_pirate_ward', PRICE=1200, RATE=.35;
 const title='해적 경계 깃발';
 const desc='기함에 달면 일반 해적이 추격을 포기할 확률이 35%예요. 전투 명성이 높아 피하는 작은 무리에는 중복으로 적용되지 않아요. 이름 있는 해적과 의뢰·이야기 해전에는 효과가 없어요.';
 const table=[[2000,.78,1.01],[1000,.66,.9],[500,.45,.78],[250,.25,.65]];
 const memo=new WeakMap();
 let announcedAt=-Infinity, announcedSave=null;
 function setup(){
  const item=I();
  if(!item)return false;
  item.IT[ID]??={id:ID,ko:title,slot:'ship',price:PRICE,shop:0,st:{},sk:{},opt:'',fx:{},desc,ic:['c',4],leg:false};
  return true;
 }
 function owned(s=J()?.S){return (s?.itm?.bag||[]).find(x=>x.id===ID);}
 function equipped(s=J()?.S){
  const k=s?.fleet?.[0]?.k;
  return !!(k&&(s?.itm?.bag||[]).some(x=>x.id===ID&&x.on?.k===k));
 }
 function generic(n){
  return n?.k==='p'&&Array.isArray(n.foes)&&n.foes.length>0&&
   !n.qid&&!n.quest&&!n.story&&!n.event&&!n.special&&!n.named&&!n.cap?.fam&&
   !n.foes.some(f=>f?.fam||f?.named||f?.story||f?.event||f?.qid||f?.duelWho);
 }
 function spawnTier(fame=J()?.fameB?.()||0,roll=Math.random){
  return fame>=250&&roll()<.36?0:null;
 }
 function chance(n,enemyPower,playerPower,s=J()?.S,fame=J()?.fameB?.()||0){
  if(!generic(n))return {fame:0,ward:0,total:0};
  const tier=table.find(([v])=>fame>=v);
  const weak=!!(tier&&n.foes.length<=2&&Number.isFinite(enemyPower)&&Number.isFinite(playerPower)&&playerPower>0&&enemyPower<playerPower*tier[2]);
  const intimidation=weak?tier[1]:0, ward=equipped(s)?RATE:0;
  return {fame:intimidation,ward,total:intimidation+(1-intimidation)*ward};
 }
 function decision(n,enemyPower,playerPower,roll){
  if(!generic(n))return '';
  const p=chance(n,enemyPower,playerPower);
  let m=memo.get(n);
  if(!p.total){if(m)m.last='';return '';}
  // 함대마다 한 번 뽑고 같은 날에 다시 추격 판정을 해도 굴리지 않아요.
  if(!m){m={roll:Math.random(),last:'',shown:false};memo.set(n,m);}
  const r=Number.isFinite(roll)?roll:m.roll;
  return m.last=r<p.fame?'fame':r<p.total?'ward':'';
 }
 function notify(n){
  const m=memo.get(n),s=J()?.S,t=performance.now();
  if(!m?.last||m.shown||!s)return;
  if(announcedSave!==s){announcedSave=s;announcedAt=-Infinity;}
  if(t-announcedAt<5000)return;
  announcedAt=t;m.shown=true;
  J().toast(m.last==='fame'?'🏴 작은 해적 무리가 우리 함대를 알아보고 돌아갔어요.':'🚩 경계 깃발을 본 해적이 추격을 포기했어요.',2400);
 }
 function isPort(p){return p&&p.kind==='port';}
 function card(p,tab){
  const s=J()?.S;
  if(tab!=='main'||!s||!isPort(p)||!setup())return '';
  const x=owned(s);
  if(window.JVSHOPGRID?.render){
   const icon='<span aria-hidden="true" style="display:inline-block;width:44px;height:44px;background:url(assets/ui/jv_item_icons_c.webp) -176px 0/1056px 44px no-repeat"></span>';
   const status=x?(equipped(s)?'기함에 장착 중':'보유 중 · 기함의 배 정보에서 장착'):'가격 '+J().NY(PRICE);
   return '<div class="pcard"><b>해적 경계 장비</b>'+JVSHOPGRID.render([{key:'pirate-ward',name:title,icon,hover:'<small>'+status+'</small>',detail:icon+'<p>기함의 배 장비 한 칸을 써요. 전투 명성을 보고도 물러나지 않은 일반 해적이 35% 확률로 추격을 포기해요. 이름 있는 해적이나 의뢰 해전에는 적용되지 않아요.</p><small>'+status+'</small>'+(x?'':`<br><button class="btn sm main" data-pward-buy="${p.i}">구매 · ${J().NY(PRICE)}</button>`)}],{label:'해적 경계 장비',theme:'gear'})+'</div>';
  }
  return `<div class="pcard"><div><b>🚩 ${title}</b><p>기함의 배 장비 한 칸을 써요. 일반 해적의 추격만 줄이고, 이름 있는 해적이나 의뢰 해전은 그대로예요.</p><small>${x?(equipped(s)?'기함에 장착 중':'보유 중 · 기함의 배 정보에서 장착'):'추격 포기 35% · 한 함대에 하나면 충분해요.'}</small></div>${x?'':`<button class="btn sm main" data-pward-buy="${p.i}">구매 · ${J().NY(PRICE)}</button>`}</div>`;
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-pward-buy]'),s=J()?.S;
  if(!b||!s||s.inPort==null||s.inPort!==Number(b.dataset.pwardBuy)||!isPort(J().PORTS[s.inPort])||!setup())return;
  e.stopPropagation();
  if(owned(s))return J().toast('이미 깃발을 가지고 있어요.',2000);
  if(!Number.isFinite(s.gold)||s.gold<PRICE)return J().toast('돈이 모자라요.',2000);
  if(!I().give(ID,0,true))return;
  s.gold-=PRICE;
  J().sfx?.('town_coins',.7);J().autosave();
  J().toast('🚩 해적 경계 깃발을 샀어요. 기함의 배 정보에서 장착하세요.',3000);
  J().portUI('main');
 },true);
 setup();
 window.JVPIRWARD={ID,PRICE,card,equipped,generic,spawnTier,chance,decision,notify};
})();
