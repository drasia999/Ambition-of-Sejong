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
function party(){const s=S();return ['hero'].concat((s.party||[]).filter(m=>!m.home&&window.JVCOMP&&JVCOMP.C[m.id]).map(m=>m.id));}
function nameOf(w){if(w==='hero'){const H=J().HEROES.find(h=>h.id===S().hero);return H?H.ko:'주인공';}const c=JVCOMP.C[w];return c?c.ko:w;}
function face(w){return `${A0}portraits/jv_pt_${w==='hero'?S().hero:w}.webp`;}
function skillPts(w,k){const s=S();if(w==='hero')return (s.skill||(window.JVCHAR&&JVCHAR.HSK[s.hero])||{})[k]||0;const c=(s.cskill||{})[w]||(window.JVTR?JVTR.compSkill(w):{});return c[k]||0;}
function skill(w,k){return Math.floor(skillPts(w,k)/10)+(window.JVITEM?(JVITEM.skB(w)[k]||0):0);} // 계산용 0~100
function skLv(w,k){const v=Math.floor(skillPts(w,k));return `Lv${Math.min(9,Math.floor(v/100))}`;}
// 배치 정리: 없는 사람 빼고, 새 사람은 원래 직책 자리(비면)나 선실로
function norm(){const s=S();if(!s)return;J().cap&&0;const fl=s.fleet||[];fl.forEach(f=>{f.posts=f.posts||{};});s.fpost=s.fpost||{};
 const ppl=party();const seen=new Set();
 const clean=o=>{for(const k in o){const w=o[k];if(!ppl.includes(w)||seen.has(w))delete o[k];else seen.add(w);}};
 fl.forEach(f=>clean(f.posts));clean(s.fpost);
 for(const w of ppl){if(seen.has(w))continue;
  if(w==='hero'&&fl[0]&&!fl[0].posts.cap){fl[0].posts.cap='hero';seen.add(w);continue;}
  const r=w==='hero'?'선장':(JVCOMP.C[w]||{}).role;const k=ROLE2KEY[r];
  if(k&&RN[k].startsWith('기함')){if(!s.fpost[k]){s.fpost[k]=w;seen.add(w);}continue;}
  if(k){const f=fl.find(f=>!f.posts[k]);if(f){f.posts[k]=w;seen.add(w);}}}}
