/* 항해·해전·항구 및 주요 상세창의 사용자 화면 배치·크기 조절. */
(()=>{
'use strict';
const KEY='jv_hud_layout_v1', d=document, K=window, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let saved={};try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))saved=x;}catch(_){}
let ctx=null, draft=null, overlay=null, active=null, drag=null, marks=new Map(), applied=new Map(), scheduled=false, lastSize='';
const sets={
 sea:[['status','#hudL','항해 상태'],['menu','#hudTL','항해 메뉴'],['port','#seaPortSide','입항·정지'],['helm','#seaHelmSide','조타·조사·속도'],['wheel','#helmControl','조타 키'],['hunt','#bHuntTargets','임무 함대'],['wind','#hudR','풍향']],
 battle:[['legend','#nLegend','필살·게이지'],['info','#nInfo','함선 정보'],['commands','#nBtns','전투 명령'],['log','#nLog','전투 메시지'],['top','#navw .ntop','해전 메뉴']],
 port:[['facilities','#panel .prail','항구 시설'],['tools','#panel .port-quick','항구 메뉴'],['next','#panel .pmini .pnext','다음 할 일'],['footer','#panel .pfoot','하단 메뉴']],
 character:[['window','#charw.on .cwrap','인물 정보']],
 equipment:[['window','#jvInv .jv-inv','장비 창']],
 roles:[['window','#postw.on .pw','직책 배치']],
 ship:[['window','.shipv .svin','배 정보']],
 detail:[['window','.sg-cover .sg-paper','상세 정보']],
 panel:[['window','#panel.on:not(.port) #panelIn','메뉴 창']]
};
const q=s=>d.querySelector(s), r=e=>e.getBoundingClientRect(), shown=e=>!!e&&e.isConnected&&e.getClientRects().length&&r(e).width>0&&r(e).height>0&&getComputedStyle(e).visibility!=='hidden';
function size(){const w=K.innerWidth,h=K.innerHeight;return {w,h,profile:w<h?'portrait':h<=540?'landscape-mobile':'landscape-desktop'};}
function context(){
 if(shown(q('.sg-cover .sg-paper')))return 'detail';
 if(shown(q('.shipv .svin')))return 'ship';
 if(shown(q('#jvInv .jv-inv')))return 'equipment';
 if(shown(q('#postw.on .pw')))return 'roles';
 if(shown(q('#charw.on .cwrap')))return 'character';
 if(shown(q('#navw.on:not(.quick-sea)'))&&!q('#nPop .npop'))return 'battle';
 if(shown(q('#panel.port.on:not(.pscenic)')))return 'port';
 if(shown(q('#panel.on:not(.port) #panelIn')))return 'panel';
 if(shown(q('#hud.on'))&&!q('.scr.on,.awask,dialog[open]'))return 'sea';
 return null;
}
function profile(name){return name+':'+size().profile;}
function entries(name){return (sets[name]||[]).map(([id,sel,label])=>({id,e:q(sel),label})).filter(x=>shown(x.e));}
function restore(e){if(!applied.has(e))return;const old=applied.get(e);for(const [k,v] of Object.entries(old))e.style[k]=v;applied.delete(e);}
function clean(){for(const e of [...applied.keys()])restore(e);}
function valid(v){return v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.s);}
function place(e,v){
 if(!valid(v)){restore(e);return;}
 if(!applied.has(e))applied.set(e,{translate:e.style.translate,scale:e.style.scale,transformOrigin:e.style.transformOrigin});
 const old=applied.get(e),{w,h}=size();
 e.style.translate=old.translate;e.style.scale=old.scale;e.style.transformOrigin='top left';
 const base=r(e);if(base.width===0||base.height===0)return;
 const s=Math.min(clamp(v.s,.65,1.6),(w-8)/base.width,(h-8)/base.height);
 e.style.scale=String(s);const b=r(e);
 const x=clamp(v.x*w,4,Math.max(4,w-b.width-4)),y=clamp(v.y*h,4,Math.max(4,h-b.height-4));
 e.style.translate=`${x-b.left}px ${y-b.top}px`;
}
const launcher=d.createElement('button');launcher.id='jv-layout-open';launcher.type='button';launcher.innerHTML='<img src="assets/ui/jv_ui_layout_edit.webp" alt="" draggable="false"><span>화면 배치·크기 조절</span>';launcher.title='화면 배치·크기 조절';launcher.setAttribute('aria-label',launcher.title);
d.body.append(launcher);launcher.hidden=true;
function host(name){return name==='sea'?q('#hudTL'):name==='battle'?q('#navw .ntop'):name==='port'?q('#panel .port-quick'):null;}
function canEdit(name){return !q('dialog[open]')&&(name!=='battle'||K.JVNAV?.layoutEditable?.());}
function update(){
 const name=context(),key=name&&profile(name),{w,h}=size(),sz=w+'x'+h;
 if(overlay&&(name!==ctx||key!==overlay.dataset.profile)){finish(false);return;}
 if(!overlay){
  const hst=name&&host(name),dst=hst||d.body;
  if(launcher.parentElement!==dst)dst.append(launcher);
  launcher.classList.toggle('float',!hst);
  launcher.hidden=!name||!entries(name).length||!canEdit(name);
  if(ctx!==name||lastSize!==sz){clean();ctx=name;lastSize=sz;}
 }
 if(!name)return;
 const values=overlay?draft:(saved[key]||{}),list=entries(name),nodes=new Set(list.map(x=>x.e));
 for(const e of [...applied.keys()])if(!nodes.has(e))restore(e);
 for(const {id,e} of list)place(e,values[id]);
 if(overlay)paint(list);
}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;update();});}
function make(tag,cls,text){const e=d.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function start(){
 if(overlay)return;ctx=context();if(!ctx||!canEdit(ctx))return;
 draft=JSON.parse(JSON.stringify(saved[profile(ctx)]||{}));
 overlay=make('div','jv-layout-edit');overlay.dataset.profile=profile(ctx);overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','화면 배치·크기 조절');overlay.setAttribute('aria-modal','true');
 const bar=make('div','jv-layout-bar');bar.innerHTML='<b>화면 배치·크기 조절</b><small>창을 끌어 이동 · 오른쪽 아래 모서리로 크기 조절</small><span class="jv-layout-actions"><button type="button" data-ed="minus" aria-label="선택 창 작게">－</button><button type="button" data-ed="plus" aria-label="선택 창 크게">＋</button><button type="button" data-ed="reset">기본 배치</button><button type="button" data-ed="cancel">취소</button><button type="button" data-ed="save">완료</button></span>';
 overlay.append(bar);d.body.append(overlay);launcher.hidden=true;active=null;drag=null;
 overlay.addEventListener('pointerdown',down);overlay.addEventListener('pointermove',move);overlay.addEventListener('pointerup',up);overlay.addEventListener('pointercancel',up);overlay.addEventListener('lostpointercapture',up);
 let lastTouch=0;const act=k=>{if(k==='save')finish(true);else if(k==='cancel')finish(false);else if(k==='reset'){draft={};active=null;update();}else if(active)resizeBy(k==='plus'?.1:-.1);};
 overlay.addEventListener('pointerdown',ev=>{if(ev.pointerType==='touch'&&ev.target.closest('[data-ed]')){ev.preventDefault();ev.stopPropagation();}});
 overlay.addEventListener('pointerup',ev=>{const k=ev.target.closest('[data-ed]')?.dataset.ed;if(ev.pointerType==='touch'&&k){ev.preventDefault();ev.stopImmediatePropagation();lastTouch=performance.now();act(k);}});
 overlay.addEventListener('click',ev=>{const k=ev.target.closest('[data-ed]')?.dataset.ed;if(!k)return;ev.stopPropagation();if(performance.now()-lastTouch>500||ev.detail===0)act(k);});
 bar.querySelector('[data-ed=save]').focus();update();
}
function finish(commit){
 if(!overlay)return;
 if(commit){saved[overlay.dataset.profile]=draft;try{localStorage.setItem(KEY,JSON.stringify(saved));}catch(_){}}
 overlay.remove();overlay=null;marks.clear();draft=null;drag=null;active=null;clean();ctx=null;update();launcher.focus({preventScroll:true});
}
function paint(list){
 const ids=new Set(list.map(x=>x.id));for(const [id,m] of marks)if(!ids.has(id)){m.remove();marks.delete(id);}
 for(const {id,e,label} of list){
  let m=marks.get(id);if(!m){m=make('div','jv-layout-mark');m.dataset.part=id;m.tabIndex=0;m.setAttribute('role','button');m.setAttribute('aria-label',label+' 위치 및 크기 조절');
   m.append(make('span','jv-layout-name',label),make('span','jv-layout-grip','↘'));overlay.append(m);marks.set(id,m);}
  const b=r(e);m.style.left=b.left+'px';m.style.top=b.top+'px';m.style.width=b.width+'px';m.style.height=b.height+'px';m.classList.toggle('selected',active===id);
 }
}
function current(id){const p=entries(ctx).find(x=>x.id===id);if(!p)return null;const b=r(p.e),{w,h}=size();return {p,b,v:{x:b.left/w,y:b.top/h,s:valid(draft[id])?Number(getComputedStyle(p.e).scale)||draft[id].s:1}};}
function down(ev){const mark=ev.target.closest('.jv-layout-mark');if(!mark||drag||ev.button!==0)return;const id=mark.dataset.part,cur=current(id);if(!cur)return;ev.preventDefault();ev.stopPropagation();active=id;const resize=!!ev.target.closest('.jv-layout-grip');drag={pointer:ev.pointerId,id,x:ev.clientX,y:ev.clientY,b:cur.b,v:cur.v,resize};mark.setPointerCapture(ev.pointerId);paint(entries(ctx));}
function move(ev){if(!drag||drag.pointer!==ev.pointerId)return;ev.preventDefault();ev.stopPropagation();const a=drag,{w,h}=size(),dx=ev.clientX-a.x,dy=ev.clientY-a.y;if(a.resize){
 const factor=1+(dx*a.b.width+dy*a.b.height)/(a.b.width*a.b.width+a.b.height*a.b.height);draft[a.id]={...a.v,s:clamp(a.v.s*factor,.65,1.6)};
 }else draft[a.id]={x:clamp((a.b.left+dx)/w,0,1),y:clamp((a.b.top+dy)/h,0,1),s:a.v.s};update();}
function up(ev){if(!drag||drag.pointer!==ev.pointerId)return;ev.stopPropagation();drag=null;}
function resizeBy(ds){const c=current(active);if(c){draft[active]={...c.v,s:clamp(c.v.s+ds,.65,1.6)};update();}}
K.addEventListener('keydown',ev=>{if(!overlay)return;const m=ev.target.closest?.('.jv-layout-mark');if(m)active=m.dataset.part;
 if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();finish(false);return;}
 if(active&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(ev.key)){const c=current(active);if(c){if(ev.key==='+'||ev.key==='-')resizeBy(ev.key==='+'?.1:-.1);else{const {w,h}=size(),step=ev.shiftKey?24:8;draft[active]={...c.v,x:c.v.x+(['ArrowLeft','ArrowRight'].includes(ev.key)?(ev.key==='ArrowLeft'?-step:step)/w:0),y:c.v.y+(['ArrowUp','ArrowDown'].includes(ev.key)?(ev.key==='ArrowUp'?-step:step)/h:0)};update();}}}
 if(ev.key==='Tab'){const controls=[...overlay.querySelectorAll('button,.jv-layout-mark')];const i=controls.indexOf(d.activeElement);ev.preventDefault();controls[(i+(ev.shiftKey?-1:1)+controls.length)%controls.length]?.focus();}
 else if(!['Enter',' '].includes(ev.key))ev.preventDefault();ev.stopImmediatePropagation();},true);
 launcher.addEventListener('click',e=>{e.stopPropagation();start();});
 K.addEventListener('resize',schedule);K.visualViewport?.addEventListener('resize',schedule);
 setInterval(schedule,220);
 K.JVHUDLAYOUT={get editing(){return !!overlay;},open:start,close:()=>finish(false)};
 schedule();
})();
