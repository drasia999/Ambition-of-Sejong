/* 해역 이야기와 주인공 곁가지. 항구와 현지 인물은 게임 속 창작입니다. */
(() => {
 'use strict';
 const data=window.JVWORLD_STORY_PARTS||{};
 const j=()=>window.JV, s=()=>j().S;
 const lookup=(region,ref,i)=> (ref&&j().PORTS.find(p=>p.region===region&&(p.key===ref||p.ko===ref)))||j().PORTS.find(p=>p.key===window.JVWORLD_DOCKS.filter(p=>p.region===region)[i]?.key);
 const h=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const path=(r,d)=>[lookup(r,d.port,0),lookup(r,d.second.port,1)];
 const shells={
  haeram:[28,'곶의 양쪽 기록','두 바다를 수첩 한 장에 그리면 물때도 하나로 보입니다. 조정에 보낼 항로도는 출구부터 다시 재겠습니다.','동쪽에서 들어올 때와 서쪽에서 돌아올 때의 표지를 따로 적었다. 다음 사절단에도 안전을 확인하고 출항하라는 글을 보탰다.'],
  akane:[27,'불을 들어 배를 부르다','칼을 꺼낼 때는 모두 내 손만 보지. 오늘은 갑판의 망꾼이 먼저 본 것을 듣고 내가 그 신호를 따르겠어.','배를 돌리는 신호는 포구의 망꾼과 정했다. 아카네는 그 이름을 붉은 돛의 항해일지 첫 줄에 적었다.'],
  lin:[23,'서로 다른 거래 시간','값을 흥정하기 전에 누가 어느 물길을 쓰는지 먼저 물어야죠. 고깃배가 돌아오기 전까지 우리 짐은 배에 두겠습니다.','두 포구의 장꾼은 거래 시간을 따로 정했다. 린웨이는 둘 모두가 지킬 수 있는 약속만 장부에 적었다.'],
  gileanes:[25,'되돌아가는 뱃길','처음 지나간 길만 그려서는 반쪽 해도요. 오늘은 북쪽으로 돌아갈 배에서 보이는 곶을 그리겠소.','정박지에서 출항 방향을 바꿔 기록했다. 질은 포르투갈에 보낼 항해기에 귀항 때 확인할 표지를 따로 적었다.'],
  niccolo:[13,'합계가 같은 두 장부','어느 저울을 썼는지 적지 않으면 숫자가 같아도 같은 거래가 아니오. 우리 장부부터 포구 사람에게 읽어 주겠소.','가져갈 짐과 하구에 남길 짐을 두 사람이 나란히 적었다. 니콜로는 다음 선장에게 현지 장부를 먼저 읽으라 당부했다.'],
  graceomalley:[20,'돌아오는 배를 위한 자리','내 배가 먼저 들어가야 한다고? 다친 선원이 탄 작은 배부터 들여보내. 그 배가 들어올 자리를 비워 두자.','그레이스는 다음 항해에 쓸 정박 순서를 선원들과 정했다. 바람이 바뀌어도 가장 늦은 배가 쉴 자리를 한 곳 남겼다.']
 };
 const kit={
  23:['wx_tide_notebook','물때 수첩','얕은 물과 돌아오는 고깃배의 시간을 적은 수첩.',{nav:3,trade:2}],
  27:['wx_reef_chart','모래톱 해도','날짜와 물때별 깊이를 다른 색으로 적은 해도.',{nav:4}],
  20:['wx_depth_line','눈금 잰 측심줄','일정한 간격에 매듭을 지어 물 깊이를 재는 도구.',{nav:2,sur:4}]
 };
 const people={
  23:['wx_brazil','사구 만의 길잡이','사구 만과 포구를 오가는 물때를 기억하는 뱃사람','항해 안내', [55,40,76,68,72], '햇볕이 낮아지면 돌아오는 배부터 보내요.',{nav:11,sur:7}],
  27:['wx_japan','나오','바깥모래 포구에서 고깃배의 길을 살피는 뱃사람','연안 항해', [66,56,74,58,76], '바람이 바뀌면 같은 길이라도 다시 재요.',{nav:12,sur:6}],
  20:['wx_australia','붉은 흙 만의 측심수','물 깊이를 재고 안전한 정박 순서를 알려 주는 뱃사람','수심 측정', [55,48,78,59,74], '큰 배가 들어설 자리와 작은 배 길은 달라요.',{nav:9,sur:10}]
 };
 function setup(){
  for(const [id,ko,desc,sk] of Object.values(kit))if(!JVITEM.IT[id])JVITEM.IT[id]={id,ko,desc,slot:'tool',price:360,shop:0,st:{},sk,opt:'',fx:{},ic:['a',4],leg:false};
  for(const [id,ko,who,role,st,line] of Object.values(people))if(!JVCOMP.C[id])JVCOMP.C[id]={ko,who,role,st,line,sex:id==='wx_japan'?'m':'f',aff:65,skill:role};
  for(const [hero,[r,title,talk,out]] of Object.entries(shells)){
   const p=path(r,data[r])[0];
   if(!p)continue;
   const id='main_world_'+hero;
   JVSAGA.SG[id]={hero,ko:'새 바다 · '+title,start:{flag:'wx_protagonist_'+hero},delay:0,steps:[{port:p.ko,t:title,s:[p.ko+'. 먼저 만나 이야기를 나눴던 뱃사람과 다시 해도를 펼쳤다.',['H',talk],out],rw:{ft:8}}]};
  }
 }
 function render(p,tab){
  const d=data[p.region],w=s().worldChapter?.[p.region],step=w?.step??0;
  if(tab!=='main'||!d)return '';
  const L=path(p.region,d);
  if(!L.some(v=>v?.i===p.i))return '';
  const dest=L[step===1?1:0],pers=people[p.region];
  const invite=step===2&&p.i===L[1]?.i&&pers&&!JVCOMP.has(pers[0])?'<button class="btn sm" data-wx="join">동료로 초대하기</button>':'';
  if(step===2&&!invite)return '';
  const read=p.i===dest?.i&&step<2?'<button class="btn sm main" data-wx="read">이야기 듣기</button>':'';
  return `<div class="pcard"><div><b>📖 ${h(d.title)}</b><p>${step===2?h(pers[1])+' · '+h(pers[3]):h(dest?.i===p.i?step===0?d.brief:d.second.brief||d.second.question||'이야기를 이어가요.':`${dest?.ko||'다음 항구'}에서 이어가요.`)}</p></div>${invite||read}</div>`;
 }
 function progress(r,p,d,step,option){
  const state=s(),rec=state.worldChapter?.[r];
  if((rec?.step??0)!==step||state.inPort!==p.i||path(r,d)[step]?.i!==p.i)return;
  state.worldChapter||={};
  state.worldChapter[r]={...rec,step:step+1,[step?'second':'first']:option.id,day:state.day};
  const ps=path(r,d);let result=step?d.second.close||d.close:`다음: ${ps[1].ko} 항구`;
  if(!step){state.fknown||=[];if(!state.fknown.includes(ps[1].i))state.fknown.push(ps[1].i);}
  else{
   if(kit[r]&&JVITEM.give(kit[r][0],0,true))result+=` · ${kit[r][1]} 획득`;
   const arc=shells[state.hero];
   if(arc?.[0]===r){state.story||={};state.story.f||={};state.story.f['wx_protagonist_'+state.hero]=1;JVSAGA.tick();result+=` · ${ps[0].ko}에서 주인공 이야기 이어가기`;}
  }
  j().autosave();return result;
 }
 function dialog(p){
  const d=data[p.region],step=s().worldChapter?.[p.region]?.step??0;
  if(step>1||path(p.region,d)[step]?.i!==p.i)return;
  const v=step?d.second:d, opener=document.activeElement;
  const el=document.createElement('div');el.className='wxstory';el.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:#0009;z-index:9850';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',v.title||d.title);
  el.innerHTML=`<div class="pcard" style="display:block;width:min(520px,94vw);max-height:88vh;overflow:auto;background:#f5e8c6;color:#352619;padding:14px;border:2px solid #776144"><h3>${h(v.title||d.title)}</h3><p>${h(v.brief)}</p><p>${h(v.question||v.firstQuestion)}</p><div class="row" style="flex-direction:column;align-items:stretch;gap:8px">${v.options.map((x,i)=>`<button class="btn" data-wxc="${i}">${h(x.label)}</button>`).join('')}<button class="btn sm" data-wxx>나중에</button></div></div>`;
  document.querySelector('.wxstory')?.remove();document.body.append(el);el.querySelector('button').focus();
  let changed=false;
  function close(){el.remove();if(changed&&s().inPort===p.i)j().portUI('main');if(opener?.isConnected)opener.focus();else document.querySelector('[data-wx]')?.focus();}
  el.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close();}};
  el.onclick=e=>{
   if(e.target===el||e.target.closest('[data-wxx]'))return close();
   const button=e.target.closest('[data-wxc]');if(!button)return;
   const opt=v.options[+button.dataset.wxc],result=progress(p.region,p,d,step,opt);if(!result)return close();
   changed=true;el.firstElementChild.innerHTML=`<h3>${h(v.title||d.title)}</h3><p>${h(opt.reply)}</p><p><b>${h(result)}</b></p><button class="btn main" data-wxx>닫기</button>`;
   el.querySelector('button').focus();
  };
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-wx]');if(!b)return;
  const p=j().PORTS[s()?.inPort],d=p&&data[p.region];
  if(!d||!document.querySelector('#panel.on.port')||window.JVSTORY?.running)return;
  e.stopPropagation();
  if(b.dataset.wx==='read')dialog(p);
  if(b.dataset.wx==='join'){
   const pers=people[p.region],rec=s().worldChapter?.[p.region];
   if(!pers||rec?.step!==2||path(p.region,d)[1]?.i!==p.i||JVCOMP.has(pers[0]))return;
   const id=pers[0];b.disabled=true;s().cskill||={};s().cskill[id]||={...pers[6]};JVCOMP.join(id,65,pers[5],'recruit:'+id);
  }
 },true);
 function journal(){
  return Object.entries(s().worldChapter||{}).flatMap(([r,w])=>{
   const d=data[r],p=d&&path(+r,d)[1];return w.step!==1||!p?[]:[{cat:'story',ico:'📖',title:h(d.title),step:'2/2',goal:h(d.second.title||'두 번째 항구에서 기록 맞추기'),go:[p.i],state:'go',note:h(p.ko)+' 항구에서 이야기를 들어요',act:{pi:p.i,tab:'main'}}];
  });
 }
 function completed(){
  return Object.entries(s().worldChapter||{}).filter(([r,w])=>w.step===2&&data[r]).map(([r])=>h(data[r].title));
 }
 setup();window.JVWORLDSTORY={render,journal,completed};
})();
