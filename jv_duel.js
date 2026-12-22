// 「세종의 야망」 1대1 결투 v0.1 — 규칙 문서 jv_sejong_duel_v0.1.md
(function(){
"use strict";
const DH={ // 통솔 무력 지력 매력 체력 / 처음 특성 5 (jv_sejong_traits_v0.1)
 haeram:{st:[72,62,92,78,76],tr:['u_haeram','survey1','lang','chil','wind1']},akane:{st:[80,92,66,72,72],tr:['u_akane','sword1','fire','braveman','pilot']},lin:{st:[70,58,86,92,72],tr:['u_lin','trade1','read','interp','haggle']},gileanes:{st:[72,66,86,72,76],tr:['survey1','wind1','pilot','lang','braveman']},niccolo:{st:[64,48,84,90,66],tr:['trade1','haggle','interp','lang','read']},graceomalley:{st:[84,88,68,80,80],tr:['sword1','braveman','fire','chil','wind1']}};
// 1대1에 쓰이는 특성만 (이름, 짧은 설명, 효과)
const TR={fire:['불같은 기세','게이지 +15%',{gauge:.15}],chil:['칠전팔기','생명 30%↓ 게이지 2배'],read:['간파','기색 읽기 +15%p'],wall:['철벽','막기 게이지 1.5배'],onehit:['일격필살','필살 피해 +30%',{sp:.30}],
 u_akane:['붉은 돛의 여선장','필살 피해 +25%',{sp:.25}],sword1:['갑판의 무사★','—'],sword2:['갑판의 귀신★★','1대1 피해 +10%',{atk:.10}],sword3:['일기당천★★★','1대1 피해 +20%',{atk:.20}],
 gise1:['기세를 탄 자★','게이지 +10%',{gauge:.10}],gise2:['노도의 기세★★','게이지 +20%·필살 +10%',{gauge:.20,sp:.10}],gise3:['천둥 같은 기세★★★','게이지 +30%·필살 +20%·시작 30',{gauge:.30,sp:.20,start:30}]};
const has=(f,k)=>f.tr.includes(k);
const FOES=[
 {id:'thug',ko:'주막 왈패',lv:'약',st:[48,56,34,29,58],tr:['fire'],pt:'n_east_boatswain',sheet:'gen_joseon',line:'술값은 네가 내는 거다!'},
 {id:'ronin',ko:'떠돌이 검객',lv:'보통',st:[55,76,52,40,64],pt:'n_japan_captain',sheet:'gen_japan',tr:['wall','sword1'],line:'칼끝으로 이야기하자.'},
 {id:'brawler',ko:'부두 건달',lv:'약',st:[50,58,32,28,60],tr:['fire'],pt:'n_west_boatswain',sheet:'gen_euro',line:'여기 부두는 내 구역이야!'},
 {id:'raider',ko:'해안 약탈꾼',lv:'약',st:[52,57,36,30,58],tr:['fire'],pt:'n_arab_captain',sheet:'gen_arab',line:'짐을 두고 가면 목숨은 살려 주지.'},
 {id:'wako',ko:'검은 닻 왜구 간부',lv:'강',st:[70,86,58,30,80],pt:'ba_wako',sheet:'ba_wako',hue:0,tr:['fire','sword1','braveman'],line:'검은 닻 앞을 막는 놈은 바다에 던진다.'}];
// Generic local brawlers share one painted identity in market, dialogue
// portrait and all nine duel poses. Explicit named/custom foes keep theirs.
function localThugCulture(port){
 const n=String(port?.nat||window.JV?.natOf?.(port||{})||''),r=+port?.region;
 if(/조선|고구려|신라|백제|고려/.test(n))return 'joseon';
 if(/일본|^왜$/.test(n)||r===27)return 'japan';
 if(/^(명|중국)/.test(n))return 'ming';
 if(/남인도|구자라트|벵골|실론|인도/.test(n))return 'india';
 if(/스와힐리|에티오피아|서아프리카|남서아프리카/.test(n)||[12,13].includes(r))return 'africa';
 if(/호르무즈|아덴|맘루크|수아킨|흑해 남안|오스만|아라비아|아랍|페르시아/.test(n))return 'arab';
 if(/류큐|대월|참파|아유타야|루손|브루나이|믈라카|자바|향료|남양/.test(n))return 'south';
 if([29,30,35].includes(r))return 'australia';
 if([25,28].includes(r))return 'andes';
 if([16,23,24,31].includes(r))return 'america';
 if([17,18,32,33,34].includes(r))return 'arctic';
 if(r===20)return Number(port?.lat??port?.latitude??-12)<-10?'australia':'south';
 if([19,26].includes(r))return 'ocean';
 if([3,4,5,6].includes(r))return 'ming';
 if([7,8,9].includes(r))return 'south';
 if([10,11].includes(r))return 'india';
 if(r===21)return 'arab';
 if(r===1)return 'joseon';if(r===2)return 'japan';return 'euro';
}
function localThugArt(port){const culture=localThugCulture(port);return {culture,sheet:'thug_'+culture,pt:'thug_'+culture,actor:'assets/ui/jv_life_thug_'+culture+'.webp'};}
function localGenericFoe(f,port){if(!f||!['thug','brawler','raider'].includes(f.id)||!port)return f;const a=localThugArt(port);return {...f,sheet:a.sheet,pt:a.pt};}
const H={hi:['상단','⬆'],mid:['중단','➡'],lo:['하단','⬇']};
const HM={hi:1.3,mid:1.0,lo:0.8};
const $=id=>document.getElementById(id);
const R=(a,b)=>a+Math.random()*(b-a);
let D=null;
function bonus(f){ // 게이지·피해 보너스 합 (특성·아이템) — 게이지 최대 +60%
 const s=(window.JV&&JV.S)||{};const g={gauge:0,sp:0,atk:0,start:0};
 for(const k of f.tr){const e=TR[k]&&TR[k][2];if(!e)continue;for(const x in e)g[x]=x==='start'?Math.max(g[x],e[x]):g[x]+e[x];}
 if(f.me){const it=s.items||[];
  if(!window.JVITEM&&it.includes('i_redplume')){g.gauge+=.25;g.start=Math.max(g.start,20);}if(!window.JVITEM){if(it.includes('i_tigerband'))g.gauge+=.15;if(it.includes('i_headband'))g.gauge+=.08;}
  if(window.JVITEM){const X=JVITEM.duelFx(f.id===s.hero?'hero':f.id);g.gauge+=X.gauge;g.start=Math.max(g.start,X.start);g.atk+=X.atk;f.endure=X.endure;f.evade=X.evade;f.pierce=X.pierce;f.guard=X.guard;f.ctr=X.ctr||0;f.ctrM=X.ctrM||0;f.ctrB=X.ctrB||0;}
  if(s.duelTest){Object.assign(g,s.duelTest);if(s.duelTest.ctr!=null){f.ctr=s.duelTest.ctr;f.ctrM=s.duelTest.ctrM||.6;f.ctrB=s.duelTest.ctrB||0;}}}
 g.gauge=Math.min(g.gauge,.6);return g;}
function mk(src,me){const [tong,mu,ji,,che]=src.st;const f={id:src.id,ko:src.ko,me,tong,mu,ji,che,tr:src.tr||[],
 hp:Math.round(60+che*1.2),gauge:0,open:1,sheet:src.sheet,hue:src.hue||0,pt:src.pt,who:src.who||null,faceData:src.faceData||null};f.max=f.hp;f.sig=duelSig(src.signature);f.b=bonus(f);f.gauge=f.b.start;
 f.baseRate=(0.6+(tong+che)/250)*(1+f.b.gauge);f.style=Math.max(-.15,Math.min(.15,(mu-ji)/160));f.lastGain=0;rollChargeTempo(f);return f;}
function duelSig(x){
 const m={riposte:[.55,.8],precision:[.18,.35],resolve:[.25,.45],feint:[.35,.40]};
 if(!x||!Object.hasOwn(m,x.effect)||!x.name)return null;
 const [fallback,max]=m[x.effect],p=Number(x.power);
 return {effect:x.effect,power:p>0?Math.min(max,p):fallback,name:String(x.name),desc:String(x.desc||''),cooldown:1,used:false,armed:false};
}
const sigAttack=s=>s?.effect==='precision'||s?.effect==='feint';
const sigHelp=s=>({feint:'막혀도 중단 피해 '+Math.round(s.power*100)+'%',precision:'일반 적중 피해 +'+Math.round(s.power*100)+'%',riposte:'같은 높이 막으면 '+Math.round(s.power*100)+'% 반격',resolve:'일반 피해 −'+Math.round(s.power*100)+'%'})[s.effect];
const sigText=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function sigUse(f,e,r){const s=f.sig;if(!s||s.used||!s.armed||s.effect!==e)return 0;s.used=true;s.armed=false;(r.sig||=[]).push(s.name);return s.power;}
// 각 인물의 충전 리듬은 시작/필살기 소모 때 독립적으로 정한다. 전설·장비 보정은 유지.
function rollChargeTempo(f){f.rate=f.training?f.baseRate:f.baseRate*R(.82,1.18);}
// 맞필살이 상쇄되면 둘의 다음 회복 리듬을 엇갈리게 한다. 어느 쪽이 빠른지는 같은 확률.
function clashTempo(a,d){if(a.training||d.training){rollChargeTempo(a);rollChargeTempo(d);return;}const fast=Math.random()<.5?a:d,slow=fast===a?d:a;fast.rate=fast.baseRate*R(1.12,1.24);slow.rate=slow.baseRate*R(.76,.88);}
const HIT_CHARGE={hi:16,mid:19,lo:17},CLASH_CHARGE={hi:4,mid:7,lo:5},GUARD_CHARGE={hi:22,mid:17,lo:19};
function gain(f,v,kind){let m=f.rate;if(!f.training){m*=R(.88,1.12);if(kind==='attack'||kind==='counter')m*=1+f.style;else if(kind==='block'||kind==='evade')m*=1-f.style;}if(has(f,'chil')&&f.hp<f.max*.3)m*=2;if(kind==='block'&&has(f,'wall'))m*=1.5;const before=f.gauge;f.gauge=Math.min(100,f.gauge+v*m);f.lastGain=(f.lastGain||0)+(f.gauge-before);}
function dmg(a,d,h){let v=(6+a.mu*.22)*(1+(a.mu-d.mu)/200)*(1+a.b.atk);
 v*=h==='sp'?2.4*(1+a.b.sp):HM[h];v*=a.open;if(!a.pierce)v*=Math.min(1.15,Math.max(.8,1-(d.che-50)*.005));if(d.guard)v*=1-d.guard;return Math.max(1,Math.round(v*R(.9,1.1)));}
// 한 번 주고받기: 결과만 계산 (화면과 따로 — 자동 시험에도 씀)
function resolve(a,d,ah,dh){const r={ah,dh,hit:false,dmg:0,cancel:false,blocked:false,tags:[]},training=a.training||d.training; // a.open = 이번 공격 배율
 a.lastGain=0;d.lastGain=0;
 if(ah==='sp'){a.gauge=0;rollChargeTempo(a);if(dh==='sp'){d.gauge=0;clashTempo(a,d);r.cancel=true;a.open=1;return r;}
  r.hit=true;r.dmg=dmg(a,d,'sp');}
 else if(dh===ah){r.blocked=true;gain(a,training?(ah==='mid'?10:6):CLASH_CHARGE[ah],'attack');gain(d,training?14:GUARD_CHARGE[ah],'block');if(ah==='hi'){d.nextMul=1.25;r.tags.push('빈틈');}}
 else{r.hit=true;r.dmg=dmg(a,d,ah);if(training)gain(a,12);if(ah==='lo'){d.nextMul=.8;r.tags.push('휘청');}}
 // 철검의 돌파: 같은 높이 방어를 뚫는 작은 피해. 방어의 기세 상승·빈틈과
 // 반격 가능성은 그대로이며, 일반 적중/필살기에는 추가 효과가 없다.
 if(r.blocked){const scale=sigUse(a,'feint',r);if(scale){
  r.chip=Math.max(1,Math.round(dmg(a,d,'mid')*scale));d.hp=Math.max(0,d.hp-r.chip);
  if(d.hp<=0&&d.endure){d.hp=1;d.endure=0;r.tags.push('버팀');}
 }}
 if(r.hit&&d.evade&&ah!=='sp'&&Math.random()<d.evade){r.hit=false;r.dmg=0;r.tags.push('빗나감');if(!training){gain(a,3,'miss');gain(d,14,'evade');}}
 if(r.hit&&ah!=='sp'){
  const up=sigUse(a,'precision',r),down=sigUse(d,'resolve',r);
  r.dmg=Math.max(1,Math.round(r.dmg*(1+up)*(1-down)));
 }
 if(r.hit){d.hp=Math.max(0,d.hp-r.dmg);if(d.hp<=0&&d.endure){d.hp=1;d.endure=0;r.tags.push('버팀');}if(!training&&ah!=='sp')gain(a,HIT_CHARGE[ah],'attack');gain(d,training?10:ah==='sp'?8:6,'hurt');}
 // J 12-19: 반격 — 필살기는 반격 못 함, 쓰러졌으면 못 함, 「막아 내도 반격」은 ctrB
 const ordinary=d.ctr&&ah!=='sp'&&d.hp>0&&(r.hit||(r.blocked&&d.ctrB))&&Math.random()<d.ctr?(d.ctrM||.6):0;
 const signature=r.blocked&&d.hp>0?sigUse(d,'riposte',r):0,scale=Math.max(ordinary,signature);
 if(scale){const o=d.open;d.open=1;const cd=Math.max(1,Math.round(dmg(d,a,'mid')*scale));d.open=o;a.hp=Math.max(0,a.hp-cd);r.ctr=cd;r.tags.push('반격');if(!training)gain(d,5,'counter');}
 a.open=1;return r;}
function aiPick(me,foe,attacking){ // me = 컴퓨터
 if(attacking){if(me.gauge>=100&&Math.random()<.8)return 'sp';
  const w=me.hp<me.max*.35?{hi:.5,mid:.3,lo:.2}:{hi:.3,mid:.4,lo:.3};let x=Math.random();for(const k in w){if((x-=w[k])<0)return k;}return 'mid';}
 if(foe.gauge>=100&&me.gauge>=100&&Math.random()<.85)return 'sp';
 const keys=['hi','mid','lo'];if(D&&D.pick&&Math.random()<Math.max(0,Math.min(.3,(me.ji-foe.ji)/200+.05)))return D.pick;return keys[Math.floor(Math.random()*3)];}
// v0.35.18 J 12-20: 자동 일기토 — 기본은 수동, 이 겨루기에서 켰을 때만. 평소 버튼과 같은 play()로 누름(연출·승패·보상 그대로). 끄면 지금 동작만 끝나고 다음은 기다림. 결과 확인·다시·돌아가기는 누르지 않음
function autoPick(){const p=D.p,e=D.e;if(D.turn==='p'){if(p.gauge>=100)return 'sp';const w=e.hp<e.max*.3?{hi:.5,mid:.3,lo:.2}:{hi:.3,mid:.45,lo:.25};let x=Math.random();for(const k in w){if((x-=w[k])<0)return k;}return 'mid';}
 if(D.pick==='sp')return p.gauge>=100?'sp':['hi','mid','lo'][Math.random()*3|0];const ht=($('dHint')||{}).textContent||'';if(/기색/.test(ht))return D.pick;return ['hi','mid','lo'][Math.random()*3|0];}
function autoBtn(){const b=$('dAuto');if(!b)return;const show=D&&!D.tut&&typeof D.auto!=='function'&&!D.result;b.style.display=show?'':'none';if(!show)return;b.classList.toggle('on',!!D.autoOn);b.textContent=D.autoOn?'⏸ 자동 일기토 끄기':'🤖 자동 일기토 켜기';}
function autoKick(){if(!D||!D.autoOn)return;clearTimeout(D.akT);D.akT=setTimeout(()=>{if(D&&D.autoOn&&!D.busy&&!D.result&&$('dBtns').children.length)play(autoPick());},450);}
function hintChance(me,foe){let c=(me.ji-foe.ji)>=10?(me.ji-foe.ji)/150:0;if(has(me,'read'))c+=.15;return Math.min(.6,c);}

// ── 화면 ──
const css=`#duel{background:#14202c center/cover no-repeat;flex-direction:column;justify-content:space-between;padding:0}
#duel::before{content:"";position:absolute;inset:0;background:linear-gradient(#0009,#0003 40%,#000a)}
.dtop{position:relative;display:flex;justify-content:space-between;gap:8px;width:100%;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left))}
.dcard{display:flex;gap:8px;align-items:center;background:#efe4c8ee;border:2px solid #2b2118;border-radius:8px;padding:5px 8px;width:min(44%,340px)}
.dcard.r{flex-direction:row-reverse;text-align:right}
.dcard .pt{width:52px;height:66px;border:2px solid #2b2118;border-radius:5px;background:#2b2118 center top/cover;flex:none}
.dcard .nm{font-weight:900;font-size:16px}.dcard small{font-size:12px;color:#5a4a36;display:block}
.dbar{height:12px;border:1.5px solid #2b2118;border-radius:6px;background:#fff8;overflow:hidden;margin-top:3px;position:relative}
.dbar i{display:block;height:100%;transition:width .35s}
.dbar.hp i{background:#9b2d20}
.dbar.g i{background:repeating-linear-gradient(135deg,#b5762e 0 6px,#e0a94e 6px 10px)}
.dbar.g.full{animation:dfl .7s infinite alternate}@keyframes dfl{to{box-shadow:0 0 10px 3px #ffcf4a}}
.dcard.r .dbar i{margin-left:auto}
.dstage{position:relative;flex:1;width:100%;max-width:960px;min-height:0;container-type:size}
.dstage::after{content:"";position:absolute;left:0;right:0;bottom:0;height:13%;background:linear-gradient(#0000,#3b2614 30%),repeating-linear-gradient(90deg,#6b4a2b 0 46px,#5a3c22 46px 48px);opacity:.92;z-index:0}
.dstage > *{--fighter:min(420px,85cqh,43cqw);--stance:calc(var(--fighter)*.64)}
@property --duel-advance{syntax:"<number>";inherits:false;initial-value:0}
.dfig{position:absolute;z-index:1;bottom:5%;height:var(--fighter);width:var(--fighter);--duel-advance:0;--advance:calc(var(--fighter)*var(--duel-advance));transition:--duel-advance .16s ease-out}
.dfig::before{content:"";position:absolute;pointer-events:none;display:block;width:var(--duel-size,100%);height:var(--duel-size,100%);left:var(--duel-left,0%);bottom:var(--duel-bottom,0%);background-image:var(--duel-art);background-repeat:no-repeat;background-size:900% 100%;background-position:var(--duel-frame,0%) 0}
.dfig.l{left:calc(50% - var(--fighter)*.5 - var(--stance) + var(--advance))}
.dfig.r{right:calc(50% - var(--fighter)*.5 - var(--stance) + var(--advance));transform:scaleX(-1)}
.dfig.strike{--duel-advance:.85}
.dfig.strike[data-swing=strong]{--duel-advance:.91}
.dslash{position:absolute;height:12px;width:calc(var(--fighter)*.67);left:50%;translate:-50% -50%;bottom:calc(5% + var(--fighter)*var(--hit-y,.54));border-radius:50%;background:linear-gradient(90deg,transparent,#fff,#ffd36b,transparent);opacity:0;pointer-events:none;filter:blur(.5px)}
.dslash.go{animation:dsl .32s ease-out}@keyframes dsl{0%{opacity:0;transform:scaleX(.2) rotate(-6deg)}40%{opacity:1}100%{opacity:0;transform:scaleX(1.1) rotate(-6deg)}}
.dslash[data-side=l]{left:calc(50% + var(--fighter)*.46)}
.dslash[data-side=r]{left:calc(50% - var(--fighter)*.46)}
.dslash.sp{height:26px;background:linear-gradient(90deg,transparent,#ff4d2e,#ffe08a,#ff4d2e,transparent)}
.dnum{position:absolute;font:900 34px/1 inherit;color:#fff;text-shadow:0 0 4px #9b2d20,0 2px 0 #000;pointer-events:none;animation:dnu .9s ease-out forwards}
.dnum.blk{color:#cfe3ff;text-shadow:0 0 4px #1f3f66,0 2px 0 #000;font-size:26px}
@keyframes dnu{0%{transform:translateY(10px);opacity:0}20%{opacity:1}100%{transform:translateY(-50px);opacity:0}}
.dshake{animation:dsh .25s}@keyframes dsh{25%{translate:-6px 0}75%{translate:6px 0}}
.dflash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.dflash.go{animation:dfa .4s}@keyframes dfa{20%{opacity:.7}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.dfig{transition:none}.dflash.go{animation:none}}
.dbot{position:relative;width:100%;background:#efe4c8f2;border-top:3px solid #2b2118;padding:6px max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));display:flex;flex-direction:column;align-items:center;gap:2px}
.dmsg{font-size:15px;font-weight:700;min-height:22px;text-align:center}
.dhint{font-size:13px;color:#1f3f66;min-height:18px}
.dbtns{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.dauto{display:flex;justify-content:center;margin-top:6px}.dauto .btn.on{background:#2b5d4a;color:#fff;border-color:#9fe0c0}
.dbtns .btn[aria-disabled="true"]{opacity:.55;cursor:help}.dbtns .btn{min-width:92px}.dbtns .btn.sp{background:#9b2d20;color:#fff;border-color:#5a160e}
.dbtns .btn small{display:block;font-size:11px;font-weight:400;opacity:.85}
.dbtns .btn{flex-direction:column;gap:0;line-height:1.15}
.dslash,.dnum{z-index:2}
#duel .dsig{display:block;color:#5b3e19;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin:2px 0}
@media (max-height:460px){.dcard{padding:3px 6px}.dcard .pt{width:38px;height:48px}.dcard .nm{font-size:14px}.dcard small.ds{display:none}.dbar{height:9px;margin-top:2px}.dcard small{font-size:11px}.dbtns .btn{min-height:40px;padding:3px 10px;font-size:15px}.dbtns .btn small{display:none}.dmsg{font-size:14px;min-height:18px}.dhint{min-height:14px;font-size:12px}}
/* Match the naval captain's instrument panel: actual wood and brass art,
   compact paired readouts, and no full-width pale footer. */
#duel .dtop{box-sizing:border-box;align-items:flex-start;padding-inline-end:max(54px,env(safe-area-inset-right))}
body:has(#duel.on) #seaBadge{display:none!important}
body:has(#duel.on) #jv-notice-fly{visibility:hidden}
#duel .dcard{
 box-sizing:border-box;min-width:0;width:min(45%,340px);gap:8px;
 background:transparent;border:0;border-image:url('assets/ui/jv_ui_sea_plaque.webp') 42 48 42 48 fill / 11px stretch;
 border-radius:0;color:#ffeac0;padding:12px 15px;text-shadow:0 1px 2px #0b1f22;
}
#duel .dcard .pt{border:1px solid #c89f61}
#duel .dcard .nm{color:#fff1d4;font-family:"Harbor Ledger Serif","Noto Serif KR","Batang",serif;line-height:1.15;overflow-wrap:anywhere}
#duel .dcard small{color:#e7d4b0;line-height:1.2;overflow-wrap:anywhere}
#duel .dcard .dsig{color:#e9bd69;white-space:normal;overflow-wrap:anywhere}
#duel .dbar{border:1px solid #b78c4b;background:#0b2329;border-radius:3px}
#duel .dbot{box-sizing:border-box;background:none;border:0;width:min(100%,980px);gap:3px;align-self:center;padding:2px max(8px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left))}
#duel .dreport{
 box-sizing:border-box;width:fit-content;min-width:min(230px,100%);max-width:100%;
 color:#fff0c7;border:0;border-image:url('assets/ui/jv_ui_sea_plaque.webp') 42 48 42 48 fill / 10px stretch;
 padding:10px 14px;text-shadow:0 1px 2px #14202c;text-align:center;
}
#duel .dmsg{font-size:14px;min-height:0;line-height:1.3;overflow-wrap:anywhere}
#duel .dhint{font-size:12px;color:#ebd4a3;min-height:0;line-height:1.22;overflow-wrap:anywhere}
#duel .dmsg:empty,#duel .dhint:empty{display:none}
#duel .dreport:has(.dmsg:empty):has(.dhint:empty){display:none}
#duel .dactions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 7px;width:100%;min-width:0}
#duel .dauto{margin:0}
#duel .dbtns{gap:3px;min-width:0}
#duel .dbtns .btn,#duel .dauto .btn{margin:0;min-height:44px}
#duel .dbtns .btn:not(.main,.sp,[aria-disabled=true]),#duel .dauto .btn:not(.on){
 background:transparent url('assets/ui/jv_ui_wood_button_surface.webp') center/100% 100% no-repeat;
 color:#30251b;border:0;border-image:none;
}
#duel .dauto .btn.on{border-image:url('assets/ui/jv_ui_sea_button_frame.webp') 16% / 5px stretch;border-color:transparent}
#duel.d-sea-deck .dstage::after{display:none}
@media (max-height:460px){
 #duel .dcard{padding:9px 12px;gap:5px}
 #duel .dcard .nm{font-size:13px}
 #duel .dcard small.ds{display:block;font-size:9px;line-height:1.14}
 #duel .dcard small{font-size:10px}
 #duel .dreport{padding:8px 13px}
 #duel .dmsg{font-size:12px}
 #duel .dhint{font-size:11px}
 #duel .dbtns .btn,#duel .dauto .btn{min-height:36px;font-size:12px;min-width:0;padding:3px 9px}
 #duel .dbtns .btn[data-d=sig] small{display:block;font-size:10px;line-height:1.12}
}
@media (orientation:portrait) and (max-width:560px){
 #duel .dtop{padding-inline-start:5px;padding-inline-end:max(51px,env(safe-area-inset-right));gap:4px}
 #duel .dstage > *{--fighter:min(40cqw,54cqh,210px)}
 #duel .dcard{width:50%;min-width:0;padding:9px 10px;gap:4px}
 #duel .dcard .pt{width:30px;height:42px}
 #duel .dcard .nm{font-size:13px}
 #duel .dcard small{font-size:10px;line-height:1.16}
 #duel .dbtns .btn{min-width:0;padding:4px 9px;min-height:40px;font-size:13px}
 #duel .dbtns .btn small{font-size:10px}
}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const scr=document.createElement('div');scr.id='duel';scr.className='scr';
scr.innerHTML=`<div class="dtop"><div class="dcard" id="dcL"></div><div class="dcard r" id="dcR"></div></div>
<div class="dstage" id="dStage"><div class="dfig l" id="dfL"></div><div class="dfig r" id="dfR"></div><div class="dslash" id="dSl"></div><div class="dflash" id="dFl"></div></div>
<div class="dbot"><section class="dreport"><div class="dmsg" id="dMsg"></div><div class="dhint" id="dHint"></div></section><div class="dactions"><div class="dbtns" id="dBtns"></div><div class="dauto"><button class="btn sm" id="dAuto" type="button"></button></div></div></div>`;
document.body.appendChild(scr);
const A0='assets/';
function duelFace(f){
 const c=(f.who&&window.JVCOMP&&JVCOMP.C[f.who])||f.faceData,fallback=`${A0}portraits/jv_pt_${f.pt||'n_euro_captain'}.webp`;
 if(!c||!window.JVRC)return `<div class="pt" style="background-image:url(${fallback})"></div>`;
 const url=JVRC.srcOf(c,f.who||c.id||f.pt);
 return `<img class="pt" style="object-fit:cover" src="${url}" ${c.fc?`data-fc="${c.fc[0]}:${c.fc[1]}"`:""} alt="">`;
}
function card(f){return `${duelFace(f)}<div style="flex:1;min-width:0"><div class="nm">${f.ko}</div>
<small class="ds">무력 ${f.mu} · 통솔 ${f.tong} · 체력 ${f.che}</small><small class="ds">${dTr(f)||'1대1 특성 없음'}</small>
${f.sig?`<small class="dsig" title="${sigText(f.sig.desc)}"> ${window.JVSIG?.icon(f.sig.effect,20)||'✦ '}${sigText(f.sig.name)} · ${f.sig.used?'이번 차례 사용함':f.sig.armed?'사용 준비':((D?.turn==='p')===sigAttack(f.sig)?'사용 가능':'다음 차례 사용 가능')}</small>`:''}
<div class="dbar hp" title="생명"><i style="width:${f.hp/f.max*100}%"></i></div><small>생명 ${f.hp}/${f.max}</small>
<div class="dbar g${f.gauge>=100?' full':''}" title="필살기 게이지 · 적중·방어 성공·회피·반격과 개인별 충전 리듬"><i style="width:${f.gauge}%"></i></div><small>${f.gauge>=100?'💥 필살 준비!':`필살기 ${Math.floor(f.gauge)}% ${f.lastGain>=1?'(+'+Math.round(f.lastGain)+') ':''}· 충전 ×${f.rate.toFixed(2)}`}</small></div>`;}
function dTr(f){return f.tr.filter(k=>TR[k]&&TR[k][1]!=='—').map(k=>TR[k][0]).join(' · ');}
function draw(){$('dcL').innerHTML=card(D.p);$('dcR').innerHTML=card(D.e);}
// 투명 여백이 서로 다른 전신 시트 64종: 실제 idle 높이·몸통 가운데·각 자세의 발끝.
// 같은 기준 신장, 한 인물의 9개 자세에 같은 배율, 공통 바닥선으로 표시한다.
const DUEL_BODY={"luqingying":[282,159,[314,314,314,314,314,314,314,314,314]],"akane":[301,126,[313,313,311,300,301,301,293,280,289]],"ba_boss":[302,154,[313,314,314,314,314,314,314,314,314]],"ba_corsair":[288,158,[314,314,314,314,314,314,314,314,314]],"ba_slaver":[308,152,[314,314,314,314,314,314,314,314,314]],"ba_smuggler":[306,140,[314,314,314,314,314,314,314,314,314]],"ba_wako":[308,110,[314,314,314,314,314,314,314,314,314]],"gen_africa":[246,162,[310,310,310,310,310,310,310,310,310]],"gen_africa_woman":[264,163,[310,310,310,310,310,310,310,310,310]],"gen_america":[221,160,[310,310,310,310,310,310,310,310,310]],"gen_america_woman":[245,158,[310,310,310,310,310,310,310,310,310]],"gen_arab":[285,156,[308,308,308,308,308,308,308,308,308]],"gen_arab_woman":[282,150,[307,307,307,307,307,307,307,307,306]],"gen_arctic":[214,132,[310,310,310,310,310,310,310,310,310]],"gen_arctic_woman":[259,140,[310,310,310,310,310,310,310,310,310]],"gen_euro":[266,164,[308,308,308,308,308,308,308,308,307]],"gen_euro_captain":[282,150,[306,307,307,307,307,307,307,307,306]],"gen_euro_noble":[284,156,[307,307,307,307,307,307,307,307,307]],"gen_euro_woman":[286,150,[307,306,306,306,307,307,307,307,306]],"gen_india":[288,146,[310,310,310,310,310,310,310,310,310]],"gen_india_woman":[287,151,[310,310,310,310,310,310,310,310,310]],"gen_japan":[273,143,[308,308,308,308,308,308,308,308,308]],"gen_japan_woman":[276,128,[308,308,308,308,308,308,308,308,308]],"gen_joseon":[255,152,[308,308,308,308,308,308,308,308,308]],"gen_ming":[273,161,[308,308,308,308,308,308,308,308,308]],"gen_ming_woman":[282,156,[308,308,308,308,308,308,308,308,308]],"gen_monk":[248,141,[308,308,308,308,308,308,308,308,308]],"gen_oceania":[241,162,[310,310,310,310,310,310,310,310,310]],"gen_oceania_woman":[263,163,[310,310,310,310,310,310,310,310,310]],"choeyeong":[294,159,[314,314,314,314,314,314,314,314,314]],"gen_old_joseon":[282,148,[306,307,307,307,307,307,307,307,307]],"gen_pirate":[277,144,[308,308,308,308,308,308,308,308,308]],"gen_scholar":[296,153,[308,308,308,308,308,308,308,308,308]],"gen_south":[284,162,[308,308,308,308,308,308,308,308,308]],"gen_south_woman":[281,152,[307,307,307,307,307,307,307,307,307]],"gen_woman":[280,127,[308,308,308,308,308,308,308,308,308]],"gileanes":[286,156,[310,310,310,310,310,310,310,310,310]],"graceomalley":[263,162,[305,303,305,306,304,306,302,301,301]],"haeram":[300,138,[308,308,308,293,293,293,301,301,300]],"hanseol":[277,166,[310,309,309,310,309,309,309,309,309]],"jangbogo":[259,160,[314,314,314,314,314,314,314,314,314]],"kimjongseo":[281,119,[314,314,314,314,314,314,314,314,314]],"laila":[275,155,[309,309,310,309,310,310,309,310,309]],"lin":[290,144,[303,302,303,297,296,296,307,307,306]],"murakami":[279,107,[314,314,314,314,314,314,314,314,314]],"niccolo":[286,155,[310,310,310,310,310,310,310,310,310]],"qijiguang":[271,146,[309,309,309,310,309,309,309,309,310]],"sari":[272,150,[309,309,309,309,309,309,309,309,309]],"soun":[270,162,[309,309,309,309,309,309,309,309,309]],"thug_africa":[308,154,[314,314,314,314,314,314,314,314,314]],"thug_america":[308,156,[314,314,314,314,314,314,314,314,314]],"thug_andes":[307,156,[314,314,314,313,314,314,313,314,314]],"thug_arab":[307,154,[314,314,314,313,314,314,313,314,313]],"thug_arctic":[307,156,[314,313,313,313,314,314,313,314,314]],"thug_australia":[307,156,[314,314,314,313,314,314,313,314,314]],"thug_euro":[307,156,[314,314,314,314,314,314,314,314,314]],"thug_india":[308,158,[314,314,314,314,314,314,314,314,314]],"thug_japan":[307,152,[314,314,314,313,314,314,313,314,314]],"thug_joseon":[308,156,[314,314,313,314,314,314,314,314,314]],"thug_ming":[306,154,[313,313,313,314,313,313,314,313,314]],"thug_ocean":[307,154,[314,314,313,314,314,314,314,314,314]],"thug_south":[307,156,[314,314,314,313,313,314,313,313,314]],"ushi":[274,158,[309,310,309,309,309,310,309,309,309]],"yijongmu":[285,157,[309,309,310,309,309,309,309,309,309]],"yisunsin":[249,128,[306,306,306,306,306,306,306,306,306]],"zhengchenggong":[278,157,[309,309,309,309,310,310,309,310,309]]};
function frame(el,f,i){
 const m=DUEL_BODY[f.sheet]||[288,160,[310,310,310,310,310,310,310,310,310]];
 const scale=.90*320/m[0];
 el.style.setProperty('--duel-art',`url(${A0}duel/jv_duel_${f.sheet}.webp?v=${f.sheet==='yisunsin'?418:f.sheet==='choeyeong'?6:5})`);
 el.style.setProperty('--duel-frame',`${i*12.5}%`);
 el.style.setProperty('--duel-size',`${scale*100}%`);
 el.style.setProperty('--duel-left',`${50-scale*m[1]/320*100}%`);
 el.style.setProperty('--duel-bottom',`${-(320-(m[2][i]||310))/320*scale*100}%`);
 el.style.filter=['','grayscale(.3) brightness(.9) contrast(1.05)','sepia(.35) brightness(.85)','grayscale(.55) brightness(.7) contrast(1.2)'][f.hue||0];}
const wait=ms=>new Promise(r=>setTimeout(r,D&&D.fast?1:ms));
function strikePose(el,on,strong=false){el.classList.toggle('strike',on);if(on&&strong)el.dataset.swing='strong';else delete el.dataset.swing;}
function strikeFx(el,h,clash=false){const sl=$('dSl');sl.className='dslash'+(h==='sp'?' sp':'');sl.dataset.side=clash?'center':el.classList.contains('l')?'l':'r';sl.style.setProperty('--hit-y',{hi:.73,mid:.54,lo:.34,sp:.57}[h]);void sl.offsetWidth;sl.classList.add('go');}
function snd(n,v){try{window.JV?.sfx?.(n,v);}catch(e){}}
function strikeSound(kind,v){const k=kind==='parry'?'impact_parry':'impact_blade';snd(window.JV?.sfxHas?.(k)?k:kind==='parry'?'melee_clash':'melee_spear',v);}
function btns(list){const want=tutWant();$('dBtns').innerHTML=list.map(([k,t,help,cl])=>{const other=want&&k!==want,why=other?'연습에서는 안내하는 동작을 선택하세요':k==='sig'?sigText(D.p.sig.desc):help;
 return `<button class="btn ${cl||''}${want===k?' main':''}" data-d="${k}"${k==='sig'?' aria-pressed="false"':''}${other?' aria-disabled="true"':''} title="${why}">${t}<small>${other?'연습 중 사용 불가':help}</small></button>`;}).join('');}
// 해전의 같은 배에 실제 배치된 동료만, 결투 한 번에 한 차례 대신 나설 수 있다.
function reliefOffer(){
 const battle=D;
 if(!battle||battle.reliefChecked||!inNavalMelee()||battle.tut||!Number.isInteger(battle.duelFi)||battle.rounds<1||battle.p.hp<=0||battle.p.hp>battle.p.max*.30)return false;
 battle.reliefChecked=true;
 const pick=subChoices(battle.e,battle).find(x=>x.w!==(battle.p.who||battle.p.id)&&x.v>=55);
 if(!pick)return false;
 const old=battle.p,n=JVCOMP.C[pick.w];
 const stepIn=accept=>{
  if(D!==battle)return;
  battle.busy=false;
  if(accept){
   const next=mk({id:pick.w,ko:n.ko,st:JVSTAT.st(pick.w),tr:n.dtr||[],sheet:window.JVRC?.dsheet?.(pick.w)||'gen_joseon',pt:window.JVRC?.ptOf?.(pick.w)||pick.w,who:pick.w,signature:pick.sig},true);
   next.hp=Math.round(next.max*.70);next.gauge=0;
   battle.p=next;frame($('dfL'),next,0);snd('melee_cry',.65);
  }
  turnUI();
  if(accept)$('dHint').textContent=`${n.ko}: 「${old.ko}, 물러서요! 이제 제가 싸울게요.」`+($('dHint').textContent?' · '+$('dHint').textContent:'');
 };
 battle.busy=true;draw();$('dMsg').textContent=`${n.ko}${josa(n.ko)} 앞으로 뛰어나와 ${old.ko}${josa2(old.ko)} 뒤로 물렸어요!`;
 $('dHint').textContent='같은 배의 동료가 대신 싸울 수 있어요. 상대의 체력과 기세는 그대로예요.';
 if(battle.autoOn||typeof battle.auto==='function')setTimeout(()=>{stepIn(true);if(D===battle&&typeof battle.auto==='function'&&!battle.busy)play(battle.auto(battle));},battle.fast?5:500);
 else{
  const el=$('dBtns');el.innerHTML='<button class="btn main" data-drelief="take">대신 싸우기</button><button class="btn" data-drelief="stay">그대로 싸우기</button>';
  el.querySelectorAll('[data-drelief]').forEach(b=>b.addEventListener('click',()=>stepIn(b.dataset.drelief==='take'),{once:true}));
  el.querySelector('[data-drelief=take]').focus();
 }
 return true;
}
function turnUI(){if(reliefOffer())return;const a=D.turn==='p';if(D.tut){if(a&&D.rounds>=4)D.p.gauge=100;D.e.gauge=Math.min(D.e.gauge,50);}draw();$('dHint').textContent='';
 if(a){$('dMsg').textContent='⚔ 공격 차례 — 어디를 벨까?';
  const l=[['hi','⬆ 상단','세게 ×1.3 · 막히면 빈틈'],['mid','➡ 중단','보통 · 막혀도 기세↑'],['lo','⬇ 하단','약하게 · 맞히면 휘청']];
  if(D.p.gauge>=100)l.push(['sp','💥 필살기','막을 수 없음 ×2.4','sp']);if(!D.tut&&D.p.sig&&!D.p.sig.used&&sigAttack(D.p.sig))l.push(['sig',(window.JVSIG?.icon(D.p.sig.effect,26)||'✦ ')+D.p.sig.name,sigHelp(D.p.sig)]);btns(l);}
 else{$('dMsg').textContent='🛡 막을 차례 — 어디로 올까?';
  D.pick=aiPick(D.e,D.p,true);if(D.tut){D.pick=['hi','lo','mid'][((D.rounds-1)>>1)%3];$('dHint').textContent=`👁 기색: 상대 칼끝이 ${{hi:'위로 들린다',mid:'허리 높이에 머문다',lo:'아래로 처진다'}[D.pick]}…`;}else{
  if(Math.random()<hintChance(D.p,D.e)&&D.pick!=='sp')$('dHint').textContent=`👁 기색: 상대 칼끝이 ${{hi:'위로 들린다',mid:'허리 높이에 머문다',lo:'아래로 처진다'}[D.pick]}…`;
  if(D.pick==='sp')$('dHint').textContent='⚠ 상대 기운이 끓어오른다!';}
  const l=[['hi','⬆ 상단 막기','상단을 막음'],['mid','➡ 중단 막기','중단을 막음'],['lo','⬇ 하단 막기','하단을 막음']];
  if(D.p.gauge>=100)l.push(['sp','💥 맞필살','상대 필살기와 상쇄','sp']);if(!D.tut&&D.p.sig&&!D.p.sig.used&&!sigAttack(D.p.sig))l.push(['sig',(window.JVSIG?.icon(D.p.sig.effect,26)||'✦ ')+D.p.sig.name,sigHelp(D.p.sig)]);btns(l);}autoBtn();autoKick();}
async function play(ch){if(!D||D.busy)return;const battle=D;D.busy=true;$('dBtns').innerHTML='';
 const pA=D.turn==='p';const a=pA?D.p:D.e,d=pA?D.e:D.p;const ah=pA?ch:D.pick;let dh=pA?aiPick(D.e,D.p,false):ch;if(D.tut&&pA)dh=ah==='sp'?'mid':['hi','mid','lo'].find(k=>k!==ah);
 if(pA)D.pick=ch;a.open=a.nextMul||1;a.nextMul=0;
 const aEl=pA?$('dfL'):$('dfR'),dEl=pA?$('dfR'):$('dfL');
 const nm=k=>k==='sp'?'필살기':H[k][0];
 $('dMsg').textContent=`${a.ko}: ${nm(ah)}${pA?'':' !'}`;
 frame(aEl,a,ah==='sp'?6:3);if(ah==='sp'){$('dFl').classList.remove('go');void $('dFl').offsetWidth;$('dFl').classList.add('go');snd('melee_cry',.9);}
 await wait(ah==='sp'?520:300);if(D!==battle)return;
 strikePose(aEl,true,ah==='sp');await wait(170);if(D!==battle)return;
 const sig=D.p.sig;if(sig&&!sig.used&&(D.auto||D.autoOn)&&((pA&&sigAttack(sig))||(!pA&&!sigAttack(sig)))&&ch!=='sp')sig.armed=true;
 const tried=!!(sig?.armed&&!sig.used&&ch!=='sp');const r=resolve(a,d,ah,dh);if(tried&&!sig.used){sig.used=true;sig.armed=false;(r.sig||=[]).push(sig.name+' (시도 종료)');}else if(sig)sig.armed=false;
 if(D.tut){if(pA){if(ah==='sp'){D.e.hp=0;}else D.e.hp=Math.max(D.e.hp,Math.ceil(D.e.max*.3));}else D.p.hp=Math.max(D.p.hp,Math.ceil(D.p.max*.4));}
 frame(aEl,a,ah==='sp'?7:4);if(r.cancel)strikePose(dEl,true,true);strikeFx(aEl,ah,r.cancel);
 if(r.cancel){frame(dEl,d,7);strikeSound('parry',.97);num(dEl,'상쇄!','blk');$('dMsg').textContent='💥 필살기끼리 부딪쳐 상쇄!';D.stat.cancel++;}
 else if(r.blocked){frame(dEl,d,1);strikeSound('parry',.84);num(dEl,r.chip?'막음 −'+r.chip:'막음','blk');$('dMsg').textContent=`🛡 ${d.ko}${josa(d.ko)} ${nm(ah)}${josa2(nm(ah))} 막았다!${r.tags.includes('빈틈')?' (빈틈 — 다음 반격 ×1.25)':''}${r.chip?' · 막았지만 '+r.chip+' 피해':''}`;}
 else if(r.tags.includes('빗나감')){frame(dEl,d,0);num(dEl,'회피!','blk');$('dMsg').textContent=`${d.ko}${josa(d.ko)} 공격을 피했다! · 회피 기세 상승`;}
 else{frame(dEl,d,2);dEl.classList.remove('dshake');void dEl.offsetWidth;dEl.classList.add('dshake');strikeSound('hit',ah==='sp'?.99:.84);snd('melee_grunt',ah==='sp'?.38:.27);num(dEl,'-'+r.dmg);
  $('dMsg').textContent=`${ah==='sp'?'💥 ':''}${nm(ah)} 적중! ${d.ko} −${r.dmg}${dh==='sp'?' (맞필살 헛짚음)':''}${r.tags.includes('휘청')?' (휘청 — 다음 공격 ×0.8)':''}`;}
 draw();await wait(380);if(D!==battle)return;frame(aEl,a,ah==='sp'?7:5);await wait(220);if(D!==battle)return;strikePose(aEl,false);strikePose(dEl,false);frame(aEl,a,0);
 if(r.sig?.length)$('dMsg').textContent+=' · ✦ '+r.sig.join(' · ');
 if(r.ctr){await wait(210);if(D!==battle)return;frame(dEl,d,3);strikePose(dEl,true);await wait(170);if(D!==battle)return;frame(dEl,d,4);strikeFx(dEl,'mid');strikeSound('hit',.82);frame(aEl,a,2);aEl.classList.remove('dshake');void aEl.offsetWidth;aEl.classList.add('dshake');num(aEl,'반격 -'+r.ctr);$('dMsg').textContent+=` ↩ ${d.ko}의 반격! ${a.ko} −${r.ctr}`;draw();await wait(450);if(D!==battle)return;strikePose(dEl,false);frame(aEl,a,0);}
 if(d.hp>0)frame(dEl,d,0);
 if(a.hp<=0&&d.hp>0){frame(aEl,a,8);await wait(900);if(D!==battle)return;return end(d===D.p);}
 if(d.hp<=0){frame(dEl,d,8);if(ah==='sp'&&a===D.p)D.stat.spFinish=1;await wait(900);if(D!==battle)return;return end(a===D.p);}
 await wait(650);if(D!==battle)return;D.turn=pA?'e':'p';D.rounds++;if(D.p.sig){D.p.sig.used=false;D.p.sig.armed=false;}D.busy=false;
 turnUI();if(D.auto)play(D.auto(D));}
function josa(w){const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c%28?'이':'가';}
function josa2(w){const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c%28?'을':'를';}
function num(el,t,cl){const n=document.createElement('div');n.className='dnum '+(cl||'');n.textContent=t;const st=$('dStage').getBoundingClientRect(),r=el.getBoundingClientRect();
 n.style.left=(r.left-st.left+r.width*.4)+'px';n.style.top=(r.top-st.top+r.height*.15)+'px';$('dStage').appendChild(n);setTimeout(()=>n.remove(),950);}
function inNavalMelee(){return !!(D?.nav&&D.onBack&&window.JVNAV?.B);}
function end(win){const s=JV.S;try{JV.sfx(win?'duel_win':'duel_lose',.8);}catch(e){}s.duel=s.duel||{win:0,lose:0,spFinish:0,cancel:0};
 if(win){s.duel.win++;s.duel.spFinish+=D.stat.spFinish;}else s.duel.lose++;s.duel.cancel+=D.stat.cancel;
 D.result=win?'win':'lose';$('dMsg').textContent=win?`🏆 ${D.p.ko} 승리! (${D.rounds+1}합)`:inNavalMelee()?`💢 ${D.p.ko} 패배… 상처를 입고 물러났어요`:`💢 ${D.p.ko} 패배… (다치진 않았어요 — 연습이니까)`;
 $('dHint').textContent=`겨루기 기록: ${s.duel.win}승 ${s.duel.lose}패 · 필살기로 끝냄 ${s.duel.spFinish} · 상쇄 ${s.duel.cancel}`;
 snd(win?'jingle_title':'ui_wrong',.8);D.busy=false;clearTimeout(D.akT);autoBtn();try{if(JV.onDuelEnd)JV.onDuelEnd(D.foeId,win);}catch(err){}try{if(JV.addFB)JV.addFB(win?3:1,win?'1대1 승리':'1대1 패배');}catch(err){}const finished=D;if(inNavalMelee()&&D.autoOn&&D.autoReturn)setTimeout(()=>{if(D===finished&&D.autoOn&&D.result)leaveDuel();},900);btns(D.tut?[['back','← 주막으로','겨루기 끝']]:inNavalMelee()?[['back','⚔ 백병전으로',win?'기세를 몰아!':'다시 싸움터로']]:[['again','↻ 다시','같은 상대와'],['back','겨루기 종료','원래 화면으로']]);}
function leaveDuel(){if(!D)return;const cb=D.onBack,w=D.result==='win';D=null;scr.classList.remove('on');if(cb)return cb(w);return JV.S.inPort==null?JV.startSea(true):JV.portUI(JV.curTab||'inn');}
scr.addEventListener('click',e=>{if(e.target.closest('#dAuto')&&D){if(D.result||D.tut)return;D.autoOn=!D.autoOn;if(D.nav&&window.JVNAV&&JVNAV.B)JVNAV.B.melAuto=D.autoOn;snd('ui_click',.6);if(!D.autoOn)clearTimeout(D.akT);autoBtn();autoKick();return;}const b=e.target.closest('[data-d]');if(!b||!D)return;const k=b.dataset.d;snd('ui_click',.6);
 if(k==='back')return leaveDuel();if(k==='again')return start(D.foeId);if(D.result||D.busy)return;if(k==='sig'){const x=D.p.sig;if(!x||x.used||D.tut||(D.turn==='p')!==(sigAttack(x)))return;x.armed=!x.armed;b.classList.toggle('main',x.armed);b.setAttribute('aria-pressed',String(x.armed));b.querySelector('small').textContent=x.armed?'높이를 골라 기술 사용':sigHelp(x);draw();return;}const expected=tutWant();if(expected&&k!==expected){const el=$('dBtns').querySelector(`[data-d="${expected}"]`);if(el)el.focus();$('dMsg').textContent='연습에서는 강조된 동작을 선택하세요';return;}play(k);});
// J 12-19: 선장보다 무력이 높은 동료가 있으면 「대신 나서기」를 물어봄 (S.dsubOff = 늘 내가)
function subBest(fo){const s=JV.S;if(!window.JVSTAT||!window.JVCOMP)return null;const hv=JVSTAT.st('hero')[1];let b=null;
 for(const m of (s.party||[])){const w=m&&m.id||m;if(!w||m.home||m.fl||!JVCOMP.C[w])continue;if(fo&&(fo.id===w||String(fo.id).endsWith('_'+w)))continue;const v=JVSTAT.st(w)[1];if(v>hv&&(!b||v>b.v))b={w,v};}return b?{...b,hv}:null;}
function subChoices(fo,opt){
 const s=JV.S;if(!window.JVCOMP||!window.JVSTAT)return [];
 const fi=opt?.nav?opt.duelFi:null,eligible=Number.isInteger(fi)?new Set(Object.values(s.fleet?.[fi]?.posts||{}).concat(fi===0?Object.values(s.fpost||{}):[])):null;
 const rows=[];for(const m of s.party||[]){const w=m?.id||m;if(!w||m.home||m.fl||!JVCOMP.C[w]||eligible&&!eligible.has(w)||fo?.who===w||fo?.id===w||String(fo?.id).endsWith('_'+w))continue;
  rows.push({w,v:JVSTAT.st(w)[1],sig:window.JVSIG?.duelFor(w,s,fi)});}
 rows.sort((a,b)=>b.v-a.v);return rows;
}
function subAsk(foeId,opt,fo,options,b){
 document.querySelector('.dsub')?.remove();
 const d=document.createElement('div');d.className='awask dsub';
 d.innerHTML=`<div class="pcard" role="dialog" aria-modal="true" aria-label="1대1 참가 인물" style="width:min(94vw,440px);max-height:85dvh;overflow:auto"><b style="font-size:18px">⚔ 1대1 — 누가 나설까요?</b><p>상대: <b>${sigText(fo.ko)}</b></p><button class="btn main" data-dsub="hero">내가 나서기</button>${(()=>{const x=window.JVSIG?.duelFor("hero",JV.S,opt?.nav?opt.duelFi:null);return x?`<div><small><b>${JVSIG.icon(x.effect,20)}${sigText(x.name)}</b> · ${sigText(x.desc)}</small></div>`:"";})()}${options.map(x=>`<div style="border-top:1px solid #c9a86a;margin-top:6px;padding-top:6px"><button class="btn sm" data-dsub="${sigText(x.w)}">${sigText(JVCOMP.C[x.w].ko)} · 무력 ${x.v}${x===b?' · 추천':''}</button>${x.sig?`<div><small><b>${window.JVSIG?.icon(x.sig.effect,20)||''}${sigText(x.sig.name)}</b> · ${sigText(x.sig.desc)}</small></div>`:''}</div>`).join('')}</div>`;
 document.body.appendChild(d);d.querySelector('[data-dsub]')?.focus();d.addEventListener('click',e=>{const t=e.target.closest('[data-dsub]');if(!t)return;d.remove();start(foeId,{...(opt||{}),sub:t.dataset.dsub});});}
function start(foeId,opt){if(!(opt&&opt.nav)&&window.sceneWait&&window.navOn&&navOn())return sceneWait(navOn,()=>start(foeId,opt));const s=JV.S;try{window.closePops&&closePops();}catch(e){}const fo=(opt&&opt.foe)||localGenericFoe(FOES.find(f=>f.id===foeId)||FOES[0],JV.PORTS[s.inPort]);
 if(!(opt&&(opt.sub||opt.fast||opt.auto||opt.tut))){const L=subChoices(fo,opt),hv=window.JVSTAT?.st('hero')?.[1]||0,b=L.find(x=>x.v>hv);if(opt&&opt.autoOn){const pick=L.find(x=>x.sig)||b;if(pick)opt={...opt,sub:pick.w};}else{const show=L.filter(x=>x===b||x.sig);if(show.length){subAsk(foeId,opt,fo,show,b);return;}}}
 try{JV.sfx('duel_start',.8);}catch(e){}const hid=s.hero;const src=DH[hid]||DH.haeram;const sw=opt&&opt.sub&&opt.sub!=='hero'&&window.JVCOMP&&JVCOMP.C[opt.sub]?opt.sub:null;
 if(!s.traits)s.traits=src.tr.slice();
 const IB=window.JVITEM?JVITEM.stB('hero'):[0,0,0,0,0];const p=sw?mk({id:sw,ko:JVCOMP.C[sw].ko,st:JVSTAT.st(sw),tr:(JVCOMP.C[sw].dtr||[]),sheet:(window.JVRC&&JVRC.dsheet?JVRC.dsheet(sw):'gen_joseon'),pt:(window.JVRC&&JVRC.ptOf?JVRC.ptOf(sw):sw),who:sw,signature:window.JVSIG?.duelFor(sw,s,opt?.nav?opt.duelFi:null)},true):mk({id:hid,ko:(JV.HEROES.find(h=>h.id===hid)||{}).ko||hid,st:src.st.map((v,i)=>v+IB[i]),tr:s.traits,sheet:(window.JVRC?JVRC.dsheet(hid):({gileanes:'gen_euro',niccolo:'gen_euro'}[hid]||hid)),pt:hid,signature:window.JVSIG?.duelFor('hero',s,opt?.nav?opt.duelFi:null)},true);
 const rc=window.JVRC,portArt=JV.PORTS[s.inPort],registered=fo.who&&(window.JVCOMP?.C?.[fo.who]||JV.HEROES.some(h=>h.id===fo.who));
 const localSheet=rc?.personSex?.(fo.who,fo.faceData)==='f'?rc?.womanSheetForNation?.(portArt?.nat,portArt?.region):rc?.duelSheetForNation?.(portArt?.nat,portArt?.region);
 const foeSheet=(registered?rc?.dsheet?.(fo.who):null)||fo.sheet||localSheet||'gen_pirate';
 const e=mk({id:fo.id,ko:fo.ko,st:fo.st,tr:fo.tr,sheet:foeSheet,hue:fo.hue,pt:fo.pt,who:fo.who,faceData:fo.faceData},false);
 D={p,e,foeId:fo.id,turn:(p.mu>=e.mu)?'p':'e',rounds:0,stat:{spFinish:0,cancel:0},busy:false,result:null,...(opt||{})};
 // J 12-19 강제 튜토리얼: 내가 먼저, 반격·회피·버팀 없음, 필살기로 반드시 이김
 if(D.tut){D.turn='p';p.gauge=0;e.gauge=0;for(const f of [p,e]){f.training=true;f.rate=f.baseRate;f.ctr=0;f.evade=0;f.endure=0;f.sig=null;}e.guard=0;}
 const port=JV.PORTS[s.inPort],battle=D;scr.classList.toggle('d-sea-deck',!port);scr.style.backgroundImage=`url(${A0}scene/jv_bg_deck_day.webp)`;if(port&&window.PBG)PBG.url(JV.portKey(port)).then(u=>{if(u&&D===battle)scr.style.backgroundImage=`url(${u})`;}).catch(()=>{});
 frame($('dfL'),p,0);frame($('dfR'),e,0);strikePose($('dfL'),false);strikePose($('dfR'),false);
 document.querySelectorAll('.scr').forEach(x=>x.classList.toggle('on',x===scr));try{JV.playBgm('duel');}catch(err){}
 draw();$('dMsg').textContent=`${fo.ko}: 「${fo.line}」`;$('dHint').textContent='';$('dBtns').innerHTML='';autoBtn();
 setTimeout(()=>{if(!D)return;turnUI();if(D.auto)play(D.auto(D));},D.fast?1:900);}
function listHTML(){const s=JV.S;const d=s.duel||{win:0,lose:0};const src=DH[s.hero]||DH.haeram;
 return `<div class="pcard"><b>⚔ 겨루기 — 1대1 연습</b><small> 기록 ${d.win}승 ${d.lose}패</small>${window.XP?XP('공격은 상·중·하단이에요.<br>막을 땐 같은 높이로 막으면 피해 0.<br>정확한 방어·공격 적중·회피·반격으로 기세를 모아요. 인물마다 충전 리듬이 다르며 게이지 100에서 필살기를 쓸 수 있어요.'):''}<div style="height:4px"></div><small style="display:block;margin:-2px 0 6px">내 1대1 특성: ${(s.traits||src.tr).filter(k=>TR[k]&&TR[k][1]!=='—').map(k=>`「${TR[k][0]}」 ${TR[k][1]}`).join(' · ')||'없음'}</small><div class="glist">${FOES.map(f=>`<div class="grow"><div class="gname"><b>${f.ko}</b><small>${f.lv} · 무력 ${f.st[1]} · 체력 ${f.st[4]}${f.tr.length?' · '+f.tr.filter(k=>TR[k]&&TR[k][1]!=='—').map(k=>TR[k][0]).join('·'):''}</small></div><div class="gbtn"><button class="btn sm" data-duel="${f.id}">겨루기</button></div></div>`).join('')}</div></div>`;}
function tutWant(){if(!D||!D.tut||D.busy)return null;if(D.result)return 'back';if(D.turn==='p')return D.p.gauge>=100?'sp':(D.rounds===0?'hi':D.rounds===2?'lo':'mid');return D.pick;}
function abort(){if(!D)return false;const cb=D.onBack;D=null;scr.classList.remove('on');try{if(cb)cb(false);}catch(e){console.error(e);}return true;}
window.JVDUEL={localThugArt,localThugCulture,abort,tutWant,subBest,start,listHTML,resolve,mk,aiPick,FOES,DH,TR,bonus,get D(){return D}};
})();
