// 「세종의 야망」 배별 보급 v0.1 (2026-12-17) — 식량·물을 배마다 따로 싣고, 배별로 채우거나 함대 전체로 사서 나눔
// 바다에서 쓰는 양은 함대 합계(S.food·S.water)에서 빠지고, 배마다 가진 양에 비례해 나눠서 줄어듦. 배를 잃거나 팔면 그 배의 식량·물도 사라짐.
(function(){
"use strict";
const J=()=>window.JV;const S=()=>J()&&J().S;
const RES={food:['식량','섬',2],water:['물','통',.5]};
const DIST={even:['같은 %로 맞춤','모든 배가 같은 비율(%)이 되도록 모자란 배부터'],size:['배 크기 비율','산 양을 배 크기(실을 수 있는 양) 비율대로'],flag:['기함부터','1번 배부터 가득 채우고 남으면 다음 배로']};
const AMT=[['full','가득'],[30,'30일치'],[60,'60일치'],[90,'90일치']];
function SH(f){return J().SHIP[f.id];}
function capOf(f){const s=SH(f);return s?(s.crew*8+4)*3:0;}
function fleet(){const s=S();if(!s.fleet||!s.fleet.length)s.fleet=[{id:s.ship}];s.fleet.forEach(f=>{if(!f.k)f.k='p'+(s.supN=(s.supN||0)+1);});return s.fleet;}
function sig(){return fleet().map(f=>f.k).join(',');}
function distribute(res,amt,mode){const fl=fleet();if(amt<=0)return 0;let left=amt;
 const room=f=>Math.max(0,capOf(f)-(f[res]||0));
 if(mode==='flag'){for(const f of fl){const a=Math.min(room(f),left);f[res]=(f[res]||0)+a;left-=a;if(left<=1e-9)break;}return amt-left;}
 if(mode==='size'){for(let it=0;it<6&&left>1e-9;it++){const op=fl.filter(f=>room(f)>1e-9);const tc=op.reduce((a,f)=>a+capOf(f),0);if(!tc)break;let used=0;for(const f of op){const a=Math.min(room(f),left*capOf(f)/tc);f[res]=(f[res]||0)+a;used+=a;}left-=used;}return amt-left;}
 // even: 같은 비율이 되게 (물 채우기)
 const tot=fl.reduce((a,f)=>a+capOf(f),0);let lo=0,hi=1;const need=t=>fl.reduce((a,f)=>a+Math.max(0,t*capOf(f)-(f[res]||0)),0);
 const n1=need(1);if(n1<=amt){for(const f of fl)f[res]=capOf(f);return n1;}
 for(let i=0;i<40;i++){const m=(lo+hi)/2;if(need(m)>amt)hi=m;else lo=m;}
 let g=0;for(const f of fl){const a=Math.max(0,lo*capOf(f)-(f[res]||0));f[res]=(f[res]||0)+a;g+=a;}return g;}
function sync(){const s=S();if(!s)return;const fl=fleet();
 const fresh=fl.every(f=>f.food==null&&f.water==null);
 if(fresh){for(const r in RES){fl.forEach(f=>f[r]=0);distribute(r,s[r]||0,'size');}s.supSig=sig();return;}
 fl.forEach(f=>{if(f.food==null)f.food=0;if(f.water==null)f.water=0;});
 if(s.supSig&&s.supSig!==sig()){const had=new Set(s.supSig.split(','));const lost=fl.length<had.size||[...had].some(k=>!fl.some(f=>f.k===k));
  if(lost)for(const r in RES)s[r]=fl.reduce((a,f)=>a+(f[r]||0),0);s.supSig=sig();}
 s.supSig=sig();
 for(const r in RES){const tot=fl.reduce((a,f)=>a+(f[r]||0),0);let d=(s[r]||0)-tot;if(Math.abs(d)<1e-6)continue;
  if(d<0){if(tot>0)for(const f of fl)f[r]=Math.max(0,(f[r]||0)+d*(f[r]||0)/tot);}else{const g=distribute(r,d,s.supDist||'even');if(g<d-1e-6)s[r]-= (d-g);}
  for(const f of fl)f[r]=Math.min(capOf(f),f[r]);}}
function price(res,n,p){return J().supBill(res==='food'?n:0,res==='water'?n:0,p);}
function basket(needF,needW,p,gold){
 let food=Math.max(0,Math.floor(needF)),water=Math.max(0,Math.floor(needW));
 const budget=Math.max(0,Math.floor(gold));
 while(food>0&&price('food',food,p)>budget)food=Math.min(food-1,Math.floor(budget/(RES.food[2]*J().supMul(p))+1e-8));
 while(water>0&&J().supBill(food,water,p)>budget)water=Math.min(water-1,Math.max(0,Math.floor((budget/J().supMul(p)-food*RES.food[2])/RES.water[2]+1e-8)));
 return {food,water,cost:J().supBill(food,water,p)};
}
function buyShip(i,res,p){sync();const s=S(),f=fleet()[i];if(!f||!p||s.inPort!==p.i||!['food','water','both'].includes(res))return;
 const needF=res!=='water'?Math.max(0,Math.floor(capOf(f)-f.food)):0,needW=res!=='food'?Math.max(0,Math.floor(capOf(f)-f.water)):0;
 const {food,water,cost}=basket(needF,needW,p,s.gold);
 if(!cost)return J().toast(needF||needW?'돈이 모자라요':'이미 가득해요');
 f.food+=food;f.water+=water;s.food+=food;s.water+=water;s.gold-=cost;
 J().toast(`${i+1}번 배 ${SH(f).ko} · 식량 +${food} · 물 +${water} · −${J().NY(cost)}${food<needF||water<needW?' (가진 돈만큼)':''}`,2600);
 J().sfx&&J().sfx('town_coins',.6);J().autosave();}
function useDay(){const s=S();return (s.crew||0)/40;}
function fleetNeed(res){const s=S(),fl=fleet();const capT=fl.reduce((a,f)=>a+capOf(f),0);const a=s.supAmt||'full';
 let tgt=capT;if(a!=='full'){const u=(J().useDayF?J().useDayF():useDay())*(res==='water'?1.2:1);tgt=Math.min(capT,Math.ceil(u*a));}
 return Math.max(0,Math.floor(tgt-(s[res]||0)));}
function buyFleet(p){sync();const s=S();if(!p||s.inPort!==p.i)return;
 const nf=fleetNeed('food'),nw=fleetNeed('water'),pack=basket(nf,nw,p,s.gold);
 if(!pack.cost)return J().toast(nf||nw?'돈이 모자라요':'이미 넉넉해요');
 const mode=s.supDist||'even',food=distribute('food',pack.food,mode),water=distribute('water',pack.water,mode);
 const cost=J().supBill(food,water,p);
 if(!cost)return J().toast('이미 넉넉해요');
 s.food+=food;s.water+=water;s.gold-=cost;
 J().toast(`⚓ 함대 보급 (${DIST[mode][0]}) · 식량 +${Math.round(food)} · 물 +${Math.round(water)} · −${J().NY(cost)}${pack.food<nf||pack.water<nw?' (가진 돈만큼)':''}`,2600);
 J().sfx&&J().sfx('town_coins',.6);J().autosave();}
function bar(v,m){const w=m?Math.max(0,Math.min(100,v/m*100)):0;return `<span class="jsbar"><i style="width:${w}%;background:${w<25?'#c0533a':w<60?'#d6a23a':'#4d8a4a'}"></i></span>`;}
function css(){if(document.getElementById('jvSupCss'))return;const st=document.createElement('style');st.id='jvSupCss';st.textContent=`
.jsbox{background:#fffaf0cc;border:1px solid #c9b48c;border-radius:8px;padding:8px;margin:6px 0}.jsbox h4{margin:0 0 6px;font-size:15px}
.jsrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0}.jsrow .lb{min-width:74px;font-size:14px}
.jsbar{display:inline-block;width:110px;height:10px;background:#e6dac0;border:1px solid #a98f62;border-radius:5px;overflow:hidden;vertical-align:middle}.jsbar i{display:block;height:100%}
.jsship{display:grid;grid-template-columns:minmax(120px,1.2fr) 2fr 2fr auto;gap:6px;align-items:center;border-top:1px dashed #c9b48c;padding:5px 0;font-size:14px}
.jsship b{font-size:14px}.jsship small{font-size:12px;color:#5a4a34}.jsopt .btn{padding:4px 8px}
@media (max-width:760px){.jsship{grid-template-columns:1fr 1fr}.jsship .bt{grid-column:1/-1}}`;document.head.appendChild(st);}
function html(p){css();sync();const s=S(),fl=fleet();const capT=fl.reduce((a,f)=>a+capOf(f),0);const ds=s.supDist||'even',am=s.supAmt||'full';
 const nf=fleetNeed('food'),nw=fleetNeed('water');const c=J().supBill(nf,nw,p);
 let h=`<div class="jsbox"><h4>⚓ 함대 전체 보급 <small style="font-weight:normal">식량 ${Math.round(s.food)}/${capT}섬 · 물 ${Math.round(s.water)}/${capT}통</small></h4>
 <div class="jsrow jsopt"><span class="lb">얼마나</span>${AMT.map(([k,t])=>`<button class="btn sm${String(am)===String(k)?' main':''}" data-jsamt="${k}">${t}</button>`).join('')}</div>
 <div class="jsrow jsopt"><span class="lb">나누기</span>${Object.keys(DIST).map(k=>`<button class="btn sm${ds===k?' main':''}" data-jsdist="${k}" title="${DIST[k][1]}">${DIST[k][0]}</button>`).join('')}${window.XP?XP(Object.keys(DIST).map(k=>`<b>${DIST[k][0]}</b>: ${DIST[k][1]}`).join('<br>')):''}</div>
 <div class="jsrow"><button class="btn main ${nf+nw<1?'dis':''}" data-jsfleet="1">함대 보급: 식량 ${nf} · 물 ${nw} −${J().NY(c)}</button><small>자동 보급·입항 자동 보급도 이 「나누기」 방식을 따라요</small></div></div>
 <div class="jsbox"><h4>🚢 배마다 보급 <small style="font-weight:normal">배를 잃거나 팔면 그 배에 실린 식량·물도 함께 사라져요</small></h4>`;
 const supplyEntries=fl.map((f,i)=>{const m=capOf(f),fd=f.food||0,wt=f.water||0;const cf=price('food',Math.floor(m-fd),p),cw=price('water',Math.floor(m-wt),p);
  const detail=`<div class="jsship"><div><b>${i+1}번 ${SH(f).ko}</b><br><small>${i===0?'기함 · ':''}최대 ${m}</small></div>
  <div>식량 ${bar(fd,m)} <small>${Math.round(fd)}/${m}</small></div><div>물 ${bar(wt,m)} <small>${Math.round(wt)}/${m}</small></div>
  <div class="bt"><button class="btn sm ${m-fd<1?'dis':''}" data-jship="${i}:food">식량 ${J().NY(cf)}</button> <button class="btn sm ${m-wt<1?'dis':''}" data-jship="${i}:water">물 ${J().NY(cw)}</button> <button class="btn sm main ${m-fd<1&&m-wt<1?'dis':''}" data-jship="${i}:both">둘 다 ${J().NY(J().supBill(Math.floor(m-fd),Math.floor(m-wt),p))}</button></div></div>`;
  return {key:'supply:'+i,name:`${i+1}번 ${SH(f).ko}`,icon:`<img loading="lazy" decoding="async" src="assets/ships/jv_ship_${f.id}_side.webp" alt="${SH(f).ko} 옆모습" onerror="if(!this.dataset.fallback){this.dataset.fallback=1;this.src='assets/ships/jv_ship_${f.id}_top.webp';}else this.style.visibility='hidden'">`,hover:`<small>식량 ${Math.round(fd)}/${m} · 물 ${Math.round(wt)}/${m}</small>`,detail};
 });
 h+=window.JVSHOPGRID?.render?supplyEntries.length?JVSHOPGRID.render(supplyEntries,{label:'배마다 보급',theme:'supply',ship:true}):'':supplyEntries.map(x=>x.detail).join('');

 return h+'</div>';}
document.addEventListener('click',e=>{const b=e.target.closest('[data-jsamt],[data-jsdist],[data-jsfleet],[data-jship]');if(!b||!S())return;e.stopPropagation();const s=S(),d=b.dataset,p=s.inPort!=null?J().PORTS[s.inPort]:null;if(!p)return;
 if(d.jsamt)s.supAmt=d.jsamt==='full'?'full':+d.jsamt;else if(d.jsdist)s.supDist=d.jsdist;else if(d.jsfleet)buyFleet(p);else if(d.jship){const [i,r]=d.jship.split(':');buyShip(+i,r,p);}
 J().sfx&&J().sfx('ui_click',.4);J().portUI('supply');},true);
function shipSup(i){sync();const f=fleet()[i];return f?{food:f.food||0,water:f.water||0,cap:capOf(f)}:null;}
window.JVSUP={sync,html,distribute,buyShip,buyFleet,shipSup,capOf,DIST};
})();
// jv_stat.js — 능력치 5가지가 실제로 어디에 쓰이는지 한곳에 모음 (v0.6.1, J 12-17 "효과 확실히 느껴지도록") ★수치 J 확인 전
// 통솔0 무력1 지력2 매력3 체력4. 기준 60(일반 인물 정도), 80이면 확실히 느껴지게.
(function(){
const J=()=>window.JV,S=()=>window.JV&&JV.S;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function st(w){const s=S();if(!s)return [60,60,60,60,60];let b;
 if(!w||w==='hero'){b=((window.JVDUEL&&JVDUEL.DH[s.hero])||{}).st||[70,70,70,70,70];if(s.hgrow)b=b.map((v,i)=>Math.min(99,v+(s.hgrow[i]||0)));w='hero';}
 else{const c=window.JVCOMP&&JVCOMP.C[w];if(!c)return [60,60,60,60,60];b=c.st;}
 const ib=window.JVITEM?JVITEM.stB(w):[0,0,0,0,0];return b.map((v,i)=>v+(ib[i]||0));}
// 직책 맡은 사람 (k: cap bos nav gun sur / 기함 보직 trd dip med mil). 없으면 null
function postOf(k,fi){const s=S();if(!s)return null;fi=fi||0;const f=(s.fleet||[])[fi];
 if(/^(trd|dip|med|mil)$/.test(k))return (s.fpost||{})[k]||null;const w=f&&f.posts&&f.posts[k];if(w)return w;return (k==='cap'&&fi===0)?'hero':null;}
// 그 일을 맡은 사람의 능력치(없으면 주인공) — 둘 중 높은 쪽
function best(i,keys){let v=st('hero')[i];for(const k of keys){const w=postOf(k);if(w)v=Math.max(v,st(w)[i]);}return v;}
// ── 통솔 ──
function morAdd(){return Math.round((st(postOf('cap')||'hero')[0]-60)*.4)+(window.JVQT?JVQT.morB():0);}            // 백병전 시작 사기
function fatMul(){return cl(1-(st('hero')[0]-60)/200,.8,1.1);}                        // 선원 피로
// ── 무력 ── (백병 지휘 배율 jv_naval offMul 에서 /150)
// ── 지력 ──
function accAdd(fi){const w=postOf('cap',fi);const ji=w?st(w)[2]:52;const mil=postOf('mil');const mj=mil?st(mil)[2]:0;return cl((Math.max(ji,mj)-60)/400,-.05,.1);} // 포 명중
function rumorAdd(){return cl((st('hero')[2]-60)/200,-.05,.15);}                     // 소문 맞을 확률
// ── 매력 ──
function trade(){const v=best(3,['trd']);const x=cl((v-60)/1000,-.03,.04);return {buy:x,sell:x,v};}   // 사고팔 값
function affMul(){return cl(1+(best(3,['dip'])-60)/100,.7,1.4);}                       // 항구 호감도 오름
function hireMul(){return cl(1-(st('hero')[3]-60)/250,.85,1.1);}                       // 선원 고용 값
// ── 체력 ──
function stormMul(){return cl(1-(best(4,['bos'])-60)/150,.6,1.2);}                     // 폭풍 선원 잃음
// 인물 창에 보여 줄 지금 효과
const pc=v=>(v>=0?'+':'')+Math.round(v*100)+'%';
function lines(){const t=trade();return [
 [`백병전 시작 사기 ${morAdd()>=0?'+':''}${morAdd()} (기함 선장)`,`선원 피로 ${pc(fatMul()-1)}`],
 [`백병전 지휘 배율에 선장·갑판장 무력이 크게 들어가요 (60에서 +10마다 +6.7%)`,`1대1 피해`],
 [`기함 포 명중 ${pc(accAdd(0))} (선장·기함 군사 중 높은 쪽)`,`주막 소문이 맞을 확률 ${pc(rumorAdd())}`],
 [`사고팔 값 ${pc(t.sell)} (주인공·기함 교역상 중 높은 쪽)`,`호감도 오름 ×${affMul().toFixed(2)}`,`선원 고용 값 ${pc(hireMul()-1)}`],
 [`폭풍에 잃는 선원 ${pc(stormMul()-1)} (주인공·갑판장 중 높은 쪽)`,`백병전 버티기·1대1 체력`]];}
window.JVSTAT={st,postOf,best,morAdd,fatMul,accAdd,rumorAdd,trade,affMul,hireMul,stormMul,lines};
})();
