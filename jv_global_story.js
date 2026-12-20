/* 세계 해도 캠페인: 지도나 기존 이야기의 해금 조건을 바꾸지 않는 선택형 기록. */
(() => {
 'use strict';
 const d=window.JVGLOBAL_STORY_DATA;
 if(!d?.opening||!d.ending||!Array.isArray(d.milestones))return;
 const j=()=>window.JV,s=()=>j()?.S;
 const q=()=>s()?.worldVoyageQuest;
 const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const by=k=>j()?.PORTS.find(p=>p.key===k||p.ko===k);
 const byNum=i=>Number.isInteger(i)?j()?.PORTS[i]:undefined;
 const home=()=>by(j()?.HEROES?.find(p=>p.id===s()?.hero)?.port);
 const voice=()=>d.heroes?.[s()?.hero]||{};
 const isOpen=p=>!!p&&p.kind!=='find'&&(s()?.inPort===p.i||s()?.open?.includes(p.region));
 const known=p=>isOpen(p)&&(s()?.inPort===p.i||s()?.seenPorts?.includes(p.i)||s()?.fknown?.includes(p.i));
 const ports=(list=[])=>[...new Map(list.filter(Boolean).map(p=>[p.i,p])).values()];
 const experienced=()=>!!s()&&((s().visited?.length||0)>=3||(s().day||0)>=25);
 const atStart=p=>isOpen(p)&&experienced()&&(p.i===home()?.i||p.ko==='리스본'||p.region===15);
 const record=(st,id)=>Object.hasOwn(st?.records||{},id);
 const todo=st=>d.milestones.filter(m=>!record(st,m.id));
 const finishPorts=st=>ports([byNum(st?.home),home(),by('리스본')]).filter(p=>p.i===st?.home||known(p));
 const same=(p,v)=>p&&v&&p.i===v.i;
 const opening=()=>({type:'opening',v:d.opening});
 const ending=()=>({type:'ending',v:d.ending});
 function scenes(p){
  const st=q();
  if(!st)return atStart(p)?[opening()]:[];
  if(st.ended)return finishPorts(st).some(v=>same(p,v))?[{type:'memory',v:d.ending}]:[];
  const left=todo(st);
  if(!left.length)return finishPorts(st).some(v=>same(p,v))?[ending()]:[];
  return left.filter(m=>m.ports?.some(k=>same(by(k),p))).map(v=>({type:'mile',v}));
 }
 const title=()=>d.title||d.opening.title||'세계 해도';
 const count=st=>d.milestones.length-todo(st).length;
 const names=xs=>xs.map(p=>h(p.ko)).join(' · ');
 const button=(id,txt)=>`<button class="btn sm main" type="button" data-global-quest="${h(id)}">${h(txt)}</button>`;
 function render(p,tab){
  if(tab!=='main'||!p||!s())return '';
  const st=q(),cards=scenes(p);
  if(!cards.length)return '';
  const summary=st?.ended?'완성한 해도를 다시 볼 수 있어요.':st?`항해 기록 ${count(st)} / ${d.milestones.length}`:'원하는 곳부터 항해 기록을 모으는 별도 이야기예요.';
  return `<section class="pcard" data-global-story-card><div><b>🧭 ${h(title())}</b><p>${h(summary)}</p></div>
   <div class="row" style="gap:6px;flex-wrap:wrap">${cards.map(x=>button(x.type==='mile'?x.v.id:x.type,x.type==='opening'?'세계 해도 이야기 시작':x.type==='ending'?'기록을 모아 해도 완성':x.type==='memory'?'완성된 해도 보기':x.v.title)).join('')}</div></section>`;
 }
 function journal(){
  const st=q();
  if(!s()||st?.ended)return [];
  if(!st){
   if(!experienced())return [];
   const places=ports([home(),by('리스본'),...j().PORTS.filter(p=>p.region===15)]).filter(known);
   const target=places.find(p=>!window.JVLANG?.locked(p));
   return [{cat:'story',ico:'🧭',title:h(title()),step:'시작 전',goal:'항구에서 「세계 해도 이야기 시작」을 고르세요.',go:target?[target.i]:[],state:target?'go':'on',note:target?h(target.ko)+' 또는 주인공의 출발 항구에서 시작할 수 있어요.':'주인공의 출발 항구, 리스본 또는 지중해 항구에서 이야기해요.',act:target?{pi:target.i,tab:'main',sceneButton:'[data-global-quest="opening"]'}:null}];
  }
  const left=todo(st);
  if(!left.length){
   const all=finishPorts(st),pick=all.find(known);
   return [{cat:'story',ico:'🧭',title:h(title()),step:`${d.milestones.length}/${d.milestones.length}`,goal:'모든 기록을 모았어요. 항구에서 해도를 완성하세요.',go:all.filter(known).map(p=>p.i),state:pick?'go':'on',note:all.length?`${names(all)} 중 한 곳의 항구 화면에서 마칠 수 있어요.`:'출발한 항구로 돌아가세요.',act:pick?{pi:pick.i,tab:'main',sceneButton:'[data-global-quest="ending"]'}:null}];
  }
  return left.map(m=>{
   const all=ports((m.ports||[]).map(by)),visited=all.filter(known),list=visited.filter(p=>!window.JVLANG?.locked(p)),pick=list.find(p=>p.i===s().inPort)||list[0];
   return {cat:'story',ico:'🧭',title:`${h(title())} · ${h(m.title)}`,step:`${count(st)}/${d.milestones.length}`,
    goal:h(m.hint||'항구에서 항해 기록을 모아요.'),go:list.map(p=>p.i),state:pick?'go':'need',
    note:`${names(all)} 중 한 곳을 방문하세요.${pick?'':' 지나갈 항로를 열고 말이 통하는 동료를 확인하세요.'}`,act:pick?{pi:pick.i,tab:'main',sceneButton:`[data-global-quest="${CSS.escape(m.id)}"]`}:null};
  });
 }
 function completed(){
  const st=q();return st?.ended?[h(`${title()} · ${d.ending.title||'해도 완성'}`)]:[];
 }
 function accept(p,scene,opt,original){
  const state=s();
  if(state!==original||state.inPort!==p.i||!scenes(p).some(x=>x.type===scene.type&&x.v===scene.v))return null;
  const day=state.day,st=q();
  if(scene.type==='opening'){
   state.worldVoyageQuest={home:p.i,hero:state.hero,started:day,opening:opt.id,records:{}};
   return `기록 ${d.milestones.length}개는 어느 순서로든 모을 수 있어요. 항해일지에서 각 항구를 확인하세요. ${voice().goal||''}`.trim();
  }
  if(scene.type==='mile'){
   st.records||={};
   st.records[scene.v.id]={choice:opt.id,port:p.i,day};
   const left=todo(st);
   if(!left.length)return `모든 기록을 모았어요. ${finishPorts(st).map(v=>v.ko).join(' 또는 ')} 항구에서 해도를 완성하세요.`;
   const next=left.find(m=>m.id===scene.v.next);
   return next&&typeof next.title==='string'?`기록 ${count(st)}/${d.milestones.length} · 추천: ${next.title} (다른 기록부터 모아도 돼요.)`:`기록 ${count(st)}/${d.milestones.length} · 남은 기록은 항해일지에서 확인하세요.`;
  }
  if(scene.type==='ending'){
   st.ending={choice:opt.id,port:p.i,day};
   st.ended=true;
   // 보상은 완료 기록과 완성 해도. 금화·스탯·해역 해금은 이야기 밖에 맡긴다.
   return `완성한 해도를 항해일지에 남겼어요. ${voice().ending||''}`.trim();
  }
  return null;
 }
 let active;
 function modal(p,scene,opener){
  if(active?.isConnected)return;
  const st=q(),v=scene.v,origin=s();
  const el=document.createElement('div');
  active=el;el.className='awask global-story-modal';el.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:#0009;z-index:9860';
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',v.title||title());
  const panel=document.createElement('div');panel.className='pcard';panel.tabIndex=-1;panel.style.cssText='display:block;max-width:520px;width:min(520px,94vw);max-height:88vh;max-height:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;background:#f5e8c6;color:#352619;padding:14px;border:2px solid #776144';
  el.append(panel);
  const mem=scene.type==='memory';
  const response=mem?(d.ending.choices||[]).find(x=>x.id===st.ending?.choice)?.reply:'';
  const personal=scene.type==='opening'?voice().opening:scene.type==='mile'?(voice().lines?.[v.id]||(!count(st)?voice().line:'')):voice().ending;
  const records=(scene.type==='ending'||mem)?`<details><summary>모은 기록 ${count(st)} / ${d.milestones.length}</summary><ul>${d.milestones.map(m=>{const r=st?.records?.[m.id],c=(m.choices||[]).find(c=>c.id===r?.choice);return `<li><b>${h(m.title)}</b> · ${h(byNum(r?.port)?.ko)}<br>${h(c?.label||'기록 없음')}</li>`;}).join('')}</ul></details>`:'';
  panel.innerHTML=`<h3>${h(v.title||title())}</h3><p>${h(v.brief)}</p>${personal?`<p><i>${h(personal)}</i></p>`:''}
   ${mem?`<p>${h(response)}</p>`:`<p><b>${h(v.question)}</b></p>`}${records}
   <div class="row" style="flex-direction:column;align-items:stretch;gap:8px;margin-top:8px">
   ${mem?'':(v.choices||[]).map((x,i)=>`<button class="btn" type="button" data-global-choice="${i}">${h(x.label)}</button>`).join('')}
   <button class="btn sm" type="button" data-global-close>${mem?'닫기':'나중에'}</button></div>`;
  document.body.append(el);
  panel.focus({preventScroll:true});
  let changed=false;
  function close(){
   if(active===el)active=null;
   el.remove();
   if(changed&&s()===origin&&s().inPort===p.i)j().portUI('main');
   if(opener?.isConnected)opener.focus();else document.querySelector('[data-global-story-card] button')?.focus();
  }
  el.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
   if(e.key!=='Tab')return;
   const nodes=el.querySelectorAll('button:not([disabled]),summary'),first=nodes[0],last=nodes[nodes.length-1];
   if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel)){e.preventDefault();last?.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
  };
  el.onclick=e=>{
   if(e.target===el||e.target.closest?.('[data-global-close]'))return close();
   const b=e.target.closest?.('[data-global-choice]');
   if(!b||changed)return;
   const opt=(v.choices||[])[+b.dataset.globalChoice];
   const msg=opt&&accept(p,scene,opt,origin);
   if(!msg)return close();
   changed=true;j().autosave();
   panel.innerHTML=`<h3>${h(v.title||title())}</h3><p>${h(opt.reply)}</p><p><b>${h(msg)}</b></p><button class="btn main" type="button" data-global-close>닫기</button>`;
   panel.querySelector('button')?.focus();
  };
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-global-quest]');
  if(!b||!s()||!document.querySelector('#panel.on.port')||window.JVSTORY?.running)return;
  const p=byNum(s().inPort),key=b.dataset.globalQuest;
  const sc=scenes(p).find(x=>x.type==='mile'?x.v.id===key:x.type===key);
  if(!sc)return;
  e.stopPropagation();modal(p,sc,b);
 },true);
 window.JVGLOBALSTORY={render,journal,completed};
})();
