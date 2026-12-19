// 「세종의 야망」 숙련 v0.2 (2026-12-16) — 하면 할수록 오름 (0~1000, 100마다 Lv1, Lv9가 최고 · J 결정)
// 숙련: nav 항해 · sur 측량 · gun 포술 · mel 백병 · trd 교역 · dip 외교·통역 · rep 수리 · med 의술
// 경험이 need(지금 값)만큼 차면 +1. need = 5 + 지금 값 × 0.5 (10→10, 50→30, 90→50) ★
(function(){
"use strict";
const S=()=>window.JV&&JV.S;
const NM={nav:'항해',sur:'측량',gun:'포술',mel:'백병',trd:'교역',dip:'외교·통역',rep:'수리',med:'의술'};
// 항해한 하루마다 (배에 탄 모든 사람 항해 +1, 그 위에 직책별) ★
const DAILY={'선장':{nav:1,sur:1,gun:.5,mel:.5},hero:{nav:1,sur:1,gun:.5,mel:.5},'항해사':{nav:2,sur:1},'갑판장':{rep:1,mel:1.5},'포수':{gun:2},'기함 선의':{med:1.5},'기함 교역상':{trd:1},'기함 외교관':{dip:1},'측량사':{sur:2,nav:.5},'기함 군사':{gun:.5,mel:1},'선실':{}};
function need(v){return 5+v*.5;}
function crew(){const s=S();const R=w=>window.JVPOST?JVPOST.baseRole(w):null;const r=[['hero',R('hero')||'선장']];for(const m of (s.party||[])){if(m.home)continue;const c=window.JVCOMP&&JVCOMP.C[m.id];if(c)r.push([m.id,R(m.id)||c.role]);}return r;}
function skOf(w){const s=S();if(w==='hero'){if(!s.skill)s.skill=Object.assign({},(window.JVCHAR&&JVCHAR.HSK[s.hero])||{});return s.skill;}
 if(!s.cskill)s.cskill={};if(!s.cskill[w])s.cskill[w]=window.JVTR?JVTR.compSkill(w):{};return s.cskill[w];}
function xpOf(w){const s=S();if(!s.skx)s.skx={};return s.skx[w]=s.skx[w]||{};}
function nameOf(w){if(w==='hero'){const s=S();const H=JV.HEROES.find(h=>h.id===s.hero);return H?H.ko:'주인공';}const c=window.JVCOMP&&JVCOMP.C[w];return c?c.ko:w;}
let ups=[];
function lv(v){return Math.min(9,Math.floor((v||0)/100));}
function add(w,k,x){if(!x)return;if(x>0&&window.JVITEM)x*=JVITEM.xpMul(w,k);const sk=skOf(w);let v=sk[k]||0;if(v>=1000)return;const v0=v;v=Math.min(1000,v+x*10/need(v/10));sk[k]=v;
 if(Math.floor(v/10)>Math.floor(v0/10)){const L0=lv(v0),L=lv(v);ups.push(L>L0?`🎖 ${nameOf(w)} ${NM[k]} Lv${L}${L>=9?' (최고)':''}`:`${nameOf(w)} ${NM[k]} ${Math.floor(v)}`);}}
function who(role){return crew().filter(c=>c[1]===role).map(c=>c[0]);}
function check(){const s=S();if(!s)return;if(!s.melFixV)s.melFixV=1;const c=s.skc=s.skc||{day:s.day,storms:s.storms||0,vis:s.visited.length,seen:s.seenPorts.length,tv:s.tradeVol||0,win:(s.duel||{}).win||0,lose:(s.duel||{}).lose||0};
 const cr=crew();
 // 1) 항해한 날: 모두 항해 +1, 직책별 더
 const dd=s.day-c.day;if(dd>0){c.day=s.day;const xm=window.xpMul?xpMul():1;for(const [w,r] of cr){add(w,'nav',dd*xm);const t=DAILY[w==='hero'?'hero':r]||{};for(const k in t)add(w,k,t[k]*dd*xm);}}
 // 2) 폭풍을 이겨 냄: 모두 항해 +4, 갑판장 수리 +5, 선의 의술 +5
 const ds=(s.storms||0)-c.storms;if(ds>0){c.storms=s.storms;for(const [w,r] of cr){add(w,'nav',4*ds);if(r==='갑판장')add(w,'rep',5*ds);if(r==='기함 선의')add(w,'med',5*ds);}}
 // 3) 새 바다: 선장·항해사 측량 +15
 const dv=s.visited.length-c.vis;if(dv>0){c.vis=s.visited.length;for(const [w,r] of cr)if(w==='hero'||r==='항해사')add(w,'sur',15*dv);}
 // 4) 새 항구: 선장·외교관 외교 +3
 const dp=s.seenPorts.length-c.seen;if(dp>0){c.seen=s.seenPorts.length;for(const [w,r] of cr)if(w==='hero'||r==='기함 외교관')add(w,'dip',3*dp);}
 // 5) 거래 1,000냥마다 교역 1: 교역상 100%·주인공 50% (교역상 없으면 주인공 100%)
 const dt=(s.tradeVol||0)-c.tv;if(dt>=100){c.tv=s.tradeVol;const x=dt/1000;const tr=who('기함 교역상');tr.forEach(w=>add(w,'trd',x));add('hero','trd',tr.length?x*.5:x);}
 // 6) 1대1: 한 판 백병 +3, 이기면 +5 더 (주인공)
 const d=s.duel||{};const dw=(d.win||0)-c.win,dl=(d.lose||0)-c.lose;if(dw>0||dl>0){c.win=d.win||0;c.lose=d.lose||0;add('hero','mel',3*(dw+dl)+5*dw);}
 if(ups.length){try{JV.toast('📈 숙련 오름 — '+ups.slice(0,4).join(' · ')+(ups.length>4?` 외 ${ups.length-4}`:''),3000);}catch(e){}ups=[];}}
// 7) 전투(해전·백병전 화면이 생기면 부름): 싸운 사람 모두, 이기면 2배
function battle(kind,win){const m=win?2:1;for(const [w,r] of crew()){if(kind==='naval'){if(r==='포수')add(w,'gun',8*m);if(w==='hero')add(w,'gun',5*m);if(r==='항해사')add(w,'nav',4*m);if(r==='갑판장')add(w,'rep',4*m);}
 else{add(w,'mel',4*m);if(r==='갑판장')add(w,'mel',4*m);if(w==='hero')add(w,'mel',2*m);}}
 if(ups.length){try{JV.toast('⚔ 전투 숙련 — '+ups.slice(0,4).join(' · ')+(ups.length>4?` 외 ${ups.length-4}`:''),3000);}catch(e){}ups=[];}}
setInterval(()=>{try{if(S())check();}catch(e){}},1000);
function prog(w,k){const v=skOf(w)[k]||0;return [Math.floor(v),1000];}
window.JVSK={check,prog,add,need,NM,DAILY,battle,lv};
})();
