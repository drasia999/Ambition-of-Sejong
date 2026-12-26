// 일반 토스트와 별개로 보여 주는 항해 알림. 최근 기록은 현재 저장과 함께 보관한다.
(function(){
'use strict';
const kinds={skill:{name:'숙련 상승',mark:'↗',ms:14000},find:{name:'발견',mark:'✦',ms:21000}};
const state=()=>window.JV?.S;
const fly=document.createElement('aside'); fly.id='jv-notice-fly';fly.setAttribute('aria-label','새 항해 알림');document.body.append(fly);
const live=document.createElement('span');live.className='jv-notice-live';live.setAttribute('role','status');fly.append(live);
const stack=document.createElement('div');fly.append(stack);
let active=null,pending={},dlg=null,opener=null,tab='all',last=performance.now();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function sync(){const s=state();if(active===s)return s;active=s;pending={};stack.replaceChildren();if(dlg?.open)dlg.close();return s;}
function list(s){return Array.isArray(s?.voyageNotices)?s.voyageNotices:[];}
function plain(x){const t=document.createElement('template');t.innerHTML=String(x??'').replace(/<br\s*\/?\s*>/gi,' ');return (t.content.textContent||'').replace(/\s+/g,' ').trim();}
function record(kind,title,lines=[]){
 const s=sync(),k=kinds[kind];if(!s||!k)return;
 const e={kind,title:String(title).slice(0,110),lines:lines.map(x=>String(x).slice(0,200)).filter(Boolean).slice(0,32),day:s.day};
 const L=list(s);L.unshift(e);s.voyageNotices=L.slice(0,60);
 const box=pending[kind];pending[kind]={event:e,left:k.ms,count:(box?.count||0)+1};
 live.textContent=k.name+' '+e.title;
 paint();if(dlg?.open)renderLog();
}
function paint(){
 stack.innerHTML=Object.entries(pending).sort(([a],[b])=>a==='find'?-1:b==='find'?1:0).map(([kind,x])=>{
  const k=kinds[kind],hint=kind==='skill'?x.event.lines[0]:x.event.lines[0]||'';
  return `<div class="jv-notice-card ${kind}"><button type="button" class="jv-notice-open" data-vnotice="${kind}"><span class="jv-notice-type">${k.mark} ${k.name}${x.count>1?' · 새 알림 '+x.count+'건':''}</span><b>${esc(kind==='skill'?(hint||x.event.title):x.event.title)}</b>${kind==='skill'&&x.event.lines.length>1?`<small>외 ${x.event.lines.length-1}건 · 눌러서 보기</small>`:''}</button><button class="jv-notice-hide" data-vn-hide="${kind}" type="button" aria-label="${k.name} 알림 접기">✕</button></div>`;
 }).join('');
}
function renderLog(){
 const log=list(state()),selected=tab==='all'?log:log.filter(e=>e.kind===tab);
 const content=dlg.querySelector('.vn-records'),y=content.scrollTop;
 for(const b of dlg.querySelectorAll('[data-vn-tab]'))b.setAttribute('aria-pressed',String(b.dataset.vnTab===tab));
 content.innerHTML=selected.length?selected.map(e=>{
  const k=kinds[e.kind];if(!k)return '';
  const d=Number.isFinite(e.day)?esc(window.JV?.dateStr?.(e.day)||''):'';
  return `<article class="vn-entry ${e.kind}"${window.JVLISTSORT?.attrs({name:e.title,date:Number.isFinite(e.day)?e.day:null,type:k.name})||''}><small>${k.mark} ${k.name}${d?' · '+d:''}</small><b>${esc(e.title)}</b>${e.lines?.length?`<ul>${e.lines.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</article>`;
 }).join(''):'<p>아직 기록된 알림이 없어요.</p>';
 content.scrollTop=y;
}
function open(kind,from){
 if(!sync())return;tab=kinds[kind]?kind:'all';opener=from;
 if(!dlg){
  dlg=document.createElement('dialog');dlg.className='vn-dialog';dlg.setAttribute('aria-labelledby','vn-title');
  dlg.innerHTML='<header><strong id="vn-title">항해 알림</strong><button type="button" class="btn sm" data-vn-close>닫기</button></header><nav aria-label="알림 종류"><button type="button" class="btn sm" data-vn-tab="all">전체</button><button type="button" class="btn sm" data-vn-tab="skill">숙련 상승</button><button type="button" class="btn sm" data-vn-tab="find">발견</button></nav><div class="vn-records" tabindex="0" aria-label="최근 알림 최대 60건"></div>';
  document.body.append(dlg);
  dlg.onclick=e=>{const b=e.target.closest('[data-vn-tab]');if(b){tab=b.dataset.vnTab;dlg.querySelector('.vn-records').scrollTop=0;renderLog();}else if(e.target.closest('[data-vn-close]'))dlg.close();};
  dlg.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;});
 }
 renderLog();dlg.querySelector('.vn-records').scrollTop=0;if(!dlg.open)dlg.showModal();
}
document.addEventListener('click',e=>{
 const o=e.target.closest?.('[data-vnotice]'),c=e.target.closest?.('[data-vn-hide]');
 if(o){e.preventDefault();open(o.dataset.vnotice,o);}else if(c){delete pending[c.dataset.vnHide];paint();}
});
setInterval(()=>{
 const now=performance.now(),elapsed=Math.min(1000,now-last);last=now;
 if(!sync()||!Object.keys(pending).length||document.hidden||dlg?.open||document.querySelector('.awask,.encw,#navw.on,.jvlog')||getComputedStyle(fly).visibility==='hidden')return;
 let changed=false;for(const k of Object.keys(pending))if((pending[k].left-=elapsed)<=0){delete pending[k];changed=true;}if(changed)paint();
},500);
const css=document.createElement('style');
css.textContent=`
#jv-notice-fly{position:fixed;top:calc(62px + env(safe-area-inset-top,0px));right:calc(10px + env(safe-area-inset-right,0px));width:min(250px,calc(100vw - 26px));z-index:59;pointer-events:none;font-family:inherit}
.jv-notice-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
body:has(.awask,.encw,#navw.on,.jvlog,#evblock[style*="flex"]) #jv-notice-fly{visibility:hidden}
.jv-notice-card{pointer-events:auto;display:flex;align-items:stretch;margin:0 0 6px;border:1px solid #bd9d5e;border-radius:8px;background:#fff5d9;color:#382717;box-shadow:0 3px 10px #15110c66;overflow:hidden}
.jv-notice-card.skill{border-color:#669287;background:#edf6ed;color:#214c44}
.jv-notice-card button{color:inherit;background:none;border:0;font:inherit;cursor:pointer}
.jv-notice-open{display:grid;gap:2px;min-width:0;flex:1;text-align:left;padding:6px 9px;overflow-wrap:anywhere}
.jv-notice-open b{font-size:13px;line-height:1.25}.jv-notice-type,.jv-notice-open small{font-size:11px}.jv-notice-hide{flex:0 0 38px;font-size:12px!important}
.vn-dialog{box-sizing:border-box;width:min(490px,calc(100vw - 22px));max-height:88vh;max-height:88dvh;border:2px solid #97774d;border-radius:12px;background:#f8edd1;color:#382819;padding:11px;box-shadow:0 8px 34px #0009}
.vn-dialog[open]{display:flex;flex-direction:column;gap:7px}.vn-dialog::backdrop{background:#130f0d85}.vn-dialog header,.vn-dialog nav{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.vn-dialog header{justify-content:space-between}.vn-dialog [aria-pressed="true"]{background:#203950;color:#fff9e8}.vn-records{min-height:0;overflow:auto;overscroll-behavior:contain}
.vn-entry{display:grid;gap:3px;background:#fffae8;border:1px solid #d9bd7e;border-inline-start:4px solid #b28640;border-radius:6px;padding:6px 9px;margin:0 0 5px;overflow-wrap:anywhere}.vn-entry.skill{border-inline-start-color:#458376}.vn-entry small{font-size:11px;color:#6a5940}.vn-entry b,.vn-entry ul{font-size:13px}.vn-entry ul{padding-inline-start:18px;margin:0}
@media(max-width:600px){#jv-notice-fly{top:calc(96px + env(safe-area-inset-top,0px));width:min(186px,calc(100vw - 20px))}.jv-notice-hide{flex-basis:32px}}
`;document.head.append(css);
window.JVNOTICE={record,plain,open};
})();
