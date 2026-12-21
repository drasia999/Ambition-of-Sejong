// 「세종의 야망」 특성 얻기·주기 v0.1 (2026-12-16)
// - 새로 얻은 특성은 「특성첩」(S.tbook)에 들어가고, 인물 창에서 주인공이나 동료 누구에게나 줄 수 있음
// - 얻는 법: 업적(등급 계열 ★~★★★) · 주막의 떠돌이 스승 · (나중) 이야기 사건·발견·왕명·대기소 제자
(function(){
"use strict";
const T=()=>window.JV_TRAITS||{};
{const st=document.createElement('style');st.textContent=`.tshop{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px;margin-top:4px}.titem{border:1.5px solid #b9a77f;border-radius:6px;padding:4px 6px;background:#fffaf0;font-size:14px}.titem small{display:block;font-size:12px;color:#5a4a36;line-height:1.25;margin:2px 0}.titem .btn{margin:2px 0}
.tg{display:inline-block;border:1.5px solid #6a5a44;border-radius:4px;padding:0 4px;font-size:11px;font-weight:700;background:#efe3c4}.tg.m{background:#d9e4ef;border-color:#1f3f66}.tg.h{background:#f3d9d2;border-color:#9b2d20}`;document.head.appendChild(st);}
const S=()=>window.JV&&JV.S;
// 동료 처음 특성(바뀌지 않음) · 말
const CT={
 madoseok:{tr:['sword1','seaborn','wall'],lang:['조선어']},
 choiyeon:{tr:['gun1','fire_atk'],lang:['조선어','한문']},
 hyeonildo:{tr:['trade1','haggle','appraise'],lang:['조선어','한문','중국어(관화)']},
 kurobe:{tr:['pilot','seaborn','wind1'],lang:['일본어']},
 dogen:{tr:['medic','sword1'],lang:['일본어','한문']},
 oritsu:{tr:['trade1','market'],lang:['일본어','한문','조선어']},
 cailong:{tr:['sword1','vanguard'],lang:['중국어(관화·복건어)']},
 hasan:{tr:['interp','diplo1','haggle'],lang:['중국어(관화)','아랍어','페르시아어','말레이어']},
 pengxiulan:{tr:['pilot','seaborn','mapmem'],lang:['중국어(복건어)']},
 diogo:{tr:['sword1','seaborn','wall'],lang:['포르투갈어','카스티야어']},beatriz:{tr:['survey1','mapmem','stars'],lang:['카탈루냐어','포르투갈어','라틴어']},afonso:{tr:['pilot','wind1','seaborn'],lang:['포르투갈어','아랍어']},
 zainab:{tr:['trade1','haggle','interp'],lang:['아랍어','페르시아어','말라얄람어']},vijayan:{tr:['pilot','seaborn','wind1'],lang:['말라얄람어','타밀어','아랍어']},yusuf:{tr:['sword1','vanguard','wall'],lang:['아랍어']},
 tibbot:{tr:['sword1','drill','seaborn'],lang:['아일랜드어','영어']},maeve:{tr:['pilot','wind1','storm1'],lang:['아일랜드어','영어']},hugh:{tr:['gun1','fire_atk'],lang:['웨일스어','영어','플랑드르어']},
 // v0.5.8 전설·실존·가상 동료 처음 특성 (traits v0.1 3장 표 그대로, 말은 ★)
 yisunsin:{tr:["u_yss1", "u_yss2", "u_yss3", "u_yss4", "fleet3", "gun3", "storm2", "formation", "braveman", "read", "fire", "wall"],lang:["조선어", "한문"]},
 zhenghe:{tr:["u_zh", "fleet2", "wind3", "storm2", "diplo3", "ocean", "lead2", "fame"],lang:["중국어(관화)", "아랍어", "한문"]},
 jangbogo:{tr:["u_jbg", "trade2", "fleet2", "sword2", "anchor2", "pilot", "charm"],lang:["조선어", "중국어(관화)", "일본어"]},
 qijiguang:{tr:["u_qjg", "sword2", "formation", "drill", "anchor3", "chil", "braveman", "wall"],lang:["중국어(관화)", "한문"]},
 zhengchenggong:{tr:["u_zcg", "fleet2", "sword1", "fire", "braveman", "charm", "vanguard"],lang:["중국어(복건어)", "일본어", "중국어(관화)"]},
 murakami:{tr:["u_murakami", "sword2", "pilot", "vanguard", "wall", "fleet1"],lang:["일본어"]},
 kimjongseo:{tr:["sword2", "fleet1", "read", "drill", "braveman", "wall"],lang:["조선어", "한문"]},
 yijongmu:{tr:["fleet2", "anchor2", "wall", "vanguard", "drill"],lang:["조선어", "한문"]},
 jangyeongsil:{tr:["u_jys", "scholar", "carpenter", "survey1", "stars"],lang:["조선어", "한문"]},
 icheon:{tr:["gun2", "scholar", "carpenter", "formation"],lang:["조선어", "한문"]},
 yisunji:{tr:["survey3", "stars", "scholar", "mapmem"],lang:["조선어", "한문"]},
 jeonginji:{tr:["scholar", "lang", "diplo1", "fame"],lang:["조선어", "한문", "중국어(관화)"]},
 sosadamori:{tr:["diplo2", "trade1", "interp", "pilot"],lang:["일본어", "조선어"]},
 mahuan:{tr:["interp", "lang", "diplo1", "mapmem"],lang:["중국어(관화)", "아랍어", "페르시아어"]},
 wangjinghong:{tr:["fleet1", "ocean", "wind1", "storm1"],lang:["중국어(관화)", "말레이어"]},
 luqingying:{tr:["sword2","braveman","fleet1","wall"],lang:["중국어(관화)"]},tsukishimarei:{tr:["sword2","fire","chil"],lang:["일본어"]},yeomunhui:{tr:["read","diplo2","lang"],lang:["조선어","중국어(관화)","일본어"]},suyao:{tr:["trade2","read"],lang:["중국어(관화)"]},yunharin:{tr:["survey2","read"],lang:["조선어","한문"]},hanseol:{tr:["sword2", "wall", "chil", "braveman"],lang:["조선어"]},
 ushi:{tr:["pilot", "stars", "seaborn", "medic"],lang:["류큐어", "일본어"]},
 soun:{tr:["read", "scholar", "haggle", "interp"],lang:["중국어(관화)", "한문"]},
 sari:{tr:["interp", "lang", "haggle", "pilot"],lang:["말레이어", "자와어", "중국어(복건어)"]},
 laila:{tr:["stars", "survey2", "scholar", "lang"],lang:["아랍어", "페르시아어"]},
 gileanes:{tr:["wind2", "storm1", "survey1", "ocean", "seaborn"],lang:["포르투갈어"]},
 niccolo:{tr:["lang", "interp", "trade1", "mapmem", "finder"],lang:["이탈리아어", "아랍어", "페르시아어", "라틴어"]},
 graceomalley:{tr:["u_grace", "sword2", "fleet1", "fire", "storm1", "vanguard", "charm"],lang:["아일랜드어", "영어", "라틴어"]},
 columbus:{tr:["wind2", "ocean", "finder", "survey1", "fame"],lang:["이탈리아어", "포르투갈어", "카스티야어", "라틴어"]},
 ibnmajid:{tr:["u_majid", "wind3", "stars", "pilot", "survey2", "ocean"],lang:["아랍어", "페르시아어"]},
 ibnbattuta:{tr:["lang", "interp", "diplo2", "mapmem", "finder", "fame"],lang:["아랍어", "페르시아어"]},
 parameswara:{tr:["trade2", "diplo2", "pilot", "charm"],lang:["말레이어", "자와어"]},
 vascodagama:{tr:["wind2", "ocean", "gun1", "fleet1", "storm1", "fame"],lang:["포르투갈어"]},
 drake:{tr:["u_drake", "fleet2", "gun2", "storm2", "vanguard", "anchor1", "fire"],lang:["영어", "카스티야어"]},
 davinci:{tr:["u_davinci", "scholar", "carpenter", "finder", "gun1"],lang:["이탈리아어", "라틴어"]},
 matteoricci:{tr:["lang", "interp", "scholar", "diplo2", "fame"],lang:["이탈리아어", "라틴어", "중국어(관화)", "한문"]},
 chenzuyi:{tr:["sword2", "fleet1", "vanguard", "fire"],lang:["중국어(광동어)", "말레이어"]},
 wangzhi:{tr:["trade2", "fleet1", "charm", "haggle", "read"],lang:["중국어(관화)", "일본어"]},
 barbarossa:{tr:["u_barb", "fleet2", "sword2", "fire", "braveman", "vanguard", "storm1"],lang:["튀르크어", "아랍어", "이탈리아어"]}};
// J 12-19: 관측 특기(👁) — 역사에서 멀리 보고 잘 찾아낸 인물 (보는 거리는 특기·도구로만 정함)
{const EYE={eye3:['yisunji','ibnmajid','seondeok'],eye2:['jangyeongsil','pirireis','columbus','magellan','yunharin','beatriz','nakandakarichiru'],eye1:['mahuan','gileanes','vascodagama','matteoricci','henrique','ushi','laila','ibnbattuta']};
 for(const k in EYE)for(const id of EYE[k]){const c=CT[id]=CT[id]||{tr:[]};if(!c.tr.includes(k))c.tr.push(k);}}
// 직책별 처음 숙련
const LEGSK={yisunsin:{nav:70,gun:75,mel:65,rep:40}}; // ★ 이순신 숙련 시작값
const RSK={'선장':{nav:40,mel:30,gun:25},'측량사':{sur:45,nav:25},'갑판장':{mel:40,rep:30,nav:15},'포수':{gun:45,rep:20},'항해사':{nav:45,sur:25},'기함 교역상':{trd:45,dip:20},'기함 선의':{med:50,mel:20},'기함 외교관':{dip:45,trd:25},'관측수':{sur:35,nav:20}};
// v0.35.18 J 12-20: 무력·백병 맞추기 — 전투형 이름난 인물(전설·에픽, 무력 muMin 이상, 직책이 선장·갑판장·기함 군사·포수이거나 검술·용맹·선봉 특성)은 처음 백병을 무력×k−off 아래로 두지 않음 ★
// 더 높은 값(이순신 65·갑판장 40 등)은 그대로, 상인·학자·의원 등 전투 특성 없는 사람은 그대로. 무력을 그대로 베끼지 않음(100→55, 88→48, 80→43, 70→37)
const MEL_FLOOR={muMin:70,k:.6,off:5,roles:['선장','갑판장','기함 군사','포수'],tr:['sword1','sword2','braveman','vanguard','onehit']};
function melFloor(id){const c=window.JVCOMP&&JVCOMP.C[id];if(!c||!c.st)return 0;const g=JVCOMP.grade?JVCOMP.grade(id):'E';if(g!=='L'&&g!=='E')return 0;const mu=c.st[1]||0;if(mu<MEL_FLOOR.muMin)return 0;const tr=((CT[id]&&CT[id].tr)||[]).concat(c.dtr||[]);return (MEL_FLOOR.roles.includes(c.role)||tr.some(t=>MEL_FLOOR.tr.includes(t)))?Math.round(mu*MEL_FLOOR.k-MEL_FLOOR.off):0;}
function compSkill(id,raw){const initial=window.JVAMRECRUITS?.initialSkills?.(id);if(initial)return initial;const c=window.JVCOMP&&JVCOMP.C[id];const b={nav:10,sur:8,gun:8,mel:10,trd:8,dip:8,rep:8,med:5};const o=Object.assign(b,(c&&RSK[c.role])||{},LEGSK[id]||{});if(!raw)o.mel=Math.max(o.mel,melFloor(id));for(const k in o)o[k]*=10;return o;} // 숙련 0~1000
// 업적: 계열, 무엇을 세나, 문턱 ★/★★/★★★ (★ 짱쌤 확인 전)
const ACH=[
 ['survey','가 본 바다',s=>s.visited.length,[3,6,10]],
 ['wind','항해한 날',s=>s.day,[60,250,700]],
 ['storm','이겨 낸 폭풍',s=>s.storms||0,[3,10,25]],
 ['trade','사고판 횟수',s=>s.traded||0,[20,100,300]],
 ['diplo','들른 항구',s=>s.seenPorts.length,[8,20,40]],
 ['sword','1대1 승리',s=>(s.duel||{}).win||0,[3,15,40]],
 ['gise','필살기로 끝낸 1대1',s=>(s.duel||{}).spFinish||0,[5,20,50]],
 ['lead','함께하는 동료',s=>(s.party||[]).length,[3,6,10]],
 ['fleet','함대 배 수',s=>(s.fleet||[]).length,[2,5,null]],
 ['gun','해전 승리',null,[null,null,null]],
 ['anchor','검은 닻 격파',null,[null,null,null]]];
// 스승의 시험(이벤트): 그 항구 주막에서, 일행 중 누군가의 능력치가 문턱을 넘으면 공짜로 희귀 특성을 줌
const MASTERS=[['한양(경강)','scholar','관상감에서 물러난 늙은 학자'],['나하(류큐)','stars','별을 보는 류큐의 뱃사람'],['믈라카','market','구자라트 상인 조합장'],['둔문','onehit','바닷가 무관의 사범'],
 ['캘리컷','ocean','몬순을 아는 아랍 항해사'],['고아','lang','일곱 나라 말을 하는 떠돌이'],['호르무즈','charm','왕궁 연회를 맡던 시종장'],['베네치아','formation','아르세날레의 해군 교관'],['리스본','finder','항해 왕자의 지도 제작자'],
 ['천주','fire_atk','화약을 다루는 늙은 수군'],['아덴','braveman','용병 대장'],['영파','read','바둑 두는 늙은 무인'],['사카이','chil','일곱 번 망한 상인'],['알렉산드리아','scholar',null]].filter(m=>m[2]);
const CATST={'탐험':2,'항해':2,'교역':3,'외교':3,'백병':1,'해전':0,'지원':2};const STN=['통솔','무력','지력','매력','체력'];const MTH=75;
// 특성 등급: 하급·중급은 수련소, 상급·고유는 업적·이벤트만
function tier(t){const x=ser(t);if(x)return ['','하','중','상'][x[1]];const v=T()[t];if(!v)return '상';return v[4]==='일반'?'하':v[4]==='희귀'?'상':'고유';}
const NEED={'하':20,'중':50};
function price(t){const x=ser(t);return x?(x[1]===1?500:3000):600;}
function hsh(str){let h=7;for(const c of str)h=(h*31+c.charCodeAt(0))>>>0;return h;}
function stockAt(p){const all=Object.keys(T());const lo=all.filter(t=>tier(t)==='하'),mid=all.filter(t=>tier(t)==='중');const g=(JV.yardGrade?JV.yardGrade(p):2);if(!g)return[];
 const pick=(arr,n,k)=>arr.slice().sort((a,b)=>hsh(p.ko+a+k)-hsh(p.ko+b+k)).slice(0,n);return pick(lo,g>=3?12:g>=2?9:6,'l').concat(g>=3?pick(mid,6,'m'):g>=2?pick(mid,2,'m'):[]);}
const SER=/^(eye|survey|wind|storm|gun|fleet|sword|gise|anchor|trade|diplo|lead)([123])$/;
function ser(t){const m=SER.exec(t);return m?[m[1],+m[2]]:null;}
function init(){const s=S();if(!s)return null;if(!s.traits)s.traits=((window.JV_TSTART||{})[s.hero]||[]).slice();if(!s.tbook)s.tbook=[];if(!s.ctr)s.ctr={};if(!s.trm)s.trm={};if(!s.tlearn)s.tlearn=[];
 if(!s.ach){s.ach={};for(const t of s.traits){const x=ser(t);if(x)s.ach[x[0]]=Math.max(s.ach[x[0]]||0,x[1]);}}if(s.tday==null)s.tday=s.day;return s;}
// 그 사람의 특성칸: [특성, 고정?, 수련 중이면 그 수련 기록]  who = 'hero' 또는 동료 id
// 시온: 역할별 보완용 기본 특성. 기존 전용 특성·플레이어 세이브에는 쓰지 않는다.
const BASE_ROLE={
 '선장':['fleet1','wind1','pilot','lead1','seaborn','storm1','wall','sword1','vanguard'],
 '항해사':['wind1','pilot','seaborn','storm1','mapmem','survey1','stars','ocean'],
 '갑판장':['sword1','wall','drill','vanguard','seaborn','lead1','braveman','gise1'],
 '포수':['gun1','carpenter','fire_atk','fleet1','drill','seaborn','formation','wall'],
 '측량사':['survey1','mapmem','pilot','finder','stars','eye1','wind1','seaborn'],
 '관측수':['eye1','mapmem','survey1','pilot','seaborn','wind1','storm1'],
 '기함 교역상':['trade1','haggle','appraise','market','diplo1','interp','mapmem','lead1'],
 '기함 외교관':['diplo1','interp','charm','lang','lead1','fame','trade1','mapmem'],
 '기함 선의':['medic','cook','wall','seaborn','lead1','scholar','pilot','storm1'],
 '기함 군사':['formation','lead1','drill','fleet1','mapmem','wall','read','vanguard']
};
const BASE_PEOPLE={
 gajahmada:['fleet2','lead2','diplo1','formation','pilot','vanguard','seaborn'],
 cheokjungyeong:['sword2','gise2','vanguard','braveman','wall','drill','lead1'],
 kanggamchan:['formation','lead2','read','mapmem','scholar','diplo1','wall'],
 euljimundeok:['read','formation','lead2','mapmem','wall','drill','diplo1'],
 kimyusin:['lead2','formation','sword2','drill','wall','fame','vanguard'],
 yeongaesomun:['sword2','gise2','vanguard','wall','braveman','lead1','read'],
 choeyeong:['sword2','fleet1','anchor1','drill','wall','lead1','seaborn'],
 turgutreis:['fleet2','gun1','pilot','wind1','storm1','anchor1','vanguard'],
 yudayou:['sword2','formation','drill','fleet1','wall','vanguard','lead1'],
 albuquerque:['fleet2','gun1','carpenter','formation','ocean','diplo1','lead1'],
 shohashi:['pilot','trade1','diplo2','lead1','wind1','seaborn','charm'],
 kunjali:['pilot','wind2','fleet1','storm1','fire_atk','vanguard','seaborn'],
 kukiyoshitaka:['fleet2','gun1','formation','carpenter','pilot','wall','vanguard'],
 stortebeker:['wind1','seaborn','sword1','gise1','pilot','haggle','storm1'],
 choemuseon:['gun2','carpenter','fire_atk','scholar','drill','fleet1','survey1'],
 goeunhae:['seaborn','sword1','vanguard','pilot','wall'],
 hansodam:['medic','scholar','cook','lead1','wall'],
 minaseshino:['formation','read','mapmem','drill','lead1'],
 tranthihoa:['gun1','fire_atk','carpenter','seaborn','drill'],
 gyebaek:['sword1','wall','drill','vanguard','lead1'],
 bidam:['lead1','sword1','read','wall','fleet1'],
 yiye:['diplo1','interp','lang','pilot','lead1'],
 parkmujin:['sword1','drill','wall','carpenter','lead1'],
 danbi:['gun1','fire_atk','drill','carpenter','seaborn'],
 iwaisosuke:['trade1','haggle','appraise','diplo1','read'],
 xulan:['medic','cook','scholar','seaborn','lead1'],
 lequang:['pilot','wind1','mapmem','survey1','seaborn'],
 nuraini:['interp','diplo1','charm','trade1','lead1'],
 vikram:['gun1','fire_atk','carpenter','pilot','wall'],
 amina:['trade1','haggle','market','interp','appraise'],
 elenabardi:['trade1','market','haggle','appraise','charm'],
 ingrid:['wind1','storm1','pilot','mapmem','seaborn']
};
function baseTraits(who){
 const c=window.JVCOMP&&JVCOMP.C[who],t=T();
 const base=((CT[who]||{}).tr||(c&&c.tr)||[]).filter(k=>Object.hasOwn(t,k));
 if(!c)return [...new Set(base)];
 const g=JVCOMP.grade(who), n=g==='L'?(base.length?6:7):g==='N'?2:(BASE_PEOPLE[who]?5:4);
 const out=[...new Set(base)], pool=(BASE_PEOPLE[who]||[]).concat(BASE_ROLE[c.role]||BASE_ROLE['선장']);
 for(const k of pool){if(out.length>=n)break;const x=ser(k);
  if(!Object.hasOwn(t,k)||out.includes(k)||(x&&out.some(y=>ser(y)?.[0]===x[0])))continue;out.push(k);}
 return out;
}
function list(who){const s=init();if(!s)return[];let r;if(who==='hero')r=s.traits.map(t=>[t,(T()[t]||[])[1]==='고유',null]);
 else{
  const c=window.JVCOMP&&JVCOMP.C[who],original=new Set((CT[who]||{tr:(c&&c.tr)||[]}).tr);
  const given=s.ctr[who]||[], active=s.tlearn.filter(l=>l.who===who);
  const gs=given.map(ser).filter(Boolean), occupied=given.concat(active.map(l=>l.t));
  let addedRoom=Math.max(0,15-given.length-active.length-original.size);
  const selected=baseTraits(who).filter(t=>{
   const x=ser(t);
   if(original.has(t))return !given.includes(t)&&!(x&&gs.some(g=>g[0]===x[0]&&g[1]>=x[1]));
   if(!addedRoom||occupied.some(k=>k===t||(x&&ser(k)?.[0]===x[0])))return false;
   addedRoom--;return true;
  });
  r=selected.map(t=>[t,true,null]).concat(given.map(t=>[t,false,null]));
 }
 return r.concat(s.tlearn.filter(l=>l.who===who).map(l=>[l.t,false,l]));}
function learned(who){return list(who).filter(x=>!x[2]);}
// 넣을 수 있나: 반환 [오류, 바꿀 낮은 특성]
function canPut(tid,who,training){const L=list(who),x=ser(tid);if(L.some(e=>e[0]===tid))return[L.find(e=>e[0]===tid)[2]?'이미 수련 중인 특성이에요':'이미 가진 특성이에요'];
 let rep=null;if(x){const same=learned(who).find(([t])=>{const y=ser(t);return y&&y[0]===x[0];});const tr=L.find(e=>e[2]&&ser(e[0])&&ser(e[0])[0]===x[0]);
  if(tr)return['같은 계열을 이미 수련 중이에요'];
  if(same){const y=ser(same[0]);if(y[1]>=x[1])return['같은 계열의 더 높은(같은) 등급을 이미 가졌어요'];if(!training)rep=same;}
  if(training&&x[1]>=2&&!(same&&ser(same[0])[1]===x[1]-1))return[`먼저 같은 계열 ${'★'.repeat(x[1]-1)}을 익혀야 수련할 수 있어요`];}
 if(!rep&&L.length>=15)return['특성칸 15개가 가득 찼어요. 하나를 먼저 빼세요'];return['',rep];}
function put(tid,who,rep){const s=init();
 if(who==='hero'){if(rep){s.traits[s.traits.indexOf(rep[0])]=tid;s.tbook.push(rep[0]);}else s.traits.push(tid);}
 else{const g=s.ctr[who]=s.ctr[who]||[];if(rep&&!rep[1]){g[g.indexOf(rep[0])]=tid;s.tbook.push(rep[0]);}else g.push(tid);}}
// 특성첩에서 주기: 익힌 특성(문자열) 또는 수련서(번호 'L3')
function give(key,who){const s=init();
 if(/^L\d+$/.test(key)){const l=s.tlearn[+key.slice(1)];if(!l||l.who)return '없는 수련서예요';const [err]=canPut(l.t,who,true);if(err)return err;l.who=who;return '';}
 const i=s.tbook.indexOf(key);if(i<0)return '특성첩에 없는 특성이에요';const [err,rep]=canPut(key,who,false);if(err)return err;s.tbook.splice(i,1);put(key,who,rep);return '';}
function take(key,who){const s=init();
 if(/^L\d+$/.test(key)){const l=s.tlearn[+key.slice(1)];if(!l||l.who!==who)return '없는 수련';l.who=null;return '';}
 if(who==='hero'){const i=s.traits.indexOf(key);if(i<0)return '없는 특성';if((T()[key]||[])[1]==='고유')return '고유 특성은 뺄 수 없어요';s.traits.splice(i,1);}
 else{const g=s.ctr[who]||[];const i=g.indexOf(key);if(i<0)return '처음부터 가진 특성은 뺄 수 없어요';g.splice(i,1);}
 s.tbook.push(key);return '';}
function nm(t){const x=T()[t]||[t,'','',0];return x[0]+'★'.repeat(x[3]||0);}
function whoName(w){if(w==='hero'){const s=S();const H=JV.HEROES.find(h=>h.id===s.hero);return H?H.ko:'주인공';}const c=window.JVCOMP&&JVCOMP.C[w];return c?c.ko:w;}
function gain(tid,why){const s=init();s.tbook.push(tid);s.tnew=(s.tnew||0)+1;(s.tlog=s.tlog||[]).push([s.day,tid,why]);
 try{JV.toast(`✨ 새 특성 「${nm(tid)}」 — ${why}<br>인물 창 → 특성에서 주인공이나 동료에게 주세요`,4200);JV.sfx('ui_levelup');}catch(e){}}
function check(){const s=init();if(!s)return;
 for(const [k,,f,th] of ACH){if(!f)continue;const v=f(s);let g=s.ach[k]||0;while(g<3&&th[g]!=null&&v>=th[g]){g++;s.ach[k]=g;gain(k+g,`업적: ${ACH.find(a=>a[0]===k)[1]} ${th[g-1]}`);}}
 // 수련: 항해한 날마다 끼워 둔 수련서에 경험 +1
 const d=s.day-s.tday;if(d>0){s.tday=s.day;const done=[];for(const l of s.tlearn){if(!l.who)continue;l.xp=Math.min(NEED[tier(l.t)]||20,l.xp+d);if(l.xp>=(NEED[tier(l.t)]||20))done.push(l);}
  for(const l of done){s.tlearn.splice(s.tlearn.indexOf(l),1);const w=l.who;const [err,rep]=canPut(l.t,w,false);if(err){s.tbook.push(l.t);}else put(l.t,w,rep);
   try{JV.toast(`🎓 ${whoName(w)}이(가) 「${nm(l.t)}」을(를) 익혔어요!${rep?` (낮은 등급 「${nm(rep[0])}」은 특성첩으로)`:''}`,3800);JV.sfx('ui_levelup');}catch(e){}}}}
setInterval(()=>{try{if(S())check();}catch(e){}},1000);
function achHTML(){const s=init();let h='<div class="tach">';for(const [k,nm0,f,th] of ACH){const g=s.ach[k]||0;const T0=T();const nx=th[g];
  const v=f?f(s):0;const pct=nx?Math.min(100,v/nx*100):100;const name=g<3?(T0[k+(g+1)]||[''])[0]:'';
  h+=`<div class="trow"><b>${(T0[k+'1']||[k])[1]||''} · ${nm0}</b><span>${'★'.repeat(g)}${'☆'.repeat(3-g)}</span><small>${!f?'해전이 생기면 열려요':g>=3?'다 얻었어요':nx==null?'해전이 생기면 열려요':`다음 「${name}」 ${v}/${nx}`}</small>${f&&g<3&&nx?`<i style="width:${pct}%"></i>`:''}</div>`;}
 return h+'</div>';}
function bestStat(i){const s=S();let best=['',0];const D=window.JVDUEL&&JVDUEL.DH[s.hero];const H=JV.HEROES.find(h=>h.id===s.hero);if(D&&D.st[i]>best[1])best=[H.ko,D.st[i]];
 for(const m of (s.party||[])){const c=window.JVCOMP&&JVCOMP.C[m.id];if(c&&c.st[i]>best[1])best=[c.ko,c.st[i]];}return best;}
// Port training is a restrained living scene: reuse the actual duel artwork,
 // never the combat engine. The purchases, masters and their handlers stay in
 // the left book shelf, while the right court is always decorative.
function trainingScene(p){
 const region=window.JVQ?.twOf?.(p)?.[0]||'europe';
 const pair=({joseon:['joseon','joseon','old_joseon'],ming:['ming','ming','scholar'],japan:['japan','japan','monk'],ryukyu:['south','japan','south'],south:['south','south','monk'],arab:['arab','arab','arab'],india:['south','arab','south'],swahili:['arab','south','arab']})[region]||['euro','euro','euro_captain'];
 return '<div class="jv-training-scene" aria-hidden="true">'+pair.map((id,i)=>'<span class="jv-training-actor jv-training-actor-'+i+'"><span class="jv-training-fighter" style="--training-actor:url(assets/duel/jv_duel_gen_'+id+'.webp)"></span></span>').join('')+'</div>';
}
{const css=document.createElement('style');css.id='jv-training-art';css.textContent=`
.jv-training-layout{display:grid;grid-template-columns:minmax(200px,30%) minmax(0,1fr);align-items:stretch;gap:clamp(7px,1vw,12px);min-height:min(430px,57dvh)}
.jv-training-books{min-width:0;position:relative;box-sizing:border-box;background:#3b2a21 url('assets/ui/jv_ui_training_shelf.webp') center/100% 100% no-repeat;border-image:url('assets/ui/shop-grid/slot.webp') 25 / 9px stretch;padding:clamp(9px,1.7vw,19px);color:#f8e7bb;align-self:stretch}
#panelIn .jv-training-books .pcard{background:#211a1470;border:1px solid #b9966590;color:#f9e8cb;padding:7px 8px;margin:0 0 7px;text-shadow:0 1px 2px #100900;box-shadow:0 2px 5px #1e130b50}
#panelIn .jv-training-books .pcard>b{display:block;color:#fff2d4;font-family:"Harbor Ledger Serif","AppleMyungjo","Batang",serif;font-weight:800;line-height:1.35;margin:0 0 4px;text-shadow:0 1px 3px #130a04}
#panelIn .jv-training-books .pcard>small,.jv-training-books .pcard>.sg-shelf>.sg-instr{color:#f1dbb3}
.jv-training-books .sg-grid{grid-template-columns:repeat(auto-fill,minmax(min(51px,100%),1fr));gap:5px;margin-bottom:0}
.jv-training-books .sg-slot{max-width:76px;margin:auto}
.jv-training-books .sg-paper{color:#2c2116;text-shadow:none}.jv-training-books .sg-paper small{color:#5a4a34}
.jv-training-scene{position:sticky;top:0;align-self:start;height:min(430px,57dvh);isolation:isolate;min-width:0;background:#776d54 url('assets/ui/jv_ui_training_yard.webp') center/cover no-repeat;border-image:url('assets/ui/shop-grid/slot.webp') 25 / 8px stretch;min-height:clamp(180px,49dvh,370px);overflow:hidden;pointer-events:none;container-type:inline-size}
.jv-training-actor{position:absolute;display:block;aspect-ratio:1;width:clamp(48px,21cqw,160px);bottom:10%;pointer-events:none}
.jv-training-fighter{display:block;width:100%;height:100%;background-image:var(--training-actor);background-size:900% 100%;background-position:0 0;background-repeat:no-repeat;filter:drop-shadow(2px 3px 2px #281b1450);animation:training-drill 5.6s steps(1,end) infinite}
.jv-training-actor-0{left:17%;animation:training-footwork-a 5.6s ease-in-out infinite}
.jv-training-actor-1{left:50%;transform:scaleX(-1);animation:training-footwork-b 5.6s ease-in-out infinite}
.jv-training-actor-1 .jv-training-fighter{animation-delay:-2.8s}
.jv-training-actor-2{left:69%;bottom:31%;width:clamp(35px,15cqw,98px);animation:training-patrol 11s ease-in-out infinite}
.jv-training-actor-2 .jv-training-fighter{animation:training-instructor 11s steps(1,end) infinite}
@keyframes training-drill{0%,17%,84%,100%{background-position:0% 0}22%,32%{background-position:37.5% 0}37%,49%{background-position:50% 0}54%,60%{background-position:62.5% 0}65%,78%{background-position:12.5% 0}}
@keyframes training-footwork-a{0%,100%{translate:0 0}37%,49%{translate:10% 0}84%{translate:0 0}}
@keyframes training-footwork-b{0%,100%{translate:0 0}7%,15%{translate:-10% 0}38%,60%{translate:0 0}66%,78%{translate:-3% 0}}
@keyframes training-patrol{0%,100%{translate:-9% 0}50%{translate:15% -2px}}
@keyframes training-instructor{0%,100%{background-position:0% 0}28%,65%{background-position:12.5% 0}}
@media(max-width:620px) and (orientation:portrait){.jv-training-layout{grid-template-columns:1fr;min-height:0}.jv-training-books .sg-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;max-width:250px;margin:5px auto 0}.jv-training-books .sg-slot{max-width:63px}.jv-training-books{padding:10px}.jv-training-scene{position:relative;grid-row:1;height:clamp(120px,23dvh,180px);aspect-ratio:auto;min-height:0}.jv-training-actor{width:clamp(44px,19cqw,88px)}.jv-training-actor-2{width:15cqw}}
@media(orientation:landscape) and (max-height:460px){.jv-training-layout{grid-template-columns:minmax(150px,29%) minmax(0,1fr);min-height:0}.jv-training-books{padding:8px}.jv-training-books .pcard{padding:5px}.jv-training-books .pcard>b{font-size:13px;line-height:1.25}.jv-training-books .sg-instr{font-size:10px;line-height:1.2}.jv-training-books .sg-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}.jv-training-books .sg-slot{max-width:57px}.jv-training-scene{height:min(240px,calc(100dvh - 135px));min-height:135px}.jv-training-actor{width:clamp(48px,20cqw,120px)}}
@media(prefers-reduced-motion:reduce){.jv-training-actor,.jv-training-fighter{animation:none!important}}
html[data-training-paused] .jv-training-actor,html[data-training-paused] .jv-training-fighter{animation-play-state:paused!important}
`;document.head.appendChild(css);
 const v=()=>document.documentElement.toggleAttribute('data-training-paused',document.hidden);v();document.addEventListener('visibilitychange',v);}
function innHTML(p){const s=init();let h=window.JVSK?'<div class="pcard"><small>'+JVSK.capInfo()+' · 수련서의 특성 학습은 별개예요.</small></div>':'';const st=stockAt(p);
 if(st.length&&window.JVSHOPGRID?.render){
  const manuals=st.map(t=>{const x=T()[t]||[t,'','',0],tr=tier(t),have=s.tlearn.filter(l=>l.t===t).length,pr=JV.NY(price(t));
   const detail=`<p class="sg-manual-effect"><span class="tg ${tr==='중'?'m':''}">${tr}급</span> <b>${x[1]}</b> · ${x[2]}</p><dl class="sg-manual-facts"><div><dt>수련 기간</dt><dd>${NEED[tr]}일</dd></div><div><dt>가격</dt><dd>${pr}</dd></div><div><dt>보유</dt><dd>${have}권</dd></div></dl>`;
   const ii=({항해:5,탐험:6,해전:7,백병:8,교역:9,외교:10,지원:12})[x[1]]??15;
   return {key:'manual:'+t,name:x[0],icon:`<span aria-hidden="true" style="display:inline-block;width:44px;height:44px;background:url(assets/ui/jv_ui_stat_icons.webp) ${ii/15*100}% 0/1600% 100% no-repeat"></span>`,hover:`<small>${tr}급 · ${x[1]} · ${pr}</small>`,detail:detail+`<div class="sg-actions"><button class="btn sm${s.gold>=price(t)?' main':' dis'}" data-tbuy="${t}">사기</button></div>`};
  });
  h+=`<div class="pcard"><b>🥋 ${p.ko.split('(')[0]} 수련소 — 수련서</b>${JVSHOPGRID.render(manuals,{label:'수련소 수련서',theme:'training'})}</div>`;
 }else if(st.length){h+=`<div class="pcard"><b>🥋 ${p.ko.split('(')[0]} 수련소 — 수련서</b> <small>하급 ${NEED['하']}일 · 중급 ${NEED['중']}일</small><div class="tshop">`;
  for(const t of st){const x=T()[t]||[t,'','',0];const tr=tier(t);const have=s.tlearn.filter(l=>l.t===t).length;
   h+=`<div class="titem"><b>${x[0]}${'★'.repeat(x[3])}</b> <span class="tg ${tr==='중'?'m':''}">${tr}급</span><small>${x[1]} · ${x[2]}</small><button class="btn sm${s.gold>=price(t)?' main':' dis'}" data-tbuy="${t}">사기 −${JV.NY(price(t))}${have?` (가진 것 ${have})`:''}</button></div>`;}
  h+='</div></div>';}
 for(const [,tid,who] of MASTERS.filter(m=>m[0]===p.ko)){const x=T()[tid]||[tid,'','',0];const done=s.trm[tid];const si=CATST[x[1]]??2;const [bn,bv]=bestStat(si);
  h+=`<div class="pcard"><b>🧑‍🏫 스승의 시험 — ${who}</b> <span class="tg h">상급</span><br><small>희귀 특성 「${x[0]}」(${x[1]}) · ${x[2]}<br>조건: 일행 중 누군가의 ${STN[si]} ${MTH} 이상 (지금 가장 높은 사람: ${bn} ${bv})</small><div class="row" style="gap:4px">${done?'<span class="tag">이미 받았어요</span>':`<button class="btn sm${bv>=MTH?' main':' dis'}" data-trm="${tid}">시험 보기</button>`}</div></div>`;}
 return h?'<div class="jv-training-layout"><div class="jv-training-books">'+h+'</div>'+trainingScene(p)+'</div>':h;}
document.addEventListener('click',e=>{const s=S();if(!s)return;init();
 const b=e.target.closest('[data-tbuy]');if(b){const t=b.dataset.tbuy;if(s.gold<price(t)){JV.toast('돈이 모자라요');return;}s.gold-=price(t);s.tlearn.push({t,xp:0,who:null});JV.sfx('port_coins');
  JV.toast(`수련서 「${nm(t)}」을(를) 샀어요. 인물 창 → 특성에서 누군가의 칸에 끼워 두세요 (${NEED[tier(t)]}일 항해하면 익힘)`,3600);JV.autosave();JV.portUI(JV.curTab);return;}
 const m0=e.target.closest('[data-trm]');if(m0){const m=MASTERS.find(x=>x[1]===m0.dataset.trm);if(!m||s.trm[m[1]])return;const x=T()[m[1]]||[];const si=CATST[x[1]]??2;const [bn,bv]=bestStat(si);
  if(bv<MTH){JV.toast(`아직 자격이 없어요 — ${STN[si]} ${MTH} 이상인 사람이 필요해요`);JV.sfx('ui_wrong',.6);return;}s.trm[m[1]]=1;gain(m[1],`${m[2]}의 시험을 ${bn}이(가) 통과`);JV.autosave();JV.portUI(JV.curTab);}});
function adminBoost(){const s=init();s.storms=(s.storms||0)+3;s.traded=(s.traded||0)+20;s.day+=10;check();}
window.JVTR={CT,baseTraits,list,give,take,gain,check,achHTML,innHTML,compSkill,melFloor,MEL_FLOOR,MASTERS,ACH,ser,init,adminBoost,tier,NEED,price,nm};
})();
