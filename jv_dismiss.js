// Companion departure and reunion. Keep the roster and ownership data consistent.
(function(){
'use strict';
const J=()=>window.JV,S=()=>J()?.S;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const obj=(x)=>x&&typeof x==='object'&&!Array.isArray(x);
const arr=x=>Array.isArray(x)?x:[];
const inParty=(s,id)=>arr(s?.party).find(m=>m?.id===id);
const port=s=>s?.inPort!=null?J()?.PORTS?.[s.inPort]:null;
const portID=p=>p?(p.key||p.ko):null;
const ledger=s=>obj(s?.departedCompanions)?s.departedCompanions:{};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const char=id=>window.JVCOMP?.C?.[id];
const name=id=>char(id)?.ko||id;
const asList=x=>Array.isArray(x)?x:x==null?[]:[x];
const shipEntries=s=>[
 ...arr(s.fleet).map((f,i)=>({f,label:i===0?'기함':(i+1)+'번 배'})),
 ...arr(s.dock).map(f=>({f,label:'조선소 보관 배'})),
 ...arr(s.fl).flatMap(f=>arr(f?.sh).map(sh=>({f:sh,label:f.n||'위임 편대'})))
];
const roleName=k=>[...arr(window.JVPOST?.SLOTS),...arr(window.JVPOST?.FLAG)].find(x=>x[0]===k)?.[1]||k;
function safety(s){
 if(!s)return '항해를 시작해 주세요.';
 if(!port(s))return '항구에 입항한 뒤 동료를 내보낼 수 있어요.';
 if((window.JVNAV?.B&&!JVNAV.B.over)||(window.JVDUEL?.D&&!JVDUEL.D.result)||window.JVSTORY?.running||J()?.evWait?.())return '전투나 이야기·항구 사건이 끝난 뒤 다시 시도하세요.';
 if(s.tut?.g&&!s.tut.g.done)return '튜토리얼을 마친 뒤 이용할 수 있어요.';
 return '';
}
function storyWhy(s,id){
 const defs=window.JVSAGA?.SG||{};
 for(const [key,g] of Object.entries(s.sg||{})){
  if(!g||g.done)continue;
  const d=defs[key];if(!d)continue;
  if(!d.pre&&!d.hero&&(key===id||d.who===id))return '진행 중인 인물 이야기 「'+(d.ko||key)+'」을 마친 뒤 내보낼 수 있어요.';
 }
 // A hard future condition in this hero's main story or an already active
 // storyline must not be made impossible. Do not call cur()/ready(): those
 // functions advance the story as part of their normal evaluation.
 for(const [key,d] of Object.entries(defs)){
  const g=s.sg?.[key],main=key==='main_'+s.hero;
  if(g?.done||(!g&&!main))continue;
  for(const st of arr(d.steps).slice(Math.max(0,Number(g?.k)||0))){
   if(asList(st?.need?.has).includes(id)||asList(st?.ifhas).includes(id))return '진행 중인 이야기 「'+(d.ko||key)+'」에 필요한 동료예요.';
  }
 }
 return '';
}
function plan(s,id){
 const m=inParty(s,id),p=port(s),bad=why=>({ok:false,why});
 if(id==='hero'||id===s?.hero)return bad('주인공은 기함의 선장이라 내보낼 수 없어요.');
 if(!m||!char(id))return bad('현재 함께하는 동료가 아니에요.');
 const safe=safety(s);if(safe)return bad(safe);
 if(m.fl||arr(s.fl).some(f=>f?.ld===id||arr(f?.sb).includes(id)||arr(f?.sh).some(sh=>Object.values(sh?.posts||{}).includes(id))))return bad('위임 편대에 있는 동료예요. 편대를 해산해 돌아온 뒤 내보낼 수 있어요.');
 if(arr(s.qt?.jobs).some(j=>arr(j?.ws).includes(id)))return bad('대기소 의뢰를 수행하고 있어요. 임무를 마치거나 거둔 뒤 내보낼 수 있어요.');
 if(Number(s.qt?.inj?.[id])>Number(s.day))return bad('대기소에서 치료 중이에요. 회복한 뒤 내보낼 수 있어요.');
 const hp=(J()?.HEROES||[]).find(h=>h.id===s.hero)?.port;
 if(m.home&&p?.ko!==hp)return bad('대기소에 있는 동료예요. 주인공의 시작 항구에서만 내보낼 수 있어요.');
 const sw=storyWhy(s,id);if(sw)return bad(sw);
 const debt=Math.max(0,Math.floor(Number(s.rc?.debt?.[id])||0));
 if(!Number.isFinite(s.gold)||s.gold<debt)return bad('밀린 봉급 '+(J()?.NY?.(debt)||debt+'냥')+'을 먼저 지급할 돈이 필요해요.');
 const roles=shipEntries(s).flatMap(({f,label})=>Object.entries(f?.posts||{}).filter(([,w])=>w===id).map(([k])=>label+' · '+roleName(k)));
 for(const [k,w] of Object.entries(s.fpost||{}))if(w===id)roles.push('기함 · '+roleName(k));
 const gear=arr(s.itm?.bag).filter(x=>x?.on?.w===id);
 const scrolls=arr(s.tlearn).filter(x=>x?.who===id);
 const locked=!!Object.keys(s.itm?.locks?.people?.[id]||{}).length||shipEntries(s).some(({f})=>Object.values(f?.postLocks||{}).includes(id))||Object.values(s.fpostLocks||{}).includes(id);
 const active=Number(s.lsk?.on?.[id])>=Number(s.day);
 const signature=JSON.stringify({debt,roles,gear:gear.map(x=>[x.u,x.id,x.on?.s]),scrolls:scrolls.map(x=>[x.t,x.xp]),locked,active});
 return {ok:true,id,m,p,debt,roles,gear,scrolls,locked,active,signature};
}
function samePlan(a,b){
 return a.ok&&b.ok&&a.m===b.m&&a.p===b.p&&a.signature===b.signature;
}
function unsetRefs(o,id){if(!obj(o))return;for(const k of Object.keys(o))if(o[k]===id)delete o[k];}
function doDismiss(s,id,expected){
 if(s!==S())return {ok:false,why:'항해 상태가 바뀌었어요. 다시 선택해 주세요.'};
 const p=plan(s,id);
 if(!p.ok)return p;
 if(expected&&!samePlan(expected,p))return {ok:false,why:'직책이나 장비·봉급 상황이 바뀌었어요. 다시 확인해 주세요.'};
 // Restoreable history. Leave learned skills, traits, discovered story flags,
 // earned tokens, join gear and legendary cooldowns alone.
 s.departedCompanions={...ledger(s),[id]:{at:portID(p.p),atName:p.p.ko,region:p.p.region,day:s.day,aff:Math.max(20,Math.min(100,Number(p.m.aff)||60))}};
 if(p.debt)s.gold-=p.debt;
 s.party=s.party.filter(m=>m?.id!==id);
 for(const {f} of shipEntries(s)){unsetRefs(f?.posts,id);unsetRefs(f?.postLocks,id);}
 unsetRefs(s.fpost,id);unsetRefs(s.fpostLocks,id);
 for(const item of p.gear)item.on=null;
 for(const scroll of p.scrolls)scroll.who=null;
 if(obj(s.itm?.locks?.people))delete s.itm.locks.people[id];
 if(obj(s.rc?.debt))delete s.rc.debt[id];
 if(obj(s.rc?.dm))delete s.rc.dm[id];
 // Same wandering-person reset as the existing no-wage leave path.
 if(window.JVRC?.LG?.[id]&&obj(s.rc)){(s.rc.at??={})[id]=null;(s.rc.mv??={})[id]=0;(s.rc.met??={})[id]=null;}
 if(obj(s.lsk?.on))delete s.lsk.on[id];
 if(s.cqDuel===id)s.cqDuel=null;
 // Preserve the existing postKnown entry (no automatic surprise reassignment).
 // Item bag entries were not removed, so unique item counts remain identical.
 return {ok:true,gearCount:p.gear.length,debt:p.debt};
}
function departed(s){return Object.entries(ledger(s)).filter(([id,m])=>obj(m)&&!inParty(s,id)&&id!=='hero'&&id!==s.hero);}
function canRejoin(s,id){
 const why=safety(s);if(why)return why;
 const d=own(ledger(s),id)?ledger(s)[id]:null;
 if(!d||inParty(s,id)||id==='hero'||id===s.hero)return '이미 함께하거나 헤어진 기록이 없어요.';
 if(!char(id))return '인물 기록을 불러오고 있어요. 잠시 뒤 다시 확인하세요.';
 const p=port(s);if(portID(p)!==d.at||p.region!==d.region)return (d.atName||'헤어진 항구')+'에서 다시 만날 수 있어요.';
 return '';
}
function rejoin(s,id){
 if(s!==S())return {ok:false,why:'항해 상태가 바뀌었어요.'};
 const why=canRejoin(s,id);if(why)return {ok:false,why};
 const d=ledger(s)[id];s.party.push({id,aff:Math.max(20,Math.min(100,Number(d.aff)||60))});
 delete s.departedCompanions[id];
 // No join reward, no gear roll, no second story token, no repeated cutscene.
 // Original learned skills, traits and gear remain; rejoin in the unassigned pool.
 if(Array.isArray(s.postKnown)&&!s.postKnown.includes(id))s.postKnown.push(id);
 return {ok:true};
}
function finish(s,text,done){
 if(S()!==s)return;try{window.JVPOST?.norm?.();window.JVITEM?.norm?.();}catch(e){console.warn('동료 정리 보조 갱신 실패',e);}
 J().toast(text,3200);
 try{J().autosave();}catch(e){J().toast('변경은 적용됐지만 자동 저장을 확인하지 못했어요. 직접 저장해 주세요.',3500);}
 done?.();
}
const modalId='jv-comp-dismiss-dialog';
function modal(title,html,opener){
 document.getElementById(modalId)?.remove();
 const d=document.createElement('dialog');d.id=modalId;d.setAttribute('aria-labelledby',modalId+'-title');
 d.innerHTML='<div class="jvcd-paper"><header><h3 id="'+modalId+'-title">'+esc(title)+'</h3><button class="btn sm" data-jvcd-cancel aria-label="닫기">✕</button></header>'+html+'</div>';
 d.addEventListener('close',()=>{d.remove();if(opener?.isConnected)opener.focus({preventScroll:true});},{once:true});
 document.body.append(d);d.showModal();d.querySelector('[data-jvcd-cancel]').focus({preventScroll:true});return d;
}
function buttonHTML(id){
 const s=S();if(!s)return '';const p=plan(s,id),n=departed(s).length;
 return (id!=='hero'&&id!==s.hero?'<button type="button" class="btn sm jvcd-depart" data-cdismiss="'+esc(id)+'" '+(!p.ok?'disabled title="'+esc(p.why)+'" aria-describedby="jvcd-why"':'')+'>동료 내보내기</button>':'')+(n?'<button type="button" class="btn sm" data-crejoin>헤어진 동료 '+n+'명</button>':'')+(!p.ok&&id!=='hero'&&id!==s.hero?'<small class="cpwhy" id="jvcd-why">'+esc(p.why)+'</small>':'');
}
function openConfirm(id,done,opener){
 const s=S(),p=plan(s,id);
 if(!p.ok){J().toast(p.why,3000);return false;}
 const list=p.gear.map(x=>esc(window.JVITEM?.IT?.[x.id]?.ko||x.id));
 const role=p.roles.length?'<li>해제할 직책: '+p.roles.map(esc).join(' / ')+'</li>':'<li>현재 맡은 직책 없음</li>';
 const d=modal(name(id)+' 동료 내보내기','<p><b>'+esc(p.p.ko)+'</b>에서 작별합니다. 다시 이 항구로 오면 합류할 수 있어요.</p><ul>'+role+'<li>장착 장비 '+list.length+'개 모두 가방으로 반환'+(list.length?': '+list.join(', '):'')+'</li>'+(p.scrolls.length?'<li>수련 중인 수련서 '+p.scrolls.length+'개를 특성첩으로 돌려놓습니다.</li>':'')+(p.locked?'<li>해당 인물의 직책·장비 잠금도 해제됩니다.</li>':'')+(p.active?'<li>발동 중인 항해 기술의 효과가 종료됩니다.</li>':'')+(p.debt?'<li>밀린 봉급 '+esc(J().NY(p.debt))+' 지급</li>':'')+'</ul><p>숙련도·특성과 완료한 이야기·획득 보상 기록은 그대로 남고, 더 이상 월 봉급이 나가지 않습니다.</p><div class="jvcd-actions"><button class="btn sm" data-jvcd-cancel>함께 항해하기</button><button class="btn sm jvcd-danger" data-jvcd-confirm>내보내기 확인</button></div>',opener);
 d.addEventListener('click',e=>{if(e.target.closest('[data-jvcd-cancel]'))return d.close();const b=e.target.closest('[data-jvcd-confirm]');if(!b||b.disabled)return;b.disabled=true;const r=doDismiss(s,id,p);d.close();if(!r.ok)return J().toast(r.why,3000);finish(s,esc(name(id))+'와(과) 작별했어요. '+r.gearCount+'개 장비를 가방에 돌려놓았어요.',done);});
 return true;
}
function openRejoin(done,opener){
 const s=S();if(!s)return false;window.JVRC?.reg?.();
 const rows=departed(s).map(([id,m])=>{const c=char(id),why=canRejoin(s,id),src=c&&(window.JVRC?.srcOf?.(c,id)||'assets/portraits/jv_pt_'+(c.pt||id)+'.webp');return '<article class="jvcd-person">'+(src?'<img src="'+esc(src)+'" alt="" loading="lazy">':'')+'<div><b>'+esc(name(id))+'</b><small>헤어진 곳: '+esc(m.atName)+'</small><small>'+esc(why||'이 항구에서 만났어요. 보상 없이 다시 합류합니다.')+'</small></div><button class="btn sm main" data-jvcd-join="'+esc(id)+'"'+(why?' disabled':'')+'>다시 합류</button></article>';}).join('')||'<p>헤어진 동료가 없어요.</p>';
 const d=modal('헤어진 동료',rows+'<div class="jvcd-actions"><button class="btn sm" data-jvcd-cancel>닫기</button></div>',opener);
 d.addEventListener('click',e=>{if(e.target.closest('[data-jvcd-cancel]'))return d.close();const b=e.target.closest('[data-jvcd-join]');if(!b||b.disabled)return;b.disabled=true;const id=b.dataset.jvcdJoin,r=rejoin(s,id);d.close();if(!r.ok)return J().toast(r.why,3000);finish(s,esc(name(id))+'이(가) 다시 일행이 되었어요.',done);});
 return true;
}
const css=document.createElement('style');css.textContent=`
#${modalId}{width:min(460px,94vw);max-height:86dvh;padding:0;background:#f4e5c7;color:#34251b;border:2px solid #a67b41;border-radius:9px;box-shadow:0 10px 35px #0009}
#${modalId}::backdrop{background:#0009}.jvcd-paper{padding:12px;overflow:auto;max-height:82dvh;overscroll-behavior:contain}.jvcd-paper header{display:flex;justify-content:space-between;gap:8px;align-items:center;border-bottom:1px solid #b89b65;padding-bottom:6px}.jvcd-paper header h3{margin:0;font-size:18px}.jvcd-paper p,.jvcd-paper li{font-size:14px;line-height:1.4}.jvcd-paper ul{padding-left:20px}.jvcd-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:6px}.jvcd-danger,.cpbar .jvcd-depart:not(:disabled){color:#742a20;border-color:#ad7863}.jvcd-person{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #b89b65}.jvcd-person div{flex:1;min-width:0}.jvcd-person img{width:44px;height:58px;object-fit:contain;background:#e4cda5;border:1px solid #a67b41;border-radius:4px}.jvcd-person small{display:block;overflow-wrap:anywhere}.jvcd-person .btn{flex:none}.jvcd-paper button:focus-visible{outline:2px solid #305e78;outline-offset:2px}
`;document.head.appendChild(css);
window.JVDISMISS={buttonHTML,openConfirm,openRejoin,plan,doDismiss,canRejoin,rejoin,departed};
})();