function where(w){const s=S();norm();const fl=s.fleet;for(let i=0;i<fl.length;i++)for(const k in fl[i].posts)if(fl[i].posts[k]===w)return {i,k};for(const k in s.fpost)if(s.fpost[k]===w)return {i:-1,k};return null;}
function roleOf(w){const pm0=w!=='hero'&&(S().party||[]).find(m=>m.id===w);if(pm0&&pm0.fl)return '🚩 '+pm0.fl;if(pm0&&pm0.home)return '🏠 대기소';const p=where(w);if(!p)return '선실';if(p.i<0)return RN[p.k];return (p.i===0?'':`${p.i+1}번 배 `)+RN[p.k];}
function baseRole(w){const p=where(w);if(!p)return '선실';return RN[p.k];}
function shipOf(w){const p=where(w);return p?p.i:null;}
// 끼우기: 자리 to={i,k} 또는 null(선실). 자리에 사람이 있으면 서로 바꿈
function put(w,to){const s=S();norm();const from=where(w);const get=p=>p?(p.i<0?s.fpost:s.fleet[p.i].posts)[p.k]:null;const set=(p,v)=>{const o=p.i<0?s.fpost:s.fleet[p.i].posts;if(v)o[p.k]=v;else delete o[p.k];};
 const other=to?get(to):null;if(from)set(from,null);if(to)set(to,w);if(other&&other!==w){if(from)set(from,other);}
 try{J().autosave();}catch(e){}}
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
@media(max-height:420px){.pslot{width:62px;min-height:62px}.pslot img{width:36px;height:36px}.pfl{min-height:44px}.pfl img{width:32px;height:32px}.pwh h2{font-size:18px}.pwt{min-height:40px}.pwt img{height:32px;width:32px}.pch{width:52px}.pch img{width:38px;height:38px}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const scr=document.createElement('div');scr.id='postw';scr.className='scr';document.body.appendChild(scr);
let cur=0,back=null,sel=null;
function chip(w){return `<div class="pch" data-pw="${w}"><img draggable="false" class="${window.JVCOMP&&JVCOMP.grade?'g'+JVCOMP.grade(w):''}" src="${face(w)}" onerror="this.style.visibility='hidden'"><span>${nameOf(w)}</span></div>`;}
function pos(id,k){const v=LAY[id]||{r:1.5,deck:.6,bot:.95,x0:.05,x1:.95,mx:.5};const W=v.x1-v.x0,dk=v.deck,hb=v.bot-v.deck;
 return {cap:[v.x0+W*.22,dk-.05],nav:[v.x0+W*.06,dk+hb*.5],bos:[v.x0+W*.52,dk-.03],gun:[v.x0+W*.74,dk+hb*.42],sur:[v.x0+W*.07,Math.max(.14,dk-.24)],obs:[v.mx,.1]}[k];}
function slotHTML(i,s){const fl=S().fleet[i];const [px,py]=pos(fl.id,s[0]);const w=fl.posts[s[0]];const sk=window.JVSK?JVSK.NM[s[5]]:'';
 return `<div class="pslot${w?' full':''}" data-ps="${i}:${s[0]}" style="left:${(px*100).toFixed(1)}%;top:${(py*100).toFixed(1)}%">${w?chip(w)+`<small>${s[1]} · ${sk} ${skLv(w,s[5])}</small>`:`${s[0]==='obs'?`<img class="obsic" src="${A0}fog/obs_icon.webp" alt="">`:''}<b>${s[1]}</b><small>${s[2]}<br>비어 있음</small>`}</div>`;}
function flagHTML(){const fp=S().fpost;return FLAG.map(f=>{const w=fp[f[0]];const sk=window.JVSK?JVSK.NM[f[3]]:'';return `<div class="pfl${w?' full':''}" data-ps="-1:${f[0]}">${w?`<img class="${window.JVCOMP&&JVCOMP.grade?'g'+JVCOMP.grade(w):''}" src="${face(w)}"><span><b>${f[1].replace('기함 ','')}</b><br>${nameOf(w)}<br>${sk} ${skLv(w,f[3])}</span>`:`<span><b>${f[1].replace('기함 ','')}</b><br><small>${f[2]} · 비어 있음 (효과 50%)</small></span>`}${w?`<div class="pch" data-pw="${w}" style="position:absolute;inset:0;opacity:0"></div>`:''}</div>`;}).join('');}
function draw(){const s=S();norm();if(cur>=s.fleet.length)cur=0;const f=s.fleet[cur];const sh=J().SHIP[f.id];
 const cabin=party().filter(w=>!where(w));
 scr.innerHTML=`<div class="pw"><div class="pwh"><h2>⚓ 직책 배치</h2><div class="pwtabs">${s.fleet.map((x,i)=>`<button class="pwt${i===cur?' on':''}" data-pt="${i}"><img src="${A0}ships/jv_ship_${x.id}_top.webp" onerror="this.style.display='none'">${i===0?'⚑ 기함':(i+1)+'번 배'}<small>&nbsp;${J().SHIP[x.id].ko}</small></button>`).join('')}</div><span class="sp"></span><button class="btn sm" data-pauto="1">✨ 자동</button><button class="btn main sm" data-pback="1">닫기</button></div>
 <div class="pwmid"><div class="pwship"><span class="snm">${cur===0?'⚑ 기함 ':''}${sh.ko} · 직책 ${SLOTS.length}칸${cur===0&&window.sightInfo&&J().S&&J().S.fog?` · 👁 보는 거리 기본의 ${(sightInfo().r/FOG.base).toFixed(1)}배`:''}</span><div class="sbox" style="aspect-ratio:${(LAY[sh.id]||{r:1.5}).r};--wl:${(()=>{const L=LAY[sh.id]||{deck:.6,bot:.95};return Math.round((L.deck+(L.bot-L.deck)*.55)*100)})()}%"><img class="simg" draggable="false" src="${A0}ships/jv_ship_${sh.id}_side.webp" onerror="this.src='${A0}ships/jv_ship_${sh.id}_top.webp';this.classList.add('stop')">${SLOTS.map(x=>slotHTML(cur,x)).join('')}</div></div>
 <div class="pwside">${cur===0?`<div class="pflag"><b>⚑ 기함 보직</b> <small>함대 전체에 효과</small><div class="pfgrid">${flagHTML()}</div></div>`:`<div class="pflag"><b>⚑ 기함 보직</b><br><small>교역상·외교관·선의·군사는 기함(첫 배)에서만 정해요. 위에서 「⚑ 기함」을 누르세요.</small></div>`}
 <div class="pool" data-ps="pool"><b>🛏 선실 (맡은 일 없음) ${cabin.length}명</b><div class="pchips">${cabin.map(chip).join('')||'<small>모두 일하고 있어요</small>'}</div></div>
 <div class="pwnote">사람을 끌어서 칸에 넣어요. 칸에 있던 사람과는 서로 바뀌어요. 선실로 끌면 빼요. (눌러서 고른 뒤 칸을 눌러도 돼요)</div></div></div></div>`;
fitBox();requestAnimationFrame(fitBox);setTimeout(fitBox,60);const im=scr.querySelector('.simg');if(im)im.addEventListener('load',fitBox);}
function fitBox(){const w=scr.querySelector('.pwship'),b=scr.querySelector('.sbox');if(!w||!b)return;const r=parseFloat(b.style.aspectRatio)||1.5;const W=w.clientWidth-16,H=w.clientHeight-30;let bw=Math.min(W,H*r);b.style.width=bw+'px';b.style.height=(bw/r)+'px';}
addEventListener('resize',()=>{if(scr.classList.contains('on'))fitBox();});
function targetAt(x,y){const el=document.elementFromPoint(x,y);if(!el)return null;const t=el.closest('[data-ps]');return t?t.dataset.ps:null;}
function drop(w,ps){if(!ps)return;if(ps==='pool')put(w,null);else{const [i,k]=ps.split(':');put(w,{i:+i,k});if(k==='obs')try{J().sfx('fog_obs',.8);}catch(e){}}
 try{J().sfx('ui_click',.6);}catch(e){}draw();}
// 끌기 (마우스·터치 공통)
let drag=null;scr.addEventListener('dragstart',e=>e.preventDefault());
scr.addEventListener('pointerdown',e=>{const c=e.target.closest('.pch');if(!c)return;drag={w:c.dataset.pw,x:e.clientX,y:e.clientY,on:false,g:null};e.preventDefault();});
window.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){drag.on=true;const g=document.createElement('div');g.id='pghost';g.innerHTML=chip(drag.w);document.body.appendChild(g);drag.g=g;}
 if(drag.on){drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';scr.querySelectorAll('.hot').forEach(x=>x.classList.remove('hot'));const ps=targetAt(e.clientX,e.clientY);if(ps){const t=scr.querySelector(`[data-ps="${ps}"]`);if(t)t.classList.add('hot');}e.preventDefault();}},{passive:false});
window.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(d.g)d.g.remove();if(d.on){const ps=targetAt(e.clientX,e.clientY);drop(d.w,ps);sel=null;return;}
 // 누르기만 했으면 고르기
 sel=sel===d.w?null:d.w;scr.querySelectorAll('.pch').forEach(x=>x.classList.toggle('sel',x.dataset.pw===sel));});
