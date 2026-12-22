/* 미국 대륙 이야기. 기존 항로, 저장 불러오기, 인물 영입은 변경하지 않는다. */
(()=>{
'use strict';
const d=window.JVAMERICA_EPIC_DATA,chronicle=window.JVAMERICA_EPIC_CHAPTERS;
const j=()=>window.JV,s=()=>j()?.S,q=()=>s()?.americaEpic;
const by=k=>j()?.PORTS?.find(x=>x.key===k);
const here=()=>j()?.PORTS?.[s()?.inPort];
const idx=()=>q()?.step??0;
const scene=()=>d.scenes[idx()];
const proofLabel={pilot:'물길',proof:'증언',supply:'보급',escort:'호위'};
const climax=d.scenes.length-2,farewell=d.scenes.length-1;
const current=()=>Array.isArray(s()?.party)?s().party:[];
const present=id=>current().some(m=>m.id===id&&!m.fl&&!m.home);
const hero=()=>d.heroes[s()?.hero];
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]);
const points=(v,t)=>v?.records?.filter(r=>r.tag===t).length||0;
const prep=v=>Object.keys(proofLabel).map(k=>proofLabel[k]+' '+points(v,k)).join(' · ');
const ownName=()=>hero()?.[0]||'우리 선장';
const isBusy=()=>!!(window.JVSTORY?.running||window.JVNAV?.B||(window.JVDUEL?.D&&!window.JVDUEL.D.result)||document.querySelector('.awask,#story.on,#duel.on,#navw.on,.wxstory'));
const raft=k=>'assets/am_carib/jv_bg_am_'+({am_dominica:'dominica',am_boriken:'boriken',am_hispaniola:'hispaniola'}[k]||'meeting')+'.webp';
const tail=v=>({convoy:'안쪽 물길로 피란선을 데려왔어요. 나루가 마지막 배의 이름을 불렀어요.',parley:'포구의 증언과 보급표를 본 상대 선원들이 두 번째 줄부터 닻을 올렸어요. 시로가 마지막 배를 이끌었어요.',local:'현지 선장들이 좁은 물목을 여러 번 오가며 피란선의 마지막 사람까지 옮겼어요. 큰 배들은 움직이지 않고 작은 배가 들어올 자리를 비워 뒀어요.',battle:'전투가 끝났지만 여섯 선장은 쫓아가지 않았어요. 그레이스가 돌아가는 마지막 배 뒤에서 등불을 들었어요.'})[v?.rescue]||'';
function ready(p,i){
 if(p?.key!==d.scenes[i]?.port)return '';
 const a=window.JVAM?.state?.();
 if(i===0&&!a?.accessGranted)return '먼저 샘물 만의 여울 표지를 찾아 주거나 현지 장터에서 교환하세요.';
 if(i===1&&!a?.eastRouteKnown)return '이 포구에서 「귀항길 듣기」를 마치면 붉은 절벽 포구를 오갈 수 있어요.';
 return '';
}
function render(p,tab){
 const v=q(),want=scene(),i=idx();
 if(tab!=='main'||!p||!hero())return '';
 if(v?.ending&&p.key==='sa_east_cove')return `<section class="pcard am-epic-card"><b>⚓ ${d.title} · 완료</b><p>${esc(d.endings[v.ending][0])}</p><button class="btn sm" data-am-epic="memory">마지막 장 다시 보기</button></section>`;
 if(!want||want.port!==p.key)return '';
 if(i===0&&!window.JVAM?.state?.()?.started)return '';
 const why=ready(p,i);
 return `<section class="pcard am-epic-card"><div><small>아메리카 대서사 · ${i+1}/${d.scenes.length}</small><b>⚓ ${d.title}</b><p>${esc(want.title)}${why?' · '+esc(why):''}</p></div>${why?'':'<button type="button" class="btn sm main" data-am-epic="read">이야기 이어가기</button>'}</section>`;
}
function journal(){
 if(!hero()||q()?.ending||(!q()&&!window.JVAM?.state?.()?.accessGranted))return [];
 const v=scene(),p=v&&by(v.port);
 if(!p)return [];
 const why=ready(p,idx());
 const a=here(),known=p.i===a?.i||s()?.seenPorts?.includes(p.i)||s()?.fknown?.includes(p.i)||window.JVATLAS?.isKnown?.(p);
 return [{cat:'story',ico:'⚓',title:d.title,step:`${idx()+1}/${d.scenes.length}`,
  goal:esc(v.title),go:known?[p.i]:[],state:known&&!why?'go':'need',
  note:esc(why||p.ko+' 항구에서 이야기를 이어가요.'),act:known?{pi:p.i,tab:'main'}:null}];
}
function completed(){return d.endings[q()?.ending]?[d.title+' · '+d.endings[q().ending][0]]:[];}
function options(i){
 if(i===climax){
  const v=q(),pilot=points(v,'pilot'),proof=points(v,'proof'),supply=points(v,'supply'),escort=points(v,'escort');
  return [
   ['convoy','나루와 현지 배잡이의 안쪽 물길로 피란선을 빼낸다',null,'',pilot<2?'물길 협력이 2 필요해요. 현지 작은 배의 도움으로 구조할 수도 있어요.':''],
   ['parley','증언을 읽고 현지 선장들과 봉쇄선을 물린다',null,'',proof<2||supply<1?'증언 2와 보급 1이 필요해요.':''],
   ['battle','해전으로 봉쇄선을 물리친다',null,'',!window.JVNAV?.start?'해전을 열 수 없어요.':!s()?.crew?'전투하려면 선원이 필요해요.':'',escort>=2?'호위선이 한쪽을 맡아요. 적 1척.':'적 2척. 패배하거나 이탈하면 다른 방법으로 다시 시도할 수 있어요.'],
   ['local','현지 작은 배에 맡겨 한 척씩 옮긴다',null,'피란선이 멀리 돌아와 우리 배보다 늦게 닿았지만, 마지막 사람까지 무사했어요. 큰 배를 세우고 작은 배가 다닐 자리를 비워 둔 덕분이에요.','','필요한 준비 없음 · 전투 없음']
  ];
 }
 if(i===farewell){
  const v=q();
  return Object.entries(d.endings).map(([k,[name,txt,reply]])=>[k,name+' · '+txt,null,reply,
    k==='inquiry'&&points(v,'proof')<2?'증언 협력 2 필요':k==='chart'&&points(v,'pilot')<2?'물길 협력 2 필요':'']);
 }
 const v=d.scenes[i],out=[...v.options];
 if(v.own){const me=hero(),role=chronicle?.summit?.[s().hero];out.unshift(['lead_'+s().hero,me[3],me[4],role?.[2]||ownName()+'의 방식으로 연합에 힘을 보탰어요.']);}
 if(v.allies){
  for(const [id,[name,txt,tag]] of Object.entries(d.allies))if(present(id))out.push(['ally_'+id,txt,tag,name+'의 도움으로 준비를 끝냈어요.']);
  for(const m of onboardLegends())if(!Object.hasOwn(d.allies,m.id))out.push(['ally_'+m.id,m.name+'에게 부탁한다 · '+m.plan,m.tag,m.name+'와 함께 준비했어요. '+m.prep]);
 }
 return out;
}
function fresh(i,p,origin){
 return s()===origin&&idx()===i&&!q()?.ending&&here()?.i===p.i&&scene()?.port===p.key&&!ready(p,i);
}
function ensure(){return s().americaEpic??={step:0,records:[],hero:s().hero};}
function move(i,p,k,tag){
 const v=ensure();
 v.records.push({id:k,tag:tag||null,port:p.i,day:s().day});
 v.step=i+1;
 j().autosave?.();
 return scene()&&by(scene().port);
}
function writeEnd(i,p,k){
 const v=ensure();
 v.ending=k;v.endedDay=s().day;
 if(window.JVCINE?.castIds&&!Array.isArray(v.rescueCast))v.rescueCast=window.JVCINE.castIds();
 const o=s();
 o.fameX=(o.fameX||0)+24;
 o.log??=[];
 const name=d.title+' · '+d.endings[k][0];if(!o.log.includes(name))o.log.push(name);
 move(i,p,k,null);
 return '탐험 명성 +24 · 완료 기록은 항해일지에서 확인할 수 있어요.';
}
function finishRescue(i,p,k){
 const v=ensure();v.rescue=k;
 if(window.JVCINE?.castIds)v.rescueCast=window.JVCINE.castIds();
 return move(i,p,k,null);
}
const waitForPort=p=>{j().playBgm?.(j().portMusic?.(p)||s().sea);j().portUI?.('main');};
let active=null,fightPending=null;
function battle(i,p,origin){
 if(fightPending||!fresh(i,p,origin))return;
 const cover=points(q(),'escort')>=2;
 const foes=[{id:'carrack',crew:64,capt:'봉쇄선장 바르가',gunSk:410,melSk:390}];
 if(!cover)foes.push({id:'galley',crew:44,capt:'봉쇄 호위선장',gunSk:360,melSk:330});
 const token={origin,p};fightPending=token;
 try{window.JVNAV.start({foes:j().softFoes?.(foes)||foes,first:'p',title:'얕은암초의 결전 · 여섯 깃발',bgm:'battle_boss',
   onDone:(res)=>{
    if(fightPending!==token)return;fightPending=null;
    if(!fresh(i,p,origin))return;
    if(res==='win'){
     const next=finishRescue(i,p,'battle');
     waitForPort(p);j().toast?.('피란선을 구했어요. '+(next?.ko||'사구 만')+'에서 마지막 회의를 열어요.',4500);
    }else if(res==='cancelled'){waitForPort(p);j().toast?.('전투를 시작하지 않았어요. 준비한 뒤 다시 도전할 수 있어요.',2600);}
    else{waitForPort(p);j().toast?.('봉쇄선을 넘지 못했어요. 다시 도전하거나 전투 없이 피란선을 옮길 수 있어요.',4500);}
   }});
 }catch(e){fightPending=null;waitForPort(p);j().toast?.('해전을 열 수 없어요. 다른 구조 방법을 고를 수 있어요.');console.error(e);}
}
// 공유 컷신과 대화창이 같은 실제 승선 동료를 사용한다. 별도 보상·저장 변경 없음.
const aidPlans={
 pilot:['현지 배잡이와 물길을 확인한다','현지 배잡이와 함께, 물목 표지와 실제 수심이 맞는지 확인했어요.'],
 proof:['두 포구의 명단을 확인한다','양쪽 선원에게 같은 이름인지 물어 증언서와 출항 명단을 대조했어요.'],
 supply:['대기선까지 보낼 물과 식량을 챙긴다','늦은 배에 보낼 물과 식량을 분리해 현지 보급선에 맡겼어요.'],
 escort:['구조선이 드나들 자리를 확보한다','작은 구조선이 들어오는 동안 큰 배가 기다릴 물자리를 확인했어요.']
};
const namedPlans={yisunsin:'escort',jangyeongsil:'pilot',jangbogo:'supply',zhenghe:'escort',yisunji:'pilot',mahuan:'proof',ibnmajid:'pilot'};
const aidTag=(id,speciality)=>namedPlans[id]||(/교역|상인|보급/.test(speciality)?'supply':/통역|외교|협상/.test(speciality)?'proof':/측량|항해|천문|항로|해도/.test(speciality)?'pilot':'escort');
function onboardLegends(){
 const comp=window.JVCOMP,seen=new Set();
 if(!chronicle?.fallback)return [];
 return current().flatMap(m=>{
  const id=m?.id,c=comp?.C?.[id];
  if(!id||seen.has(id)||id===s()?.hero||m.fl||m.home||!c||comp?.grade?.(id)!=='L')return [];
  seen.add(id);
  const speciality=[c.role,c.who,c.skill].filter(x=>typeof x==='string').join(' ');
  const exact=Object.hasOwn(chronicle.obstacles,id)?chronicle.obstacles[id]:null;
  const match=chronicle.fallback.findIndex(([rule])=>!rule||rule.test(speciality));
  const tag=aidTag(id,speciality),[plan,prep]=aidPlans[tag];
  return [{id,name:c.ko,beats:exact||chronicle.fallback[match][1],rank:exact?0:match+1,tag,plan,prep}];
 });
}
const aidChoice=(state=s())=>state?.americaEpic?.records?.[climax-1]?.id;
function intervention(kind){
 const stage=kind==='turning'?0:kind==='decision'?1:null;
 if(stage===null)return null;
 const pool=onboardLegends();
 // 마지막 구조 장면은 사구 만(5장)에서 플레이어가 직접 선택했고,
 // 여전히 승선한 전설만 사용한다. 그 동료를 다른 사람으로 바꾸지 않는다.
 const prior=aidChoice();
 const selected=stage===1?(prior?.startsWith('ally_')?pool.find(m=>m.id===prior.slice(5)):null):pool.sort((a,b)=>a.rank-b.rank)[0];
 return selected?{id:selected.id,name:selected.name,text:selected.beats[stage]}:null;
}
function speaker(id,full){
 const c=d.heroes[id],mine=s()?.hero===id;
 return `<li><img src="assets/portraits/jv_pt_${id}.webp" alt="" loading="eager" decoding="async"><span><b>${esc(c[0])}${mine?' · 나':''}</b><small>${esc(c[1])}</small>${full?`<span>${esc(chronicle?.summit?.[id]?.[1]||c[2])}</span>`:''}</span></li>`;
}
function prose(beat,isEcho=false){
 if(!beat)return '';
 const [name,line]=beat;
 return name
  ? `<div class="am-epic-talk${isEcho?' am-epic-echo':''}"><b>${esc(name)}</b><p>${esc(line)}</p></div>`
  : `<p class="am-epic-narration">${esc(line)}</p>`;
}
function chronicleView(i){
 const extra=chronicle?.beats?.[i];if(!extra)return '';
 const records=q()?.records||[],previous=records[i-1]?.id;
 const echo=chronicle.echoes?.[i]?.[previous]||(i===farewell?chronicle.rescue?.[q()?.rescue]:null);
 const me=chronicle.personal?.[s()?.hero],aim=chronicle.summit?.[s()?.hero]?.[0];
 const help=intervention(i===3?'turning':i===climax?'decision':'');
 const opening=i===0&&aim?[ownName(),aim]:null;
 const voice=me&&(i===0?me[1]:i===3?me[2]:i===farewell?me[3]:null);
 return `<div class="am-epic-pages" aria-label="이 장의 이야기">${extra.map((row,n)=>prose(row)+(n===0?prose(echo,true)+prose(opening):'')).join('')}
  ${help?prose([help.name,help.text],true):''}${voice?`<details class="am-epic-ornament am-epic-personal"><summary>${esc(me[0])}</summary><p>${esc(voice)}</p></details>`:''}</div>`;
}
function recap(i){
 if(!chronicle)return '';
 const rows=(q()?.records||[]).slice(0,i).flatMap((r,n)=>{
  const v=d.scenes[n];if(!v||!r)return [];
  const learned=n===climax?(chronicle.rescue[r.id]?.[1]||tail(q())):chronicle.record[r.id]||v.options?.find(opt=>opt[0]===r.id)?.[3];
  const ally=d.allies[r.id?.slice?.(5)];
  const selected=r.id?.startsWith?.('ally_')?r.id.slice(5):null;
  const member=selected&&window.JVCOMP?.C?.[selected];
  const text=learned||(ally?ally[1]:member?member.ko+'와 함께 구조를 준비했다.':null);
  return text?[`<li><b>${esc(v.title)}</b> ${esc(text)}</li>`]:[];
 });
 return rows.length?`<details class="am-epic-ornament am-epic-recap"><summary>지금까지의 항해 기록</summary><ol>${rows.join('')}</ol></details>`:'';
}
const instructions=v=>v==null?'':`<p class="am-epic-next">다음: <b>${esc(v.ko)}</b> 항구 · 항해일지에서 다시 볼 수 있어요.</p>`;
// Keep the story usable when cinematics are absent or declined.
let cinePending=null;
function playCine(kind,{opener,onDone,ending,rescue,cast}){
 if(cinePending)return false;
 const player=window.JVCINE;if(!player?.play)return false;
 const token={};cinePending=token;
 let accepted=false,returned=false,finished=false;
 const finish=()=>{if(finished||cinePending!==token)return;finished=true;
  if(returned){cinePending=null;if(accepted)onDone?.();}};
 try{accepted=player.play(kind,{opener,onDone:finish,ending,rescue,cast})===true;}catch(e){accepted=false;}
 returned=true;
 if(!accepted){if(cinePending===token)cinePending=null;return false;}
 if(finished){cinePending=null;onDone?.();}
 return true;
}
const epilogueButton='<button class="btn main" type="button" data-am-epic-cine>마지막 연출 보기</button>';
function open(p,opener,memory){
 if(active?.isConnected||cinePending||isBusy())return;
 const v=memory?d.scenes[farewell]:scene(),i=idx(),origin=s();if(!v)return;
 if(!memory&&!fresh(i,p,origin))return;
 if(memory&&(p.key!=='sa_east_cove'||!d.endings[q()?.ending]))return;
 const el=document.createElement('div'),box=document.createElement('section');
 el.className='awask am-epic-overlay';el.append(box);active=el;
 box.className='pcard am-epic-dialog';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
 box.setAttribute('aria-labelledby','am-epic-title');box.tabIndex=-1;
 const branch=memory?d.endings[q().ending]:null,opts=memory?[]:options(i);
 const reveal=i===3||i===climax||i===farewell||memory,chapter=memory?farewell:i;
 const upcoming=i===4?'북쪽 회의에서 정한 역할을 바꾸지 않고 구조를 준비해요.':'';
 box.innerHTML=`<article><img class="am-epic-art" src="${raft(v.port)}" alt="" decoding="async"><header><small>${d.title} · ${memory?'완료':(i+1)+'/'+d.scenes.length}</small>
  <h2 id="am-epic-title">${esc(branch?.[0]||v.title)}</h2>${!memory&&chronicle?'<button class="btn sm" data-am-epic-jump type="button">선택으로 가기</button>':''}</header>
  ${recap(memory?d.scenes.length:i)}<p class="am-epic-narration">${esc(v.brief)}</p>${(i===farewell||memory)&&tail(q())?`<p>${esc(tail(q()))}</p>`:''}
  <p class="am-epic-quote"><b>${esc(v.lead)}</b> ${esc(v.line)}</p>${chronicleView(chapter)}
  ${reveal?`<ul class="am-epic-roster ${i===3?'am-epic-roster-full':''}" aria-label="여섯 주인공">${v.show.map(x=>speaker(x,i===3)).join('')}</ul>`:`<ul class="am-epic-roster" aria-label="이번에 만나는 주인공">${v.show.map(x=>speaker(x,true)).join('')}</ul>`}
  ${branch?`<p>${esc(branch[2])}</p><p>${esc(hero()[5])}</p><p class="am-epic-prep">${esc(prep(q()))}</p>`:`<p class="am-epic-prep">${esc(upcoming||prep(q()))}</p><div class="am-epic-actions">${opts.map(([k,label,tag,reply,why,note],n)=>`<div><button type="button" class="btn" data-am-epic-choice="${n}"${why?' disabled':''}>${esc(label)}</button>${why||note?`<small>${esc(why||note)}</small>`:''}</div>`).join('')}</div>`}
  ${branch&&window.JVCINE?.play?epilogueButton:''}<button class="btn" data-am-epic-close type="button">${memory?'닫기':'나중에'}</button></article>`;
 document.body.append(el);box.focus({preventScroll:true});
 let changed=false,destination=null;
 const close=(focus=true)=>{
  if(active===el)active=null;el.remove();
  if(changed&&s()===origin&&here()?.i===p.i)j().portUI?.('main');
  if(focus){if(opener?.isConnected)opener.focus();else document.querySelector('[data-am-epic]')?.focus();}
 };
 el.addEventListener('keydown',e=>{
  if(cinePending)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
  if(e.key!=='Tab')return;
  const buttons=[...el.querySelectorAll('summary,button:not(:disabled)')];
  if(e.shiftKey&&(document.activeElement===buttons[0]||document.activeElement===box)){e.preventDefault();buttons.at(-1)?.focus();}
  else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0]?.focus();}
 });
 el.addEventListener('click',e=>{
  const cine=e.target.closest('[data-am-epic-cine]');
  if(cine){
   const v=q();if(!v?.ending||s()!==origin||here()?.i!==p.i)return;
   playCine('epilogue',{opener:cine,ending:v.ending,rescue:v.rescue,cast:v.rescueCast||[],onDone:()=>{if(cine.isConnected)cine.focus();}});
   return;
  }
  if(cinePending)return;
  if(e.target===el||e.target.closest('[data-am-epic-close]'))return close();
  if(e.target.closest('[data-am-epic-jump]')){
   const b=el.querySelector('[data-am-epic-choice]:not(:disabled)');b?.focus({preventScroll:true});b?.scrollIntoView({block:'center'});return;
  }
  if(e.target.closest('[data-am-epic-route]')&&changed&&destination&&s()===origin&&here()?.i===p.i){
   close(false);j().awAsk?.(destination);return;
  }
  const b=e.target.closest('[data-am-epic-choice]');if(!b||!fresh(i,p,origin)||changed)return;
  const choice=opts[Number(b.dataset.amEpicChoice)];
  if(!choice||choice[4]||!options(i).some(x=>x[0]===choice[0]&&!x[4]))return;
  const [k,label,tag,reply]=choice;
  if(i===climax&&k==='battle'){close(false);return battle(i,p,origin);}
  let next,result=reply,after='';
  if(i===farewell){result=writeEnd(i,p,k);after=`<p>${esc(reply)}</p><p>${esc(hero()[5])}</p>`;j().sfx?.('jingle_legend',.72);}
  else if(i===climax){next=finishRescue(i,p,k);result=reply||tail(q());}
  else next=move(i,p,k,tag);
  changed=true;destination=next;
  box.innerHTML=`<h2 id="am-epic-title">${esc(v.title)}</h2><p>${esc(result)}</p>${after}${instructions(next)}
   <div class="row">${next?'<button class="btn main" type="button" data-am-epic-route>항로와 보급 보기</button>':''}${i===farewell&&window.JVCINE?.play?epilogueButton:''}<button class="btn" type="button" data-am-epic-close>닫기</button></div>`;
  box.scrollTop=0;box.querySelector('button')?.focus();
  // The ending record and award are already saved; this does not write progress.
  if(i===farewell){
   const v=q();
   playCine('epilogue',{opener:null,ending:v?.ending,rescue:v?.rescue,cast:v?.rescueCast||[],onDone:()=>{
    if(active===el&&el.isConnected&&s()===origin)box.querySelector('button')?.focus();
   }});
  }
 });
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-am-epic]'),p=here();
 if(!b||!p||!document.querySelector('#panel.on.port'))return;
 e.stopPropagation();
 if(cinePending)return;
 const memory=b.dataset.amEpic==='memory',origin=s(),i=idx(),kind=({2:'evidence',3:'turning',6:'decision'})[i];
 if(!memory&&kind&&origin?.cinematics?.[kind]!==true&&!isBusy()&&!active?.isConnected&&fresh(i,p,origin)){
  if(playCine(kind,{opener:b,onDone:()=>{
   if(s()!==origin)return;
   (origin.cinematics??={})[kind]=true;
   j().autosave?.();
   if(fresh(i,p,origin))open(p,b,false);
  }}))return;
 }
 open(p,b,memory);
},true);
window.JVAMERICA_EPIC={render,journal,completed,intervention,aidChoice,isActive:()=>!!q()&&!q().ending};
})();
