// 「세종의 야망」 의뢰 v0.1 (2026-12-17, J 요청 12-16)
// - 조합(항구 「조합」 탭): 납품·함대 토벌·수배범 잡기, 기한 3개월~1년, 에픽은 장비·아이템 보상
// - 주막 여인에게 수소문(술 한 잔) → 어느 항구로 가면 되는지 힌트. 소문은 틀릴 수도 있음(가 보면 「잘못된 소문」)
// - 이야기 의뢰: 주인공마다 여러 항구를 도는 동선(1장)
// 수치는 모두 ★ (J 확인 전)
(function(){
"use strict";
const J=()=>window.JV,S=()=>JV.S,A0='assets/';
const P=()=>J().PORTS;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
function hs(str){let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0)/4294967296;}
function srng(seed){let x=Math.floor(hs(seed)*2147483646)+1;return ()=>{x=x*16807%2147483647;return (x-1)/2147483646;};}
const NY=v=>J().NY(v),toast=(m,t)=>J().toast(m,t),sfx=(k,v)=>{try{J().sfx(k,v);}catch(e){}};
function st(){const s=S();if(!s.qs)s.qs={act:[],board:{},n:0,done:0,fail:0,ask:{},hist:[]};return s.qs;}
function port(pi){return P()[pi];}
function pname(pi){const p=port(pi);return p?p.ko:'?';}
function reg(pi){return port(pi).region;}
function regKo(r){return (J().REG[r]||{}).ko||'';}
function josa(w,a,b){const c=w.charCodeAt(w.length-1);if(c<0xAC00||c>0xD7A3)return w+a;return w+(((c-0xAC00)%28)?a:b);}
function rpos(r){return ({1:0,2:1,3:1,4:1.5,5:2,6:3,7:4,8:5,9:6,10:6.5,11:8,12:9,13:11,14:12,15:12.5,16:14,17:.8,18:2,19:3,20:6.5,21:8.5,22:12.8,23:13,24:14.5,25:15.5,26:16,27:1.25,28:14.2,29:7.2,30:8.6,31:17,32:18,33:19,34:1.1,35:8.2})[r]||0;}
function openPorts(){const s=S();return P().filter(p=>p.kind!=='find'&&s.open.includes(p.region));}
function today(){return Math.floor(S().day);}
function dstr(d){const t=new Date(Date.UTC(1432,2,1)+Math.floor(d)*86400000);return `${t.getUTCFullYear()}년 ${t.getUTCMonth()+1}월 ${t.getUTCDate()}일`;}
// ---------- 주막 여인 (그림: assets/talk/jv_tk_tw_<key>_n.webp, 없으면 주막 사람 초상) ----------
const TW={joseon:['월향','주모의 딸 · 22','tavern_joseon'],japan:['오린','이자카야 주인 · 26','tavern_japan'],ming:['술리안','주루 가기(歌妓) · 24','tavern_ming'],ryukyu:['마카토','나하 주점 주인 · 27','tavern_south'],
 south:['사리나','항구 주점 주인 · 25','tavern_south'],india:['프리야','상인 여관 안주인 · 28','tavern_arab'],arab:['야스민','카라반 여관 딸 · 23','tavern_arab'],swahili:['자우디','해안 주점 주인 · 26','tavern_arab'],
 iberia:['이네스','부두 선술집 주인 · 25','tavern_europe'],europe:['루치아','선술집 주인 · 27','tavern_europe']};
const NAT2TW={'수아킨':'arab','에티오피아':'swahili','칼마르 연합':'europe','조선':'joseon','일본':'japan','명':'ming','류큐':'ryukyu','대월':'south','참파':'south','아유타야':'south','루손':'south','브루나이':'south','믈라카':'south','자바':'south','향료 제도':'south',
 '벵골':'india','남인도':'india','구자라트':'india','호르무즈':'arab','아덴':'arab','맘루크':'arab','스와힐리':'swahili','포르투갈':'iberia','카스티야':'iberia','아라곤':'iberia'};
function twOf(p){const k=NAT2TW[J().natOf(p)]||'europe';return [k].concat(TW[k]);}
function twChar(p){const [k,ko,who,alt]=twOf(p);return {['tw_'+k]:{ko,pt:'tw_'+k,alt:['n_'+alt],np:0}};}
// ---------- 수배범·함대 이름 ----------
const BAD=[['칼자국 곽만','왼뺨에 칼자국, 키가 큼'],['외눈 모리','오른눈에 검은 천, 왜도 두 자루'],['붉은 수염 황','붉은 수염, 금니'],['쥐눈 오가','작고 마름, 눈이 쥐처럼 작음'],
 ['곰보 탁','얼굴이 얽음, 덩치가 큼'],['문신쟁이 라오','팔에 용 문신'],['절름발이 사부로','왼다리를 절음'],['쌍칼 마','칼 두 자루를 등에 멤'],['검은 이빨 바두','이를 검게 물들임'],['은팔찌 하심','손목에 은팔찌 여러 개']];
const GANG=['물뱀패','까마귀패','썩은닻패','붉은돛패','상어이빨패','먹구름패','해골북패','검은갈매기패'];
// ---------- 의뢰 만들기 ----------
const KINDN={deliver:'📦 납품',hunt:'⚔ 함대 토벌',bounty:'🔎 수배범',story:'📜 이야기'};
function mkQuest(p,i,mi){const r=srng(p.ko+'|'+mi+'|'+i);const s=S();const op=openPorts();const R=p.region;
 const near=op.filter(q=>q!==p&&Math.abs(rpos(q.region)-rpos(R))<=2.5);if(!near.length)return null;
 const x=r();const kind=x<.42?'deliver':x<.72?'hunt':'bounty';const epic=kind!=='deliver'&&r()<.15;
 const q={id:'q'+p.i+'_'+mi+'_'+i,kind,epic,from:p.i,made:mi};const pk=a=>a[Math.floor(r()*a.length)];
 if(kind==='deliver'){const cand=[];for(const o of near){for(const n of (J().SPEC[o.ko]||[])){if(n.startsWith('r:'))continue;const g=J().GOODS.find(g=>g.n===n);if(g&&J().marketGoods(o).includes(g)&&!(J().SPEC[p.ko]||[]).includes(n))cand.push([o,g]);}}if(!cand.length)return null;
  const [o,g]=pk(cand);const n=Math.round((20+r()*40)/5)*5;const dist=Math.abs(rpos(o.region)-rpos(R))+(o.region===R?.5:0);
  q.g=g.n;q.n=n;q.src=o.i;q.days=Math.round(90+r()*110);q.rew={gold:Math.round(n*g.b*(1.05+.12*dist)/10)*10+300,sk:{trd:30+n},fameT:4+Math.round(dist*2)};
  q.title=`${g.n} ${n}개 납품`;q.desc=`${p.ko} 상인 조합이 ${g.n} ${n}개를 급히 구해요. 어디서 나는지는 주막에서 물어보면 알 수 있어요.`;}
 else if(kind==='hunt'){const tgt=pk(near.filter(o=>o.region!==8||true));const name=pk(GANG);q.near=tgt.i;q.reg=tgt.region;q.name=`검은 닻 ${name}`;q.ships=epic?3:2;q.days=Math.round(120+r()*(epic?240:150));
  q.decoys=near.filter(o=>o!==tgt&&o.region!==tgt.region).sort(()=>r()-.5).slice(0,2).map(o=>o.i);
  q.rew={gold:Math.round((epic?6000:2500)+r()*2000+Math.abs(rpos(tgt.region)-rpos(R))*600),sk:{gun:60,mel:40,nav:30},fameB:epic?60:30,fameT:5,item:epic?'epic':null};
  q.title=`${q.name} 토벌${epic?' (에픽)':''}`;q.desc=`${q.name}가 상선을 털고 있어요. 그 무리 배 ${q.ships}척을 쳐 주세요. 어디서 나타나는지는 주막에서 수소문하세요.`;}
 else{const b=pk(BAD);const len=epic?4:2+Math.floor(r()*2);const route=[];let cur=p;const pool=near.slice();
  for(let k=0;k<len&&pool.length;k++){const nx=pool.splice(Math.floor(r()*pool.length),1)[0];route.push(nx.i);cur=nx;}
  q.who=b[0];q.look=b[1];q.route=route;q.k=0;q.decoys=pool.filter(o=>!route.includes(o.i)).sort(()=>r()-.5).slice(0,3).map(o=>o.i);q.days=Math.round(150+r()*(epic?215:150));
  q.st=[50+Math.floor(r()*20),60+Math.floor(r()*(epic?30:20)),40,30,55+Math.floor(r()*20)];
  q.rew={gold:Math.round((epic?5000:1800)+r()*1500+len*400),sk:{dip:40,mel:50},fameT:10,fameB:epic?30:10,item:epic?'epic':null};
  q.title=`수배: ${q.who}${epic?' (에픽)':''}`;q.desc=`현상금이 걸린 무뢰배 「${q.who}」(${q.look})를 잡아 와 주세요. 항구를 옮겨 다니고 있어요.`;}
 return q;}
const BOARD_PAGE_SIZE=4,BOARD_OFFER_COUNT=8;
function board(p){const Q=st(),mi=J().monthIdx?J().monthIdx(S().day):Math.floor(S().day/30);const k=p.ko;let entry=Q.board[k];
 if(!entry||entry.m!==mi){entry=Q.board[k]={m:mi,list:[],offerCount:0};}
 // 기존 세이브의 이번 달 3개는 그대로 두고 새 후보만 추가한다.
 // 수락했던 id는 기존 이력과 함께 계속 제외한다.
 if((entry.offerCount||0)<BOARD_OFFER_COUNT){const start=entry.offerCount??3;
   for(let i=start;i<BOARD_OFFER_COUNT;i++){const q=mkQuest(p,i,mi);if(q&&!entry.list.some(a=>a.id===q.id))entry.list.push(q);}
   entry.offerCount=BOARD_OFFER_COUNT;
 }
 return entry.list.filter(q=>!Q.act.some(a=>a.id===q.id)&&!(Q.hist||[]).includes(q.id));}
const boardSessions=new WeakMap();
function boardPageState(p){const save=S();let map=boardSessions.get(save);if(!map){map=new Map();boardSessions.set(save,map);}
 const mi=st().board[p.ko]?.m;let pg=map.get(p.ko);if(!pg||pg.mi!==mi){pg={mi,n:0};map.set(p.ko,pg);}return pg;}
const QORD=[['default','기본 순서'],['name:asc','이름 가나다순'],['name:desc','이름 역순'],['gold:desc','보상 높은 순'],['gold:asc','보상 낮은 순'],['days:asc','기한 짧은 순'],['days:desc','기한 긴 순'],['point:desc','공로점 높은 순']];
function questOffers(p,L=board(p)){const state=boardPageState(p),count=Math.max(1,Math.ceil(L.length/BOARD_PAGE_SIZE));L=window.JVLISTSORT?.stable(L,state.sort||'default',(q,k)=>k==='name'?q.title:k==='gold'?q.rew.gold||0:k==='days'?q.days:k==='point'?guildPointValue(q):k==='difficulty'?dzOf(q):null)||L;
 const n=state.n=Math.max(0,Math.min(state.n,count-1)),pg=(d,label)=>`<button class="btn sm qpage-btn" data-qpage="${d}" aria-label="${label}" ${d<0?n===0?'disabled':'':n===count-1?'disabled':''}>${d<0?'◀':'▶'}</button>`;
 let h=`<section class="gqboard" aria-label="의뢰 게시판"><header class="gqpage"><strong>의뢰 게시판</strong><label class="jv-list-sort" style="margin:0">정렬 <select aria-label="전체 의뢰 정렬" data-qsort>${QORD.map(([v,t])=>`<option value="${v}"${(state.sort||'default')===v?' selected':''}>${t}</option>`).join('')}</select></label><span class="gqpage-nav">${pg(-1,'이전 의뢰 4개')}<span aria-live="polite">${n+1} / ${count}</span>${pg(1,'다음 의뢰 4개')}</span><small>남은 의뢰 ${L.length}개</small></header><div class="gqgrid">`;
 if(!L.length)h+='<small>이번 달 의뢰는 다 나갔어요. 다음 달에 다시 오세요.</small>';
 for(const q of L.slice(n*BOARD_PAGE_SIZE,(n+1)*BOARD_PAGE_SIZE))h+=`<article class="qoffer qscroll${q.epic?' epic':''}"><div class="qscroll-kind"><b>${KINDN[q.kind]}${q.epic?' ✨에픽':''}</b>${dzTag(q)}</div><h4><button class="qtitle" data-qdetail="${q.id}" aria-label="${q.title} 상세보기">${q.title} <span aria-hidden="true">ⓘ</span></button></h4><small class="qbrief">기한 ${q.days}일<br>💰 ${NY(q.rew.gold||0)}<br>공로점 +${guildPointValue(q)}점</small><button class="btn sm main qseal" data-qacc="${q.id}" aria-label="${q.title} 의뢰 맡기">맡기</button></article>`;
 return h+'</div></section>';}
function accept(q){const Q=st();if(Q.act.filter(a=>a.kind!=='story').length>=4)return toast('의뢰는 한 번에 4개까지 맡을 수 있어요');
 const a=JSON.parse(JSON.stringify(q));a.start=today();a.due=a.start+a.days;a.known={};a.state='go';Q.act.push(a);(Q.hist=Q.hist||[]).push(q.id);sfx('ui_page',.7);
 toast(`📜 「${a.title}」을 맡았어요 · 기한 ${dstr(a.due)}<br><small>주막의 여인에게 수소문하면 어디로 가야 할지 알 수 있어요</small>`,3200);J().autosave();}
// ---------- J 12-18: 시작 배가 군함(군·균)인 주인공 — 첫 토벌 의뢰 (잡기 쉬운 해적 1척) ----------
function starterHunt(p){const s=S();if(!s||!p)return;const Q=st();if(Q.starter)return;if((window.JVSTORY&&JVSTORY.running)||document.querySelector('.hstart')){setTimeout(()=>{if(S()&&S().inPort===p.i)starterHunt(p);},1500);return;}const h=(J().HEROES||[]).find(x=>x.id===s.hero);if(!h)return;const sh=J().SHIP&&J().SHIP[h.ship];
 if(s.day>60||(J().prot&&!J().prot())){Q.starter=1;return;}Q.starter=1;if(!sh||!['군','균'].includes(sh.role))return;if(s.inPort!==p.i)return;
 const name=GANG[(p.i*7)%GANG.length];const q={id:'qstart_'+s.hero,kind:'hunt',epic:false,easy:1,from:p.i,made:-1,near:p.i,reg:p.region,name:`검은 닻 ${name} 졸개`,ships:1,days:180,decoys:[],
  rew:{gold:800,sk:{gun:30,mel:20,nav:10},fameB:15,fameT:3},title:'앞바다의 해적선 1척',
  desc:`${p.ko} 앞바다에 검은 닻 졸개 배 한 척이 어슬렁거려요. 작은 배라 우리 배 한 척으로 충분해요. 나가서 쳐 주세요.`};
 const a=Object.assign(q,{start:today(),due:today()+q.days,known:{[p.i]:'t'},state:'go'});Q.act.push(a);(Q.hist=Q.hist||[]).push(q.id);
 setTimeout(()=>{toast(`📜 첫 의뢰 「${a.title}」을 맡았어요<br><small>${p.ko} 앞바다로 나가면 해적선이 보여요. 잡기 쉬운 배 한 척이에요 · 다 이기면 ${p.ko} 조합에 보고</small>`,5200);try{sfx('ui_page',.7);}catch(e){}},1600);J().autosave();}
// ---------- 보상 ----------
// 조합 공로점: 고정된 의뢰 조건으로 배정하여 장비 변경이나 임무 반복 보고로 늘릴 수 없다.
const GUILD_TOKEN_COST=30;
const GUILD_KINDS=new Set(['deliver','hunt','bounty']);
function guildPointValue(q){
 if(!q||!GUILD_KINDS.has(q.kind))return 0;
 if(q.easy)return 1;
 if(q.epic)return 5;
 if(q.kind==='deliver')return q.n>=45||port(q.src)?.region!==port(q.from)?.region?3:2;
 if(q.kind==='hunt')return q.ships>=2?3:2;
 return q.route?.length>=3?3:2;
}
function guildWallet(Q=st()){
 if(Q.guildPointV!==1){
  // 이전 항해일지에서 확인 가능한 의뢰만 기본 공로 2점씩 인정한다.
  const ledger=Object.create(null);
  for(const r of [...(Q.completed||[]),...(Q.recent||[])])if(r?.id&&GUILD_KINDS.has(r.kind))ledger[r.id]=r.id.startsWith('qstart_')?1:2;
  Q.guildPoints=Object.values(ledger).reduce((n,v)=>n+v,0);Q.guildAwarded=ledger;Q.guildSpent=0;Q.guildPointV=1;
 }
 Q.guildPoints=Math.max(0,Math.floor(Number(Q.guildPoints)||0));Q.guildAwarded??={};Q.guildSpent??=0;
 return Q;
}
function awardGuild(q,Q=st()){
 const w=guildWallet(Q),n=guildPointValue(q);
 if(!n||!q.id||Object.hasOwn(w.guildAwarded,q.id))return 0;
 w.guildAwarded[q.id]=n;w.guildPoints+=n;return n;
}
function guildExchange(all=false){
 const s=S(),j=J();if(!s||s.inPort==null||j.curTab!=='guild'||!document.querySelector('#panel.port.on .pmain[data-facility="guild"]')||window.JVSTORY?.running)return;
 const w=guildWallet(),max=Math.floor(w.guildPoints/GUILD_TOKEN_COST),n=all?max:Math.min(1,max);
 if(!n)return toast('조합 점수 '+GUILD_TOKEN_COST+'점이 필요해요.');
 const t=s.questToken??={};t.balance??=0;t.earned??={};t.redeemed??={};
 w.guildPoints-=n*GUILD_TOKEN_COST;w.guildSpent+=n*GUILD_TOKEN_COST;t.balance+=n;
 j.autosave();sfx('ui_coin',.7);toast('🎟 토큰 '+n+'개 교환 · 조합 점수 '+w.guildPoints+'점 남음',2800);rerender();
}
function guildPointsHTML(){
 const w=guildWallet(),n=Math.floor(w.guildPoints/GUILD_TOKEN_COST),progress=w.guildPoints%GUILD_TOKEN_COST;
 return `<section class="pcard gq-merit" aria-label="조합 점수 교환"><div><b>조합 공로점 <strong class="gq-point-value">${w.guildPoints}점</strong></b><small>의뢰 성공 1~5점 · ${GUILD_TOKEN_COST}점마다 토큰 1개 · 모든 항구 조합에서 교환</small><meter min="0" max="${GUILD_TOKEN_COST}" value="${progress}" aria-label="다음 토큰까지 공로점" style="width:100%"></meter><small>보유 토큰 ${S().questToken?.balance||0}개</small></div><div class="gq-merit-actions"><button class="btn sm main" data-qtoken="one" ${n?'':'disabled'}>🎟 ${GUILD_TOKEN_COST}점 → 토큰 1개</button>${n>1?`<button class="btn sm" data-qtoken="all">최대 ${n}개 교환</button>`:''}</div></section>`;
}
const INV_RW=.25;
function giveRew(q){const s=S(),rw=q.rew||{};const out=[];if(rw.gold){s.gold+=rw.gold;out.push(`💰 ${NY(rw.gold)}`);}
 if(rw.sk&&window.JVSK){for(const k in rw.sk){let n=0;try{n=JVSK.add('hero',k,rw.sk[k]);}catch(e){}out.push(`${JVSK.NM[k]||k} 숙련 ${n>0?'+'+(Math.round(n*10)/10||'<0.1'):JVSK.blocked('hero',k)?'현재 성장 상한 도달':'변화 없음'}`);}try{JVSK.check();}catch(e){}}
 if(rw.fameT){s.fameX=(s.fameX||0)+rw.fameT;out.push(`🏅 상업 명성 +${rw.fameT}`);}if(rw.fameB&&J().addFB){J().addFB(rw.fameB,'의뢰');out.push(`⚔ 전투 명성 +${rw.fameB}`);}
 if(rw.item&&window.JVITEM){const it=JVITEM.reward(rw.item,q);if(it)out.push(`🎁 ${it}`);}
 // J 12-19: 조합 의뢰 보상 — 의뢰 낸 항구 상업 투자 +보상금 25% ★
 try{if(q.kind!=='story'&&q.from!=null&&rw.gold){const p=port(q.from);if(p){const add=Math.round(rw.gold*INV_RW/100)*100||Math.round(rw.gold*INV_RW);if(!s.inv)s.inv={};const o=s.inv[p.ko]=s.inv[p.ko]||{com:0,ind:0,ship:0};const l0=J().invLv(o.com);o.com+=add;const l1=J().invLv(o.com);out.push(`🏦 ${p.ko} 상업 투자 +${NY(add)}${l1>l0?` (상업 ${l1}단계!)`:''}`);}}}catch(e){}
 return out.join(' · ');}
// Preserve an individual completed record for the voyage journal. Legacy saves
// retain their known recent records without inventing missing quest types.
function rememberCompleted(Q,q,where){
 if(!Array.isArray(Q.completed))Q.completed=(Q.recent||[]).map(x=>({...x}));
 const r={id:q.id,kind:q.kind,title:q.title,day:today(),port:where??q.from};
 if(!Q.completed.some(x=>x.id&&x.id===r.id))Q.completed.unshift(r);
 Q.recent=[r,...(Q.recent||[])].slice(0,8);
}
function finish(q,ok){const Q=st();Q.act=Q.act.filter(a=>a!==q);if(ok){Q.done++;const points=awardGuild(q,Q);rememberCompleted(Q,q);const t=giveRew(q)+(points?' · 조합 공로점 +'+points+'점':'');sfx('jingle_title',.6);toast(`✅ 의뢰 완료 「${q.title}」<br>${t}`,4200);}else{Q.fail++;S().fameX=(S().fameX||0)-3;toast(`⌛ 의뢰 「${q.title}」 기한이 지나 실패했어요 (상업 명성 −3)`,3200);sfx('ui_wrong',.6);}J().autosave();}
function checkDue(){const Q=st();for(const q of Q.act.slice())if(q.kind!=='story'&&q.due&&today()>q.due&&q.state!=='ret')finish(q,false);}
// ---------- 수소문 ----------
const ASK_COST=30;
function askLine(q,p){const s=S(),r=Math.random();const near=port(q.near!=null?q.near:q.from);
 if(q.kind==='deliver'){const o=port(q.src);q.known[q.src]='t';return `${q.g}요? ${o.ko}에서 많이 나요. 거기 시장에 가면 싸게 살 수 있어요. ${o.ko}${regKo(o.region)?' ('+regKo(o.region).split(' ')[0]+')':''} 쪽으로 가 보세요.`;}
 if(q.kind==='hunt'){if(q.known[q.near]==='t')return `${q.name} 말이죠? ${near.ko} 앞바다에서 봤다는 사람이 또 있었어요. 그 바다에 가면 배가 보일 거예요.`;
  const fresh=(q.decoys||[]).filter(d=>!q.known[d]);if(r<.7+(window.JVSTAT?JVSTAT.rumorAdd():0)||!fresh.length){q.known[q.near]='t';return `어제 온 뱃사람이 그러던데, ${q.name} 배 ${q.ships}척이 ${near.ko} 앞바다에서 상선을 쫓더래요. ${regKo(near.region).split(' ')[0]} 바다예요.`;}
  const d=fresh[0];q.known[d]='d';return `${q.name}요? ${pname(d)} 근처에서 검은 돛을 봤다는 얘기를 들었어요. 확실하진 않아요.`;}
 if(q.kind==='bounty'){if(q.state==='ret')return `벌써 잡으셨다면서요? 얼른 ${pname(q.from)} 조합에 데려가세요.`;const tgt=q.route[q.k];if(q.known[tgt]==='t')return `${q.who}요? 전에 말씀드린 대로 ${pname(tgt)}에 가 보세요. 거기서 더 알 수 있을 거예요.`;
  const fresh=(q.decoys||[]).filter(d=>!q.known[d]&&d!==p.i);if(r<.65+(window.JVSTAT?JVSTAT.rumorAdd():0)||!fresh.length){q.known[tgt]='t';return `${q.look}…… 아, 그런 사람 봤다는 손님이 있었어요. ${pname(tgt)} 주막에서 술값을 안 내고 도망쳤대요.`;}
  const d=fresh[0];q.known[d]='d';return `음…… ${q.look}이라면, ${pname(d)}에서 비슷한 사람을 봤다더라고요. 그 사람이 맞는지는 모르겠어요.`;}
 return '글쎄요, 그런 얘긴 못 들었어요.';}
function ask(qid,pi){const Q=st(),q=Q.act.find(a=>a.id===qid),p=port(pi),s=S();if(!q)return;const key=qid+'|'+pi;if(Q.ask[key]===today())return toast('오늘은 더 들을 얘기가 없대요. 내일 다시 물어보세요');
 if(s.gold<ASK_COST)return toast('술값이 모자라요');s.gold-=ASK_COST;Q.ask[key]=today();const line=askLine(q,p);const tw=twOf(p);const chars=twChar(p);const id='tw_'+tw[0];const hero=s.hero;
 const steps=[`${p.ko} 주막. ${tw[1]}에게 술 한 잔을 사며 「${q.title}」 얘기를 꺼낸다.`,[id,pick(['또 오셨네요. 이번엔 무슨 얘기를 들으러 오셨어요?','어서 오세요. 한 잔 받으세요. 뭘 알고 싶으세요?','바다 냄새가 나네요. 먼 데서 오셨죠?'])],[hero,q.kind==='deliver'?`${q.g}를 어디서 구할 수 있소?`:q.kind==='hunt'?`${q.name}라는 해적 무리를 찾고 있소.`:`${q.look}인 사람을 찾고 있소. 이름은 ${q.who}.`],[id,line]];
 const bgk='tavern_'+({joseon:'joseon',japan:'japan',ming:'ming',ryukyu:'south',south:'south',india:'arab',arab:'arab',swahili:'arab',iberia:'europe',europe:'europe'})[tw[0]];
 if(window.JVSTORY)JVSTORY.dyn({bg:bgk,s:steps},chars,()=>{J().autosave();rerender();});else{toast(line,5000);rerender();}}
// ---------- 항구 도착 ----------
function bgPort(p){const k='port_'+J().portKey(p);if(window.JVSTORY&&!JVSTORY.BG[k])JVSTORY.BG[k]=['ports/jv_port_'+J().portKey(p),'brightness(.85)'];return k;}
function scene(p,steps,chars,done){if(window.JVSTORY)JVSTORY.dyn({bg:bgPort(p),s:steps},chars||{},done||(()=>{}));else{toast(steps.filter(x=>typeof x==='string').join('<br>'),4000);done&&done();}}
function onPort(pi,only=null){if(!S())return;if(window.JVSTORY&&JVSTORY.running){setTimeout(()=>{if(S().inPort===pi)onPort(pi,only);},800);return;}checkDue();const Q=st(),p=port(pi),hero=S().hero;storyStart();starterHunt(p);
 for(const q of Q.act){
  if(only!=null&&(q.id!==only||q.due&&q.due<today()))continue;
  if(q.kind==='story'){const stp=STORY[q.hero][q.k];if(stp&&stp.port===p.ko){storyStep(q,p);return;}continue;}
  if(q.known&&q.known[pi]==='d'){delete q.known[pi];const chars=twChar(p);const id='tw_'+twOf(p)[0];
   scene(p,[`${p.ko}. 소문을 듣고 찾아왔지만……`,[id,q.kind==='hunt'?`${q.name}요? 여기 바다엔 그런 배가 안 나타났어요. 누가 잘못 들었나 봐요.`:`${q.look}…… 그 사람은 생선 장수 아저씨예요. 찾는 사람이 아닐 거예요.`],[hero+':w','헛걸음했군. 다른 데서 다시 물어봐야겠다.']],chars,()=>{toast('❌ 잘못된 소문이었어요. 다른 주막에서 다시 수소문해 보세요',3000);J().autosave();});return;}
  if(q.kind==='bounty'&&q.state==='go'&&q.route[q.k]===pi&&q.known[pi]==='t'){bountyStep(q,p);return;}
  if(q.kind==='hunt'&&q.state==='go'&&q.near===pi&&q.known?.[pi]==='t')setTimeout(()=>{if(S()?.inPort===pi)toast('⚠ 「'+q.name+'」은 부두 앞바다에 있어요. 항해일지에서 이 의뢰를 누르면 함대까지 가요.',3800);},900);
   if((q.kind==='bounty'||q.kind==='hunt')&&q.state==='ret'&&q.from===pi){setTimeout(()=>{if(S()?.inPort===pi&&st().act.some(a=>a.id===q.id)&&!(window._jvGo?.report&&window._jvGo.questId===q.id))toast(`📜 「${q.title}」 — 조합 탭에서 보고하세요`,2600);},900);}
  if(q.kind==='deliver'&&q.from===pi&&((S().cargo[q.g]||{}).n||0)>=q.n){setTimeout(()=>{if(S()?.inPort===pi&&st().act.some(a=>a.id===q.id)&&!(window._jvGo?.report&&window._jvGo.questId===q.id))toast(`📦 ${q.g} ${q.n}개가 있어요 — 조합 탭에서 납품하세요`,2600);},900);}}}
function bountyStep(q,p){const hero=S().hero,last=q.k>=q.route.length-1,chars=twChar(p),id='tw_'+twOf(p)[0];
 if(!last){const nx=q.route[q.k+1],tell=Math.random()<.6;q.k++;if(tell)q.known[nx]='t';
  scene(p,[`${p.ko}. ${q.who}가 머물렀다는 여관을 찾았다.`,[id,`${q.look}인 손님이요? 사흘 전에 떠났어요.`],[hero,'어디로 갔소?'],[id,tell?`배 삯을 물어보던데…… ${pname(nx)}로 간다고 했어요.`:'그건 모르겠어요. 다른 주막에서 물어보세요.']],chars,()=>{toast(tell?`🔎 ${q.who}는 ${pname(nx)}로 갔어요`:`🔎 ${q.who}는 이미 떠났어요. 다시 수소문하세요`,3000);J().autosave();});return;}
 const origin=port(q.from)||port(q.route?.[0])||p,art=window.JVDUEL?.localThugArt?.(origin);const foe={id:'bounty_'+q.id,ko:q.who,st:q.st,tr:['fire'],sheet:art?.sheet||'gen_pirate',pt:art?.pt||'n_pirate_captain',line:'날 잡으러 왔다고? 해 봐라!'};
 scene(p,[`${p.ko} 뒷골목. ${q.look}인 사내가 보인다.`,[hero+':a',`${q.who}! ${pname(q.from)} 조합에서 왔다. 순순히 따라와라.`],'사내가 싸울 자세를 잡는다. 겨루기다!'],{},()=>{
  if(!window.JVDUEL){q.state='ret';return;}JVDUEL.start(null,{foe,onBack:w=>{if(w){q.state='ret';sfx('jingle_title',.6);toast(`⛓ ${q.who}를 묶어 배에 태웠어요. ${pname(q.from)} 조합으로 데려가세요`,3600);}
   else{const fresh=openPorts().filter(o=>o.i!==p.i&&!q.route.includes(o.i)&&Math.abs(rpos(o.region)-rpos(p.region))<=1.5);const nx=fresh.length?pick(fresh):p;q.route.push(nx.i);q.k++;toast(`💨 ${q.who}가 도망쳤어요! 다시 수소문해서 찾으세요`,3200);}
   J().autosave();try{J().portUI&&J().portUI('main');}catch(e){}}});});}
// ---------- 함대 토벌: 해역에 그 무리 배를 띄움 ----------
function huntFill(){const s=S();if(!s||s.inPort!=null||typeof npcs==='undefined')return;
 for(const q of st().act){if(q.kind!=='hunt'||q.state!=='go'||q.known?.[q.near]!=='t'||(q.due&&today()>q.due)||npcs.some(n=>n.qid===q.id))continue;
  const p=port(q.near),dock=p?.dock?.find(d=>d[0]===s.sea);if(!dock)continue;
  const [gx,gy]=toGrid(s.sea,s.lon,s.lat);if(Math.hypot(gx-dock[1]-.5,gy-dock[2]-.5)>16)continue;
  const home=huntPosition(p,s.sea,q.id);if(!home)continue;
  const make=()=>q.easy?mkFoes(s.sea,0):mkFoes(s.sea);const f=make();while(f.length<q.ships)f.push(make()[0]);let foes=f.slice(0,q.ships||1);
  if(q.easy)foes=foes.map(x=>Object.assign({},x,{crew:Math.max(8,Math.round(x.crew*.6)),gun:Math.round(x.gun*.8),mel:Math.round(x.mel*.8)}));
  foes[0]={...foes[0],capt:q.name+' 선장'};const [lon,lat]=home,id=foes[0].id;
  npcs.push({k:'p',nat:'검은 닻',id,foes,lon,lat,head:0,spd:0,chase:0,paid:0,cool:0,qid:q.id,qname:q.name});
  toast('⚠ '+p.ko+' 부두 앞바다에 「'+q.name+'」이 보여요. 「가까운 임무 함대」로 선택할 수 있어요.',3500);sfx('ui_warn',.6);}}
function huntPosition(p,rid,id){const d=p.dock?.find(x=>x[0]===rid);if(!d)return null;
 const a=nearestSea(rid,d[1],d[2],6);if(!a)return null;const [x,y]=a,CB=compOf(rid),label=CB.lb[y*GW+x], choices=[];
 for(let dy=-8;dy<=8;dy++)for(let dx=-8;dx<=8;dx++){const i=x+dx,j=y+dy,dist=Math.hypot(dx,dy);if(dist<3||dist>8||!isSea(rid,i,j)||CB.lb[j*GW+i]!==label)continue;choices.push([i,j,Math.abs(dist-5)]);}
 if(!choices.length)return fromGrid(rid,x+.5,y+.5);choices.sort((a,b)=>a[2]-b[2]);const [i,j]=choices[Math.floor(hs(id)*Math.min(8,choices.length))];return fromGrid(rid,i+.5,j+.5);}
function huntWin(qid){const q=st().act.find(a=>a.id===qid);if(!q)return;q.state='ret';q.lastEvent=today();setTimeout(()=>toast(`⚔ ${q.name}를 무찔렀어요! ${pname(q.from)} 조합에 보고하세요`,3600),600);J().autosave();}
// ---------- 이야기 의뢰 (주인공마다 1장 동선) ----------
const STORY={
 haeram:[{port:'제포(내이포)',t:'왜관의 서신',s:['제포 왜관. 역관이 봉한 서신을 내민다.',['haeram','이게 대마도주에게 갈 서신이오?'],'「바닷길을 재러 가는 배이니 막지 말아 달라」는 내용이다.',['haeram:s','대마도로 가겠소.']],rw:{gold:300,sk:{dip:20}}},
  {port:'대마도(부중)',t:'대마도의 문인',s:['대마도 부중. 소 가문 가신이 서신을 읽는다.','가신이 붉은 도장이 찍힌 종이를 건넨다. 왜 바다를 지나도 된다는 문인이다.',['haeram','고맙소. 하카타 쪽 바닷길도 재 보겠소.']],rw:{gold:500,sk:{sur:30},fameT:5}},
  {port:'하카타',t:'류큐 배 소식',s:['하카타 부두. 상단 장부를 보던 서기가 말한다.','「요즘 류큐 배가 명의 영파까지 별을 보고 곧장 간다더군.」',['haeram:s','별을 보고 간다고? 그 기록을 보고 싶소.'],'서기가 나하로 가는 배편을 알려 준다.'],rw:{gold:400,sk:{nav:30}}},
  {port:'나하(류큐)',t:'류큐의 별 기록',s:['나하. 류큐 왕부 관리가 낡은 두루마리를 편다.','밤마다 북극성 높이를 적은 기록이다. 해람이 재던 방법과 비슷하다.',['haeram:s','이 기록이면 바다 위에서 위도를 잴 수 있겠소!'],'관리는 영파의 시박사에 명 바닷길 지도가 있다고 귀띔한다.'],rw:{gold:600,sk:{sur:50},fameT:8}},
  {port:'영파',t:'명의 바닷길 지도',s:['영파 시박사. 관리가 해금 이야기를 하며 고개를 젓는다.','그래도 해람이 류큐의 별 기록을 보여 주자, 지도 한 장을 베끼게 해 준다.',['haeram','이제 한양으로 돌아가 아뢰어야겠다.']],rw:{gold:800,sk:{sur:40,dip:30}}},
  {port:'한양(경강)',t:'왕명 보고',s:['경복궁 사정전. 해람이 베낀 지도와 별 기록을 올린다.',['haeram','전하, 남쪽 바닷길의 위도를 쟀습니다.'],'세종이 지도를 한참 들여다본다.','「잘했다. 이제 더 먼 바다로 나가라.」'],rw:{gold:3000,sk:{sur:80},fameT:20,item:'story_haeram'}}],
 akane:[{port:'하카타',t:'사라진 장부',s:['하카타 상단 창고. 아마노 가문과 거래한 장부만 쏙 빠져 있다.',['akane:a','누가 장부를 뺐지?'],'창고지기가 히라도의 밀수꾼이 가져갔다고 털어놓는다.'],rw:{gold:300,sk:{mel:20}}},
  {port:'히라도',t:'밀수꾼의 입',s:['히라도 선술집. 밀수꾼이 술에 취해 떠든다.',['akane:a','하카타 상단 장부, 네가 가져갔지?'],'「나, 난 대마도 쪽 배에 넘겼을 뿐이오!」'],rw:{gold:400,sk:{mel:30}}},
  {port:'대마도(부중)',t:'왜구 배 이름',s:['대마도 포구. 늙은 어부가 말한다.','「그 장부를 실은 배는 「흑조」라는 왜구 배였소. 조선 바다에서 잡혔다던데.」',['akane','조선 수군이 잡았다고?']],rw:{gold:400,sk:{nav:30}}},
  {port:'부산포',t:'조선 수군의 진술',s:['부산포 수군 진영. 조선 관원이 잡힌 왜구의 진술서를 보여 준다.','진술서에 하카타 상단 우두머리의 이름이 있다. 아마노 가문은 누명을 쓴 것이다.',['akane:s','이걸로 우리 집안 누명을 벗길 수 있어.']],rw:{gold:600,sk:{dip:40},fameT:8}},
  {port:'영파',t:'명 쪽 거래 기록',s:['영파. 명 상인이 같은 상단과 거래한 기록을 꺼낸다.','왜구 물건을 사고판 것은 아마노 가문이 아니라 하카타 상단이었다.',['akane','증거가 둘이 됐다. 오우치 님께 가자.']],rw:{gold:800,sk:{trd:30}}},
  {port:'사카이',t:'오우치 가문에 보고',s:['사카이. 오우치 가문 사람이 진술서와 장부를 읽는다.','「아마노 가문의 누명은 내가 영주님께 아뢰겠다.」',['akane:s','고맙습니다. 아버지께 떳떳해졌어요.']],rw:{gold:3000,sk:{mel:80},fameT:15,fameB:30,item:'story_akane'}}],
 lin:[{port:'천주',t:'보선 목재',s:['천주 시박사. 태감이 말한다.','「보선을 고칠 큰 목재가 모자라다. 복주 선창에 알아봐라.」',['lin','알겠습니다. 복주로 가 보겠습니다.']],rw:{gold:300,sk:{trd:20}}},
  {port:'복주',t:'선창의 목재상',s:['복주 선창. 목재상이 손을 젓는다.','「좋은 목재는 장주 밀무역 배들이 다 실어 갔소.」',['lin','밀무역 배라…… 장주로 가 보지.']],rw:{gold:400,sk:{trd:30}}},
  {port:'장주',t:'밀무역 배',s:['장주 포구. 밀무역 배 선원이 귓속말을 한다.','「목재는 팽호 섬 창고에 숨겨 놨소. 류큐 상인에게 넘길 거요.」'],rw:{gold:400,sk:{dip:30}}},
  {port:'팽호',t:'숨은 창고',s:['팽호. 바닷가 창고에 큰 목재가 쌓여 있다.',['lin:s','보선 목재가 맞아. 낙인이 찍혀 있어.'],'창고지기가 이미 나하의 중계상과 값을 정했다고 한다.'],rw:{gold:600,sk:{nav:30},fameT:5}},
  {port:'나하(류큐)',t:'류큐 중계상',s:['나하. 류큐 중계상이 웃으며 말한다.','「값만 맞으면 천주로 돌려보내 주지.」',['lin','시박사가 값을 치를 거요. 약속하겠소.']],rw:{gold:800,sk:{trd:40,dip:30}}},
  {port:'천주',t:'목재를 찾아오다',s:['천주 시박사. 태감이 목재 장부를 받는다.','「잘했다. 네 덕에 보선 한 척은 다시 바다에 나갈 수 있겠구나.」',['lin:s','제 일입니다.']],rw:{gold:3000,sk:{trd:80},fameT:20,item:'story_lin'}}]};
function storyStart(){const s=S(),Q=st();if(!STORY[s.hero]||Q.storyOn)return;if((s.day||0)<2)return;Q.storyOn=1;
 const L=STORY[s.hero];Q.act.unshift({id:'story_'+s.hero,kind:'story',hero:s.hero,k:0,title:({haeram:'남쪽 바닷길',akane:'누명의 흔적',lin:'보선의 목재'})[s.hero],from:-1,known:{},state:'go'});
 setTimeout(()=>toast(`📜 「${Q.act[0].title}」 이야기 의뢰가 시작됐어요. 다음 행선지: ${L[0].port}`,3600),1200);}
function storyStep(q,p){const L=STORY[q.hero],stp=L[q.k];const hero=S().hero;const steps=[{title:stp.t,sub:`이야기 의뢰 · ${p.ko}`}].concat(stp.s.map(x=>Array.isArray(x)&&x[0].split(':')[0]===q.hero?[hero+(x[0].includes(':')?':'+x[0].split(':')[1]:''),x[1]]:x));
 scene(p,steps,{},()=>{const t=giveRew({rew:stp.rw});q.k++;const nx=L[q.k];if(!nx){st().act=st().act.filter(a=>a!==q);st().done++;rememberCompleted(st(),q,p.i);toast(`✅ 이야기 의뢰를 마쳤어요!<br>${t}`,4200);sfx('jingle_title',.6);}
  else toast(`📜 ${stp.t} — ${t}<br>다음 행선지: <b>${nx.port}</b>`,4000);J().autosave();});}
// ---------- 지도 표시용 ----------
function targets(){const s=S();if(!s||!s.qs)return {};const m={};for(const q of st().act){
  if(q.kind==='story'){const stp=STORY[q.hero][q.k];if(stp){const p=J().PORTS.find(x=>x.ko===stp.port);if(p)m[p.i]='📜';}continue;}
  if(q.state==='ret'||(q.kind==='deliver'&&((s.cargo[q.g]||{}).n||0)>=q.n)){m[q.from]='✅';continue;}
  for(const k in q.known){if(q.known[k]==='t')m[k]='❗';else if(q.known[k]==='d'&&!m[k])m[k]='❔';}}return m;}
// ---------- 화면 ----------

// J 12-19: 전투 의뢰 난도 3단계 — 내 함대(배·선원)·선장(1대1) 견줘서 ⚓ 여유 / ⚔ 팽팽 / 💀 위험 ★
function dzOf(q){const s=S();if(!s||(q.kind!=='hunt'&&q.kind!=='bounty'))return null;if(q._dz&&q._dz.d===s.day&&q._dz.n===(s.fleet||[]).length+':'+s.crew)return q._dz.v;let r=1;
 try{if(q.kind==='hunt'){const SH=J().SHIP;const my=fleetPow((s.fleet||[]).map(f=>f.id),Math.min(1,s.crew/Math.max(1,crewMax(FS()))))||1;let tot=0,N=5;
   for(let k=0;k<N;k++){let f=q.easy?mkFoes(q.reg,0):mkFoes(q.reg);while(f.length<q.ships)f=f.concat(q.easy?mkFoes(q.reg,0):mkFoes(q.reg));f=f.slice(0,q.ships);
    tot+=f.reduce((a,x)=>{const sh=SH[x.id];return a+fleetPow([x.id],Math.min(1,x.crew*(q.easy?.6:1)/((sh.crew*8+4)*4)))*(.6+((x.gun+x.mel)/2)/900);},0);}
   r=tot/N/my;}
  else{const st=window.JVSTAT?JVSTAT.st('hero'):[60,60,60,60,60];let mu=st[1],che=st[4];const b=window.JVDUEL&&JVDUEL.subBest?JVDUEL.subBest({id:'x'}):null;if(b){const t=JVSTAT.st(b.w);mu=t[1];che=t[4];}
   const f=q.st||[60,60,60,60,60];r=(f[1]*1.5+f[4])/(mu*1.5+che);}}catch(e){r=1;}
 const v=q.kind==='hunt'?(r<.7?0:r<=1.2?1:2):(r<.85?0:r<=1.1?1:2);q._dz={d:s.day,n:(s.fleet||[]).length+':'+s.crew,v};return v;}
const DZ=[['⚓','여유','#2e7d32'],['⚔','팽팽','#b07b10'],['💀','위험','#b71c1c']];
function dzTag(q){const v=dzOf(q);if(v==null)return '';const [i,t,c]=DZ[v];const im=window.JVDZIMG&&JVDZIMG[['dz_easy','dz_even','dz_deadly'][v]];return `<span class="dztag${im?' dzimg':''}" style="border-color:${c};color:${c}" title="${q.kind==='hunt'?'내 함대(배·선원)와 견준 난도':'1대1에 나설 사람과 견준 난도'}">${im?`<img src="${im}" alt="">`:i} ${t}</span>`;}
const dzcss=document.createElement('style');dzcss.textContent='.dztag{display:inline-block;border:2px solid;border-radius:10px;padding:0 6px;margin-left:6px;font-size:13px;font-weight:bold;background:#fffaf0;vertical-align:middle}.dztag.dzimg{border:0;background:none;padding:0;display:inline-flex;align-items:center;gap:3px}.dztag img{width:24px;height:24px;filter:drop-shadow(0 1px 1px #0006)}';document.head.appendChild(dzcss);
function qLine(q){const s=S();let st0='';
 if(q.kind==='story'){const stp=STORY[q.hero][q.k];return `<div class="qcard story"><b>${KINDN.story} ${q.title}</b><small>다음 행선지 <b>${stp?stp.port:'-'}</b></small></div>`;}
 const left=q.due-today();
 if(q.kind==='deliver'){const have=(s.cargo[q.g]||{}).n||0;st0=`가진 ${q.g} ${have}/${q.n}개 · ${q.known[q.src]?`<b>${pname(q.src)}</b> 명산`:'어디서 나는지 아직 몰라요'}`;}
 if(q.kind==='hunt')st0=q.state==='ret'?'무찔렀어요 — 조합에 보고':Object.keys(q.known).map(k=>q.known[k]?`${q.known[k]==='t'?'❗':'❔'} ${pname(+k)} 앞바다`:'').filter(Boolean).join(' · ')||'어디 있는지 아직 몰라요';
 if(q.kind==='bounty')st0=q.state==='ret'?`⛓ 잡았어요 — ${pname(q.from)} 조합으로`:(Object.keys(q.known).filter(k=>q.known[k]).map(k=>`❔ ${pname(+k)}`).join(' · ')||'어디 있는지 아직 몰라요')+` · 생김새: ${q.look}`;
 return `<div class="qcard${q.epic?' epic':''}"${window.JVLISTSORT?.attrs({name:q.title,days:left,gold:q.rew?.gold||0,point:guildPointValue(q),difficulty:q._dz?.v??null})||''}><b>${KINDN[q.kind]} ${q.title}</b>${q.state!=='ret'?dzTag(q):''}<small>${pname(q.from)} 조합 · 기한 ${dstr(q.due)} (${left}일 남음)</small><small>${st0}</small></div>`;}
function canReport(q,p){const s=S();if(q.from!==p.i)return false;if(q.kind==='deliver')return ((s.cargo[q.g]||{}).n||0)>=q.n;return q.state==='ret';}
// Manual and recommended return trips share one guarded, one-time completion.
function report(qid,pi=S()?.inPort){
 const s=S(),p=port(pi);if(!s||!p||s.inPort!==pi)return false;
 checkDue();const q=st().act.find(x=>x.id===qid);
 if(!q||!GUILD_KINDS.has(q.kind)||!canReport(q,p))return false;
 if(q.kind==='deliver'){const c=s.cargo[q.g];if(!c||!(q.n>0)||c.n<q.n)return false;c.n-=q.n;if(c.n<=0)delete s.cargo[q.g];}
 finish(q,true);return true;
}
function rewTxt(r,q){const a=[];if(r.gold)a.push('💰 '+NY(r.gold));if(q&&q.kind!=='story'&&q.from!=null&&r.gold)a.push('🏦 투자 +'+NY(Math.round(r.gold*INV_RW/100)*100));if(r.sk)for(const k in r.sk)a.push(`${(window.JVSK&&JVSK.NM[k])||k} +${r.sk[k]}`);if(r.fameT)a.push('🏅 +'+r.fameT);if(r.fameB)a.push('⚔ +'+r.fameB);if(r.item)a.push('🎁 장비·아이템');if(guildPointValue(q))a.push('조합 공로점 +'+guildPointValue(q)+'점');return a.join(' · ');}
function guildHTML(p){checkDue();const Q=st();const mine=Q.act.filter(q=>q.kind!=='story'&&q.from===p.i);const L=board(p);
 let h=`<div class="pcard"><b>🏛 ${p.ko} 상인 조합 — 의뢰</b>${window.XP?XP('의뢰는 한 번에 4개까지 · 기한 3개월~1년<br>어디로 가야 할지는 <b>주막의 여인</b>에게 수소문하세요<br>의뢰 목록은 달마다 바뀌어요'):''}</div>`+guildPointsHTML();
 if(mine.length)h+='<section data-jvsort-list="active-quests" aria-label="이 항구 의뢰">';
 for(const q of mine){const rb=(q.kind==='deliver'&&((S().cargo[q.g]||{}).n||0)>=q.n)||q.state==='ret';h+='<div class="jv-sort-quest"'+(window.JVLISTSORT?.attrs({name:q.title,days:q.due-today(),gold:q.rew?.gold||0,point:guildPointValue(q),difficulty:q._dz?.v??null})||'')+'>'+(rb?qLine(q).replace(/^<div class="qcard/,'<div class="qrb qcard'):qLine(q))+(canReport(q,p)?`<div class="row" style="margin:-4px 0 8px"><button class="btn main" data-qrep="${q.id}">${q.kind==='deliver'?`📦 ${q.g} ${q.n}개 납품하고 보상 받기`:'📜 보고하고 보상 받기'}</button><small>${rewTxt(q.rew,q)}</small></div>`:'')+'</div>';}if(mine.length)h+='</section>';
 h+=questOffers(p,L);const others=Q.act.filter(q=>q.kind==='story'||q.from!==p.i);if(others.length)h+=`<div class="pcard"><b>📒 맡은 의뢰</b>${others.map(qLine).join('')}</div>`;return h;}
function closeQuestDetail(){const d=document.querySelector('dialog.jv-qdetail');if(d){if(d.open&&d.close)d.close();d.remove();}}
function showQuestDetail(q){closeQuestDetail();const d=document.createElement('dialog');d.className='jv-qdetail';d.setAttribute('aria-label',q.title+' 상세보기');
 d.innerHTML=`<header><b>${KINDN[q.kind]}${q.epic?' ✨에픽':''}</b>${dzTag(q)}<button class="btn sm" data-qdetail-close aria-label="상세 닫기">✕</button></header><h3>${q.title}</h3><p>${q.desc}</p><p><b>기한</b> ${q.days}일<br><b>보상</b> ${rewTxt(q.rew,q)}</p><button class="btn main qseal" data-qacc="${q.id}" aria-label="${q.title} 의뢰 맡기">맡기</button>`;
 document.body.appendChild(d);if(d.showModal)d.showModal();else d.setAttribute('open','');d.addEventListener('close',()=>d.remove());}
function innHTML(p){const Q=st();const act=Q.act.filter(q=>q.kind!=='story'&&q.state!=='ret');const [k,ko,who]=twOf(p);
 let h=`<div class="pcard twcard"><img src="${A0}talk/jv_tk_tw_${k}_n.webp" onerror="this.onerror=null;this.src='${A0}portraits/jv_pt_n_${TW[k][2]}.webp'"><div><b>🍷 ${ko}</b> <small>${who}</small><br><small>술 한 잔 ${NY(ASK_COST)} · 의뢰마다 하루 한 번</small><div class="row" style="gap:6px;margin-top:4px">`;
 if(!act.length)h+='<small>지금 맡은 의뢰가 없어요. 항구 「조합」 탭에서 의뢰를 맡아 보세요.</small>';
 for(const q of act){const done=Q.ask[q.id+'|'+p.i]===today();h+=`<button class="btn sm ${done?'dis':'main'}" data-qask="${q.id}">🍷 「${q.title}」 묻기</button>`;}
 return h+'</div></div></div>';}
document.addEventListener('change',e=>{const b=e.target.closest?.('[data-qsort]');if(!b||!S()||S().inPort==null||!QORD.some(x=>x[0]===b.value))return;e.stopPropagation();const p=port(S().inPort),page=boardPageState(p),h=b.closest('.gqboard'),sc=h?.closest('.pbody'),y=sc?.scrollTop;page.sort=b.value;page.n=0;if(h){h.outerHTML=questOffers(p);if(sc&&y!=null)sc.scrollTop=y;sc?.querySelector('[data-qsort]')?.focus({preventScroll:true})}});
function rerender(){try{const t=J().curTab;if(S().inPort!=null&&J().portUI)J().portUI(t);}catch(e){}}
document.addEventListener('click',e=>{const s=S();if(!s||s.inPort==null)return;const p=port(s.inPort);
 const exchange=e.target.closest('[data-qtoken]');if(exchange){if(!exchange.disabled)guildExchange(exchange.dataset.qtoken==='all');return;}
 if(e.target.closest('[data-qdetail-close]')){closeQuestDetail();return;}
 const detail=e.target.closest('[data-qdetail]');if(detail){const q=board(p).find(x=>x.id===detail.dataset.qdetail);if(q)showQuestDetail(q);return;}
 const nav=e.target.closest('[data-qpage]');if(nav){if(nav.disabled)return;const list=board(p),page=boardPageState(p);page.n=Math.max(0,Math.min(page.n+Number(nav.dataset.qpage),Math.max(0,Math.ceil(list.length/BOARD_PAGE_SIZE)-1)));
   const holder=nav.closest('.gqboard'),scroller=holder?.closest('.pbody'),top=scroller?.scrollTop;if(holder){holder.outerHTML=questOffers(p,list);if(scroller&&top!=null)scroller.scrollTop=top;}return;}
 const a=e.target.closest('[data-qacc]');if(a){const q=board(p).find(x=>x.id===a.dataset.qacc);if(q){closeQuestDetail();accept(q);rerender();}return;}
 const k=e.target.closest('[data-qask]');if(k){if(k.classList.contains('dis'))return toast('오늘은 더 들을 얘기가 없대요. 내일 다시 물어보세요');ask(k.dataset.qask,p.i);return;}
 const r=e.target.closest('[data-qrep]');if(r){if(report(r.dataset.qrep,p.i))rerender();return;}});
{const css=document.createElement('style');css.textContent=`.gqgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin:6px 0}.qoffer{background:#fffaf0;border:2px solid #b9a77f;border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:3px;font-size:14px}.qoffer h4{margin:0;font-size:16px}.qoffer p{margin:0;font-size:13px;line-height:1.35;color:#3a2a1a}.qoffer small{font-size:12px;color:#5a4a36}.qoffer.epic,.qcard.epic{border-color:#9b2d20;background:#fff1e6}
.gq-merit{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border:2px solid #b99043;background:#fff3d6}.gq-merit>div:first-child{flex:1;min-width:145px}.gq-merit small{display:block;font-size:12px;color:#63502f}.gq-point-value{color:#8c5616;margin-left:5px}.gq-merit-actions{display:flex;gap:4px;flex-wrap:wrap}.gq-merit-actions .btn{margin:0;min-height:36px}.qcard{background:#fffaf0;border:1.5px solid #b9a77f;border-radius:6px;padding:5px 8px;margin:6px 0;display:flex;flex-direction:column;gap:1px;font-size:14px}.qcard small{font-size:12px;color:#5a4a36}.qcard.story{border-color:#1f3f66;background:#eef3f8}
.twcard{display:flex;gap:10px;align-items:flex-start}.twcard img{width:84px;height:112px;object-fit:cover;object-position:top;border-radius:6px;border:2px solid #8a6a40;background:#e8dcc0;flex:none}`;document.head.appendChild(css);}
// 의뢰 일지 (메뉴·인물 창 등에서)
function logHTML(){const Q=st();if(!Q.act.length)return '<small>맡은 의뢰가 없어요.</small>';return Q.act.map(qLine).join('');}
window.JVQ={report,dzOf,dzTag,starterHunt,board,accept,ask,onPort,guildHTML,innHTML,logHTML,huntFill,huntWin,targets,STORY,TW,twOf,checkDue,st,mkQuest,giveRew};
})();