scr.addEventListener('click',e=>{const t=e.target;
 if(t.closest('[data-pback]')){scr.classList.remove('on');if(back)back();return;}
 const tb=t.closest('[data-pt]');if(tb){cur=+tb.dataset.pt;sel=null;draw();return;}
 if(t.closest('[data-pauto]')){auto();draw();try{J().toast('능력에 맞춰 직책을 정했어요');}catch(x){}return;}
 if(t.closest('.pch'))return;const ps=t.closest('[data-ps]');if(ps&&sel){drop(sel,ps.dataset.ps);sel=null;}});
// 자동: 숙련 높은 사람부터 맞는 칸에 (기함 먼저)
// 직책 점수 = (주 능력치 + 주 숙련)/2 × 발휘율 (systems v0.8) — 자동 배치는 이 점수로
const MS={cap:0,nav:2,bos:1,gun:2,sur:2,trd:3,dip:3,med:2,mil:2},MSK={cap:'nav',nav:'nav',bos:'mel',gun:'gun',sur:'sur',trd:'trd',dip:'dip',med:'med',mil:'mel'};
function hr(a){if(a>=100)return 1.2;if(a>=96)return 1.15;if(a>=91)return 1.1;if(a>=86)return 1.05;if(a>=80)return 1;return 1-.05*(Math.floor((79-a)/10)+1);}
const EYEV={eye1:60,eye2:80,eye3:100};function eyeV(w){let v=0;try{for(const x of JVTR.list(w))if(!x[2]&&EYEV[x[0]]>v)v=EYEV[x[0]];}catch(e){}return v;}
function pscore(w,k){if(k==='obs'){const v=eyeV(w);return v?v+10:5;}const st=window.JVSTAT?JVSTAT.st(w):[60,60,60,60,60];const c=window.JVCOMP&&JVCOMP.C[w];const pm=(S().party||[]).find(m=>m.id===w);const a=w==='hero'?100:(pm&&pm.aff!=null?pm.aff:((c&&c.aff)||60));return (st[MS[k]]+skill(w,MSK[k]))/2*hr(a);}
function auto(){const s=S();norm();s.fleet.forEach(f=>f.posts={});s.fpost={};const ppl=party();const used=new Set();
 if(s.fleet[0]){s.fleet[0].posts.cap='hero';used.add('hero');}
 // 1) 2번 배부터 선장을 먼저 (선장감이 다른 칸에 뺏기지 않게)
 for(let i=1;i<s.fleet.length;i++){let b=null,bv=-1;for(const p of ppl){if(used.has(p))continue;const v=pscore(p,'cap')+(p==='yisunsin'?50:0);if(v>bv){bv=v;b=p;}}if(b){s.fleet[i].posts.cap=b;used.add(b);}}
 const jobs=[];s.fleet.forEach((f,i)=>SLOTS.forEach(x=>{if(x[0]!=='cap')jobs.push({i,k:x[0],w:i===0?2:1});}));FLAG.forEach(x=>jobs.push({i:-1,k:x[0],w:1.5}));
 const pairs=[];for(const j of jobs)for(const p of ppl)if(!used.has(p))pairs.push({j,p,v:pscore(p,j.k)*j.w});pairs.sort((a,b)=>b.v-a.v);const done=new Set();
 for(const q of pairs){const key=q.j.i+':'+q.j.k;if(used.has(q.p)||done.has(key))continue;if(q.j.i<0)s.fpost[q.j.k]=q.p;else s.fleet[q.j.i].posts[q.j.k]=q.p;used.add(q.p);done.add(key);}
 try{J().autosave();}catch(e){}}
