/* 항구의 살아 있는 순간을 발견할 때마다 남기는 숨은 업적.
   실제 상호작용이 호출한 발견만 인정하고, 구매/사용과 같은 토큰 장부를 쓴다. */
(() => {
'use strict';
const J=()=>window.JV, S=()=>J()?.S;
const own=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
const moments=Object.freeze({
 cat:'항구 고양이의 인사',dog:'강아지의 반응',bird:'새의 날갯짓',foliage:'바람에 움직이는 나뭇잎',
 pottery:'도자기 소동',courtship:'부두의 작은 로맨스',merchant:'상인의 한마디',traveler:'지나가는 사람과의 만남',
 trainee:'수련하는 이에게 말 걸기',thug:'부두의 낯선 도전',duel:'부두의 일대일 승부'
});
const required=Object.freeze(Object.keys(moments).filter(id=>id!=='duel'));
const milestones=Object.freeze([
 {n:3,title:'항구의 작은 기쁨',reward:1},
 {n:6,title:'살아 숨 쉬는 세상',reward:2},
 {n:required.length,title:'당신은 타고난 모험가',reward:5}
]);
const key=m=>'life-achievement:'+m.n;
function status(s=S()){
 const seen=s?.lifeDiscoveries,earned=s?.questToken?.earned;
 const discovered=Object.keys(moments).filter(id=>own(seen,id)&&Number.isFinite(seen[id])&&seen[id]>=0);
 const count=required.filter(id=>discovered.includes(id)).length;
 const unlocked=milestones.filter(m=>own(earned,key(m)));
 return {discovered,count,total:required.length,unlocked:unlocked.map(m=>({...m})),tokens:unlocked.reduce((n,m)=>n+m.reward,0)};
}
function credit(s,m){
 const t=s.questToken??={};
 t.balance??=0;t.earned??={};t.redeemed??={};
 if(own(t.earned,key(m)))return false;
 // Keep the same durable ledger as quest/find rewards: the reward and its key
 // are recorded before autosave, so reloads and repeat touches cannot farm it.
 t.balance=(Number.isFinite(t.balance)?t.balance:0)+m.reward;
 t.earned[key(m)]=m.reward;
 return true;
}
function discover(id){
 const s=S();
 if(!s||!own(moments,id)||!Number.isFinite(s.day)||s.day<0)return false;
 const seen=s.lifeDiscoveries??={};
 if(own(seen,id))return false;
 seen[id]=s.day;
 const progress=status(s);
 const awarded=milestones.filter(m=>progress.count>=m.n&&credit(s,m));
 // No retrospective inference for an older save: an empty log stays empty
 // until an actual first interaction calls discover().
 try{J()?.autosave?.();}catch(e){}
 if(awarded.length){
  const title=awarded.map(m=>'🏅 숨은 업적 달성 · <b>'+m.title+'</b> · 🎟 토큰 +'+m.reward).join('<br>');
  try{J()?.toast?.(title,4500);J()?.sfx?.('jingle_legend',.65);}catch(e){}
 }
 return true;
}
function journalHTML(){
 const p=status();
 const next=milestones.find(m=>!p.unlocked.some(u=>u.n===m.n));
 const rows=p.unlocked.map(m=>`<div class="log-complete-row"><div><b>🏅 ${m.title}</b><small>서로 다른 순간 ${m.n}가지 · 토큰 +${m.reward}</small></div></div>`).join('');
 return `<section class="log-complete-group life-achievements"><h4><span class="log-complete-icon" data-log-icon="explore" aria-hidden="true"></span><span>숨은 업적</span><small>${p.unlocked.length}/${milestones.length}</small></h4><div class="life-ach-summary"><span>발견 ${p.count}/${p.total}</span><b>업적으로 받은 토큰 ${p.tokens}개</b></div><progress value="${p.count}" max="${p.total}" aria-label="항구의 작은 순간 발견 진행도"></progress><small class="life-ach-next">${next?'다음 보상까지 '+Math.max(0,next.n-p.count)+'가지 · 토큰 +'+next.reward:'항구의 숨은 순간을 모두 만나 보았어요.'}</small>${rows||'<p class="lnone">사람이나 동물에게 먼저 말을 걸어 보세요.</p>'}${p.discovered.length?`<details><summary>발견한 순간 ${p.discovered.length}가지</summary><ul>${p.discovered.map(id=>'<li>'+moments[id]+'</li>').join('')}</ul></details>`:''}</section>`;
}
const css=document.createElement('style');css.id='jv-life-achievements-style';css.textContent=`
.life-achievements{padding:8px 10px;border:1px solid #ac8755aa;border-radius:5px;background:#f4e5c36e}
.life-achievements .life-ach-summary{display:flex;flex-wrap:wrap;gap:6px;justify-content:space-between;font-size:13px;color:#654423}
.life-achievements progress{display:block;width:100%;height:9px;accent-color:#9a632b;margin:6px 0}
.life-achievements .life-ach-next{display:block;color:#846043;font-size:12px;margin:3px 0 6px}
.life-achievements details{margin-top:6px;color:#654423;font-size:13px}.life-achievements summary{cursor:pointer;font-weight:700}
.life-achievements ul{margin:5px 0;padding-left:1.2rem;line-height:1.6}
`;document.head.append(css);
window.JVLIFEACH=Object.freeze({discover,status,journalHTML});
})();
