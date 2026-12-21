/* Only painted, visible character/animal pixels react; no game state or control changes. */
(()=>{
'use strict';
const d=document,panel=()=>d.querySelector('#panel.port.on'),cache=new Map(),last=new Map();
const controls='button,a,input,select,textarea,label,summary,[role=button],[role=link],[contenteditable],.sg-slot,.sg-cell,.mgrid-slot,.mgrid-card,[data-mgrid-act],[data-shipview],[data-char],[data-post],[data-tab],canvas';
const lines={
seller:['손님, 저는 진열품이 아닙니다!','흥정은 말로 하는 겁니다!','가격표를 세 번 봐도 값이 내려가진 않아요.','구경은 공짜요. 저를 두드리는 건 아니고요!'],
hero:['잠깐만요. 잔돈을 세고 있었어요.','이러다 계산이 틀리겠습니다. 하나, 둘… 다시!','짐칸이 가득 차면 선원들이 저를 짐칸에 실을 기세예요.'],
guild:['어이쿠! 저울 눈금이 흔들리잖소.','장부는 읽는 것이지 두드리는 것이 아닙니다.','제가 빚진 건 없는데 왜 재촉하시오?'],
inn:['주모님! 손님 한 분 더요!','허허, 어깨는 살살 두드려 주시오.','술값은 제가 아니라 주인장에게 내시오.'],
supply:['이 자루는 밀가루요. 저를 들고 가시진 마시오!','물통이 무겁습니다. 손 하나 보태 주시오.','아이쿠! 식량을 세다가 몇 개인지 잊었소.'],
yard:['망치질은 제가 합니다. 손가락은 조심하시오!','배는 두드려도 사람은 두드리지 맙시다.','돛대는 튼튼하고 제 허리는 좀 약합니다.'],
training:['앗! 방어 중이었는데 방심했군!','그런 기습은 수련비를 내고 배우시오.','스승님이 보시면 저 또 열 바퀴 돕니다.'],
cat:['야옹!','냐앙… (꼬리를 탁!)','냐! (앞발로 툭)','그르릉… 야옹.'],
dog:['멍멍! 저리 가!','왈왈! (총총 달아난다)','깨갱! 놀랐잖아!'],
bird:['짹짹! 푸드덕!','짹! (후다닥)','삐약! 저리 날아간다.'],
pottery:['앗, 그릇이 깨질 뻔했소!','깨지면 두 냥이오! 아니, 세 냥!','물레를 돌리다가 깜짝 놀랐네.'],
courtship:['쉿! 중요한 이야기 중이었소.','어머, 우릴 보셨나요?','아니, 이보시오! 눈치 좀 봐 주시오.'],
foliage:['사각사각…','살랑살랑… (잎사귀가 흔들린다)'],
person:['어이쿠! 왜 툭툭 치시오?','무슨 일이오, 지나가던 중인데.','허허, 손님도 참 바쁘군요.']
};
const repeat=['아니, 왜 자꾸 툭툭 치시오?','두드린다고 금화가 나오진 않소!','허허, 이번엔 못 본 척하겠습니다.'];
const clamp=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v));
function image(st){
 const url=st.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/)?.[1];if(!url)return null;
 let q=cache.get(url);if(q)return q.ready?q:null;
 q={ready:false};cache.set(url,q);const im=new Image();
 im.onload=()=>{try{const c=d.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;let ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);q.w=c.width;q.h=c.height;const px=ctx.getImageData(0,0,c.width,c.height).data;q.a=new Uint8Array(c.width*c.height);for(let i=0;i<q.a.length;i++)q.a[i]=px[i*4+3];q.ready=true;}catch(_){}};
 im.src=url;return null;
}
function opaque(st,w,h,x,y){
 const a=image(st);if(!a||!(w>0&&h>0)||x<0||x>=w||y<0||y>=h)return false;
 const unit=(s,n)=>s?.endsWith('%')?parseFloat(s)*n/100:s==='auto'?null:parseFloat(s),size=st.backgroundSize.split(/\s+/);
 const dw=unit(size[0],w),dh=unit(size[1]||'auto',h),bw=Number.isFinite(dw)?dw:Number.isFinite(dh)?dh*a.w/a.h:w,bh=Number.isFinite(dh)?dh:bw*a.h/a.w;
 const pos=(s,g)=>s?.endsWith('%')?parseFloat(s)*g/100:s==='center'?g/2:s==='right'||s==='bottom'?g:parseFloat(s)||0;
 const u=Math.floor((x-pos(st.backgroundPositionX,w-bw))/bw*a.w),v=Math.floor((y-pos(st.backgroundPositionY,h-bh))/bh*a.h);
 return u>=0&&v>=0&&u<a.w&&v<a.h&&a.a[v*a.w+u]>60;
}
function candidates(p){
 const out=[];
 for(const e of p.querySelectorAll('.mgrid-actor,.jv-life-sprite,.jv-supply-worker,.jv-training-fighter')){
  const cat=e.matches('.mgrid-actor-seller')?'seller':e.matches('.mgrid-actor-hero')?'hero':e.matches('.jv-supply-worker')?'supply':e.matches('.jv-training-fighter')?'training':(['cat','dog','bird','pottery','courtship','foliage'].find(k=>e.classList.contains('jv-life-'+k))||'person');
  out.push({e,cat,st:getComputedStyle(e)});
 }
 for(const e of p.querySelectorAll('.jv-scenic-view')){
  const tab=e.closest('.pmain')?.dataset.facility,kind=e.closest('.jv-scenic-layout')?.dataset.scenicKind;
  if(['guild','inn'].includes(tab)||kind==='investment'&&['main','yard'].includes(tab))out.push({e,cat:tab==='guild'?'guild':tab==='inn'?'inn':tab==='yard'?'yard':'supply',st:getComputedStyle(e,'::after'),pseudo:true});
 }
 return out;
}
function hit(a,x,y){
 const {e,st,pseudo}=a,r=e.getBoundingClientRect(),clip=e.closest('.pbody')?.getBoundingClientRect();
 if(e.hidden||st.display==='none'||st.visibility==='hidden'||+st.opacity<.24||st.backgroundImage==='none'||pseudo&&st.content==='none'||clip&&(x<clip.left||x>clip.right||y<clip.top||y>clip.bottom))return null;
 if(x<r.left||x>=r.right||y<r.top||y>=r.bottom)return null;
 let w,h,u,v,box=r;
 if(!pseudo){w=e.offsetWidth||r.width;h=e.offsetHeight||r.height;u=(x-r.left)*w/r.width;v=(y-r.top)*h/r.height;try{if(st.transform!=='none'&&new DOMMatrix(st.transform).a<0)u=w-u;}catch(_){}}
 else{
  w=parseFloat(st.width);h=parseFloat(st.height);if(!(w>0&&h>0))return null;
  const hs=getComputedStyle(e),ax=r.left+(parseFloat(hs.borderLeftWidth)||0)+(parseFloat(st.left)||0),top=parseFloat(st.top),ay=r.top+(parseFloat(hs.borderTopWidth)||0)+(Number.isFinite(top)?top:e.clientHeight-parseFloat(st.bottom)-h),origin=st.transformOrigin.split(/\s+/),ox=parseFloat(origin[0])||0,oy=parseFloat(origin[1])||0;
  try{const m=st.transform==='none'?new DOMMatrix():new DOMMatrix(st.transform),p=new DOMPoint(x-ax-ox,y-ay-oy).matrixTransform(m.inverse());u=p.x+ox;v=p.y+oy;
   const pts=[[0,0],[w,0],[0,h],[w,h]].map(([xx,yy])=>{const p=new DOMPoint(xx-ox,yy-oy).matrixTransform(m);return[p.x+ax+ox,p.y+ay+oy]});box={left:Math.min(...pts.map(z=>z[0])),right:Math.max(...pts.map(z=>z[0])),top:Math.min(...pts.map(z=>z[1])),bottom:Math.max(...pts.map(z=>z[1]))};
  }catch(_){return null;}
 }
 return opaque(st,w,h,u,v)?{...a,box}:null;
}
function hitAt(x,y,target){
 const p=panel();if(!p||!target?.closest||!p.contains(target)||target.closest(controls)||d.querySelector('dialog[open],.sg-cover,.shipv,.awask,.flwin,#story.on,#duel.on,#navw.on'))return null;
 return candidates(p).reverse().map(a=>hit(a,x,y)).find(Boolean)||null;
}
window.JVLIFEREACT={hitAt};
let bubble=null,bubbleActor=null,timer=0,audio=null,soundAt=0;
function say(a){
 const now=Date.now(),prev=last.get(a.cat)||{at:0,i:-1};if(now-prev.at<650)return;
 const list=lines[a.cat]||lines.person,i=(prev.i+1)%list.length;last.set(a.cat,{at:now,i});
 const rapid=now-prev.at<4000&&!['cat','dog','bird','pottery','courtship','foliage'].includes(a.cat);
 if(!bubble){bubble=d.createElement('div');bubble.className='jv-life-speech';bubble.setAttribute('role','status');d.body.append(bubble);}
 bubbleActor=a.e;bubble.textContent=rapid?repeat[i%repeat.length]:list[i];bubble.hidden=false;
 const achievement=({seller:'merchant',guild:'merchant',hero:'traveler',inn:'traveler',supply:'traveler',yard:'traveler',person:'traveler',training:'trainee'})[a.cat]||a.cat;try{window.JVLIFEACH?.discover?.(achievement);}catch(_){}
 const r=bubble.getBoundingClientRect(),q=a.box;
 bubble.style.left=clamp((q.left+q.right-r.width)/2,7,innerWidth-r.width-7)+'px';
 bubble.style.top=clamp(q.top-r.height-8>6?q.top-r.height-8:q.bottom+7,7,innerHeight-r.height-7)+'px';
 clearTimeout(timer);timer=setTimeout(()=>bubble.hidden=true,2700);
 const v=Number(window.JV?.AU?.sfx)||0;
 if(v>0&&a.cat!=='foliage'&&now-soundAt>=900){soundAt=now;try{audio?.pause();const file=['cat','dog','bird','pottery'].includes(a.cat)?a.cat:'tap';audio=new Audio('assets/sfx/jv_life_'+file+'.mp3');audio.volume=Math.min(1,v*.8);audio.play().catch(()=>{});}catch(_){}}
 if(a.pseudo||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const e=a.e;
 if(['dog','bird','cat'].includes(a.cat)&&!e.classList.contains('jv-life-reacted')){
  const run=a.cat!=='cat';e.style.setProperty('--react-base',a.st.transform==='none'?'translate(0px,0px)':a.st.transform);e.style.setProperty('--react-pose',a.st.backgroundPosition);
  e.style.setProperty('--react-dx',((q.right<innerWidth*.7?1:-1)*(a.cat==='bird'?75:54))+'px');e.style.setProperty('--react-dy',a.cat==='bird'?'-70px':'0px');
  e.classList.add('jv-life-reacted',run?'jv-life-flee':'jv-life-flinch');setTimeout(()=>e.classList.remove('jv-life-reacted','jv-life-flee','jv-life-flinch'),run?2600:550);
 }else if(!e.classList.contains('jv-life-reacted'))e.animate?.([{translate:'0 0'},{translate:'0 -3px'},{translate:'0 0'}],{duration:260});
}
let active=new Set(),down=null,claimed=null;
addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType!=='touch')return;active.add(e.pointerId);if(active.size!==1){down=null;return;}const a=hitAt(e.clientX,e.clientY,e.target);down=a?{id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),a}:null;},{capture:true,passive:true});
addEventListener('pointermove',e=>{if(down?.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)down=null;},{capture:true,passive:true});
function end(e){const a=down;active.delete(e.pointerId);down=null;if(e.type!=='pointerup'||!a||a.id!==e.pointerId||active.size||performance.now()-a.t>390||Math.hypot(e.clientX-a.x,e.clientY-a.y)>10)return;const current=hitAt(e.clientX,e.clientY,e.target);const original=a.a;const same=current&&current.e===original.e&&current.cat===original.cat;const p=panel(),visible=original.e.isConnected&&p?.contains(original.e)&&!original.e.hidden&&getComputedStyle(original.e,original.pseudo?'::after':null).opacity>=.24;if(!same&&(!visible||!p.contains(e.target)||e.target.closest(controls)||d.querySelector('dialog[open],.sg-cover,.shipv,.awask,.flwin')))return;claimed={x:e.clientX,y:e.clientY,t:performance.now()};say(same?current:original);}
for(const type of ['pointerup','pointercancel'])addEventListener(type,end,{capture:true,passive:true});
addEventListener('click',e=>{if(!claimed)return;const c=claimed;claimed=null;if(performance.now()-c.t<500&&Math.hypot(e.clientX-c.x,e.clientY-c.y)<18&&!e.target.closest(controls)){e.stopImmediatePropagation();e.preventDefault();}},true);
let warmTimer=0;function warm(){warmTimer=0;const p=panel();if(p)for(const a of candidates(p))image(a.st);if(bubble&&(!p||!bubbleActor?.isConnected))bubble.hidden=true;}
function schedule(){if(!warmTimer)warmTimer=setTimeout(warm,120);}
const p=d.querySelector('#panel');if(p)new MutationObserver(schedule).observe(p,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
addEventListener('blur',()=>{active.clear();down=null;claimed=null;});d.addEventListener('visibilitychange',()=>{if(d.hidden){active.clear();down=null;claimed=null;if(bubble)bubble.hidden=true;audio?.pause();}else schedule();});schedule();
})();
