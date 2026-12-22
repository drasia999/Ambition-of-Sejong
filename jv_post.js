// 「세종의 야망」 직책 배치 v0.1 — 배 옆모습 위 칸에 인물을 끌어 넣기 (★ 칸 자리·적성 숫자 확인 전)
(function(){
"use strict";
const A0='assets/';const J=()=>window.JV;const S=()=>J()&&J().S;
// 배마다 5칸 (배는 오른쪽을 봄: 이물=오른쪽, 고물=왼쪽). x,y = 그림 안 비율
const SLOTS=[['cap','선장','선장실',.22,.60,'nav'],['nav','항해사','키·조타',.08,.46,'nav'],['bos','갑판장','갑판',.56,.58,'rep'],['gun','포수','포갑판',.70,.80,'gun'],['sur','측량사','고물 갑판',.14,.34,'sur'],['obs','관측수','돛대 위 망루',.44,.12,'sur']];
// 기함에만 있는 보직 4칸
const FLAG=[['trd','기함 교역상','짐칸 장부','trd'],['dip','기함 외교관','손님방','dip'],['med','기함 선의','의무실','med'],['mil','기함 군사','작전실','mel']];
const LAY={"atakebune":{"r":1.547,"deck":0.603,"bot":0.963,"x0":0.004,"x1":0.858,"mx":0.578},"baochuan":{"r":1.823,"deck":0.567,"bot":0.98,"x0":0.022,"x1":0.916,"mx":0.563},"byeongseon":{"r":1.437,"deck":0.573,"bot":0.953,"x0":0.111,"x1":0.87,"mx":0.394},"dhow":{"r":1.457,"deck":0.683,"bot":0.993,"x0":0.025,"x1":0.973,"mx":0.336},"fluyt":{"r":1.287,"deck":0.62,"bot":0.993,"x0":0.023,"x1":0.972,"mx":0.443},"frigate":{"r":1.43,"deck":0.693,"bot":0.993,"x0":0.016,"x1":0.942,"mx":0.448},"fuchuan":{"r":1.517,"deck":0.483,"bot":0.987,"x0":0.112,"x1":0.895,"mx":0.549},"galleass":{"r":1.533,"deck":0.657,"bot":0.993,"x0":0.026,"x1":0.974,"mx":0.489},"geobukseon":{"r":1.527,"deck":0.54,"bot":0.95,"x0":0.116,"x1":0.989,"mx":0.633},"guangchuan":{"r":1.47,"deck":0.72,"bot":0.953,"x0":0.098,"x1":0.853,"mx":0.569},"hyeopseon":{"r":1.503,"deck":0.713,"bot":0.913,"x0":0.009,"x1":0.967,"mx":0.455},"indiaman":{"r":1.447,"deck":0.61,"bot":0.993,"x0":0.03,"x1":0.931,"mx":0.452},"jong":{"r":1.523,"deck":0.68,"bot":0.993,"x0":0.07,"x1":0.939,"mx":0.545},"jounseon":{"r":1.537,"deck":0.713,"bot":0.963,"x0":0.013,"x1":0.989,"mx":0.228},"kobaya":{"r":1.677,"deck":0.633,"bot":0.913,"x0":0.008,"x1":0.976,"mx":0.527},"korakora":{"r":1.753,"deck":0.69,"bot":0.98,"x0":0.055,"x1":0.966,"mx":0.422},"maengseon":{"r":1.507,"deck":0.777,"bot":0.99,"x0":0.018,"x1":0.98,"mx":0.285},"panokseon":{"r":1.503,"deck":0.53,"bot":0.943,"x0":0.111,"x1":0.885,"mx":0.282},"prau":{"r":1.553,"deck":0.73,"bot":0.99,"x0":0.026,"x1":0.957,"mx":0.605},"sambuk":{"r":1.517,"deck":0.663,"bot":0.993,"x0":0.013,"x1":0.969,"mx":0.4},"sekibune":{"r":1.55,"deck":0.703,"bot":0.963,"x0":0.006,"x1":0.966,"mx":0.576},"shachuan":{"r":2.083,"deck":0.74,"bot":0.963,"x0":0.085,"x1":0.918,"mx":0.869},"shipofline":{"r":1.43,"deck":0.707,"bot":0.993,"x0":0.023,"x1":0.911,"mx":0.462},"shuinsen":{"r":1.38,"deck":0.643,"bot":0.993,"x0":0.031,"x1":0.973,"mx":0.488},"cheolli":{"r":1.52,"deck":0.74,"bot":0.92,"x0":0.06,"x1":0.97,"mx":0.5},"yeoldu":{"r":1.583,"deck":0.497,"bot":0.988,"x0":0.123,"x1":0.991,"mx":0.629}};
const RN={};SLOTS.forEach(s=>RN[s[0]]=s[1]);FLAG.forEach(s=>RN[s[0]]=s[1]);
const ROLE2KEY={'선장':'cap','항해사':'nav','갑판장':'bos','포수':'gun','측량사':'sur','관측수':'obs','기함 교역상':'trd','기함 외교관':'dip','기함 선의':'med','기함 군사':'mil'};
function party(){const s=S();return [...new Set(['hero',...(s.party||[]).filter(m=>!m.fl&&!m.home&&window.JVCOMP&&JVCOMP.C[m.id]).map(m=>m.id)])];}
function nameOf(w){if(w==='hero'){const H=J().HEROES.find(h=>h.id===S().hero);return H?H.ko:'주인공';}const c=JVCOMP.C[w];return c?c.ko:w;}
function face(w){const c=w==='hero'?null:window.JVCOMP?.C?.[w];return c&&window.JVRC?.srcOf?.(c,w)||`${A0}portraits/jv_pt_${w==='hero'?S().hero:(c?.pt||w)}.webp`;}
function faceAttr(w){const c=w==='hero'?null:window.JVCOMP?.C?.[w];return window.JVRC?.portraitAttrs?.(c,w)||'';}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function skillPts(w,k){const s=S();if(w==='hero')return (s.skill||(window.JVCHAR&&JVCHAR.HSK[s.hero])||{})[k]||0;const c=(s.cskill||{})[w]||(window.JVTR?JVTR.compSkill(w):{});return c[k]||0;}
function skill(w,k){return Math.floor(skillPts(w,k)/10)+(window.JVITEM?(JVITEM.skB(w)[k]||0):0);} // 계산용 0~100
function skLv(w,k){const v=Math.floor(skillPts(w,k));return `Lv${Math.min(10,Math.floor(v/100))}`;}
// 첫 합류 때만 기본 직책을 제안한다. 선실로 보낸 사람을 다시 배정하지 않는다.
const heroCap=p=>p?.i===0&&p.k==='cap';
const HERO_CAP_NOTE='주인공은 항상 기함의 선장이에요.';
function norm(){const s=S();if(!s)return;const fl=s.fleet||[];if(!fl.length)return;const legacy=!!s.fpost||fl.some(f=>!!f.posts);fl.forEach(f=>{f.posts=f.posts||{};});s.fpost=s.fpost||{};
 const ppl=party(),available=new Set(ppl),seen=new Set();
 const displaced=fl[0].posts.cap,heroOldCap=fl.find((f,i)=>i>0&&f.posts.cap==='hero');
 for(const f of [...fl,...(Array.isArray(s.dock)?s.dock:[]),...(Array.isArray(s.fl)?s.fl:[]).flatMap(x=>Array.isArray(x.sh)?x.sh:[])]){
  for(const k of Object.keys(f.posts||{}))if(f.posts[k]==='hero'&&(f!==fl[0]||k!=='cap')){
   delete f.posts[k];if(f.postLocks?.[k]==='hero')delete f.postLocks[k];
  }
 }
 for(const k of Object.keys(s.fpost))if(s.fpost[k]==='hero')delete s.fpost[k];
 fl[0].posts.cap='hero';
 const clean=o=>{for(const k in o){const w=o[k];if(!available.has(w)||seen.has(w))delete o[k];else seen.add(w);}};
 fl.forEach(f=>clean(f.posts));clean(s.fpost);
 if(displaced&&displaced!=='hero'&&available.has(displaced)&&!seen.has(displaced)){
  const f=heroOldCap||fl.slice(1).find(f=>!f.posts.cap);
  if(f){f.posts.cap=displaced;seen.add(displaced);}
 }
 const known=new Set(Array.isArray(s.postKnown)?s.postKnown:legacy?['hero',...(s.party||[]).map(m=>m.id)]:[]);
 for(const w of ppl){if(!known.has(w)&&!seen.has(w)){
   const k=ROLE2KEY[w==='hero'?'선장':(JVCOMP.C[w]||{}).role];
   if(k&&RN[k].startsWith('기함')){if(!s.fpost[k])s.fpost[k]=w;}
   else if(k){const f=fl.find(f=>!f.posts[k]);if(f)f.posts[k]=w;}
  }
  known.add(w);
 }
 if(!Array.isArray(s.postKnown)||s.postKnown.length!==known.size)s.postKnown=[...known];
 // A lock belongs to its physical ship and the current holder. If the
 // person leaves/delegates or the post changes externally, invalidate it.
 const prune=(locks,posts,valid)=>{if(!locks)return;for(const k of Object.keys(locks))if(!valid.includes(k)||!posts[k]||locks[k]!==posts[k])delete locks[k];};
 fl.forEach(f=>prune(f.postLocks,f.posts,SLOTS.map(x=>x[0])));prune(s.fpostLocks,s.fpost,FLAG.map(x=>x[0]));
}
function locksOf(p,make=false){const s=S(),obj=p.i<0?s:s.fleet?.[p.i],key=p.i<0?'fpostLocks':'postLocks';if(!obj)return null;if(make&&!obj[key])obj[key]={};return obj[key]||null;}
function isLocked(p){if(heroCap(p))return true;const w=holder(p);return !!(w&&locksOf(p)?.[p.k]===w);}
function lockButton(i,k,w){if(heroCap({i,k}))return `<span class="pwlock on" data-pwlock-state="permanent" title="${HERO_CAP_NOTE}" aria-label="기함 선장 고정" style="pointer-events:none">🔒</span>`;const locked=isLocked({i,k});return w?`<button type="button" class="pwlock${locked?' on':''}" data-plock="${i}:${k}" data-pwlock-state="${locked?'closed':'open'}" aria-pressed="${locked}" aria-label="${RN[k]} ${locked?'잠금 해제':'잠금'}" title="${locked?'누르면 잠금 해제':'이 담당자를 자동 분배에서 고정'}">${locked?'🔒':'🔓'}</button>`:'';}
function toggleLock(i,k){if(heroCap({i,k})||blocked())return false;const p={i,k},who=holder(p);if(!who)return false;const l=locksOf(p,true);if(isLocked(p))delete l[k];else l[k]=who;J().autosave();return true;}
function checkLocked(w,to){const from=where(w);return from&&isLocked(from)&&(!to||from.i!==to.i||from.k!==to.k)?RN[from.k]+' 담당자를 옮기려면 먼저 잠금을 해제하세요.':to&&holder(to)!==w&&isLocked(to)?RN[to.k]+' 잠금을 먼저 해제하세요.':'';}

function where(w){const s=S();norm();const fl=s.fleet;for(let i=0;i<fl.length;i++)for(const k in fl[i].posts)if(fl[i].posts[k]===w)return {i,k};for(const k in s.fpost)if(s.fpost[k]===w)return {i:-1,k};return null;}
function roleOf(w){const pm0=w!=='hero'&&(S().party||[]).find(m=>m.id===w);if(pm0&&pm0.fl)return '🚩 '+pm0.fl;if(pm0&&pm0.home)return '🏠 대기소';const p=where(w);if(!p)return '선실';if(p.i<0)return RN[p.k];return (p.i===0?'':`${p.i+1}번 배 `)+RN[p.k];}
function baseRole(w){const p=where(w);if(!p)return '선실';return RN[p.k];}
function shipOf(w){const p=where(w);return p?p.i:null;}
// 끼우기: 자리 to={i,k} 또는 null(선실). 자리에 사람이 있으면 서로 바꿈
function put(w,to){const s=S();if(lockP(w)||!s.fleet?.length||w==='hero'||heroCap(to))return false;norm();const from=where(w);const get=p=>p?(p.i<0?s.fpost:s.fleet[p.i].posts)[p.k]:null;const set=(p,v)=>{const o=p.i<0?s.fpost:s.fleet[p.i].posts;if(v)o[p.k]=v;else delete o[p.k];};
 const other=to?get(to):null;if(other===w)return true;if(from)set(from,null);if(to)set(to,w);if(other&&from)set(from,other);
 try{J().autosave();}catch(e){}return true;}
// ---------- 화면 ----------
const css=`#postw{background:#14202c url(${A0}maps/jv_map_world_oldview.webp) center/cover;padding:0}
#postw::before{content:"";position:absolute;inset:0;background:#0b1520c0}
.pw{position:relative;display:flex;flex-direction:column;gap:6px;width:min(1080px,100%);height:100%;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));color:#2b2118}
.pwh{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.pwh h2{margin:0 8px 0 0;color:#fff4dc;font:900 22px "Nanum Myeongjo","Batang",serif;border:0;padding:0}.pwh .sp{flex:1}.pwh .btn{margin:0}
.pwtabs{display:flex;gap:4px;overflow-x:auto}.pwt{display:flex;align-items:center;gap:4px;border:2px solid #c9a86a;background:#efe4c8e0;border-radius:6px;padding:2px 8px 2px 2px;font:700 13px inherit;font-family:inherit;cursor:pointer;min-height:44px;white-space:nowrap}
.pwt img{height:38px;width:38px;object-fit:contain}.pwt.on{background:#1f3450;color:#fff;border-color:#f0d58a}
.pwmid{flex:1;display:flex;gap:8px;min-height:0}
.pwship{position:relative;flex:1;min-width:0;background:linear-gradient(#cfe0e8 0,#e8f0ee 62%,#5b86a0 62%,#3b6480 100%);border:3px solid #c9a86a;border-radius:8px;overflow:hidden}
.pwship{display:flex;align-items:center;justify-content:center;padding:26px 8px 4px;background:linear-gradient(#cfe0e8,#e8f0ee)}
.sbox::before{content:'';position:absolute;left:-60vw;right:-60vw;top:var(--wl,80%);bottom:-60vh;background:linear-gradient(#5b86a0,#3b6480);z-index:0}.sbox>*{z-index:1}.sbox .simg{z-index:1}
.sbox{position:relative;flex:none;container-type:inline-size}.sbox .simg{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.sbox .simg.stop{transform:rotate(90deg) scale(.95)}
.pwship .snm{position:absolute;left:8px;top:6px;background:#14202cd0;color:#fff4dc;padding:2px 8px;border-radius:5px;font-size:13px}
.pslot{position:absolute;transform:translate(-50%,-50%);width:clamp(54px,14cqw,78px);min-height:0;z-index:2;border:2px dashed #1f3450;border-radius:8px;background:#efe4c8d8;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-size:11px;line-height:1.15;cursor:pointer;box-shadow:0 2px 8px #0006;padding:2px}
.pslot b{font-size:12px}@container (max-width:560px){.pslot small{display:none}.pslot img{width:34px!important;height:34px!important}.pslot{font-size:10px}}.pslot.full{border-style:solid;background:#fff6e0f0}.pslot img{width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:center 15%;border:2px solid #1f3450}
.pslot .obsic{width:34px;height:34px;opacity:.85;border-radius:50%}.pslot.hot,.pfl.hot,.pool.hot{outline:3px solid #f0b030;outline-offset:1px}.pslot.sel{outline:3px solid #3c8c3c}
.pwside{width:min(300px,34%);display:flex;flex-direction:column;gap:6px;min-height:0}
.pflag{background:#efe4c8e8;border:2px solid #c9a86a;border-radius:8px;padding:4px}.pflag>b{font-size:13px}
.pfgrid{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:3px}
.pfl{position:relative;border:2px dashed #1f3450;border-radius:6px;min-height:56px;display:flex;align-items:center;gap:4px;padding:2px 4px;font-size:11px;line-height:1.15;background:#fff8}.pfl.full{border-style:solid;background:#fff6e0}
.pfl img{width:40px;height:40px;border-radius:50%;object-fit:cover;object-position:center 15%;border:2px solid #1f3450;flex:none}
.pool{flex:1;min-height:70px;overflow:auto;background:#efe4c8e8;border:2px solid #c9a86a;border-radius:8px;padding:4px}.pool>b{font-size:13px}
.pchips{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}
.pch{display:flex;flex-direction:column;align-items:center;width:62px;font-size:11px;line-height:1.1;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
.pch img{width:48px;height:48px;border-radius:50%;object-fit:cover;object-position:center 15%;border:2px solid #6a5a44}
.pch.sel img{border-color:#3c8c3c;box-shadow:0 0 0 3px #3c8c3c80}
.pslot .pch,.pfl .pch{cursor:grab}
#pghost{position:fixed;z-index:200;pointer-events:none;transform:translate(-50%,-50%) scale(1.1);opacity:.9}
.pwnote{color:#fff4dcd0;font-size:12px}
.pwrole:focus-visible,.pch:focus-visible{outline:3px solid #9b2d20;outline-offset:2px}
.pwh{justify-content:flex-start}.pwh .pwtabs{min-width:0;max-width:100%}
.pwmodal{position:absolute;inset:0;z-index:5;background:#0b1520bb;display:grid;place-items:center;padding:10px}
.pwbox{width:min(620px,100%);max-height:100%;min-height:0;display:flex;flex-direction:column;background:#fff4dc;color:#2b2118;border:2px solid #c9a86a;border-radius:9px;box-shadow:0 8px 30px #000a;padding:10px;gap:6px}
.pwbox h3,.pwbox p{margin:0}.pwbox h3{font-size:18px}.pwbox p,.pwbox small{font-size:13px}
.pwscroll{overflow:auto;min-height:0;border-block:1px solid #d2b884}.pwscroll table{width:100%;border-collapse:collapse;font-size:13px}.pwscroll th,.pwscroll td{text-align:left;padding:4px 6px;border-bottom:1px solid #e3d2ad;white-space:normal}
.pwscroll th{background:#ecddba}.pwscroll .shipline th{color:#472f16}.pwscroll .was{color:#5d5144}
.pwfoot{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:4px}.pwfoot .btn,.pwscroll .btn{margin:0}.pwfoot label{margin-right:auto}.pwfoot select{font:inherit;min-height:34px}
.pwbox td:last-child .btn{white-space:nowrap}
.pwship.list{display:flex;align-items:stretch;justify-content:flex-start;flex-direction:column;padding:8px;overflow:auto;gap:5px;background:#efe4c8e8}.pwship.list>.snm{position:static;align-self:flex-start}.pwslotrow{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;padding:5px 7px;border-radius:5px;border:1px solid #a38a58;background:#fff8e8;color:#2b2118;text-align:left;font:inherit;font-size:13px;cursor:pointer}.pwslotrow strong{font-weight:700}.pwslotrow small{color:#5d4d34}.pwslotrow .pwchipline{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline}
@media(max-width:680px){.pwh .pwtabs{order:2;flex:1 0 100%}.pwbox{padding:6px}.pwbox h3{font-size:16px}}
@media(max-width:560px) and (orientation:portrait){.pwmid{flex-direction:column;overflow:auto}.pwship{flex:none;min-height:220px}.pwside{width:auto}.pool{max-height:180px}}
@media(max-height:420px){.pslot{width:62px;min-height:62px}.pslot img{width:36px;height:36px}.pfl{min-height:44px}.pfl img{width:32px;height:32px}.pwh h2{font-size:18px}.pwt{min-height:40px}.pwt img{height:32px;width:32px}.pch{width:52px}.pch img{width:38px;height:38px}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const pvstyle=document.createElement('style');pvstyle.textContent=`/* Auto assignment is an illustrated fleet inspection, not a document table. */
#postw .pwlock{position:absolute;right:-8px;top:-8px;z-index:5;width:31px;height:31px;min-width:31px;min-height:31px;margin:0;padding:1px;display:grid;place-items:center;font:16px/1 sans-serif;border:1px solid #a18048;border-radius:50%;background:#f5e9cf;color:#403320;cursor:pointer;box-shadow:0 1px 4px #1f140a66;touch-action:manipulation}
#postw .pwlock.on{background:#2d4654;border-color:#d5b266;color:#fff1cf;box-shadow:0 0 3px 2px #a5803c}
#postw .pfl .pwlock{top:0;right:0;width:26px;height:26px;min-width:26px;min-height:26px}
#postw .pwslotrow{position:relative;padding-right:38px}
#postw .pwslotrow .pwlock{top:50%;right:4px;transform:translateY(-50%)}
#postw .pwlock:focus-visible{outline:2px solid #1b5aac;outline-offset:2px}
#postw .pw-preview-box{width:min(1170px,100%);height:min(94dvh,100%);max-height:100%;padding:clamp(8px,1.4vw,17px);background:#f2dfb7 url('assets/ui/jv_ui_panel.webp') center/100% 100%;border:2px solid #9a733a}
#postw .pw-preview-box h3{font:800 clamp(18px,2vw,24px)/1.2 'Harbor Ledger Serif','Batang',serif;color:#4c301b}
#postw .pw-preview-mode{display:flex;gap:4px;flex-wrap:wrap}
#postw .pw-preview-mode .btn{margin:0;min-height:32px}
#postw .pw-preview-scroll{flex:1;overflow:auto;overscroll-behavior:contain;min-width:0;padding:3px;scrollbar-width:thin;scrollbar-color:#ad8b55 #e9d6ac}
#postw .pw-preview-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(295px,100%),1fr));gap:8px;align-items:start}
#postw .pw-preview-grid[data-scope="one"]{grid-template-columns:minmax(0,540px);justify-content:center}
#postw .pw-preview-ship{min-width:0;overflow:hidden;border:1px solid #8c6843;border-radius:7px;background:#eaddba;box-shadow:0 1px 4px #452c1d44}
#postw .pw-preview-ship>header{display:flex;align-items:center;justify-content:space-between;gap:4px;background:#f6ead1;padding:5px 8px;border-bottom:1px solid #a78a54;font:800 14px/1.25 'Harbor Ledger Serif','Batang',serif}
#postw .pw-preview-ship>header small{white-space:nowrap;color:#6e512f;font:700 11px/1.2 system-ui,sans-serif}
#postw .pw-preview-water{position:relative;isolation:isolate;aspect-ratio:1.82;min-height:188px;background:#a5bdc0 url('assets/ui/jv_ui_shipyard_harbor.webp') center center/cover no-repeat;overflow:hidden}
#postw .pw-preview-hull{position:absolute;inset:3% 5% 7%;width:90%;height:90%;object-fit:contain;pointer-events:none;filter:drop-shadow(1px 3px 2px #10222660)}
#postw .pw-preview-hull.pw-fallback-hull{transform:rotate(90deg) scale(.76)}
#postw .pw-preview-pin{box-sizing:border-box;min-width:0;display:flex;flex-direction:column;align-items:center;gap:0;margin:0;padding:2px;border:1px solid #8b6e46;border-radius:5px;background:#fff0ccec;color:#2c2115;line-height:1.1;font:11px/1.1 system-ui,sans-serif;min-height:0;width:clamp(43px,18%,59px);height:auto;text-align:center;box-shadow:0 1px 4px #2b1b1260;cursor:pointer;touch-action:pan-y}
#postw .pw-preview-water>.pw-preview-pin{position:absolute;left:var(--px);top:var(--py);transform:translate(-50%,-50%);z-index:2}
#postw .pw-preview-pin img{display:block;width:29px;height:31px;object-fit:contain;object-position:center;background:#d9c4a1;border-radius:2px;border:0}
#postw .pw-preview-pin b{display:block;font-size:10px;line-height:1.15;overflow-wrap:anywhere;width:100%}
#postw .pw-preview-pin .pw-preview-role{font-size:10px;color:#6e4c29;font-weight:700;white-space:nowrap}
#postw .pw-preview-pin small{display:none}
#postw .pw-preview-pin.changed{border:1px solid #2f7839;box-shadow:0 0 0 1px #64af7280,0 1px 3px #1c291b70;background:#f2f6da}
#postw .pw-preview-pin.locked{border:2px solid #be8b38;background:#fff2bd}
#postw .pw-preview-pin.vacant{opacity:.8;cursor:default;background:#f2e3c7c7;color:#63563d}
#postw .pw-preview-pin.released{opacity:1;border:1px dashed #9a6d39;background:#f5e4c5eb;color:#644b32;box-shadow:0 1px 3px #452b1238;cursor:default}
#postw .pw-preview-pin.released .pw-preview-empty{font-size:11px;font-weight:800;line-height:1.2;color:#8a572a;margin:2px 0}
#postw .pw-preview-empty{font-size:16px;color:#906f3e;margin:3px}
#postw .pw-preview-pin:focus-visible{outline:2px solid #1a5fa8;outline-offset:2px}
#postw .pw-preview-flag{grid-column:1/-1;padding:3px 6px 6px;background:#eddbb5;border:1px solid #a18048;border-radius:6px}
#postw .pw-preview-flag>b{font-size:11px;color:#6e4c29}
#postw .pw-preview-flag>div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#postw .pw-preview-flag .pw-preview-pin{width:100%;min-height:48px}
@media(min-width:1000px){#postw .pw-preview-grid[data-scope=all]:has(>.pw-preview-ship:nth-child(5)){grid-template-columns:repeat(6,minmax(0,1fr))}#postw .pw-preview-grid[data-scope=all]:has(>.pw-preview-ship:nth-child(5))>.pw-preview-ship{grid-column:span 2}#postw .pw-preview-grid[data-scope=all]:has(>.pw-preview-ship:nth-child(5))>.pw-preview-ship:nth-child(4){grid-column:2/span 2}#postw .pw-preview-grid[data-scope=all]:has(>.pw-preview-ship:nth-child(5))>.pw-preview-ship:nth-child(5){grid-column:4/span 2}}
#postw .pw-preview-box .pwfoot{flex:none;gap:5px}
.pw-profile-overlay{position:fixed;inset:0;margin:auto;border:0;background:none;padding:0;width:min(620px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow:hidden;color:#30241a}
.pw-profile-overlay::backdrop{background:#0a1722bd}
.pw-profile-overlay .pw-profile-card{max-height:calc(100dvh - 20px)}
.pw-person-link{font:inherit;color:inherit;border:0;border-radius:4px;padding:3px;background:none;cursor:pointer;text-decoration:underline;text-decoration-color:#8e6239;text-underline-offset:.14em}
.pw-person-link:focus-visible,.pch[data-pinfo]:focus-visible{outline:2px solid #1a5fa8;outline-offset:2px}
.pw-person-link img{vertical-align:middle}
.pfl>.pch{display:flex;width:auto;flex:none}
#postw .pw-swap{position:absolute;bottom:-7px;left:-7px;z-index:5;display:grid;place-items:center;min-width:28px;min-height:28px;padding:0;border:1px solid #a18048;border-radius:50%;background:#f5e9cf;color:#403320;cursor:pointer;font:800 15px/1 sans-serif;box-shadow:0 1px 4px #1f140a66}
#postw .pw-swap:focus-visible{outline:2px solid #1a5fa8}
#postw .pw-preview-pin.released:is(button){cursor:pointer}
.pw-profile-card{display:flex;flex-direction:column;width:min(620px,100%);max-height:100%;min-height:0;border:2px solid #9b733d;border-radius:8px;background:#f3e0bc url('assets/ui/jv_ui_panel.webp') center/100% 100%;color:#30241a;padding:10px;box-shadow:0 5px 22px #0b0907ac;box-sizing:border-box}
.pw-profile-card>header{display:flex;align-items:center;gap:4px;flex:none;margin-bottom:5px}
.pw-profile-card>header>b{flex:1;text-align:center;font:800 18px/1.2 'Harbor Ledger Serif','Batang',serif}
.pw-profile-card>header .btn{margin:0;min-height:38px;min-width:38px}
.pw-profile-body{overflow:auto;min-height:0;touch-action:pan-y;overscroll-behavior:contain;padding:3px 6px}
.pw-profile-top{display:grid;grid-template-columns:minmax(70px,33%) minmax(0,1fr);gap:10px;align-items:center}
.pw-profile-top h3{font-size:20px;margin:0 0 4px}.pw-profile-top p{font-size:13px;margin:4px 0}
.pw-profile-portrait{background:transparent url('assets/ui/shop-grid/slot.webp') center/100% 100% no-repeat;padding:8px;aspect-ratio:3/4;max-height:165px;max-width:150px}
.pw-profile-portrait img{display:block;width:100%;height:100%;object-fit:contain;object-position:center}
.pw-profile-group{margin:9px 0 5px;border-top:1px solid #b5915c;padding-top:4px}
.pw-profile-group h4{font:800 15px 'Harbor Ledger Serif','Batang',serif;color:#674728;margin:4px 0}
.pw-profile-group p{font-size:13px;margin:3px 0}
.pw-profile-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 10px}
.pw-profile-stats>div{display:flex;justify-content:space-between;gap:4px;border-bottom:1px dashed #c4a67777;font-size:13px}
@media(max-width:700px) and (orientation:portrait){#postw .pw-preview-grid{grid-template-columns:1fr}#postw .pw-preview-water{min-height:190px}#postw .pw-preview-box{height:100%}#postw .pw-preview-pin{width:55px}}
@media(max-height:450px){#postw .pw-preview-box{gap:4px;padding:5px}#postw .pw-preview-box h3{font-size:17px}#postw .pw-preview-box p{font-size:12px}#postw .pw-preview-mode .btn{min-height:30px}#postw .pw-preview-box .pwfoot .btn{min-height:34px;padding:3px 7px}.pw-profile-card{padding:6px}}
`;document.head.appendChild(pvstyle);
const scr=document.createElement('div');scr.id='postw';scr.className='scr';document.body.appendChild(scr);
let cur=0,back=null,backTarget='',sel=null,modal=null,directPreview=false,returnFocus=null,candSort='score',listMode=false;
function chip(w,i,k,photoOnly=false){const assigned=k!=null,n=esc(nameOf(w));return `<div class="pch" data-pw="${esc(w)}" ${assigned?`data-pinfo="${i}:${k}" title="${n} 인물 정보"`:''} role="button" tabindex="0" aria-label="${n}${assigned?' 인물 정보':''}"><img draggable="false" class="${window.JVCOMP&&JVCOMP.grade?'g'+JVCOMP.grade(w):''}" src="${face(w)}" ${faceAttr(w)} onerror="this.style.visibility='hidden'">${photoOnly?'':`<span>${n}</span>`}</div>`;}
function pos(id,k){const v=LAY[id]||{r:1.5,deck:.6,bot:.95,x0:.05,x1:.95,mx:.5};const W=v.x1-v.x0,dk=v.deck,hb=v.bot-v.deck;
 return {cap:[v.x0+W*.22,dk-.05],nav:[v.x0+W*.06,dk+hb*.5],bos:[v.x0+W*.52,dk-.03],gun:[v.x0+W*.74,dk+hb*.42],sur:[v.x0+W*.07,Math.max(.14,dk-.24)],obs:[v.mx,.1]}[k];}
function slotHTML(i,s){const fl=S().fleet[i];const [px,py]=pos(fl.id,s[0]);const w=fl.posts[s[0]];const sk=window.JVSK?JVSK.NM[s[5]]:'';
 return `<div class="pslot pwrole${w?' full':''}" data-ps="${i}:${s[0]}" role="button" tabindex="0" aria-label="${s[1]} · ${w?nameOf(w):'비어 있음'}" style="left:${(px*100).toFixed(1)}%;top:${(py*100).toFixed(1)}%">${w?chip(w,i,s[0])+`<small>${s[1]} · ${sk} ${skLv(w,s[5])}</small>`:`${s[0]==='obs'?`<img class="obsic" src="${A0}fog/obs_icon.webp" alt="">`:''}<b>${s[1]}</b><small>${s[2]}<br>비어 있음</small>`}${w&&!heroCap({i,k:s[0]})?`<button type="button" class="pw-swap" data-pswap title="${s[1]} 바꾸기" aria-label="${s[1]} 바꾸기">↔</button>`:''}${lockButton(i,s[0],w)}</div>`;}
function slotListHTML(i){
 const f=S().fleet[i];return SLOTS.map(([k,n])=>{
  const w=f.posts[k];
  return `<div class="pwslotrow pwrole" data-ps="${i}:${k}" role="button" tabindex="0"><span class="pwchipline"><strong>${n}</strong><small>${relTxt(k)}</small></span><span>${w?`<button type="button" class="pw-person-link" data-pinfo="${i}:${k}" aria-label="${esc(nameOf(w))} 인물 정보">${esc(nameOf(w))}</button>`:'비어 있음'}${sigHint(w,k)}</span>${lockButton(i,k,w)}</div>`;
 }).join('');
}
function flagHTML(){const fp=S().fpost;return FLAG.map(f=>{const w=fp[f[0]],k=f[0],sk=window.JVSK?JVSK.NM[f[3]]:'';return `<div class="pfl pwrole${w?' full':''}" data-ps="-1:${k}" role="button" tabindex="0" aria-label="${f[1]} · ${w?esc(nameOf(w)):'비어 있음'}">${w?`${chip(w,-1,k,true)}<span><b>${f[1].replace('기함 ','')}</b><br><button type="button" class="pw-person-link" data-pinfo="-1:${k}" aria-label="${esc(nameOf(w))} 인물 정보">${esc(nameOf(w))}</button><br>${sk} ${skLv(w,f[3])}</span>`:`<span><b>${f[1].replace('기함 ','')}</b><br><small>${f[2]} · 비어 있음 (효과 50%)</small></span>`}${lockButton(-1,k,w)}</div>`;}).join('');}
function draw(){const s=S();norm();if(cur>=s.fleet.length||cur<0)cur=0;const f=s.fleet[cur];const sh=J().SHIP[f.id];
 const cabin=party().filter(w=>!where(w));
 scr.innerHTML=`<div class="pw"><div class="pwh"><h2>⚓ 직책 배치</h2><div class="pwtabs">${s.fleet.map((x,i)=>`<button class="pwt${i===cur?' on':''}" data-pt="${i}"><img src="${A0}ships/jv_ship_${x.id}_top.webp" onerror="this.style.display='none'">${i===0?'⚑ 기함':(i+1)+'번 배'}<small>&nbsp;${J().SHIP[x.id].ko}</small></button>`).join('')}</div><span class="sp"></span><button class="btn sm" data-pauto="1">전체 자동 분배</button><button class="btn sm" data-pauto-one="1">이 배만 자동 분배</button><button class="btn sm" data-plist aria-pressed="${listMode}">${listMode?'배 그림':'직책 목록'}</button><button class="btn main sm" data-pback="1">닫기</button></div>
 <div class="pwmid"><div class="pwship${listMode?' list':''}"><span class="snm">${cur===0?'⚑ 기함 ':''}${sh.ko} · 직책 ${SLOTS.length}칸${cur===0&&window.sightInfo&&J().S&&J().S.fog?` · 👁 보는 거리 기본의 ${(sightInfo().r/FOG.base).toFixed(1)}배`:''}</span>${listMode?slotListHTML(cur):`<div class="sbox" style="aspect-ratio:${(LAY[sh.id]||{r:1.5}).r};--wl:${(()=>{const L=LAY[sh.id]||{deck:.6,bot:.95};return Math.round((L.deck+(L.bot-L.deck)*.55)*100)})()}%"><img class="simg" draggable="false" src="${A0}ships/jv_ship_${sh.id}_side.webp" onerror="this.src='${A0}ships/jv_ship_${sh.id}_top.webp';this.classList.add('stop')">${SLOTS.map(x=>slotHTML(cur,x)).join('')}</div>`}</div>
 <div class="pwside">${cur===0?`<div class="pflag"><b>⚑ 기함 보직</b> <small>함대 전체에 효과</small><div class="pfgrid">${flagHTML()}</div></div>`:`<div class="pflag"><b>⚑ 기함 보직</b><br><small>교역상·외교관·선의·군사는 기함(첫 배)에서만 정해요. 위에서 「⚑ 기함」을 누르세요.</small></div>`}
 <div class="pool" data-ps="pool"><b>🛏 선실 (맡은 일 없음) ${cabin.length}명</b><div class="pchips">${cabin.map(chip).join('')||'<small>모두 일하고 있어요</small>'}</div></div>
 <div class="pwnote">초상화나 이름을 누르면 인물 정보, 직책 칸을 누르면 교체할 후보를 볼 수 있어요. 사람을 끌어 옮기거나 선실로 보낼 수도 있어요. 🔒 잠근 담당자는 자동 분배와 수동 교체에서 그대로 유지해요.</div></div></div></div>`;
fitBox();requestAnimationFrame(fitBox);setTimeout(fitBox,60);const im=scr.querySelector('.simg');if(im)im.addEventListener('load',fitBox);}
function fitBox(){const w=scr.querySelector('.pwship'),b=scr.querySelector('.sbox');if(!w||!b)return;const r=parseFloat(b.style.aspectRatio)||1.5;const W=w.clientWidth-16,H=w.clientHeight-30;let bw=Math.min(W,H*r);b.style.width=bw+'px';b.style.height=(bw/r)+'px';}
addEventListener('resize',()=>{if(scr.classList.contains('on'))fitBox();});
function targetAt(x,y){const el=document.elementFromPoint(x,y);if(!el)return null;const t=el.closest('[data-ps]');return t?t.dataset.ps:null;}
function drop(w,ps){if(!ps)return;if(ps==='pool')release(w);else{const [i,k]=ps.split(':');if(assign(w,+i,k)&&k==='obs')try{J().sfx('fog_obs',.8);}catch(e){}}
 sel=null;try{J().sfx('ui_click',.6);}catch(e){}draw();}
// 끌기 (마우스·터치 공통)
let drag=null,dragClickUntil=0;scr.addEventListener('dragstart',e=>e.preventDefault());
scr.addEventListener('pointerdown',e=>{const c=e.target.closest('.pch');if(modal||!c||c.dataset.pw==='hero'||!e.isPrimary||e.button!==0)return;drag={w:c.dataset.pw,x:e.clientX,y:e.clientY,on:false,g:null};e.preventDefault();});
window.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){drag.on=true;const g=document.createElement('div');g.id='pghost';g.innerHTML=chip(drag.w);document.body.appendChild(g);drag.g=g;}
 if(drag.on){drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';scr.querySelectorAll('.hot').forEach(x=>x.classList.remove('hot'));const ps=targetAt(e.clientX,e.clientY);if(ps){const t=scr.querySelector(`[data-ps="${ps}"]`);if(t)t.classList.add('hot');}e.preventDefault();}},{passive:false});
window.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(d.g)d.g.remove();scr.querySelectorAll('.hot').forEach(x=>x.classList.remove('hot'));if(d.on){dragClickUntil=performance.now()+250;const ps=targetAt(e.clientX,e.clientY);drop(d.w,ps);sel=null;}
});
window.addEventListener('pointercancel',()=>{if(drag?.g)drag.g.remove();drag=null;scr.querySelectorAll('.hot').forEach(x=>x.classList.remove('hot'));});
function selectChip(w){if(w==='hero')return;sel=sel===w?null:w;scr.querySelectorAll('.pch').forEach(x=>x.classList.toggle('sel',x.dataset.pw===sel));}
function leave(){
 const done=back,target=backTarget;
 back=null;backTarget='';closeModal(false);scr.classList.remove('on');
 if(done)done();
 if(target)document.querySelector('#panel.on '+target)?.focus({preventScroll:true});
}
function slotClick(el){const ps=el.dataset.ps;if(sel){drop(sel,ps);return;}if(ps==='pool')return;const [i,k]=ps.split(':');if(heroCap({i:+i,k})){J().toast('🔒 '+HERO_CAP_NOTE);return;}showCandidates(+i,k,el);}
scr.addEventListener('click',e=>{const t=e.target;
 if(modal){
  const mode=t.closest('[data-pmode],[data-pbasis]');if(mode){const {scope,reshuffle,basis}=modal;showAuto(returnFocus,'',scope,mode.dataset.pbasis?true:mode.dataset.pmode==='reorder',mode.dataset.pbasis||basis);return;}
  const p=t.closest('[data-pperson],[data-pcurrent]');if(p){openProfile(p.dataset.pperson??p.dataset.pcurrent,p,p.hasAttribute('data-pcurrent'));return;}
  if(t.closest('[data-pcancel]')||t===modal.el){if(directPreview)leave();else closeModal();return;}
  if(t.closest('[data-pconfirm]')){confirmAuto(t.closest('[data-pconfirm]').dataset.pconfirm==='stay');return;}
  const cand=t.closest('[data-pchoose]');if(cand&&modal.job){const {i,k}=modal.job;if(assign(cand.dataset.pchoose,i,k)){closeModal(false);draw();scr.querySelector(`[data-ps="${i}:${k}"]`)?.focus();}return;}
  const rm=t.closest('[data-prelease]');if(rm&&modal.job){const {i,k}=modal.job;if(release(rm.dataset.prelease)){closeModal(false);draw();scr.querySelector(`[data-ps="${i}:${k}"]`)?.focus();}return;}
  return;
 }
 const lk=t.closest('[data-plock]');if(lk){const [i,k]=lk.dataset.plock.split(':');if(toggleLock(+i,k)){draw();scr.querySelector('[data-plock="'+lk.dataset.plock+'"]')?.focus({preventScroll:true});}return;}
 if(t.closest('[data-pback]')){leave();return;}
 const tb=t.closest('[data-pt]');if(tb){cur=+tb.dataset.pt;sel=null;draw();tb.isConnected||scr.querySelector(`[data-pt="${cur}"]`)?.focus();return;}
 const au=t.closest('[data-pauto],[data-pauto-one]');if(au){showAuto(au,'',au.hasAttribute('data-pauto-one')?cur:null,false);return;}
 if(t.closest('[data-plist]')){listMode=!listMode;sel=null;draw();scr.querySelector('[data-plist]')?.focus();return;}
 const swap=t.closest('[data-pswap]');if(swap){if(performance.now()>=dragClickUntil)slotClick(swap.closest('[data-ps]'));return;}
 const person=t.closest('[data-pinfo]'),ch=t.closest('.pch');
 if((person||ch)&&performance.now()<dragClickUntil)return;
 if(person){openProfile(person.dataset.pinfo,person,true);return;}
 if(ch){selectChip(ch.dataset.pw);return;}const ps=t.closest('[data-ps]');if(ps)slotClick(ps);
});
scr.addEventListener('change',e=>{if(e.target.matches('[data-psort]')&&modal?.job){candSort=e.target.value;const {i,k}=modal.job;showCandidates(i,k,returnFocus,true);}});
scr.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(modal){
  if(e.key==='Escape'){e.preventDefault();if(directPreview)leave();else closeModal();}
  if(e.key==='Tab'){const fs=[...modal.el.querySelectorAll('button:not(:disabled),select,summary')];if(!fs.length)return;const first=fs[0],last=fs.at(-1);if((e.shiftKey&&document.activeElement===first)||(!e.shiftKey&&document.activeElement===last)){e.preventDefault();(e.shiftKey?last:first).focus();}}
  return;
 }
 if(e.key!=='Enter'&&e.key!==' '||e.target.closest('[data-plock]'))return;const ch=e.target.closest('.pch');const slot=e.target.closest('.pwrole');
 if(e.target.tagName==='BUTTON')return;
 if(ch||(slot&&slot.tagName!=='BUTTON')){e.preventDefault();if(ch?.dataset.pinfo)openProfile(ch.dataset.pinfo,ch,true);else if(ch)selectChip(ch.dataset.pw);else slotClick(slot);}
});
// 자동: 기존 배치를 보존하고, 앞선 배의 빈 자리부터 채운다.
// 직책 점수 = (주 능력치 + 주 숙련)/2 × 발휘율 (systems v0.8) — 자동 배치는 이 점수로
const MS={cap:0,nav:2,bos:1,gun:2,sur:2,trd:3,dip:3,med:2,mil:2},MSK={cap:'nav',nav:'nav',bos:'mel',gun:'gun',sur:'sur',trd:'trd',dip:'dip',med:'med',mil:'mel'};
function hr(a){if(a>=100)return 1.2;if(a>=96)return 1.15;if(a>=91)return 1.1;if(a>=86)return 1.05;if(a>=80)return 1;return 1-.05*(Math.floor((79-a)/10)+1);}
const EYEV={eye1:60,eye2:80,eye3:100};function eyeV(w){let v=0;try{for(const x of JVTR.list(w))if(!x[2]&&EYEV[x[0]]>v)v=EYEV[x[0]];}catch(e){}return v;}
function pscore(w,k){if(k==='obs'){const v=eyeV(w);return v?v+10:5;}const st=window.JVSTAT?JVSTAT.st(w):[60,60,60,60,60];const c=window.JVCOMP&&JVCOMP.C[w];const pm=(S().party||[]).find(m=>m.id===w);const a=w==='hero'?100:(pm&&pm.aff!=null?pm.aff:((c&&c.aff)||60));return (st[MS[k]]+skill(w,MSK[k]))/2*hr(a);}
// 직책 우선순위로 채울 칸을 먼저 고른 뒤, 해당 칸 전체 점수를 최대로 만드는 배정을 찾는다.
// 직사각형 최소비용 매칭. 같은 점수의 후보는 원래 일행 목록 순서로 비교한다.
function match(scores){
 const n=scores.length,m=scores[0]?.length||0;
 const u=Array(n+1).fill(0),v=Array(m+1).fill(0),p=Array(m+1).fill(0),way=Array(m+1).fill(0);
 for(let i=1;i<=n;i++){
  p[0]=i;let j0=0;const min=Array(m+1).fill(Infinity),seen=Array(m+1).fill(false);
  do {
   seen[j0]=true;const k=p[j0];let delta=Infinity,j1=0;
   for(let j=1;j<=m;j++)if(!seen[j]){
    const cost=-scores[k-1][j-1]-u[k]-v[j];
    if(cost<min[j]){min[j]=cost;way[j]=j0;}
    if(min[j]<delta){delta=min[j];j1=j;}
   }
   for(let j=0;j<=m;j++)if(seen[j]){u[p[j]]+=delta;v[j]-=delta;}else min[j]-=delta;
   j0=j1;
  }while(p[j0]);
  do {const j1=way[j0];p[j0]=p[j1];j0=j1;}while(j0);
 }
 const out=[];
 for(let j=1;j<=m;j++)if(p[j])out[p[j]-1]=j-1;
 return out;
}
function planAuto(scope=null,reshuffle=false,basis='stats'){
 norm();const s=S(),fl=s.fleet||[],ppl=party(),jobs=[];
 fl.forEach((f,i)=>{
  for(const [k,n] of SLOTS)jobs.push({i,k,n,ship:f.k||f.id,was:f.posts?.[k]||null});
  if(i===0)for(const [k,n] of FLAG)jobs.push({i:-1,k,n,ship:f.k||f.id,was:s.fpost?.[k]||null});
 });
 for(const j of jobs){j.locked=isLocked(j);j.selected=scope==null||j.i===scope||(scope===0&&j.i===-1);}
 const targets=jobs.filter(j=>j.selected&&!j.locked&&(reshuffle||!j.was));
 const targetSet=new Set(targets);
 const used=new Set(jobs.filter(j=>!targetSet.has(j)).map(j=>j.was).filter(Boolean)),free=ppl.filter(w=>!used.has(w));
 if(reshuffle)for(const j of targets)j.next=null;
 const vacant=targets.slice(0,free.length);
 const scores=vacant.map(j=>free.map(w=>Math.round(pscore(w,j.k)*10000)));
 if(basis==='signature'){
  const max=Math.max(1,...scores.flat().map(Math.abs)),bonus=2*max*vacant.length+1;
  vacant.forEach((j,i)=>free.forEach((w,k)=>{
   if(window.JVSIG?.matching?.(w,j.k)?.length)scores[i][k]+=bonus;
  }));
 }
 match(scores).forEach((c,r)=>vacant[r].next=free[c]);
 return jobs;
}
const planned=j=>Object.hasOwn(j,'next')?j.next:j.was;
const planChanges=plan=>plan.filter(j=>Object.hasOwn(j,'next')&&j.next!==j.was);
function blocked(w){const lk=w?lockP(w):combatLock();if(lk){J().toast('🔒 '+lk,2600);return true;}return false;}
function closeModal(focus=true){modal?.el.remove();modal=null;scr.querySelector('.pw')?.removeAttribute('inert');if(focus&&returnFocus?.isConnected)returnFocus.focus();returnFocus=null;}
function mountModal(h,extra,focus){
 closeModal(false);returnFocus=focus||null;const el=document.createElement('div');el.className='pwmodal';el.innerHTML=`<div class="pwbox" role="dialog" aria-modal="true" aria-labelledby="pwtitle">${h}</div>`;
 scr.querySelector('.pw')?.setAttribute('inert','');scr.appendChild(el);modal={el,...extra};
 const cancel=el.querySelector('[data-pcancel],[data-pconfirm]');cancel?.focus();
 queueMicrotask(()=>{if(modal?.el===el&&!el.contains(document.activeElement))cancel?.focus();});
}
function previewPin(j,coords=false){
 const w=planned(j),changed=j.was!==w,tag=j.locked?'🔒 고정':changed?'새 배정':'유지',loc=coords?({cap:[35,70],nav:[13,62],bos:[65,48],gun:[85,75],sur:[14,23],obs:[50,19]})[j.k]:null;
 const style=loc?`style="--px:${loc[0]}%;--py:${loc[1]}%"`:'';
 const key=j.i+':'+j.k;
 if(j.was&&!w)return `<button type="button" class="pw-preview-pin vacant released" ${style} data-pperson="${key}" title="${esc(j.n)} · ${esc(nameOf(j.was))} · 해제 예정" aria-label="${esc(j.n)} ${esc(nameOf(j.was))} 해제 예정"><span class="pw-preview-empty">해제 예정</span><span class="pw-preview-role">${j.n.replace('기함 ','')}</span><b>${esc(nameOf(j.was))}</b></button>`;
 return w?`<button class="pw-preview-pin${changed?' changed':''}${j.locked?' locked':''}" data-pperson="${key}" ${style} title="${esc(j.n)} · ${esc(nameOf(w))} · ${tag}" aria-label="${esc(j.n)} ${esc(nameOf(w))} 상세정보"><img src="${face(w)}" ${faceAttr(w)} draggable="false" alt=""><span class="pw-preview-role">${j.n.replace('기함 ','')}${j.locked?' 🔒':''}</span><b>${esc(nameOf(w))}</b>${changed?'<small>새로 배정</small>':''}</button>`:`<div class="pw-preview-pin vacant" ${style}><span class="pw-preview-empty">—</span><span class="pw-preview-role">${j.n.replace('기함 ','')}</span><b>빈칸</b></div>`;
}
function previewShips(plan,scope){
 const flags=scope==null||scope===0?plan.filter(j=>j.i<0):[];
 return S().fleet.map((f,i)=>{
  if(scope!=null&&scope!==i)return '';
  const hull=J().SHIP[f.id],jobs=plan.filter(j=>j.i===i);
  return `<section class="pw-preview-ship" data-pvship="${i}"><header><b>${i===0?'⚑ 기함':(i+1)+'번 함선'} · ${esc(hull.ko)}</b><small>${jobs.filter(j=>!!planned(j)).length}/${SLOTS.length}명</small></header><div class="pw-preview-water"><img class="pw-preview-hull" src="${A0}ships/jv_ship_${f.id}_side.webp" alt="${esc(hull.ko)} 옆모습" onerror="this.onerror=null;this.src='${A0}ships/jv_ship_${f.id}_top.webp';this.classList.add('pw-fallback-hull')">${jobs.map(j=>previewPin(j,true)).join('')}</div></section>`;
 }).join('')+(flags.length?`<div class="pw-preview-flag"><b>⚑ 기함 전용 보직</b><div>${flags.map(j=>previewPin(j)).join('')}</div></div>`:'');
}
function showAuto(focus,msg='',scope=null,reshuffle=false,basis='stats'){
 if(blocked())return;
 const plan=planAuto(scope,reshuffle,basis),changes=planChanges(plan),locked=plan.filter(j=>j.selected&&j.locked).length;
 const name=scope==null?'함대 전체 자동 분배':(scope===0?'기함':(scope+1)+'번 배')+' 자동 분배';
 const note=msg||(changes.length?`${changes.length}개 직책이 바뀌어요. ${locked?'잠근 '+locked+'개 직책은 그대로 둬요. ':''}녹색 테두리는 새 배정, 점선 테두리는 해제 예정이에요. 초상화를 누르면 인물 정보를 봐요.`:'바뀌는 직책이 없어요. 초상화를 눌러 현재 인물을 확인할 수 있어요.');
 mountModal(`<h3 id="pwtitle">${name} 미리 보기</h3><div class="pw-preview-mode" role="group" aria-label="자동 분배 방식"><button class="btn sm${!reshuffle?' main':''}" data-pmode="fill" aria-pressed="${!reshuffle}">빈 자리만 채우기</button><button class="btn sm${reshuffle?' main':''}" data-pmode="reorder" aria-pressed="${reshuffle}">잠금 외 다시 배치</button></div><div class="pw-preview-mode" role="group" aria-label="자동 배치 기준"><button class="btn sm${basis==='stats'?' main':''}" data-pbasis="stats" aria-pressed="${basis==='stats'}">능력치 우선</button><button class="btn sm${basis==='signature'?' main':''}" data-pbasis="signature" aria-pressed="${basis==='signature'}">직책 특화기 우선</button></div><p><small>${basis==='signature'?'이 직책에서 사용할 수 있는 특화기를 먼저 살리고, 같은 조건이면 적합도가 높은 쪽을 골라요.':'직책별 능력과 숙련을 기준으로 배치해요.'}</small></p><p role="status">${note} ${changes.length?'이 편성을 적용할까요?':''}</p><div class="pwscroll pw-preview-scroll"><div class="pw-preview-grid" data-scope="${scope==null?'all':'one'}">${previewShips(plan,scope)}</div></div><div class="pwfoot"><button class="btn sm" data-pcancel>${changes.length?'취소':'닫기'}</button>${!directPreview&&changes.length?'<button class="btn sm" data-pconfirm="stay">적용 후 계속 배치</button>':''}${changes.length?'<button class="btn sm main" data-pconfirm="leave">확인하고 돌아가기</button>':''}</div>`,{plan,scope,reshuffle,basis,empty:!changes.length},focus);
 modal.el.querySelector('.pwbox').classList.add('pw-preview-box');
}
function confirmAuto(stay){
 if(!modal?.plan||blocked())return;
 const {scope,reshuffle,basis}=modal,plan=planAuto(scope,reshuffle,basis),changes=planChanges(plan);
 if(JSON.stringify(plan)!==JSON.stringify(modal.plan)){showAuto(returnFocus,'함대 구성이 바뀌었어요. 새 미리 보기를 확인해 주세요.',scope,reshuffle,basis);return;}
 if(!changes.length){if(directPreview)leave();else closeModal();return;}
 closeModal(false);
 const s=S();
 // Update all target posts atomically so there is never a duplicate occupant.
 for(const {i,k,next} of changes){const o=i<0?s.fpost:s.fleet[i].posts;if(next)o[k]=next;else delete o[k];}
 try{J().FS();}catch(e){}
 try{J().autosave();}catch(e){}
 J().toast(`직책 ${changes.length}개를 ${reshuffle?'다시 배치했어요':'채웠어요'}`);
 if(directPreview||!stay)leave();else{draw();scr.querySelector(scope==null?'[data-pauto]':'[data-pauto-one]')?.focus();}
}
function profileRows(label,rows){return `<section class="pw-profile-group"><h4>${label}</h4><div class="pw-profile-stats">${rows.map(([n,v])=>`<div><span>${esc(n)}</span><b>${esc(v)}</b></div>`).join('')}</div></section>`;}
function profileDetail(j){
 const w=j.w??planned(j),s=S(),isHero=w==='hero',id=isHero?s.hero:w,c=isHero?J().HEROES.find(h=>h.id===id):window.JVCOMP?.C?.[w],st=window.JVSTAT?.st?.(w)||c?.st||[0,0,0,0,0],bio=window.JVBIO?.of?.(id),sig=window.JVSIG?.get?.(w);
 const sk=Object.entries(SKN2).map(([k,n])=>[n,Math.round(skillPts(w,k))+' / 1,000']);
 const traits=(window.JVTR?.list?.(w)||[]).map(t=>window.JV_TRAITS?.[Array.isArray(t)?t[0]:t]).filter(Boolean);
 const roleSkills=Object.entries(RN).flatMap(([k,n])=>(window.JVSIG?.matching?.(w,k)||[]).map(x=>n+' · '+x.name+' · '+x.desc));
 const ability=[c?.skill,...roleSkills].filter(Boolean);
 const lang=window.JVLANG?.rawOf?.(w)||[];
 const ship=Number.isInteger(j.i)?(j.i<=0?'기함':(j.i+1)+'번 배'):'';
 const context=[ship,j.n].filter(Boolean).join(' · ')||roleOf(w);
 const rating=j.score??(j.k?Math.round(pscore(w,j.k)):null);
 const specialized=sig?.sea?.role;
 return `<div class="pw-profile-top"><div class="pw-profile-portrait"><img src="${face(w)}" ${faceAttr(w)} alt="" draggable="false"></div><div><h3>${esc(nameOf(w))}</h3><p>${esc(c?.who||c?.role||'주인공')}</p><p><b>${esc(j.label||'현재 직책')}: ${esc(context)}</b>${j.locked?' 🔒':''}</p>${rating!=null?`<p>적합도 <b>${esc(rating)}</b></p>`:''}${specialized?`<p>직책 특화기 발동: <b>${esc(RN[specialized]||specialized)}</b></p>`:''}</div></div>${profileRows('능력치 · 실제 장비 효과 포함',STN.map((x,i)=>[x,st[i]]))}${profileRows('현재 숙련',sk)}<section class="pw-profile-group"><h4>고유 능력 및 직책 특화기</h4>${ability.length?ability.map(x=>`<p>${esc(x)}</p>`).join(''):'<p>이 직책에서 발동하는 특화기는 없어요.</p>'}</section><section class="pw-profile-group"><h4>언어와 특성</h4><p>${esc(lang.join(' · '))}</p>${traits.map(x=>`<p><b>${esc(x[0])}</b> · ${esc(x[2]||'')}</p>`).join('')}</section>${bio?.story?.length?`<section class="pw-profile-group"><h4>인물 이야기</h4>${bio.story.map(x=>`<p>${esc(x)}</p>`).join('')}</section>`:''}`;
}
function currentJobs(){
 const s=S(),job=(i,k)=>({i,k,n:RN[k],w:holder({i,k}),locked:isLocked({i,k})});
 return [...s.fleet.flatMap((f,i)=>SLOTS.map(([k])=>job(i,k))),...FLAG.map(([k])=>job(-1,k))];
}
function openProfile(key,opener,current=false){
 const jobs=current?currentJobs():(modal?.plan||[]).map(j=>({...j,w:planned(j)||j.was,label:planned(j)?'배정 예정':'해제 예정'}));
 const at=jobs.findIndex(j=>j.i+':'+j.k===key);
 openPerson(jobs[at]?.w,{opener,jobs,at});
}
function openPerson(w,{opener=document.activeElement,jobs=[],at=-1}={}){
 if(!S()||!w||(w!=='hero'&&!window.JVCOMP?.C?.[w])||document.querySelector('dialog.pw-profile-overlay[open]'))return false;
 if(!jobs.length)jobs=[{w}];
 const target=jobs[at],list=jobs.filter(j=>j.w&&(j.w==='hero'||window.JVCOMP?.C?.[j.w]));
 let index=Math.max(0,list.indexOf(target||list.find(j=>j.w===w))),down=null;
 if(!list.length)return false;
 const el=document.createElement('dialog');el.className='pw-profile-overlay';el.setAttribute('aria-labelledby','pwProfileName');document.body.append(el);
 const render=(scroll=0)=>{
  const j=list[index];el.innerHTML=`<div class="pw-profile-card"><header>${list.length>1?`<button type="button" class="btn sm" data-pprofile-step="-1" aria-label="이전 인물" ${index===0?'disabled':''}>‹</button>`:''}<b id="pwProfileName">${list.length>1?`${index+1} / ${list.length} · `:''}${esc(nameOf(j.w))} 인물 정보</b>${list.length>1?`<button type="button" class="btn sm" data-pprofile-step="1" aria-label="다음 인물" ${index===list.length-1?'disabled':''}>›</button>`:''}<button type="button" class="btn sm" data-pprofile-close autofocus>닫기</button></header><div class="pw-profile-body" tabindex="0">${profileDetail(j)}</div></div>`;
  el.querySelector('.pw-profile-body').scrollTop=scroll;
 };
 const step=dir=>{
  if(index+dir<0||index+dir>=list.length)return;
  const sc=el.querySelector('.pw-profile-body').scrollTop;
  index+=dir;render(sc);
  (el.querySelector(`[data-pprofile-step="${dir}"]:not(:disabled)`)||el.querySelector('[data-pprofile-close]')).focus({preventScroll:true});
 };
 el.addEventListener('close',()=>{el.remove();if(opener?.isConnected)opener.focus({preventScroll:true});},{once:true});
 el.addEventListener('click',e=>{e.stopPropagation();if(e.target===el||e.target.closest('[data-pprofile-close]'))el.close();else{const b=e.target.closest('[data-pprofile-step]');if(b)step(+b.dataset.pprofileStep);}});
 el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});
 el.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.pointerType!=='mouse')down={x:e.clientX,y:e.clientY,id:e.pointerId};});
 el.addEventListener('pointercancel',()=>down=null);
 el.addEventListener('pointerup',e=>{if(!down||e.pointerId!==down.id)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){step(dx<0?1:-1);e.preventDefault();}});
 render();el.showModal();return true;
}
function sigHint(w,k){const a=window.JVSIG?.matching(w,k)?.[0];return a?`<br><small title="${a.desc}">${JVSIG.icon(a.effect,20)}${a.name}</small>`:"";}
function sigDetail(w,k){
 const all=window.JVSIG?.matching(w,k)||[];if(!all.length)return '';
 const x=all[0];
 return `<details class="pwskill"><summary title="직책 특화기 정보">${JVSIG.icon(x.effect,20)}${x.name}${all.length>1?' 외 '+(all.length-1)+'개':''}</summary>${all.map(q=>`<small style="display:block"><b>${JVSIG.icon(q.effect||q.kind||'salvage',20)}${q.name}</b> · ${q===window.JVSIG?.get(w)?.duel?'1대1 · ':''}${q.desc}</small>`).join('')}</details>`;
}
function showCandidates(i,k,focus,refocus=false){
 const ho=holder({i,k}),lk=combatLock()||(isLocked({i,k})?'이 직책은 잠겨 있어요. 배치 화면에서 잠금을 먼저 해제해 주세요.':'');
 const rows=party().map((w,index)=>{
  const v=k==='obs'?eyeV(w):null,st=k==='obs'?null:(window.JVSTAT?JVSTAT.st(w)[MS[k]]:60);
  const read=k==='obs'?(v?`관측력 ${v}`:'관측 특기 없음'):`${STN[MS[k]]} ${st} · ${SKN2[MSK[k]]} ${Math.floor(skillPts(w,MSK[k])+(window.JVITEM?(JVITEM.skB(w)[MSK[k]]||0)*10:0))}`;
  return {w,index,score:pscore(w,k),loc:roleOf(w),read};
 });
 rows.sort((a,b)=>candSort==='name'?nameOf(a.w).localeCompare(nameOf(b.w),'ko')||a.index-b.index:b.score-a.score||a.index-b.index);
 const body=rows.map(({w,score,loc,read})=>`<tr><td>${w===ho?`<button type="button" class="pw-person-link" data-pcurrent="${i}:${k}">${esc(nameOf(w))}</button>`:`<b>${esc(nameOf(w))}</b>`}${sigDetail(w,k)}</td><td><b>${Math.round(score)}</b><br><small class="was">${read}</small></td><td>${loc}</td><td>${w===ho?'<b>현재 담당</b>':`<button class="btn sm" data-pchoose="${w}" ${lk||checkLocked(w,{i,k})?'disabled':''}>${ho?'바꾸기':'배정'}</button>`}</td></tr>`).join('');
 mountModal(`<h3 id="pwtitle">${i===0?'기함 ':i>=1?(i+1)+'번 배 ':''}${RN[k]} 후보</h3><p>${lk||`기준: ${relTxt(k)} · 지금 담당: ${ho?nameOf(ho):'없음'}`}</p><div class="pwscroll"><table><thead><tr><th scope="col">인물</th><th scope="col">적합도</th><th scope="col">현재 직책</th><th scope="col">배정</th></tr></thead><tbody>${body}</tbody></table></div><div class="pwfoot"><label>정렬 <select data-psort><option value="score" ${candSort==='score'?'selected':''}>적합도 높은 순</option><option value="name" ${candSort==='name'?'selected':''}>이름순</option></select></label>${ho?`<button class="btn sm" data-prelease="${ho}" ${lk?'disabled':''}>담당 해제</button>`:''}<button class="btn sm" data-pcancel>닫기</button></div>`,{job:{i,k}},focus);
 if(refocus)modal.el.querySelector('[data-psort]')?.focus();
}
function combatLock(){
 if(window.JVITEM?.lockWhy){const lk=JVITEM.lockWhy();if(lk)return lk.replace('장비를','직책을');}
 if(window.JVNAV&&JVNAV.B&&!JVNAV.B.over)return '해전 중에는 직책을 바꿀 수 없어요. 해전이 끝난 뒤 바꿔 주세요';
 if(window.JVDUEL&&JVDUEL.D&&!JVDUEL.D.result)return '1대1 중에는 직책을 바꿀 수 없어요. 1대1이 끝난 뒤 바꿔 주세요';
 return '';
}
function open(onBack,i,opts={}){
 if(blocked()||!(S()?.fleet||[]).length)return false;
 const from=document.activeElement;
 backTarget=from?.matches?.('[data-fleetpost]')?'[data-fleetpost]':from?.matches?.('[data-post]')?'[data-post]':'';
 closeModal(false);back=onBack||null;cur=i>=0?i:0;sel=null;directPreview=!!opts.preview;
 draw();document.querySelectorAll('.scr').forEach(x=>x.classList.toggle('on',x===scr));
 if(directPreview)showAuto();else scr.querySelector('[data-pback]')?.focus();
 try{J().sfx('ui_scroll',.6);}catch(x){}return true;
}
const STN=['통솔','무력','지력','매력','체력'],SKN2={nav:'항해',sur:'측량',gun:'포술',mel:'백병',trd:'교역',dip:'외교',rep:'수리',med:'의술'};
function lockP(w){const s=S(),lk=combatLock();if(lk)return lk;
 if(w!=='hero'){const m=(s.party||[]).find(x=>x.id===w);if(!m)return '일행이 아니에요';if(m.fl)return `${m.fl}에 위임해 보낸 사람이라 배정할 수 없어요`;if(m.home)return '대기소에 있어요. 먼저 배에 태워야 해요';}return '';}
function holder(p){const s=S();const o=p.i<0?s.fpost:s.fleet?.[p.i]?.posts;return o?.[p.k]||null;}
function relTxt(k){return k==='obs'?'관측 특기':`${STN[MS[k]]}·${SKN2[MSK[k]]}`;}
function assign(w,i,k){if(w==='hero'||heroCap({i,k})){J().toast('🔒 '+HERO_CAP_NOTE);return false;}const lk=lockP(w);if(lk){J().toast('🔒 '+lk,2600);return false;}const s=S();if(i>=0&&!(s.fleet||[])[i])return false;const ok=i<0?FLAG.some(x=>x[0]===k):SLOTS.some(x=>x[0]===k);if(!ok)return false;
 const to={i,k},ho=holder(to),locked=checkLocked(w,to);if(locked){J().toast('🔒 '+locked,2600);return false;}if(!put(w,to))return false;J().toast(`⚓ ${nameOf(w)} → ${roleOf(w)}${ho&&ho!==w?` · ${nameOf(ho)}: ${roleOf(ho)}`:''}`,2600);try{J().FS();}catch(e){}return true;}
function release(w){if(w==='hero'){J().toast('🔒 '+HERO_CAP_NOTE);return false;}const lk=lockP(w);if(lk){J().toast('🔒 '+lk,2600);return false;}const locked=checkLocked(w,null);if(locked){J().toast('🔒 '+locked,2600);return false;}if(!put(w,null))return false;try{J().FS();}catch(e){}J().toast(`⚓ ${nameOf(w)} → 선실`,2000);return true;}
window.JVPOST={assign,release,lockP,combatLock,holder,skill,pscore,open,openPerson,roleOf,baseRole,shipOf,where,put,norm,planAuto,isLocked,SLOTS,FLAG,LAY,pos};
})();
