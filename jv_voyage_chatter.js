/* 항해 중 동료 한마디. 세계 상태나 보상·관계는 변경하지 않는다. */
(() => {
'use strict';
const W=window,D=document;
const blocked='.awask,[aria-modal="true"],.encw,.smenu,.svw,.voy-ask,.goask,.jv-hamlet,#story.on,#duel.on,#navw.on,#jvsum,#jvItm[style*="flex"],#jvInv[style*="flex"],.hstart,#tutG[style*="flex"]';
let observed=null,lastDay=null,wasActive=false,card=null,until=0;
const rnd=(n)=>Math.floor(Math.random()*n);
const next=()=>5+rnd(5);
const enabled=()=>W.JV?.S?.voyChat?.off!==true;
const status=()=>W.JV?.S?(W.JV.S.voyChat??={}):null;
function close(){card?.remove();card=null;until=0;}
function getCrew(s){return (Array.isArray(s.party)?s.party:[]).filter(m=>m&&typeof m.id==='string'&&!m.home&&!m.fl);}
function active(s){
 if(!s||s.inPort!=null||!enabled()||!getCrew(s).length||D.hidden||
    W.JVTUT?.guiding?.()||W.JVNAV?.B||W.JVDUEL?.D||W.JVSTORY?.running||D.querySelector(blocked))return false;
 if(typeof scene==='string'&&scene!=='sea'||typeof paused!=='undefined'&&paused||typeof seaHold!=='undefined'&&seaHold||typeof battleVoyage!=='undefined'&&battleVoyage)return false;
 if(typeof amWaiting!=='undefined'&&amWaiting&&s.auto===amWaiting||typeof amInTransit!=='undefined'&&amInTransit)return false;
 const walking=typeof path!=='undefined'&&Array.isArray(path)&&path.length>0;
 return !!(s.spd>0||walking||s.out!=null||(s.auto&&typeof farWait!=='undefined'&&farWait));
}
function style(){
 if(D.getElementById('voyChatStyle'))return;
 const el=D.createElement('style');el.id='voyChatStyle';el.textContent=`
#voyChatCard{position:fixed;left:50%;transform:translateX(-50%);bottom:max(54px,calc(env(safe-area-inset-bottom) + 48px));z-index:28;width:min(438px,calc(100vw - 24px));box-sizing:border-box;background:#f7ecd7;color:#302316;border:1px solid #b89249;border-radius:9px;padding:7px 9px;box-shadow:0 4px 16px #160e0870;font-size:14px;line-height:1.3}
#voyChatCard{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:9px;align-items:start}
#voyChatCard .vc-portrait{width:50px;height:62px;margin-top:2px;flex:none;display:grid;place-items:center;overflow:hidden;box-sizing:border-box;border:1px solid #ae864e;border-radius:6px;background:#e4d0a8;font-size:22px;line-height:1;color:#645230}
#voyChatCard .vc-portrait img{width:100%;height:100%;object-fit:cover;object-position:50% 23%;display:block}#voyChatCard .vc-content{min-width:0}
#voyChatCard b,#voyChatCard p{margin:0 0 4px;overflow-wrap:anywhere}#voyChatCard .vc-head,#voyChatCard .vc-options{display:flex;align-items:center;gap:5px;flex-wrap:wrap}#voyChatCard .vc-head b{margin-right:auto}#voyChatCard button{font:inherit;color:inherit;background:#fff9ec;border:1px solid #bc9d66;border-radius:5px;padding:3px 6px;min-height:29px}
@media(max-height:460px),(max-width:380px){#voyChatCard{bottom:43px;font-size:13px;column-gap:7px}#voyChatCard .vc-portrait{width:41px;height:51px}}
`;D.head.append(el);
}
function positionCard(){
 const hud=D.getElementById('hudB');if(!card)return;
 const bottom=Math.max(W.innerHeight*.16,hud?.classList.contains('on')?W.innerHeight-hud.getBoundingClientRect().top+8:54);
 card.style.bottom=bottom+'px';card.style.maxHeight=Math.max(78,W.innerHeight/2-bottom-28)+'px';
 const content=card.querySelector('.vc-content');if(content){content.style.overflow='auto';content.style.maxHeight=Math.max(60,W.innerHeight/2-bottom-42)+'px';}

}
W.addEventListener('resize',positionCard);
function portrait(m,c){
 const tile=D.createElement('div');tile.className='vc-portrait';tile.setAttribute('aria-hidden','true');tile.textContent='⚓';
 const ids=[...new Set([c?.pt,m.id])].filter(id=>typeof id==='string'&&/^[a-z0-9_-]+$/i.test(id));
 if(!ids.length)return tile;
 const img=D.createElement('img');img.alt='';img.decoding='async';let i=0;
 img.onerror=()=>{if(++i<ids.length)img.src='assets/portraits/jv_pt_'+ids[i]+'.webp';else{img.remove();tile.textContent='⚓';}};
 tile.replaceChildren(img);img.src='assets/portraits/jv_pt_'+ids[0]+'.webp';return tile;
}
function show(m,e){
 const c=W.JVCOMP?.C?.[m.id],name=c?.ko||m.ko||'갑판의 동료';
 close();style();const box=D.createElement('aside');box.id='voyChatCard';box.setAttribute('aria-label','항해 중 동료 한마디');
 const content=D.createElement('div');content.className='vc-content';box.append(portrait(m,c),content);
 const hd=D.createElement('div');hd.className='vc-head';const title=D.createElement('b');title.textContent=name;hd.append(title);
 function button(txt,fn,to=hd){const x=D.createElement('button');x.type='button';x.textContent=txt;x.onclick=fn;to.append(x);}
 button('닫기',close);content.append(hd);
 const p=D.createElement('p');p.setAttribute('role','status');p.textContent=e.text;content.append(p);
 if(e.choices.length){const opts=D.createElement('div');opts.className='vc-options';for(const answer of e.choices)button(answer,()=>{opts.remove();p.textContent='동료가 가볍게 고개를 끄덕였어요.';until=Date.now()+3400;},opts);content.append(opts);}
 D.body.append(box);card=box;positionCard();until=Date.now()+(e.choices.length?14000:9200);
}
function entries(s,m){
 const d=W.JVVOYCHAT_DATA||{}, rows=d.named?.[m.id];
 return [...(Array.isArray(rows)?rows:[]),...(Array.isArray(d.generic)?d.generic:[])].flatMap(a=>{
  if(!Array.isArray(a)||typeof a[1]!=='string'||!a[1].trim())return [];
  const opts=Array.isArray(a[2])?a[2].filter(x=>typeof x==='string'&&x.trim()).slice(0,2):[];
  return [{named:Array.isArray(rows)&&rows.includes(a),key:'line:'+a[1],text:a[1],choices:opts}];
 });
}
function drawEvent(s,st){
 const crew=getCrew(s);
 let hint;if(Math.random()<.15)try{hint=W.JVVOYHINT?.lookup?.(s);}catch(_){}
 if(hint&&typeof hint.key==='string'&&hint.key&&typeof hint.text==='string'&&hint.text.trim()&&hint.key!==st.hint){
  const m=crew[rnd(crew.length)];st.hint=hint.key;show(m,{text:hint.text,choices:[]});return true;
 }
 const choices=crew.map(m=>[m,entries(s,m).filter(e=>e.key!==st.line)]).filter(p=>p[1].length);
 if(!choices.length)return false;
 const [m,rows]=choices[rnd(choices.length)],named=rows.filter(e=>e.named),pool=named.length&&Math.random()<.7?named:rows.filter(e=>!e.named),pick=pool.length?pool:rows,e=pick[rnd(pick.length)];
 st.line=e.key;show(m,e);return true;
}
function tick(){
 const s=W.JV?.S,day=s?.day;
 if(s!==observed){observed=s;lastDay=day;wasActive=false;close();}
 if(card&&Date.now()>until)close();else if(card)positionCard();
 const now=Number.isFinite(day)&&active(s);
 if(!now){if(card)close();wasActive=false;lastDay=day;return;}
 const diff=day-lastDay;lastDay=day;
 if(!wasActive||diff<0||diff>1){wasActive=true;return;}
 if(diff<1||card)return;
 const st=status();
 if(!Number.isFinite(st.left)||st.left<1||st.left>9)st.left=next();

 if(st.left>1){st.left--;return;}
 st.left=next();drawEvent(s,st);
}
function setEnabled(on){
 const st=status();if(!st)return;
 st.off=!on;if(!on){close();wasActive=false;lastDay=W.JV.S.day;}
}
function settingsHTML(){return `<label><input type="checkbox" data-voychat-toggle ${enabled()?'checked':''}> 항해 중 동료 한마디</label>`;}
D.addEventListener('change',e=>{if(e.target.matches?.('[data-voychat-toggle]')){setEnabled(e.target.checked);W.JV?.autosave?.();}});
W.JVVOYCHAT={tick,settingsHTML};
W.setInterval(tick,800);
})();
