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
 if(!p?.id||!FIND_KINDS.has(p.k)||!Number.isFinite(day)||day<0||day>s.day)return '';
 const t=store(),key='find:'+p.id;
 if(own(t.earned,key))return '';
 t.earned[key]=1;t.balance++;
 return '🎟 토큰 +1';
}
function legacyFind(){
 const s=S();if(!s?.fd?.got||!window.JVFIND?.FP)return 0;
 let n=0;
 for(const p of JVFIND.FP)if(awardFind(p))n++;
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
const SHOP_GEAR=['chart','ladle','dujeong','medbook','market_scale','steady_gunbed','water','highdeck'];
function goods(){
 const heroes=new Set(J().HEROES.map(h=>h.id));
 return [
 ['gear','장비',10,SHOP_GEAR.filter(id=>window.JVITEM?.IT[id]).map(id=>[id,JVITEM.IT[id].ko+(JVITEM.IT[id].slot==='ship'?'':' (명품)'),JVITEM.IT[id].desc])],
 ['crew','전설 인물',15,Object.keys(C()?.C||{}).filter(id=>C().grade(id)==='L'&&!heroes.has(id)).map(id=>[id,C().C[id].ko,C().C[id].role]).sort((a,b)=>a[1].localeCompare(b[1],'ko'))],
 ['ship','전설 배',20,[['baochuan',J().SHIP.baochuan.ko,'정화 이야기 보상과 별도로 1척을 받을 수 있어요.']]],
 ['ship','특별 전설 배',30,[['yeoldu',J().SHIP.yeoldu.ko,'이순신 이야기 보상과 별도로 1척을 받을 수 있어요.']]]
 ];
}
function locally(){const j=J(),s=S();return !!(s&&s.inPort!=null&&available()&&j.curTab==='tokens'&&document.querySelector('#panel.on.port')&&!window.JVSTORY?.running&&!window.JVNAV?.B&&!window.JVDUEL?.D);}
function reason(group,id,cost){
 const s=S(),t=s.questToken,balance=t?.balance??0;
 if(group==='crew'&&(C().has(id)||(s.fl||[]).some(f=>f.ld===id||(f.sb||[]).includes(id))||t?.redeemed?.['crew:'+id]))return '이미 영입했어요';
 if(group==='ship'){
  if(t?.redeemed?.['ship:'+id])return '이미 교환했어요';
  const count=shipCount(id);
  if(count>=2)return '이미 2척을 받았어요';
  if((s.fleet?.length||0)>=(J().fleetMax||5)&&(!window.JVFL||typeof yardGrade!=='function'||!yardGrade(J().PORTS[s.inPort])))return '함대가 가득 찼어요. 조선소가 있는 항구에서 교환하세요';
 }
 return balance<cost?'토큰 '+(cost-balance)+'개 부족':'';
}
function card(){
 if(!available())return '';
 const balance=S().questToken?.balance||0;
 return `<section class="pcard qt-shop"><header class="qt-heading"><i class="qt-coin" aria-hidden="true"></i><div><small>${esc(home())}</small><h3>토큰 상점</h3></div><b class="qt-balance" aria-label="보유 토큰 ${balance}개">${balance}개 보유</b></header><p><small>인물 의뢰나 이야기를 끝내면 장비와 토큰을 받아요. 유적이나 보물을 처음 발견하면 토큰 1개를 받아요. 이야기 중간, 일반 고용, 토큰 영입에는 지급하지 않아요.</small></p>
 ${goods().map(([type,title,cost,rows])=>`<details data-qt-section="${cost}"><summary><b>${title} · ${cost}개</b></summary><div style="display:grid;gap:5px;margin:6px 0">${rows.map(([id,name,sub])=>{const why=reason(type,id,cost);return `<div style="display:flex;gap:6px;justify-content:space-between;align-items:center;flex-wrap:wrap;border-top:1px solid #bba67c;padding-top:4px"><span><b>${esc(name)}</b><br><small>${esc(sub)}</small></span><button class="btn sm" type="button" data-qtex="${type}:${id}" ${why?'disabled':''}>${why?esc(why):'교환하기'}</button></div>`;}).join('')}</div></details>`).join('')}</section>`;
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
  buy.redeemed['ship:'+id]=1;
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
  yes.disabled=true;if(!trade(x)){J().toast('지금은 교환할 수 없어요.');return close();}
  const old=opener.closest('.pbody')?.scrollTop||0;w.remove();
  J().autosave();J().portUI('tokens');
  const group=document.querySelector('[data-qt-section="'+x.cost+'"]');if(group)group.open=true;
  const body=group?.closest('.pbody');if(body)body.scrollTop=old;
  group?.querySelector('summary')?.focus({preventScroll:true});
  J().toast(esc(x.name)+' 교환 완료 · 토큰 '+s.questToken.balance+'개 남음'+(x.type==='ship'&&s.dock?.some(f=>f.id===x.id&&f.at===J().PORTS[p].ko)?' · 조선소에 맡겼어요.':''),3200);
 };
}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-qtex]');if(b&&!b.disabled)confirm(b);});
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
@media(max-height:390px){.qt-tab .qt-coin{width:17px;height:17px}.qt-tab .qt-coin::after{font-size:10px}}
@media(max-width:450px){.qt-tab b{font-size:12px}.qt-heading h3{font-size:17px}}
`;
document.head.append(css);
window.JVQTOKEN={grant,awardFind,awardSaga,storyShipAllowed,card,available,tab};
})();