function open(onBack,i){back=onBack||null;cur=i||0;sel=null;draw();document.querySelectorAll('.scr').forEach(x=>x.classList.toggle('on',x===scr));try{J().sfx('ui_scroll',.6);}catch(x){}}
// ---------- v0.35.17 J 12-20: 인물 창 안에서 바로 직책 편성 (항구·바다 모두). 같은 put()·norm() 경로 ----------
const STN=['통솔','무력','지력','매력','체력'],SKN2={nav:'항해',sur:'측량',gun:'포술',mel:'백병',trd:'교역',dip:'외교',rep:'수리',med:'의술'};
function lockP(w){const s=S();if(window.JVNAV&&JVNAV.B&&!JVNAV.B.over)return '해전 중에는 직책을 바꿀 수 없어요. 해전이 끝난 뒤 바꿔 주세요';
 if(w!=='hero'){const m=(s.party||[]).find(x=>x.id===w);if(!m)return '일행이 아니에요';if(m.fl)return `🚩 ${m.fl}에 위임해 보낸 사람이라 배정할 수 없어요`;if(m.home)return '🏠 대기소에 있어요. 먼저 배에 태워야 해요';}return '';}
function jo(w,a,b){const c=w.charCodeAt(w.length-1);return w+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b);}
function holder(p){const s=S();const o=p.i<0?s.fpost:(s.fleet[p.i]||{}).posts||{};return o[p.k]||null;}
function relTxt(k){return k==='obs'?'관측 특기':`${STN[MS[k]]}·${SKN2[MSK[k]]}`;}
function panelHTML(w){const s=S();norm();const lk=lockP(w),from=where(w);const R=v=>Math.round(v);
 const rows=[];(s.fleet||[]).forEach((f,i)=>SLOTS.forEach(x=>rows.push({i,k:x[0],n:(i===0?'기함 ':(i+1)+'번 배 ')+x[1]})));FLAG.forEach(x=>rows.push({i:-1,k:x[0],n:x[1]}));
 let h=`<div class="pppan"><p style="font-size:13px;margin:2px 0">지금: <b>${roleOf(w)}</b> · 적용값 = (관련 능력치 + 숙련)/2 × 호감 발휘율${lk?`<br><b style="color:#a33">🔒 ${lk}</b>`:''}</p><div class="pptab"><table><tr><th>직책</th><th>관련</th><th>이 사람 적용값</th><th>지금 담당</th><th></th></tr>`;
 for(const r of rows){const ho=holder(r),me=ho===w;const sc=pscore(w,r.k);
  const note=me?'':ho?(from?`${jo(nameOf(ho),'과','와')} 자리를 맞바꿔요 (${nameOf(ho)} → ${roleOf(w)})`:`${jo(nameOf(ho),'은','는')} 선실로 가요`):'';
  h+=`<tr${me?' class="me"':''}><td>${r.n}</td><td>${relTxt(r.k)}</td><td><b>${R(sc)}</b>${ho&&!me?` <small>(지금 ${R(pscore(ho,r.k))})</small>`:''}</td><td>${ho?nameOf(ho):'<i>비어 있음</i>'}</td><td>${me?`<button class="btn sm" data-ppx="${w}" ${lk?'disabled':''}>해제</button>`:`<button class="btn sm ${ho?'':'main'}" data-pp="${w}|${r.i}|${r.k}" title="${note}" ${lk?'disabled':''}>${ho?'바꾸기':'배정'}</button>${note?`<br><small>${note}</small>`:''}`}</td></tr>`;}
 return h+`</table></div></div>`;}
