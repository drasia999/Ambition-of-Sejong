/* 인물 의뢰·이야기 완료 보상과 조합 토큰 교환. 거래는 실제 획득 뒤 한 번만 차감한다. */
(() => {
'use strict';
const J=()=>window.JV, S=()=>J()?.S, C=()=>window.JVCOMP;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const store=()=>{const t=S().questToken??={};t.balance??=0;t.earned??={};t.redeemed??={};return t;};
const gear={haeram:'chart',lin:'abacus',akane:'domaru',gileanes:'astrolabe',niccolo:'market_scale',graceomalley:'maingauche',
 yisunsin:'dujeong',zhenghe:'chart',qijiguang:'myeongap',zhengchenggong:'myeongap',murakami:'domaru',jangbogo:'abacus',luqingying:'ladle',tsukishimarei:'wakizashi',yeomunhui:'norigae',suyao:'market_scale',yunharin:'sogan',goeunhae:'sounding',hansodam:'medbook',minaseshino:'ladle',nakandakarichiru:'astrolabe',tranthihoa:'ladle'};
function itemFor(id){
 const c=C()?.C[id],r=(c?.role||'')+' '+(c?.skill||'');
 const fallback=/의술|의원|치료/.test(r)?'medbook':/포술|포수|포격|화약/.test(r)?'ladle':/교역|상인|장부/.test(r)?'abacus':/수리|목수|장인|조선/.test(r)?'carptools':/외교|통역|역관/.test(r)?'norigae':/백병|무력|무장|검객/.test(r)?'headband':/탐험|측량|관측/.test(r)?'chart':'sounding';
 return window.JVITEM?.IT[gear[id]]?gear[id]:fallback;
}
function grant(key,id){
 if(!S()||!key||!window.JVITEM)return '';
 const t=store();if(own(t.earned,key))return '';
 const item=itemFor(id),o=JVITEM.give(item,1,true);
 if(!o)return '';
 t.earned[key]=1;t.balance++;
 return '🎟 토큰 +1 · 🎁 좋은 '+JVITEM.IT[item].ko+' (가방)';
}
const FIND_KINDS=new Set(['ruins','stele','wreck','cave','cache','relic','ttr','legend']);
function awardFind(p){
 const s=S(),day=s?.fd?.got?.[p?.id];
 if(!p?.id||!(FIND_KINDS.has(p.k)||(p.geo&&p.k==='landmark'))||!Number.isFinite(day)||day<0||day>s.day)return '';
 const t=store(),key='find:'+p.id;
 if(own(t.earned,key))return '';
 t.earned[key]=1;t.balance++;
 return '🎟 토큰 +1';
}
function geoProgress(){
 const s=S(),L=(window.JVFIND?.FP||[]).filter(p=>p.geo&&p.k==='landmark');
 const found=L.filter(p=>{const day=s?.fd?.got?.[p.id];return Number.isFinite(day)&&day>=0&&day<=s.day;}).length;
 return {found,total:L.length,next:[8,16,24,32].find(x=>x>found&&x<=L.length)||0};
}
function awardGeo(){
 if(!S())return '';
 const {found,total}=geoProgress(),t=store(),levels=[];
 for(const n of [8,16,24,32]){
  const k='geo-milestone:'+n;
  if(n>total||n>found||own(t.earned,k))continue;
  t.earned[k]=2;t.balance+=2;levels.push(n);
 }
 return levels.length?`🏔 지리 명승지 업적 ${levels.join('·')}곳 · 🎟 토큰 +${levels.length*2}`:'';
}
function legacyFind(){
 const s=S();if(!s?.fd?.got||!window.JVFIND?.FP)return 0;
 let n=0;
 for(const p of JVFIND.FP)if(awardFind(p))n++;
 if(awardGeo())n++;
 return n;
}
function eligibleSaga(id,g){return !!(g&&(g.who||g.hero&&id.startsWith('main_'))&&g.steps?.length&&!g.system);}
function awardSaga(id,g){return eligibleSaga(id,g)?grant('story:'+id,g.who||g.hero):'';}
function legacy(){
 const s=S(),sg=window.JVSAGA?.SG;if(!sg||!window.JVITEM)return 0;
 let n=0;
 for(const [id,g] of Object.entries(s.sg||{})){
  const def=sg[id],end=def?.steps?.length;if(!end||!g.done||g.skip||g.other||g.k<end||!g.lastEvent?.title)continue;
  if(!def.steps.some(k=>k.t===g.lastEvent.title))continue;
  if(awardSaga(id,def))n++;
 }
 return n;
}
const home=()=>J()?.HEROES.find(h=>h.id===S()?.hero)?.port;
const inHome=()=>!!home()&&J().PORTS[S()?.inPort]?.ko===home();
const available=()=>!!S()?.questToken?.unlocked&&inHome();
let teaching=null, scanned=null;
function calm(){
 const j=J(),s=S();
 return s&&['sea','port'].includes(j.scene)&&!j.evWait?.()&&!window.JVDUEL?.D&&!window.JVCINE?.running&&!window.JVTUT?.guiding?.()
  &&!document.querySelector('#cjoin[style*="flex"],.calcw,.warew,.awask,.smenu,.voy-ask,.goask,.hstart,.encw,.wxstory,.am-dialog,.am-epic-modal,.jvcine,.mutw,.jvh-dialog[open]');
}
function teach(){
 const s=S();if(!calm()||!window.JVSTORY)return;
 if(scanned!==s&&window.JVSAGA?.SG&&window.JVITEM&&C()){
  const n=legacy(),f=legacyFind();scanned=s;
  if(n||f){
   const msgs=[];if(n)msgs.push('📜 완료한 인물 이야기 '+n+'편의 토큰과 장비');if(f)msgs.push('🔍 이미 발견한 유적·보물의 토큰 '+f+'개');
   J().toast(msgs.join(' · ')+'를 받았어요.',4200);J().autosave();
  }
 }
 const t=s.questToken,city=home();if(!t||t.unlocked||t.balance<10||!city||teaching===s)return;
 const who=(s.party||[]).find(m=>!m.home&&!m.fl&&C()?.C[m.id])?.id;
 if(!who)return; // 동료가 실제 승선할 때까지 첫 대화를 미룬다.
 teaching=s;const c=C().C[who];
 JVSTORY.dyn({bg:'sea_talk',s:[[s.hero,'이 토큰이 벌써 열 개야. 도대체 이걸 어디다 쓰는 거지?'],
  [who,city+' 항구의 금빛 「토큰 상점」에 가져가 보세요. 그곳에서 장비나 다른 보상으로 바꿀 수 있어요.'],
  [s.hero,'좋아. '+city+'에 가면 토큰 상점부터 살펴봐야겠군.']]},{[who]:{ko:c.ko,pt:c.pt||who}},()=>{
    if(teaching===s)teaching=null;if(S()!==s||t.unlocked)return;
    t.unlocked=true;J().autosave();J().toast('🎟 '+city+'에 토큰 상점이 열렸어요.',3600);
    if(inHome()&&document.querySelector('#panel.on.port'))J().portUI(J().curTab||'view');
  });
}
setInterval(teach,1100);
const SHIP_STORIES={baochuan:'zhenghe',yeoldu:'yisunsin'};
function shipCount(id){
 const s=S(),where=[...(s.fleet||[]),...(s.dock||[]),...(s.sgShip||[]),...(s.fl||[]).flatMap(f=>f.sh||[])];
 return where.filter(f=>(typeof f==='string'?f:f.id)===id).length;
}
function storyShipAllowed(id){
 if(!own(SHIP_STORIES,id))return true;
 const story=SHIP_STORIES[id],s=S(),past=s?.sg?.[story],line=window.JVSAGA?.SG[story];
 const finished=past?.done&&!past.other&&!past.skip&&!!past.lastEvent?.title&&past.lastEvent.title===line?.steps.at(-1)?.t;
 // 두 배 모두 이야기로 1척, 토큰으로 1척. 어떤 쪽에서 먼저 받았는지는 상관없어요.
 const token=!!s?.questToken?.redeemed?.['ship:'+id];
 return !finished&&shipCount(id)<(token?2:1);
}
const SHOP_SHIPS=[[4,12],[5,18]];
function regularShips(tier){
 return Object.values(J().SHIP).filter(s=>SHIP_GRADE[s.id]===tier&&!own(SHIP_STORIES,s.id))
  .sort((a,b)=>a.ko.localeCompare(b.ko,'ko'))
  .map(s=>[s.id,s.ko,'']);
}
const SHOP_GEAR=['chart','ladle','dujeong','medbook','market_scale','steady_gunbed','water','highdeck'];
function goods(){
 const heroes=new Set(J().HEROES.map(h=>h.id));
 return [
 ['gear','장비',10,SHOP_GEAR.filter(id=>window.JVITEM?.IT[id]).map(id=>[id,JVITEM.IT[id].ko+(JVITEM.IT[id].slot==='ship'?'':' (명품)'),JVITEM.IT[id].desc])],
 ['crew','전설 인물',15,Object.keys(C()?.C||{}).filter(id=>C().grade(id)==='L'&&!heroes.has(id)).map(id=>[id,C().C[id].ko,C().C[id].role]).sort((a,b)=>a[1].localeCompare(b[1],'ko'))],
 ...SHOP_SHIPS.map(([tier,cost])=>['ship',tier+'티어 배',cost,regularShips(tier)]),
 ['ship','전설 배',20,[['baochuan',J().SHIP.baochuan.ko,'정화 이야기 보상과 별도로 1척을 받을 수 있어요.']]],
 ['ship','특별 전설 배',30,[['yeoldu',J().SHIP.yeoldu.ko,'이순신 이야기 보상과 별도로 1척을 받을 수 있어요.']]]
 ];
}
function locally(){const j=J(),s=S();return !!(s&&s.inPort!=null&&available()&&j.curTab==='tokens'&&document.querySelector('#panel.on.port')&&!window.JVSTORY?.running&&!window.JVNAV?.B&&!window.JVDUEL?.D);}
function reason(group,id,cost){
 const s=S(),t=s.questToken,balance=t?.balance??0;
 if(group==='crew'&&(C().has(id)||(s.fl||[]).some(f=>f.ld===id||(f.sb||[]).includes(id))||t?.redeemed?.['crew:'+id]))return '이미 영입했어요';
 if(group==='ship'){
  if(own(SHIP_STORIES,id)){
   if(t?.redeemed?.['ship:'+id])return '이미 교환했어요';
   if(shipCount(id)>=2)return '이미 2척을 받았어요';
  }
  if((s.fleet?.length||0)>=(J().fleetMax||5)&&(!window.JVFL||typeof yardGrade!=='function'||!yardGrade(J().PORTS[s.inPort])))return '함대가 가득 찼어요. 조선소가 있는 항구에서 교환하세요';
 }
 return balance<cost?'토큰 '+(cost-balance)+'개 부족':'';
}
function category(type,title,cost,rows,shelf){
 const offers=rows.map(([id,name,sub])=>({type,id,name,sub,cost,why:reason(type,id,cost)}));
 const entries=shelf?offers.map(o=>JVTCATALOG.entry(o)).filter(Boolean):[];
 const grid=entries.length===offers.length&&shelf?JVSHOPGRID.render(entries,{label:title,theme:'token',ship:type==='ship'}):'';
 const fallback=()=>`<div class="qt-fallback-products">${offers.map(o=>window.JVTCATALOG?.row(o)||`<div><b>${esc(o.name)}</b> <small>${esc(o.sub)}</small> <button class="btn sm" type="button" data-qtex="${o.type}:${o.id}" ${o.why?'disabled':''}>${esc(o.why||'교환하기')}</button></div>`).join('')}</div>`;
 return `<details name="qt-category" data-qt-section="${cost}"${shelf&&cost===10?' open':''}><summary><b>${title} · ${cost}개</b> <small>${rows.length}종</small></summary>${grid||fallback()}</details>`;
}
function card(){
 if(!available())return '';
 const balance=S().questToken?.balance||0,shelf=!!(window.JVSHOPGRID?.render&&window.JVTCATALOG?.entry);
 return `<section class="pcard qt-shop"><header class="qt-heading qt-hero"><img class="qt-hero-art" src="assets/ui/jv_ui_token_exchange.webp" width="1248" height="702" decoding="async" alt=""><div class="qt-hero-inner"><i class="qt-coin" aria-hidden="true"></i><div><small>${esc(home())} · 항해 보상 교환소</small><h3>토큰 상점</h3></div><b class="qt-balance" aria-label="보유 토큰 ${balance}개">${balance}개 보유</b></div></header><p class="qt-guide"><small>${shelf?'아이콘에 마우스를 올리거나 길게 눌러 상세 정보를 보세요.':'품목을 펼치면 가격과 능력을 거래 전에 볼 수 있어요.'} 4·5티어 배는 다시 교환할 수 있어요. 보선과 열두 척은 각각 토큰으로 한 척만 교환할 수 있어요.<br>인물 이야기·의뢰를 끝내거나 유적·보물을 처음 발견하면 토큰을 받아요. 일반 조합 의뢰 공로점 30점도 토큰 1개로 교환할 수 있어요.</small></p>
 ${goods().map(([type,title,cost,rows])=>category(type,title,cost,rows,shelf)).join('')}</section>`;
}
function offer(key){for(const [type,,cost,rows] of goods()){for(const [id,name] of rows)if(key===type+':'+id)return {type,id,name,cost};}return null;}
function trade(offer){
 const {type,id,cost}=offer,s=S(),buy=store();if(reason(type,id,cost))return false;
 if(type==='gear'){if(!JVITEM.give(id,2,true))return false;}
 if(type==='crew'){
  if(!C().joinImmediate(id,C().C[id].aff||60,'인물 의뢰 토큰으로 영입했어요.'))return false;
  buy.redeemed['crew:'+id]=1;
 }
 if(type==='ship'){
  const ship={id,hp:1,posts:{}},p=J().PORTS[s.inPort];
  if(s.fleet.length<(J().fleetMax||5))s.fleet.push(ship);
  else{ship.at=p.ko;JVFL.dock().push(ship);}
  if(own(SHIP_STORIES,id))buy.redeemed['ship:'+id]=1;
 }
 buy.balance-=cost;return true;
}
function confirm(opener){
 if(!locally()||document.querySelector('#qtExchange'))return;
 const x=offer(opener.dataset.qtex);if(!x||reason(x.type,x.id,x.cost))return;
 const s=S(),p=s.inPort,w=document.createElement('div');w.id='qtExchange';w.className='calcw';
 w.innerHTML=`<div class="pcard calcc" role="dialog" aria-modal="true" aria-label="토큰 교환 확인"><b>${esc(x.name)} 교환</b><p>토큰 ${x.cost}개를 써요. 교환 뒤 ${s.questToken.balance-x.cost}개가 남아요.</p><div class="row"><button class="btn" data-qt-x>취소</button><button class="btn main" data-qt-ok>교환</button></div></div>`;
 document.body.append(w);const no=w.querySelector('[data-qt-x]'),yes=w.querySelector('[data-qt-ok]');no.focus();
 const close=()=>{w.remove();if(opener.isConnected)opener.focus({preventScroll:true});};
 w.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===no?yes:no).focus();}};
 w.onclick=e=>{
  if(e.target===w||e.target===no)return close();
  if(e.target!==yes||yes.disabled)return;
  if(S()!==s||s.inPort!==p||!locally())return close();
  const willDock=x.type==='ship'&&s.fleet.length>=(J().fleetMax||5);
  yes.disabled=true;if(!trade(x)){J().toast('지금은 교환할 수 없어요.');return close();}
  const old=opener.closest('.pbody')?.scrollTop||0;w.remove();
  J().autosave();J().portUI('tokens');
  const group=document.querySelector('[data-qt-section="'+x.cost+'"]');if(group)group.open=true;
  const body=group?.closest('.pbody');if(body)body.scrollTop=old;
  group?.querySelector('summary')?.focus({preventScroll:true});
  J().toast(esc(x.name)+' 교환 완료 · 토큰 '+s.questToken.balance+'개 남음'+(willDock?' · 조선소에 맡겼어요.':''),3200);
 };
}
document.addEventListener('click',e=>{
 const side=e.target.closest?.('[data-qt-side]');
 if(side&&locally()){
  const id=side.dataset.qtSide;
  if(!J().SHIP[id]||!offer('ship:'+id))return;
  shipView(id,null,true);
  const v=document.querySelector('.shipv'),x=v?.querySelector('button[data-svclose]');
  if(v&&x){
   v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label',J().SHIP[id].ko+' 옆모습');
   x.setAttribute('aria-label','옆모습 닫기');x.focus({preventScroll:true});
   const back=()=>side.isConnected&&side.focus({preventScroll:true});
   v.addEventListener('click',ev=>{if(ev.target===v||ev.target.closest('button[data-svclose]'))queueMicrotask(back);});
   v.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();v.remove();back();return;}
    if(ev.key!=='Tab')return;
    const list=[...v.querySelectorAll('button:not([disabled]),summary')].filter(e=>e.getClientRects().length);
    if(!list.length)return;
    if(ev.shiftKey&&document.activeElement===list[0]){ev.preventDefault();list.at(-1).focus();}
    else if(!ev.shiftKey&&document.activeElement===list.at(-1)){ev.preventDefault();list[0].focus();}
   });
  }
  return;
 }
 const b=e.target.closest?.('[data-qtex]');if(b&&!b.disabled)confirm(b);
});
function tab(current){
 if(!available())return '';
 const selected=current==='tokens';
 return `<button class="ptab qt-tab${selected?' on':''}" type="button" data-tab="tokens" aria-current="${selected?'page':'false'}"><i class="qt-coin" aria-hidden="true"></i><b>토큰 상점</b></button>`;
}
const css=document.createElement('style');
css.textContent=`
.prail .ptab.qt-tab{position:relative;border:1px solid #85551c;border-radius:8px;background:linear-gradient(132deg,#fff3c5 4%,#eec66a 43%,#d19d3e 62%,#ffe7a7 95%);color:#3d230b;box-shadow:0 2px 2px #16090566,inset 0 0 0 2px #fff4c475;min-width:0;font-family:inherit}
.prail .ptab.qt-tab:hover{background:linear-gradient(132deg,#fff9db,#f0ce7b 50%,#ffe9ad);color:#3d230b}
.prail .ptab.qt-tab.on{border:2px solid #ffd371;background:linear-gradient(140deg,#593616,#2b180c);color:#ffe6a8;box-shadow:0 0 0 1px #6a401a,inset 0 0 0 1px #e9b9537a}
.prail .ptab.qt-tab:focus-visible{outline:2px solid #fff0aa;outline-offset:1px}
.qt-tab b{white-space:nowrap;font-size:12px;line-height:1.05}
.qt-coin{box-sizing:border-box;display:inline-grid;place-items:center;flex:none;width:21px;height:21px;font-style:normal;border:1px solid #67400e;border-radius:50%;background:radial-gradient(circle at 34% 30%,#fff1ac,#efc15b 49%,#b27522 75%);color:#57360e;box-shadow:inset 0 0 0 2px #fff5bc88,0 1px 1px #3b200860}
.qt-coin::after{content:'✦';font-size:12px;line-height:1}
.qt-shop .qt-heading{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;margin:0 0 10px;border:1px solid #98702c;border-radius:8px;background:linear-gradient(115deg,#593612,#352114 60%,#654018);color:#fff0c9;box-shadow:inset 0 0 0 2px #e0ad6240}
.qt-heading h3{margin:2px 0 0;font-size:19px;color:inherit}.qt-heading small{color:#f2d28c}.qt-heading .qt-coin{width:34px;height:34px}.qt-heading .qt-coin::after{font-size:20px}
.qt-heading .qt-balance{margin-inline-start:auto;padding:4px 8px;border:1px solid #a57727;border-radius:99px;background:#ffedb0;color:#422a0d;font-size:13px;white-space:nowrap}
.qt-shop details{margin:7px 0;padding:6px;border:1px solid #bba371;border-radius:6px;background:#fff3d6}.qt-shop summary{cursor:pointer;padding:5px;color:#593710}
.qt-shop .qt-heading.qt-hero{display:block;position:relative;isolation:isolate;overflow:hidden;padding:0;min-height:142px;border-color:#bb8c2c;background:#2b2929;color:#fff2d1;border-radius:11px}
.qt-hero-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:52% 51%;z-index:-2}
.qt-hero::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#19141af2 0%,#252025c4 35%,#2c1f1570 64%,#301c0c33),linear-gradient(0deg,#231818be,transparent 74%);z-index:-1}
.qt-hero-inner{display:flex;min-height:142px;box-sizing:border-box;align-items:flex-end;gap:12px;flex-wrap:wrap;padding:16px 18px;box-shadow:inset 0 0 0 2px #f9d4826b}
.qt-hero-inner .qt-coin{width:42px;height:42px}.qt-hero-inner h3{font-size:clamp(21px,3vw,31px);line-height:1.08;text-shadow:0 2px 3px #150c05}
.qt-guide{border-inline-start:3px solid #b99043;padding:5px 8px;color:#493821;line-height:1.5}
.qt-fallback-products{display:grid;gap:5px;margin:6px 0}.qt-shop [data-qt-section]>summary small{color:#6b5536;margin-left:5px}
@media(max-width:450px){.qt-hero-inner{min-height:122px;padding:9px 10px;gap:7px}.qt-hero-inner .qt-coin{width:29px;height:29px}.qt-hero-inner .qt-balance{font-size:12px}.qt-shop .qt-heading.qt-hero{min-height:122px}}
@media(max-height:390px){.qt-tab .qt-coin{width:17px;height:17px}.qt-tab .qt-coin::after{font-size:10px}}
@media(max-width:450px){.qt-tab b{font-size:12px}.qt-heading h3{font-size:17px}}
`;
document.head.append(css);
window.JVQTOKEN={grant,awardFind,awardGeo,geoProgress,awardSaga,storyShipAllowed,card,available,tab};
})();
