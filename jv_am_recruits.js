// 카리브 첫 원정 · 현지 동료 네 명. 이름과 인물은 모두 게임을 위한 창작.
(function(){
'use strict';
const DATA={
 am_guide:{ko:'나루',port:'am_dominica',grade:'L',role:'측량사',st:[81,63,92,73,75],aff:68,who:'여 34 · 샘물 만에서 얕은 물길을 안내해 온 길잡이',skill:'측량 650 · 항해 570으로 시작해요.',line:'샘물이 나는 곳도, 물살이 센 곳도 알아요. 이제 더 먼 물길을 함께 살펴봐요.',hint:'리스본에 돌아가 첫 원정을 항해일지에 등록한 뒤 다시 찾아오세요.',tr:['eye2','mapmem','pilot','stars','wind1','survey2','seaborn'],sk:{nav:570,sur:650,gun:100,mel:220,trd:180,dip:260,rep:320,med:130}},
 am_trader:{ko:'마이토',port:'am_boriken',grade:'E',role:'기함 교역상',st:[55,38,76,86,59],aff:67,who:'남 38 · 얕은물 포구에서 물건과 값을 살피는 장터지기',skill:'교역 530 · 외교 340으로 시작해요.',line:'떠나기 전에 다음 항구에서 필요한 물건부터 확인합시다.',hint:'보리켄에서 리스본으로 돌아가는 항로를 확인하세요.',tr:['trade1','diplo1','market','lang'],sk:{nav:230,sur:160,gun:60,mel:100,trd:530,dip:340,rep:160,med:80}},
 am_boatwright:{ko:'아미',port:'am_dominica',grade:'E',role:'갑판장',st:[64,56,73,53,79],aff:65,who:'여 42 · 샘물 만에서 배를 손질하는 장인',skill:'수리 520 · 백병 320으로 시작해요.',line:'손질할 곳을 먼저 확인하고 갑판부터 정리해요.',hint:'샘물 만에서 마을의 정박 허가를 받으세요.',tr:['carpenter','seaborn','wall','drill'],sk:{nav:310,sur:160,gun:110,mel:320,trd:160,dip:130,rep:520,med:100}},
 am_current_reader:{ko:'시로',port:'am_hispaniola',grade:'E',role:'항해사',st:[63,48,84,53,66],aff:65,who:'여 55 · 히스파니올라 연안에서 오래 섬 사이를 오간 항해사',skill:'항해 550 · 측량 370으로 시작해요.',line:'섬 사이에서는 길이 짧아도 물살을 거스르면 늦어요. 내가 앞에서 살필게요.',hint:'샘물 만과 얕은물 포구를 모두 방문한 뒤 찾아오세요.',tr:['pilot','stars','wind1','ocean'],sk:{nav:550,sur:370,gun:75,mel:160,trd:170,dip:140,rep:220,med:80}}
};
const P=()=>window.JVCOMP;
function register(){
 const p=P();if(!p?.C||!p.LEGEND)return false;
 for(const [id,c] of Object.entries(DATA)){
  if(!p.C[id]){const {port,grade,hint,tr,sk,...core}=c;p.C[id]={...core,st:c.st.slice()};}
  if(c.grade==='L')p.LEGEND.add(id);
  if(window.JVTR?.CT&&!JVTR.CT[id])JVTR.CT[id]={tr:c.tr.filter(t=>!window.JV_TRAITS||!!window.JV_TRAITS[t]),lang:[]};
 }
 return true;
}
function ready(id,progress={}){
 if(!progress)return false;
 if(id==='am_guide')return !!progress.journalRewardClaimed;
 if(id==='am_trader')return !!progress.eastRouteKnown;
 if(id==='am_boatwright')return !!progress.accessGranted;
 if(id==='am_current_reader'){
  const v=progress.visited;
  return Array.isArray(v)&&v.includes('am_dominica')&&v.includes('am_boriken');
 }
 return false;
}
function html(portKey,progress){
 if(!register())return '';
 return Object.entries(DATA).filter(([id,c])=>c.port===portKey&&!P().has(id)).map(([id,c])=>{
  return `<article class="pcard jv-am-recruit"><div class="cqh"><img src="${window.JVRC?.srcOf?.(window.JVCOMP?.C?.[id],id)||'assets/portraits/jv_pt_'+id+'.webp'}" ${window.JVRC?.portraitAttrs?.(window.JVCOMP?.C?.[id],id)||''} alt="" onerror="this.hidden=true"><div><small>현지 동료 찾기 · ${c.grade==='L'?'전설':'에픽'}</small><b>${c.ko} · ${c.role}</b><p>${c.who}</p></div></div><p>${c.skill}</p>${ready(id,progress)?`<button class="btn sm main" data-am-recruit="${id}">동료로 맞이하기</button>`:`<small>${c.hint}</small>`}</article>`;
 }).join('');
}
function recruit(portKey,progress,id){
 const s=window.JV?.S,c=DATA[id];
 if(!s||!Object.hasOwn(DATA,id)||c.port!==portKey||!register()||P().has(id)||!ready(id,progress))return false;
 if(window.JVNAV?.B&&!JVNAV.B.over||window.JVDUEL?.D&&!JVDUEL.D.result||window.JVSTORY?.running)return false;
 P().join(id,c.aff,'','recruit:'+id);
 return true;
}
function initialSkills(id){return Object.hasOwn(DATA,id)?{...DATA[id].sk}:null;}
window.JVAMRECRUITS={register,ready,html,recruit,initialSkills};
register();
})();
