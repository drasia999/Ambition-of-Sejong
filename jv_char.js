// 「세종의 야망」 인물 확인 창 v0.2 (K1 틀·판·특성 칸, K2 아이콘) — 능력치·숙련·특성 15칸·직책·기록
(function(){
"use strict";
const $=id=>document.getElementById(id);const A0='assets/';
// 처음 숙련 (systems v0.8 3장), 언어
const SK=[['항해','nav'],['측량','sur'],['포술','gun'],['백병','mel'],['교역','trd'],['외교·통역','dip'],['수리','rep'],['의술','med']];
const HSK={haeram:{nav:300,sur:400,gun:80,mel:120,trd:100,dip:150,rep:100,med:50},akane:{nav:250,sur:80,gun:150,mel:400,trd:80,dip:80,rep:120,med:80},lin:{nav:200,sur:100,gun:50,mel:80,trd:400,dip:350,rep:50,med:100},gileanes:{nav:350,sur:300,gun:100,mel:120,trd:80,dip:100,rep:150,med:60},niccolo:{nav:150,sur:120,gun:50,mel:80,trd:400,dip:400,rep:50,med:80},graceomalley:{nav:300,sur:80,gun:150,mel:380,trd:100,dip:80,rep:150,med:50}}; // 숙련 0~1000 (100마다 Lv1, Lv9 최고)
const HLANG={haeram:['조선어','한문'],akane:['일본어','한문'],lin:['중국어(관화·복건어)','한문','말레이어'],gileanes:['포르투갈어','카스티야어','라틴어'],niccolo:['베네치아어','아랍어','페르시아어','라틴어'],graceomalley:['아일랜드어','영어','라틴어']};
const ST=['통솔','무력','지력','매력','체력'];
const STX=['백병 사기·선원 피로·지휘','백병 지휘·1대1 피해','포 명중·소문 판단','교역 값·호감도·고용비','폭풍 버티기·백병·1대1 체력'];
const css=`#charw{background:#14202c url(${A0}maps/jv_map_world_oldview.webp) center/cover no-repeat;padding:0}
#charw::before{content:"";position:absolute;inset:0;background:#0b1520b0}
.cwrap{position:relative;display:flex;gap:10px;width:min(1040px,100%);height:min(600px,100%);padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
.cbust{position:relative;flex:0 0 auto;height:100%;aspect-ratio:600/906;max-width:34%;filter:drop-shadow(0 8px 20px #000a)}
.cbust > img.img{position:absolute;left:8.6%;right:8.7%;top:9.1%;bottom:16.5%;width:82.7%;height:74.4%;object-fit:contain;object-position:center;background:linear-gradient(#b8a181,#8e7354);box-sizing:border-box}
.cbust > img.img[src*="/jv_pt_n_obs_"]{padding:7%;background:radial-gradient(ellipse,#e4d8c1,#a99776)}
.cmate img[src*="/jv_pt_n_obs_"],.cpick img[src*="/jv_pt_n_obs_"]{padding:3px;box-sizing:border-box}
.rcr img,.cqh img,.cqs img,.cjbox img,.ctc img,.ctop img,.ctpro img,.admp img,#stoneW .pool img,#stoneW .got img,#stoneW .big img{object-fit:contain!important;object-position:center!important;background:#e3d0ac;box-sizing:border-box}
:is(.rcr,.cqh,.cqs,.cjbox,.ctc,.ctop,.ctpro,.admp,#stoneW) img[src*="/jv_pt_n_obs_"]{padding:3px}
.cbust .frm{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.cbust .plate{position:absolute;left:9%;right:9%;bottom:4.6%;height:11%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:#fff7e2;text-shadow:0 1px 2px #000;overflow:hidden}
  .cbust .plate small+small{display:none}
.cbust .plate b{font:900 20px/1.15 "Nanum Myeongjo","Batang",serif;display:block}.cbust .plate small{font-size:12px;opacity:.9;display:block}
.cmain{flex:1;display:flex;flex-direction:column;min-width:0;border:24px solid transparent;border-image:url(${A0}ui/jv_ui_char_panel.webp) 54 fill / 24px stretch;filter:drop-shadow(0 8px 20px #000a)}
.chead{display:flex;gap:6px;align-items:center;padding:0 4px 6px;border-bottom:2px solid #8a6a40;flex-wrap:wrap}
.chead .btn{margin:0}.chead .sp{flex:1}
.cbody{flex:1;overflow:auto;padding:6px 4px}
.cbio{min-width:0;margin:0 0 8px;border:1px solid #ba9e6c;border-radius:7px;background:#fcf4de;color:#3e321f}
.cbio summary{min-width:0;min-height:44px;box-sizing:border-box;cursor:pointer;padding:6px 9px;color:#29433a;overflow-wrap:anywhere}
.cbio summary:focus-visible{outline:2px solid #365257;outline-offset:-2px;border-radius:6px}
.cbio .cbio-title{font-weight:800;margin-inline-end:6px}
.cbio .cbio-hook{font-size:13px;color:#543d24}
.cbio-content{padding:0 9px 7px;color:#3e321f;font-size:14px;line-height:1.55;overflow-wrap:anywhere}
.cbio-content p{margin:5px 0 8px}
@media(max-width:400px){.cbio summary{padding:5px 7px}.cbio .cbio-hook{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.cbio[open] .cbio-hook{display:inline}}

.ci{display:inline-block;width:22px;height:22px;vertical-align:-6px;margin-right:4px;background:url(${A0}ui/jv_ui_stat_icons.webp) 0 0/1600% 100% no-repeat}
#charw .tslot{border:0;border-radius:0;background:url(${A0}ui/jv_ui_trait_slot.webp) center/100% 100% no-repeat;padding:7px 15%;min-height:50px}
#charw .tslot.u{background-image:url(${A0}ui/jv_ui_trait_slot_legend.webp);padding:8px 16%}
#charw .tslot.tnm{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;min-height:46px;cursor:pointer}#charw .tslot.tnm b{font-size:15px;line-height:1.2}#charw .tslot.tnm small{font-size:11px}
#tpop{position:fixed;inset:0;z-index:7000;background:#0007;display:flex;align-items:center;justify-content:center;padding:12px}
.tpbox{width:min(440px,94vw);max-height:88vh;overflow:auto;background:#fbf3df;border:3px solid #8a6a40;border-radius:10px;box-shadow:0 10px 30px #000a;padding:12px 14px;color:#2b2118;font-size:15px}.tpbox.u{border-color:#9b2d20;background:#fff4e6}.tpbox>.row:last-child{position:sticky;bottom:-12px;background:inherit;padding:6px 0 4px;margin-bottom:-4px}@media (max-height:460px){.tpbox{font-size:14px;padding:8px 12px}.tphd b{font-size:17px}}
.tphd{display:flex;flex-wrap:wrap;align-items:center;gap:6px;border-bottom:2px solid #c9b48a;padding-bottom:6px;margin-bottom:8px}.tphd b{font-size:20px;margin-right:auto}
.tpfx{background:#fffaf0;border:1.5px solid #c9b48a;border-radius:6px;padding:6px 8px;line-height:1.45}.tpfx>small{display:block;color:#6a5a44;font-size:12px;margin-bottom:2px}
.tpn{font-size:13px;color:#5a4a36;margin:6px 0 0}.tpbar{height:8px;background:#e6d8b8;border-radius:4px;margin-top:8px;overflow:hidden}.tpbar i{display:block;height:100%;background:#1f3f66}
.tpser{display:flex;flex-direction:column;gap:4px;margin-top:8px}.tpser span{border:1.5px dashed #b9a77f;border-radius:6px;padding:3px 6px;font-size:13px;opacity:.75}.tpser span.on{border-style:solid;border-color:#1f3f66;background:#e3ebf3;opacity:1;font-weight:700}.tpser small{display:block;font-weight:400;font-size:12px}
#charw .tslot.e{background-image:url(${A0}ui/jv_ui_trait_slot_empty.webp);opacity:.8;color:#0000}
.crow{display:grid;grid-template-columns:118px 1fr 40px;gap:6px;align-items:center;margin:3px 0;font-size:14px}
.crow .lb b{display:block}.crow .lb small{font-size:11px;color:#6a5a44;display:block;line-height:1.1}
.cbar{height:14px;border:1.5px solid #2b2118;border-radius:7px;background:#fff8;overflow:hidden;position:relative}
.cbar i{display:block;height:100%;background:linear-gradient(90deg,#1f3f66,#3d6a9e)}
.cbar.sk i{background:repeating-linear-gradient(135deg,#b5762e 0 6px,#d39a52 6px 10px)}
.cbar em{position:absolute;top:0;bottom:0;border-left:2px dashed #9b2d20}
.crow .v{text-align:right;font-weight:900;font-variant-numeric:tabular-nums}
.stfx{font-size:13.5px;line-height:1.45;background:#fff7e3;border:1px solid #cdb98c;border-radius:8px;padding:5px 8px}.stfx b{display:inline-block;min-width:34px;color:#7a3b12}
.csec{margin:8px 0 4px;font-weight:900;border-bottom:1.5px solid #b9a77f;padding-bottom:2px;display:flex;justify-content:space-between}
.csec small{font-weight:400;color:#6a5a44}
.cchips{display:flex;flex-wrap:wrap;gap:5px}.cchip{border:1.5px solid #2b2118;border-radius:5px;background:#f7efd9;padding:2px 8px;font-size:13px}
.cmate{display:flex;gap:6px;align-items:flex-start;background:#f7efd9;border:1.5px solid #b9a77f;border-radius:6px;padding:4px;font-size:13px}.cmate img{width:42px;height:56px;object-fit:contain;object-position:center;background:#e6d4b2;border:1px solid #2b2118;border-radius:3px}.cmate small{display:block;font-size:11px;color:#5a4a36;line-height:1.25}
.cgrid2{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px}
.cpicks{display:flex;gap:4px;overflow-x:auto;padding:0 2px 4px;margin-bottom:4px;border-bottom:1.5px solid #b9a77f}
.cpick{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:1px;background:#f7efd9;border:2px solid #b9a77f;border-radius:6px;padding:2px 3px;cursor:pointer;font:700 11px/1.1 inherit;color:#2b2118;min-width:46px}
.cpick img{width:36px;height:44px;object-fit:contain;object-position:center;background:#e6d4b2;border-radius:3px}.cpick.on{border-color:#9b2d20;background:#fff3d6;box-shadow:0 0 0 2px #9b2d2055}
.cmates{max-height:min(295px,45vh);overflow:auto;overscroll-behavior:contain;padding-right:4px}.cmate{cursor:pointer}.cmate.on{border-color:#9b2d20}
.cpbar,.csort{display:flex;align-items:center;flex-wrap:wrap;gap:4px;padding:3px 4px}
.cpbar{border-bottom:1px solid #b9a77f}.cpbar .btn{min-height:32px;margin:0;padding:3px 8px}.cpbar .cpwhy{width:100%;color:#7b2921;font-size:12px}
.csort{font-size:13px}.csort details{position:relative;z-index:1}.csort summary,.csort button{display:inline-flex;align-items:center;color:#2b2118;background:#f7efd9;border:1px solid #a38a58;border-radius:5px;font:inherit;padding:3px 6px;min-height:29px;cursor:pointer}.csort summary{list-style:none}.csort summary::-webkit-details-marker{display:none}.csort button:disabled{opacity:.55;cursor:default}
.csort .choices{position:absolute;top:100%;left:0;display:grid;grid-template-columns:repeat(2,minmax(64px,1fr));gap:3px;width:min(210px,65vw);max-height:min(230px,62vh);overflow:auto;padding:5px;border:1px solid #a38a58;border-radius:5px;background:#fff4dc;box-shadow:0 4px 14px #0006}.csort .choices [aria-pressed="true"]{background:#203852;color:#fff;border-color:#203852}
.cpick small{font-size:10px;font-weight:800}.cmetric{color:#5b381a}
@media(max-height:420px){.cpbar,.csort{padding:2px;gap:3px}.cpbar .btn,.csort summary,.csort button{min-height:26px;font-size:12px}.cpbar .cchip{padding:2px 5px;font-size:12px}}
.tslot.mv,.tslot.gv{cursor:pointer}#charw .tslot.lrn{position:relative;background-image:url(${A0}ui/jv_ui_trait_slot_empty.webp);color:#2b2118!important;opacity:1}#charw .tslot.lrn i{position:absolute;left:15%;right:auto;bottom:6px;height:4px;background:#1f3f66;max-width:70%}.tslot.gv{outline:2px dashed #1f3f66;outline-offset:-4px}
.tnew{background:#9b2d20;color:#fff;border-radius:8px;padding:0 5px;font-size:12px}
.tach{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:4px}.trow{position:relative;border:1.5px solid #b9a77f;border-radius:5px;padding:3px 6px;font-size:12px;background:#f7efd9;overflow:hidden}
.trow b{font-size:12px}.trow span{float:right;color:#9b6a1e;letter-spacing:-1px}.trow small{display:block;color:#5a4a36}.trow i{position:absolute;left:0;bottom:0;height:3px;background:#1f3f66}
@media (max-height:460px){.cpick img{width:28px;height:34px}.cpick{min-width:38px;font-size:10px}.cbust .plate b{font-size:15px}.cbust .plate small{font-size:10px}.ci{width:18px;height:18px}.cmain{border-width:16px;border-image-width:16px}.crow{margin:1px 0;font-size:13px}.cbar{height:11px}.chead .btn{min-height:38px;padding:3px 10px;font-size:14px}}
@media (max-width:820px){.cgrid2{grid-template-columns:1fr}}
@media (max-height:420px){.cwrap{padding-top:max(4px,env(safe-area-inset-top));padding-bottom:max(4px,env(safe-area-inset-bottom));gap:6px}.cpick span{display:none}.cpick{min-width:0;padding:1px}.cpick img{width:26px;height:30px}.cpicks{padding-bottom:2px;margin-bottom:2px}.chead{padding:0 2px 3px;gap:4px}.chead .btn{min-height:30px;padding:2px 8px;font-size:13px}.crow .lb small{display:none}.crow{grid-template-columns:90px 1fr 34px}.cmain{border-width:12px;border-image-width:12px}.csec{margin:4px 0 2px}}
@media (orientation:portrait) and (max-width:700px){.cwrap{flex-direction:column;align-items:center;height:100%}.cbust{height:26vh;max-width:none;flex:0 0 auto}.cmain{width:100%;flex:1;min-height:0;border-width:16px;border-image-width:16px}.crow{grid-template-columns:96px 1fr 34px}.csec{flex-wrap:wrap}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const scr=document.createElement('div');scr.id='charw';scr.className='scr';document.body.appendChild(scr);
let tab='stat',back=null,who='hero',cSort='default',cDir=1;
const CSORT=[['default','기본'],['name','이름'],['grade','등급'],...ST.map((label,i)=>['st'+i,label]),...SK.map(([label,id])=>[id,label])];
const sdir=k=>k==='name'||k==='default'?1:-1;
function postBar(){
 if(!window.JVPOST?.open)return '';
 const lk=JVPOST.combatLock(),able=(JV.S.fleet||[]).length;
 return `<div class="cpbar"><span class="cchip">지금 직책: <b>${JVPOST.roleOf(who)}</b></span><button class="btn sm main" data-cpost="1" ${lk||!able?'disabled':''}>⚓ 직책 배치</button><button class="btn sm" data-cauto="1" ${lk||!able?'disabled':''}>직책 자동 분배</button>${lk?`<small class="cpwhy">${lk}</small>`:''}${window.JVDISMISS?.buttonHTML(who)||''}</div>`;
}
function sortBar(){
 const keyLabel=CSORT.find(([k])=>k===cSort)?.[1]||'기본';
 return `<div class="csort"><span>인물 정렬</span><details><summary data-csort-menu aria-label="인물 정렬 기준: ${keyLabel}">${keyLabel} ▾</summary><div class="choices">${CSORT.map(([k,n])=>`<button data-csort-key="${k}" aria-pressed="${k===cSort}">${n}</button>`).join('')}</div></details><button data-cdir aria-label="정렬 방향: ${cSort==='default'?'기본':cDir===1?'오름차순':'내림차순'}" ${cSort==='default'?'disabled':''}>${cSort==='default'?'기본':cDir===1?'▲ 오름':'▼ 내림'}</button></div>`;
}
function hrate(a){if(a>=100)return 120;if(a>=96)return 115;if(a>=91)return 110;if(a>=86)return 105;if(a>=80)return 100;return 100-5*(Math.floor((79-a)/10)+1);}
function hero(){const S=JV.S;const H=JV.HEROES.find(h=>h.id===S.hero)||JV.HEROES[0];const D=window.JVDUEL&&JVDUEL.DH[S.hero];
 if(!S.traits)S.traits=((window.JV_TSTART||{})[S.hero]||[]).slice();
 if(!S.skill)S.skill=Object.assign({},HSK[S.hero]||{});
 const party=(S.party||[]).filter(m=>window.JVCOMP&&JVCOMP.C[m.id]);if(who!=='hero'&&!party.some(m=>m.id===who))who='hero';
 const TR=window.JVTR;
 if(who==='hero'){const L=TR?TR.list('hero'):S.traits.map(t=>[t,0]);
  return {isH:1,id:H.id,ko:H.ko,line1:`${H.sex} · ${H.age}세 · 주인공`,line2:H.who,bust:`${A0}portraits/jv_pt_${H.id}.webp`,alt:`${A0}portraits/jv_pt_${H.id}.webp`,H,st:(D&&D.st)||[60,60,60,60,60],tr:L.map(x=>x[0]),fix:L.map(x=>x[1]),lr:L.map(x=>x[2]),sk:S.skill,lang:window.JVLANG?JVLANG.rawOf('hero'):(S.lang||HLANG[S.hero]||[]),skill:H.skill,role:'기함 선장',aff:null};}
 const m=party.find(x=>x.id===who),c=JVCOMP.C[who];const L=TR?TR.list(who):[];
 if(!S.cskill)S.cskill={};if(!S.cskill[who])S.cskill[who]=TR?TR.compSkill(who):{};
 return {isH:0,id:who,ko:c.ko,line1:c.who.split(' · ')[0]+' · '+(window.JVPOST?JVPOST.roleOf(who):c.role),line2:c.who,bust:window.JVRC?.srcOf?.(c,who)||`${A0}portraits/jv_pt_${c.pt||who}.webp`,alt:window.JVRC?.portraitFallback?.(c,who)||`${A0}portraits/jv_pt_${c.pt||"n_euro_captain"}.webp`,st:c.st,tr:L.map(x=>x[0]),fix:L.map(x=>x[1]),lr:L.map(x=>x[2]),sk:S.cskill[who],lang:window.JVLANG?JVLANG.rawOf(who):((TR&&TR.CT[who]||{}).lang||[]),skill:c.skill,role:c.role,aff:m.aff};}
const ic=i=>`<span class="ci" style="background-position:${i/15*100}% 0"></span>`;
function bar(lb,sub,v,cls,mark,ii,shown){return `<div class="crow"><div class="lb"><b>${ii>=0?ic(ii):''}${lb}</b>${sub?`<small>${sub}</small>`:''}</div><div class="cbar ${cls||''}"><i style="width:${Math.min(100,v)}%"></i>${mark?`<em style="left:${mark}%"></em>`:''}</div><div class="v">${shown!=null?shown:v}</div></div>`;}
function tslot(tid,fixed,cls,lr){const T=window.JV_TRAITS||{};const x=T[tid];if(!x)return `<div class="tslot e">빈칸</div>`;const TR=window.JVTR;
 if(lr){const S=JV.S,need=TR.NEED[TR.tier(tid)]||20,key='L'+S.tlearn.indexOf(lr);return `<div class="tslot lrn tnm${cls||''}" data-tsel="${key}"><b>📖 ${x[0]}${'★'.repeat(x[3])}</b><small>${lr.xp}/${need}일</small><i style="width:${lr.xp/need*100}%"></i></div>`;}
 return `<div class="tslot tnm${x[4]==='전설'?' u':''}${cls||''}" data-tsel="${tid}"><b>${fixed?'🔒 ':''}${x[0]}${'★'.repeat(x[3])}</b></div>`;}
// v0.5.8 J: 특성 칸은 이름만, 누르면 자세한 설명 창(#tpop) — 주기·빼기는 창 안 단추로
const SERN={survey:'측량',wind:'바람',storm:'폭풍',gun:'포술',fleet:'제독',sword:'칼',gise:'기세',anchor:'닻줄',trade:'상재',diplo:'외교',lead:'지원'};
function tpopHTML(key,kind){const S=JV.S,T=window.JV_TRAITS||{},TR=window.JVTR;const lr=/^L\d+$/.test(key)?S.tlearn[+key.slice(1)]:null;const tid=lr?lr.t:key;const x=T[tid];if(!x)return '';
 const tier=TR?TR.tier(tid):'';const sr=TR&&TR.ser(tid);const nm=hero().ko;
 const how=x[1]==='고유'?'그 인물만 가진 고유 특성이에요. 뺄 수 없어요.':tier==='상'?'상급 특성: 업적·이벤트·스승의 시험으로만 얻어요.':`${tier}급 특성: 항구 주막 🥋 수련소의 수련서로 익힐 수 있어요 (${(TR&&TR.NEED[tier])||20}일).`;
 let ser='';if(sr){ser=`<div class="tpser">${[1,2,3].map(g=>{const y=T[sr[0]+g];return y?`<span class="${g===sr[1]?'on':''}">${'★'.repeat(g)} ${y[0]}<small>${y[2]}</small></span>`:'';}).join('')}</div><p class="tpn">같은 「${SERN[sr[0]]||''}」 계열은 가장 높은 등급 하나만 적용돼요.</p>`;}
 let st='';if(lr){const need=(TR&&TR.NEED[tier])||20;st=`<div class="tpbar"><i style="width:${lr.xp/need*100}%"></i></div><p class="tpn">📖 ${lr.who?'수련 중':'특성첩에 있는 수련서'} · 익힘 ${lr.xp}/${need}일 (항해한 날마다 +1)</p>`;}
 const btn=kind==='gv'?`<button class="btn main" data-tact="gv" data-tk="${key}">${lr?'📖 '+nm+'의 칸에 끼우기':'🎁 '+nm+'에게 주기'}</button>`:kind==='mv'?`<button class="btn" data-tact="mv" data-tk="${key}">특성첩으로 빼기</button>`:`<span class="tpn">🔒 ${x[1]==='고유'?'고유 특성':'처음부터 가진 특성'} · 뺄 수 없어요</span>`;
 return `<div class="tpbox${x[4]==='전설'?' u':''}"><div class="tphd"><b>${x[0]}${'★'.repeat(x[3])}</b><span class="tg">${x[1]}</span>${tier&&tier!=='고유'?`<span class="tg">${tier}급</span>`:''}${x[4]==='희귀'?'<span class="tg h">희귀</span>':''}</div>
 <div class="tpfx"><small>효과</small>${x[2].split(/,\s*/).map(t=>`<div>• ${t}</div>`).join('')}</div>${st}${ser}<p class="tpn">${how}</p><div class="row" style="justify-content:center;gap:8px;margin-top:6px">${btn}<button class="btn" data-tact="x">닫기</button></div></div>`;}
function tpop(key,kind){document.getElementById('tpop')?.remove();const h=tpopHTML(key,kind);if(!h)return;const d=document.createElement('div');d.id='tpop';d.innerHTML=h;document.body.appendChild(d);try{sfx('ui_page',.5);}catch(x){}
 d.addEventListener('click',e=>{const b=e.target.closest('[data-tact]');if(e.target===d||b&&b.dataset.tact==='x'){d.remove();return;}if(b){d.remove();tact(b.dataset.tk,b.dataset.tact);}});}
function tact(tid,kind){const TR=window.JVTR;if(!TR)return;let err='';const cb=scr.querySelector('.cbody'),top=cb?cb.scrollTop:0;
  const tnm=/^L\d+$/.test(tid)?(JV.S.tlearn[+tid.slice(1)]||{}).t:tid;if(kind==='gv'){err=TR.give(tid,who);if(!err){JV.toast(/^L/.test(tid)?`📖 「${TR.nm(tnm)}」 수련서를 ${hero().ko}의 칸에 끼웠어요. 항해하면 익힘이 쌓여요`:`「${TR.nm(tnm)}」을(를) ${hero().ko}에게 줬어요`);try{sfx('ui_levelup',.7);}catch(x){}}}
  else if(kind==='mv'){err=TR.take(tid,who);if(!err){JV.toast(`「${TR.nm(tnm)}」을(를) 빼서 특성첩에 넣었어요${/^L/.test(tid)?' (익힘은 그대로 남아요)':''}`);try{sfx('ui_page',.6);}catch(x){}}}
  if(err){JV.toast(err);try{sfx('ui_wrong',.6);}catch(x){}return;}try{JV.autosave();}catch(x){}draw();const nb=scr.querySelector('.cbody');if(nb)nb.scrollTop=top;}
let bioSave=null;
const expandedBio=new Set();
function bioHTML(id){
 if(bioSave!==JV.S){bioSave=JV.S;expandedBio.clear();}
 const bio=window.JVBIO?.of?.(id);
 if(!bio)return '';
 const hook=typeof bio.hook==='string'?bio.hook.trim():'';
 const paragraphs=(Array.isArray(bio.story)?bio.story:[]).filter(x=>typeof x==='string'&&x.trim());
 if(!hook&&!paragraphs.length)return '';
 const text=str=>str.replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]);
 return paragraphs.length?`<details class="cbio"${expandedBio.has(id)?' open':''}><summary><span class="cbio-title">인물 이야기</span>${hook?`<span class="cbio-hook">${text(hook)}</span>`:''}</summary><div class="cbio-content">${paragraphs.map(x=>`<p>${text(x)}</p>`).join('')}</div></details>`:
  `<section class="cbio"><div class="cbio-content"><b class="cbio-title">인물 이야기</b><span class="cbio-hook">${text(hook)}</span></div></section>`;
}
function body(){const S=JV.S,c=hero(),T=window.JV_TRAITS||{},TR=window.JVTR;let h='';
 if(tab==='stat'){h+=bioHTML(c.isH?'hero':c.id)+(window.JVSIG?.profile(c.id,S)||'')+`<div class="csec">능력치 <small>1~100 · 빨간 점선 = 전설 평균</small></div>`;
  const avg=[69,60,80,71,66];c.st.forEach((v,i)=>h+=bar(ST[i],STX[i],v,'',avg[i],i));
  if(window.JVITEM){const ib=JVITEM.stB(c.isH?'hero':c.id);if(ib.some(v=>v))h+=`<p style="font-size:13px;margin:2px 0">🎒 장비 보너스: ${ib.map((v,i)=>v?ST[i]+' +'+v:'').filter(Boolean).join(' · ')} <small>(아래 능력치 효과에도 모두 더해져요)</small></p>`;}
  if(window.JVSTAT&&c.isH){const L=JVSTAT.lines();h+=`<div class="csec">⚙ 지금 능력치 효과 <small>장비 포함 · 60이 기준 · 80이면 확실히 느껴져요 ★</small></div><div class="stfx">${L.map((l,i)=>`<div><b>${ST[i]}</b> ${l.join(' · ')}</div>`).join('')}</div>`;}
  h+=`<div class="csec">합계 <small>${c.st.reduce((a,b)=>a+b,0)} · 전설 평균 345 · 일반 선장 241</small></div>`;
  const cap=window.JVSK?.capPoints?.()||1000;
  h+=`<div class="csec" data-detail-anchor="skills">숙련 <small>${window.JVSK?.capInfo?.()||'최대 Lv10'}</small></div><div class="cgrid2">`;
  SK.forEach(([k,id],j)=>{const v=Math.floor(c.sk[id]||0),L=window.JVSK?.lv?.(v)??Math.min(10,Math.floor(v/100));
   const txt=L>=10?'최고 · 1000':v>cap?`${v}/1000 · 기존 숙련 유지 · 성장 제한`:v>=cap?`${v}/1000 · 현재 성장 상한 도달`:`${v}/1000 · 다음 레벨까지 ${(L+1)*100-v}`;
   h+=bar(k+` Lv${L}`,txt,v/10,'sk',cap<1000?cap/10:0,5+j,v);});h+='</div>';
  h+=`<div class="csec"><span>${ic(13)}말</span> ${window.XP?XP('함대에 그 항구 말을 아는 사람이 있으면 <b>🟢 통함</b>, 공통어(한문·아랍어·라틴어 등)만 통하면 <b>🟡 반쯤</b>(값 3% 불리 ★), 둘 다 없으면 <b>🔴 보급만</b>.<br>📖는 배우는 중인 말이에요(50이면 반쯤, 100이면 통함).'):''}</div><div class="cchips">${window.JVLANG?JVLANG.charHTML(c):c.lang.map(l=>`<span class="cchip">🗣 ${l}</span>`).join('')}</div>`;}
 if(tab==='trait'){if(TR)TR.init();const book=(S.tbook||[]);S.tnew=0;
  h+=`<div class="csec" data-detail-anchor="traits"><span>${ic(15)}${c.ko}의 특성 ${c.tr.length}/15</span> <small>🔒 = ${c.isH?'고유 특성(뺄 수 없음)':'처음부터 가진 특성(뺄 수 없음)'} · 누르면 자세한 설명</small></div><div class="tgrid">`;
  for(let k=0;k<15;k++)h+=k<c.tr.length?tslot(c.tr[k],c.fix[k],c.fix[k]?'':' mv',c.lr[k]):`<div class="tslot e">빈칸</div>`;h+='</div>';
  const scrolls=(S.tlearn||[]).filter(l=>!l.who);
  h+=`<div class="csec"><span>📜 특성첩 ${book.length+scrolls.length}</span> <small>얻었지만 아직 아무도 안 가진 특성 · 누르면 설명·「주기」</small></div>`;
  h+=book.length+scrolls.length?`<div class="tgrid">${book.map(t=>tslot(t,0,' gv')).join('')}${scrolls.map(l=>tslot(l.t,0,' gv',l)).join('')}</div>`:`<p style="font-size:13px;color:#6a5a44">비어 있어요. 항구 주막의 🥋 수련소에서 하급·중급 수련서를 사거나, 아래 업적·스승의 시험으로 상급 특성을 얻으면 여기 들어와요. 📖 수련서는 칸에 끼워 두면 항해한 날마다 익힘이 쌓여요. 같은 계열은 더 높은 등급을 주면 낮은 등급이 특성첩으로 돌아와 다른 동료에게 줄 수 있어요.</p>`;
  h+=`<div class="csec"><span>🏅 특성 얻는 법</span> <small>🥋 수련소(하·중급) · ★ 업적 · 🧑‍🏫 스승의 시험 · 📖 이야기 사건·발견·왕명(나중)</small></div>${TR?TR.achHTML():''}
  <p style="font-size:13px;margin:4px 0">🧑‍🏫 <b>스승의 시험</b>(상급·희귀): ${TR?TR.MASTERS.map(m=>`${m[0].split('(')[0]} 「${(T[m[1]]||[m[1]])[0]}」${S.trm&&S.trm[m[1]]?'✓':''}`).join(' · '):''} — 그 항구 주막에서, 일행 중 누군가 해당 능력치 75 이상이면 통과.</p>`;}
 if(tab==='eq'&&window.JVITEM)h+=JVITEM.charHTML(c.isH?'hero':c.id);
 if(tab==='rec'){const d=S.duel||{win:0,lose:0,spFinish:0,cancel:0};
  if(c.isH)h+=`<div class="csec">직책 기록</div><div class="cchips"><span class="cchip">호감도 — (주인공) · 발휘율 100%</span></div>
  <div class="csec">기록</div><div class="cchips"><span class="cchip">항해 ${S.day}일</span><span class="cchip">가 본 바다 ${S.visited.length}/16</span><span class="cchip">들른 항구 ${S.seenPorts.length}</span><span class="cchip">1대1 ${d.win}승 ${d.lose}패</span><span class="cchip">필살기 마무리 ${d.spFinish}</span><span class="cchip">맞필살 상쇄 ${d.cancel}</span><span class="cchip">폭풍 ${S.storms||0}번</span><span class="cchip">거래 ${S.traded||0}번</span></div>`;
  else h+=`<div class="csec">직책 기록</div><div class="cchips"><span class="cchip">호감도 ${c.aff} · 발휘율 ${hrate(c.aff)}%</span></div><p style="font-size:13px">${c.line2}</p>`;
  h+=`<div class="csec">고유 능력</div><p style="font-size:14px">${c.skill}</p>`;
  h+=`<div class="csec">함께하는 사람 <small>${(S.party||[]).length+1}명 · 누르면 그 사람 창으로</small></div><div class="tgrid cmates" tabindex="0" aria-label="함께하는 사람 목록">${mates().map(([id,nm,sub,src,metric])=>`<button class="cmate${id===who?' on':''}" data-cw="${id}"><img src="${src}" ${faceAttrs(id)} alt=""><div><b>${nm}</b><small>${sub}</small>${metric?`<small class="cmetric">${metric}</small>`:''}</div></button>`).join('')}</div>`;}
 return h;}
function faceAttrs(id){const c=id==='hero'?null:window.JVCOMP?.C?.[id];return window.JVRC?.portraitAttrs?.(c,id)||"";}
function mates(){
 const S=JV.S,H=JV.HEROES.find(h=>h.id===S.hero)||JV.HEROES[0];
 const r=[['hero',H.ko,'주인공 · '+(window.JVPOST?JVPOST.roleOf('hero'):'기함 선장'),`${A0}portraits/jv_pt_${H.id}.webp`]];
 for(const m of (S.party||[])){const c=window.JVCOMP&&JVCOMP.C[m.id];if(c)r.push([m.id,c.ko,`${window.JVPOST?JVPOST.roleOf(m.id):c.role} · 호감 ${m.aff}`,window.JVRC?.srcOf?.(c,m.id)||`${A0}portraits/jv_pt_${c.pt||m.id}.webp`]);}
 if(cSort==='default')return r;
 const label=CSORT.find(([k])=>k===cSort)?.[1]||'';
 const rows=r.map((row,index)=>{
  const [w,name]=row;let value,detail='';
  if(cSort==='name')value=name;
  else if(cSort==='grade'){
   const g=window.JVCOMP?.grade?.(w)||'E';value=({L:3,E:2,N:1})[g]||0;
   detail=w==='hero'?'주인공':({L:'전설',E:'에픽',N:'노멀'})[g];
  }else if(cSort.startsWith('st')){
   const st=window.JVSTAT?.st(w)||(w==='hero'?window.JVDUEL?.DH?.[S.hero]?.st:window.JVCOMP?.C?.[w]?.st)||[];
   value=st[Number(cSort.slice(2))]||0;detail=label+' '+value;
  }else{
   const skill=w==='hero'?(S.skill||HSK[S.hero]):(S.cskill?.[w]||window.JVTR?.compSkill(w));
   value=(skill?.[cSort]||0)+(window.JVITEM?.skB?.(w)?.[cSort]||0)*10;detail=label+' '+Math.floor(value);
  }
  return {row,index,value,detail};
 });
 rows.sort((a,b)=>(cSort==='name'?a.value.localeCompare(b.value,'ko'):a.value-b.value)*cDir||a.index-b.index);
 return rows.map(({row,detail})=>[...row,detail]);
}
function draw(){const c=hero();const S=JV.S;const nb=(S.tbook||[]).length;
 const roster=mates(),at=roster.findIndex(([id])=>id===who);
 const sel=roster.map(([id,nm,,src,metric])=>`<button class="cpick${id===who?' on':''}" data-cw="${id}" title="${nm}${metric?' · '+metric:''}" aria-label="${nm}${metric?', '+metric:''}"><img src="${src}" ${faceAttrs(id)} alt=""><span>${nm.split(' ')[0]}</span>${metric?`<small class="cmetric">${metric}</small>`:''}</button>`).join('');
 scr.innerHTML=`<div class="cwrap"><div class="cbust"><img class="img ${c.isH||!window.JVCOMP||!JVCOMP.grade?'':'g'+JVCOMP.grade(c.id)}" src="${c.bust}" ${faceAttrs(c.isH?'hero':c.id)} onerror="this.onerror=null;this.src='${c.alt}'"><img class="frm" src="${A0}ui/jv_ui_char_frame.webp" alt=""><div class="plate"><b>${c.ko}</b><small>${c.line1}</small><small>${c.line2}</small></div></div>
 <section class="cmain">${sortBar()}<div class="cpicknav"><button class="sg-step" data-cstep="-1" aria-label="이전 인물"${at<=0?' disabled':''}>‹</button><div class="cpicks">${sel}</div><button class="sg-step" data-cstep="1" aria-label="다음 인물"${at>=roster.length-1?' disabled':''}>›</button></div><header class="chead"><button class="btn sm${tab==='stat'?' main':''}" data-ct="stat">능력·숙련</button><button class="btn sm${tab==='trait'?' main':''}" data-ct="trait">특성 ${c.tr.length}/15${nb?` <span class="tnew">📜${nb}</span>`:''}</button><button class="btn sm${tab==='rec'?' main':''}" data-ct="rec">직책·기록</button>${window.JVITEM?`<button class="btn sm${tab==='eq'?' main':''}" data-ct="eq">🎒 장비</button>`:''}<span class="sp"></span><button class="btn sm" data-ct="close">✕ 닫기</button></header>
 ${postBar()}<div class="cbody">${body()}</div></section></div>`;}
function scrollY(){return scr.querySelector('.cbody')?.scrollTop||0;}
function restore(focus,top){const box=scr.querySelector('.cbody');if(box)box.scrollTop=top;scr.querySelector(focus)?.focus();}
scr.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(e.key==='Escape'&&scr.querySelector('.csort details[open]')){
  e.preventDefault();scr.querySelector('.csort details').open=false;scr.querySelector('[data-csort-menu]')?.focus();
 }else if(e.key==='Escape'){
  const details=scr.querySelector('.cbio[open]');
  if(details){e.preventDefault();details.open=false;expandedBio.delete(who);details.querySelector('summary')?.focus();}
 }
});
scr.addEventListener('toggle',e=>{if(!e.target.matches?.('details.cbio')||!scr.contains(e.target))return;
 if(e.target.open)expandedBio.add(who);else expandedBio.delete(who);
},true);
scr.addEventListener('click',e=>{const TR=window.JVTR;
 const depart=e.target.closest('[data-cdismiss]'),rejoin=e.target.closest('[data-crejoin]');
 if(depart&&window.JVDISMISS){if(!depart.disabled)JVDISMISS.openConfirm(depart.dataset.cdismiss,()=>{who='hero';draw();},depart);return;}
 if(rejoin&&window.JVDISMISS){JVDISMISS.openRejoin(()=>draw(),rejoin);return;}
 const role=e.target.closest('[data-cpost],[data-cauto]');
 if(role&&window.JVPOST){if(role.disabled)return;
  const t0=tab,b0=back,w0=who,top=scrollY(),isAuto=role.hasAttribute('data-cauto');
  JVPOST.open(()=>{open(t0,b0,w0);restore(isAuto?'[data-cauto]':'[data-cpost]',top);},JVPOST.shipOf(w0)??0,{preview:isAuto});return;
 }
 const sk=e.target.closest('[data-csort-key]');
 if(sk){
  const next=sk.dataset.csortKey,top=scrollY();cDir=next===cSort&&next!=='default'?-cDir:sdir(next);cSort=next;
  draw();restore('[data-csort-menu]',top);return;
 }
 if(!e.target.closest('.csort details')){const menu=scr.querySelector('.csort details[open]');if(menu)menu.open=false;}
 if(e.target.closest('[data-cdir]')){if(cSort==='default')return;cDir=-cDir;const top=scrollY();draw();restore('[data-cdir]',top);return;}
 const step=e.target.closest('[data-cstep]'),w=e.target.closest('[data-cw]');
 if(step||w){
  const rows=mates(),at=rows.findIndex(([id])=>id===who),dir=Number(step?.dataset.cstep)||0;
  const target=step?rows[at+dir]?.[0]:w.dataset.cw;if(!target||target===who)return;
  const body=scr.querySelector('.cbody'),grid=scr.querySelector('.cpicks'),left=grid.scrollLeft;
  const pos=window.JVSHOPGRID?.captureScroll(body)||{top:body.scrollTop,left:0};
  who=target;try{sfx('ui_page',.6);}catch(x){}draw();
  const newBody=scr.querySelector('.cbody'),newGrid=scr.querySelector('.cpicks');
  if(window.JVSHOPGRID)JVSHOPGRID.restoreScroll(newBody,pos);else newBody.scrollTop=pos.top;
  newGrid.scrollLeft=left;const selected=newGrid.querySelector('.cpick.on');if(selected){
   const r=newGrid.getBoundingClientRect(),t=selected.getBoundingClientRect();
   if(t.left<r.left)newGrid.scrollLeft+=t.left-r.left;else if(t.right>r.right)newGrid.scrollLeft+=t.right-r.right;
  }
  if(step)scr.querySelector('[data-cstep="'+dir+'"]:not(:disabled)')?.focus({preventScroll:true});
  return;
 }
 const ts=e.target.closest('[data-tsel]');if(ts&&TR&&tab==='trait'){tpop(ts.dataset.tsel,ts.classList.contains('gv')?'gv':ts.classList.contains('mv')?'mv':'');return;}
 const b=e.target.closest('[data-ct]');if(!b)return;try{sfx('ui_page',.6);}catch(x){}const k=b.dataset.ct;
 if(k==='close'){scr.classList.remove('on');if(back)back();return;}tab=k;draw();});
function open(t,onBack,w){tab=t||'stat';back=onBack||null;if(w)who=w;draw();document.querySelectorAll('.scr').forEach(x=>x.classList.toggle('on',x===scr));try{sfx('ui_scroll',.6);}catch(x){}}
// 해전에서는 기존 인물 능력치·숙련 표를 읽기만 하고 배치·장비 조작을 내보내지 않는다.
const rosterEsc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const rosterCSS=document.createElement('style');
rosterCSS.textContent=`
#navw .nroster-open{margin:0 0 0 auto;flex:none;min-height:33px;padding:2px 6px;font-size:11px;white-space:nowrap}
#nroster{box-sizing:border-box;color:#332719;background:#f3e7cf;border:2px solid #917043;border-radius:12px;width:min(calc(100% - 20px),520px);height:auto;max-height:86dvh;margin:auto;padding:0;overscroll-behavior:contain;box-shadow:0 8px 34px #000a}
#nroster::backdrop{background:#08111799}
#nroster .nr-head{position:sticky;z-index:1;top:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 10px;background:#4a3927;color:#ffefd0}
#nroster .nr-head button{min-height:40px;flex:none}
#nroster .nr-content{padding:8px 10px 12px}
#nroster .nr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,105px),1fr));gap:6px}
#nroster .nr-grid button{display:flex;flex-direction:column;align-items:center;gap:3px;line-height:1.2;margin:0;padding:5px;min-height:86px;overflow-wrap:anywhere;white-space:normal}
#nroster img.nr-face{display:block;width:42px;height:54px;aspect-ratio:7/9;object-fit:contain;background:#d3bf9c;border:1px solid #a48555;border-radius:3px}
#nroster .nr-identity{display:flex;align-items:center;gap:10px;margin:7px 0}
#nroster .nr-identity img.nr-face{width:56px;height:72px}
#nroster .cgrid2{grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr))}
#nroster .nr-traits{padding-left:18px}
`;
document.head.appendChild(rosterCSS);
let roster=null;
function navalRosterButton(sh,bat){
 return sh.side==='p'&&Number.isInteger(sh.fi)&&sh.fi>=0&&JV.S?.fleet?.[sh.fi]&&!bat.prep&&!bat.over?'<button class="btn sm nroster-open" type="button" data-nroster-open>승선 동료</button>':'';
}
function navalRoles(ship){
 const s=JV.S,i=ship.fi,f=s.fleet[i],roles=window.JVPOST;
 if(!f||!roles)return [];
 const valid=w=>w==='hero'||(window.JVCOMP?.C?.[w]&&(s.party||[]).some(m=>m.id===w&&!m.fl&&!m.home));
 const rows=[];
 const add=(items,p,flag)=>{for(const [key,label] of items){const w=key==='cap'&&!flag&&i===0?'hero':p?.[key];if(valid(w))rows.push({w,label});}};
 add(roles.SLOTS,f.posts,false);if(i===0)add(roles.FLAG,s.fpost,true);
 return rows;
}
function rosterPerson(w){
 const s=JV.S,id=w==='hero'?s.hero:w,c=w==='hero'?JV.HEROES.find(h=>h.id===id):window.JVCOMP?.C?.[w];
 const alt=w==='hero'?`${A0}portraits/jv_pt_${id}.webp`:window.JVRC?.portraitFallback?.(c,id)||`${A0}portraits/jv_pt_${c?.pt||id}.webp`;
 const src=w==='hero'?alt:window.JVRC?.srcOf?.(c,id)||alt;
 return {name:c?.ko||'동료',skill:c?.skill,face:`<img class="nr-face" alt="" src="${rosterEsc(src)}" data-nr-alt="${rosterEsc(alt)}">`};
}
function openNavalRoster(){
 const bat=window.JVNAV?.B,ship=bat?.sel;
 if(!ship||!navalRosterButton(ship,bat)||!document.querySelector('#navw.on')||bat.board||document.querySelector('#navw #nPop .npop'))return;
 roster?.close();const roles=navalRoles(ship),name=rosterEsc(ship.ko);
 const d=document.createElement('dialog');d.id='nroster';d.setAttribute('aria-labelledby','nr-title');
 const header=t=>`<div class="nr-head"><b id="nr-title">${t}</b><button type="button" class="btn sm" data-nr-close>닫기</button></div>`;
 const list=()=>{d.innerHTML=header(name+' · 승선 동료')+`<div class="nr-content">${roles.length?'<div class="nr-grid">'+roles.map(({w,label},i)=>{const c=rosterPerson(w);return `<button type="button" class="btn sm" data-nr-i="${i}">${c.face}<b>${rosterEsc(c.name)}</b><small>${rosterEsc(label)}</small></button>`;}).join('')+'</div>':'<p>이 배에 직책을 맡은 동료가 없어요.</p>'}${bat.auto?'<small>창을 보는 동안에도 자동전투는 계속돼요.</small>':''}</div>`;};
 const show=i=>{const {w,label}=roles[i],c=rosterPerson(w),prev=[who,tab];let stats,traits;
  try{who=w;tab='stat';stats=body();traits=hero().tr.map(k=>window.JV_TRAITS?.[k]).filter(Boolean);}
  finally{[who,tab]=prev;}
  d.innerHTML=header(rosterEsc(c.name)+' · 인물 정보')+`<div class="nr-content"><button type="button" class="btn sm" data-nr-back>← 승선 동료</button><div class="nr-identity">${c.face}<div><b>${rosterEsc(c.name)}</b><br><small>${name} · ${rosterEsc(label)}</small></div></div>${c.skill?`<section class="pcard"><b>고유 능력</b><p>${rosterEsc(c.skill)}</p></section>`:''}${stats}${traits?.length?`<div class="csec">특성</div><ul class="nr-traits">${traits.map(t=>`<li><b>${rosterEsc(t[0])}</b> · ${rosterEsc(t[1])}</li>`).join('')}</ul>`:''}</div>`;
  d.querySelectorAll('.nr-content button:not([data-nr-back]),.nr-content a,.nr-content input,.nr-content select').forEach(e=>e.remove());d.scrollTop=0;d.querySelector('[data-nr-back]').focus();
 };
 list();document.body.append(d);roster=d;let current=-1;
 d.addEventListener('error',e=>{const im=e.target;if(im.matches?.('img[data-nr-alt]')&&im.dataset.nrAlt){const src=im.dataset.nrAlt;delete im.dataset.nrAlt;if(im.getAttribute('src')!==src)im.src=src;}},true);
 d.addEventListener('close',()=>{if(roster===d)roster=null;d.remove();document.querySelector('#navw.on [data-nroster-open]')?.focus();},{once:true});
 d.addEventListener('keydown',e=>e.stopPropagation());
 d.addEventListener('click',e=>{if(e.target.closest('[data-nr-close]'))d.close();else if(e.target.closest('[data-nr-back]')){list();d.scrollTop=0;d.querySelector(`[data-nr-i="${current}"]`)?.focus();}else if(e.target.closest('[data-nr-i]'))show(current=+e.target.closest('[data-nr-i]').dataset.nrI);});
 d.showModal();d.querySelector('[data-nr-close]').focus();
 (function watch(){if(!d.open)return;if(window.JVNAV?.B!==bat||bat.over||bat.board||!document.querySelector('#navw.on'))d.close();else requestAnimationFrame(watch);})();
}
document.addEventListener('click',e=>{if(e.target.closest?.('#navw [data-nroster-open]'))openNavalRoster();});
window.JVCHAR={open,HSK,hrate,navalRosterButton};
})();