function assign(w,i,k){const lk=lockP(w);if(lk){J().toast('🔒 '+lk,2600);return false;}const s=S();if(i>=0&&!(s.fleet||[])[i])return false;const ok=i<0?FLAG.some(x=>x[0]===k):SLOTS.some(x=>x[0]===k);if(!ok)return false;
 const to={i,k},ho=holder(to);put(w,to);norm();J().toast(`⚓ ${nameOf(w)} → ${roleOf(w)}${ho&&ho!==w?` · ${nameOf(ho)}: ${roleOf(ho)}`:''}`,2600);try{J().FS();}catch(e){}return true;}
function release(w){const lk=lockP(w);if(lk){J().toast('🔒 '+lk,2600);return false;}put(w,null);J().toast(`⚓ ${nameOf(w)} → 선실`,2000);return true;}
const ppcss=document.createElement('style');ppcss.textContent=`.pppan .pptab{max-height:260px;overflow:auto}.pppan table{width:100%;border-collapse:collapse;font-size:13px}.pppan th,.pppan td{border-bottom:1px solid #c9b48c;padding:3px 4px;text-align:left;vertical-align:top}.pppan tr.me{background:#f5dbab}.pppan td small{color:#6a5a44}.cpbar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:2px 0 6px;font-size:14px}`;document.head.appendChild(ppcss);
window.JVPOST={panelHTML,assign,release,lockP,holder,skill,pscore,open,roleOf,baseRole,shipOf,where,put,norm,auto,SLOTS,FLAG,LAY,pos};
})();
