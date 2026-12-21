/* 항구 전경의 작은 생활 장면. 실제 원화에서 확인한 해안·잔잔한 수면
   좌표만 사용하고, 기존 배/항구 메뉴/기후/저장 데이터는 수정하지 않는다.
   좌표는 원본 그림의 비율 [시작 x, 끝 x, 지면 또는 수면 y, 높이/너비].
   크롭 바깥으로 나가면 경로를 줄이거나 생략한다. */
(()=>{
'use strict';
const d=document, mq=matchMedia('(prefers-reduced-motion: reduce)');
const A='assets/ui/';
const DOCK={
 e:{hanyang:[.37,.61,.58,.030],ganghwa:[.44,.68,.58,.027],haeju:[.27,.66,.58,.027],gunsan:[.39,.70,.60,.029],yeongsanpo:[.28,.50,.59,.030],yeosu:[.58,.80,.59,.030],jeju:[.41,.61,.63,.028],busanpo:[.43,.65,.59,.027],jepo:[.42,.67,.60,.027],yeompo:[.62,.80,.56,.027],
 tsushima:[.32,.47,.55,.024],hakata:[.47,.67,.57,.023],hirado:[.34,.56,.50,.022],bonotsu:[.23,.39,.50,.026],akamagaseki:[.48,.69,.58,.022],hyogo:[.44,.65,.56,.022],sakai:[.40,.61,.58,.023],matsumae:[.41,.61,.60,.027],tosaminato:[.26,.54,.60,.026],
 dengzhou:[.37,.63,.57,.025],tianjin:[.41,.71,.58,.027],lushun:[.38,.67,.59,.025],jiaozhou:[.34,.69,.58,.025],taicang:[.49,.73,.59,.027],ningbo:[.31,.67,.59,.028],zhoushan:[.29,.42,.60,.022],wenzhou:[.41,.68,.55,.025],naha:[.25,.44,.55,.024],fuzhou:[.36,.55,.58,.026],quanzhou:[.39,.69,.59,.026],zhangzhou:[.34,.65,.57,.025],guangzhou:[.37,.65,.56,.026],tuenmun:[.44,.69,.58,.025],qiongzhou:[.34,.66,.60,.027],
 vandon:[.35,.61,.57,.026],vijaya:[.36,.63,.55,.026],ayutthaya:[.43,.58,.47,.022],tondo:[.22,.39,.63,.024],brunei:[.17,.28,.59,.022],malacca:[.44,.62,.55,.023],pasai:[.49,.68,.58,.023],pattani:[.25,.49,.57,.025],sundakelapa:[.28,.53,.58,.025],gresik:[.33,.64,.56,.025],ternate:[.30,.54,.56,.025],tidore:[.35,.65,.53,.024],ambon:[.37,.65,.56,.024],banda:[.31,.55,.56,.022],pegu:[.36,.59,.55,.025]},
 a:{calicut:[.35,.61,.58,.026],cochin:[.55,.83,.53,.028],goa:[.36,.66,.58,.026],cambay:[.39,.59,.56,.025],hormuz:[.35,.65,.53,.026],muscat:[.36,.65,.58,.026],aden:[.37,.64,.60,.026],mogadishu:[.35,.66,.58,.024],malindi:[.31,.52,.56,.025],mombasa:[.34,.60,.58,.026],zanzibar:[.36,.64,.56,.026],kilwa:[.42,.70,.56,.025]},
 w:{lisbon:[.36,.59,.70,.025],seville:[.64,.84,.56,.024],bordeaux:[.56,.76,.58,.024],barcelona:[.25,.57,.59,.027],marseille:[.33,.60,.58,.027],genoa:[.46,.64,.61,.025],naples:[.39,.59,.59,.025],venice:[.45,.68,.63,.024],constantinople:[.31,.63,.53,.025],london:[.37,.58,.53,.024],bruges:[.40,.65,.60,.025],lubeck:[.33,.64,.58,.028],bergen:[.41,.65,.64,.026],danzig:[.35,.65,.59,.026],riga:[.37,.64,.61,.026],stockholm:[.34,.65,.62,.027],athenspiraeus:[.34,.64,.52,.025],palermo:[.33,.58,.50,.025],rhodes:[.32,.68,.56,.025],varna:[.30,.64,.56,.025],caffa:[.37,.60,.55,.026],sinope:[.37,.64,.58,.025],hullhumber:[.32,.59,.53,.026],leithfirthofforth:[.35,.59,.51,.025],hamburgelbe:[.38,.63,.54,.025]}
};
const SWIM={
 e:{hanyang:[.38,.55,.64,.028],ganghwa:[.48,.65,.65,.028],haeju:[.37,.63,.65,.026],gunsan:[.37,.60,.67,.029],yeongsanpo:[.34,.55,.67,.027],yeosu:[.53,.76,.66,.026],jeju:[.38,.58,.72,.028],busanpo:[.39,.59,.68,.028],jepo:[.40,.63,.68,.028],yeompo:[.49,.64,.66,.027],
 tsushima:[.37,.52,.64,.026],hakata:[.40,.60,.65,.026],hirado:[.37,.59,.59,.027],bonotsu:[.45,.63,.59,.027],hyogo:[.34,.56,.65,.027],sakai:[.46,.63,.66,.026],naha:[.34,.62,.64,.035],fuzhou:[.35,.57,.68,.027],quanzhou:[.40,.64,.66,.029],zhangzhou:[.35,.60,.66,.027],guangzhou:[.29,.49,.65,.029],tuenmun:[.41,.65,.66,.028],qiongzhou:[.38,.64,.67,.030],
 vandon:[.42,.65,.66,.03],vijaya:[.40,.64,.64,.030],ayutthaya:[.41,.58,.70,.031],tondo:[.42,.63,.64,.031],brunei:[.39,.61,.68,.029],malacca:[.44,.64,.69,.032],pasai:[.37,.58,.68,.032],pattani:[.42,.62,.68,.031],sundakelapa:[.41,.61,.67,.031],gresik:[.42,.61,.67,.031],ternate:[.41,.63,.67,.031],tidore:[.37,.60,.64,.03],ambon:[.37,.64,.67,.032],banda:[.39,.60,.68,.028],pegu:[.41,.59,.68,.029]},
 a:{calicut:[.40,.63,.65,.030],cochin:[.54,.77,.60,.030],goa:[.32,.61,.64,.030],cambay:[.37,.59,.64,.029],hormuz:[.41,.63,.61,.030],muscat:[.35,.62,.65,.029],aden:[.40,.65,.67,.03],malindi:[.33,.55,.65,.030],mombasa:[.37,.60,.66,.029],zanzibar:[.40,.61,.64,.03],kilwa:[.39,.64,.64,.03]},
 w:{lisbon:[.42,.62,.77,.028],seville:[.49,.66,.66,.027],barcelona:[.36,.60,.67,.029],marseille:[.38,.64,.65,.028],genoa:[.43,.60,.69,.027],naples:[.48,.66,.65,.029],athenspiraeus:[.38,.60,.60,.029],palermo:[.40,.62,.59,.029],rhodes:[.40,.66,.64,.028],varna:[.39,.61,.65,.027]},
 i:{dominica:[.31,.62,.65,.035],boriken:[.30,.63,.54,.034],cayorojo:[.30,.60,.66,.034],jamaicasouthbight:[.40,.68,.56,.035],brazilgreatbayanchorage:[.38,.64,.58,.033],midatlanticsandybay:[.44,.66,.60,.032],easternsandislandbay:[.34,.62,.64,.033],westernreefanchorage:[.40,.65,.59,.034],edinacoast:[.38,.62,.60,.033],huanchaco:[.34,.61,.57,.029]}
};
function index(group){const map=new Map();for(const [k,values] of Object.entries(group))for(const [port,vals] of Object.entries(values))map.set(port,{kind:k,vals});return map;}
const docks=index(DOCK),swims=index(SWIM);
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return(h>>>0)/4294967296;};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const GULL='jv_life_bird.webp';
const WALK={e:'jv_harbor_porter_east.webp',a:'jv_living_merchant_arab.webp',w:'jv_living_merchant_europe.webp'};
const SWIMART={e:'jv_harbor_swim_east.webp',a:'jv_harbor_swim_indian.webp',w:'jv_harbor_swim_west.webp',i:'jv_harbor_swim_island.webp'};
const W=(file,aspect)=>({file,aspect});
const atlas={
 [GULL]:W(GULL,1),
 [WALK.e]:W(WALK.e,168/256),[WALK.a]:W(WALK.a,160/256),[WALK.w]:W(WALK.w,160/256),
 'jv_living_merchant_east.webp':W('jv_living_merchant_east.webp',160/256),
 [SWIMART.e]:W(SWIMART.e,260/117),[SWIMART.a]:W(SWIMART.a,2.25),[SWIMART.w]:W(SWIMART.w,2.25),[SWIMART.i]:W(SWIMART.i,2.25)
};
const imageSizes=new Map();
function readyArt(file,schedule){let e=imageSizes.get(file);if(e)return e.ok?e:null;
 e={ok:false};imageSizes.set(file,e);const img=new Image();img.onload=()=>{e.ok=true;e.aspect=(img.naturalWidth/4)/img.naturalHeight;try{const c=d.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const data=g.getImageData(0,0,c.width,c.height).data;e.width=c.width;e.height=c.height;e.alpha=new Uint8Array(c.width*c.height);for(let i=0;i<e.alpha.length;i++)e.alpha[i]=data[i*4+3];}catch(_){}schedule();};img.onerror=()=>{e.bad=true;schedule();};img.src=A+file;return null;}
function install(){
 const panel=d.querySelector('#panel'),pin=d.querySelector('#panelIn');if(!panel||!pin)return;
 let layer=null,actors=[],scene='',raf=0,routeTag='',prevArt='',realRatio=16/9,stageImg=null,bubble=null,bubbleTimer=0,reactSound=null,reactAt=0,down=null,claim=null;const pointers=new Set();
 function clear(){if(layer)layer.remove();layer=null;actors=[];scene='';routeTag='';delete panel.dataset.jvHarborLife;if(bubble)bubble.hidden=true;}
 function schedule(){if(!raf)raf=requestAnimationFrame(paint);}
 function plan(){
  if(mq.matches||d.hidden||!panel.matches('.port.on:is(.pview,.pscenic)'))return null;
  const j=window.JV,s=j?.S,p=s?.inPort!=null?j.PORTS?.[s.inPort]:null;if(!p)return null;
  const key=j.portKey?.(p),art=key&&window.PBG?.now?.(key);
  if(!art||!panel.style.backgroundImage.includes(art)||!(/data:image\/jpeg|assets\/ports\/|assets\/am_carib\//.test(art)))return null;
  if(art!==prevArt){prevArt=art;realRatio=16/9;if(!art.startsWith('data:image')){stageImg=new Image();stageImg.onload=()=>{if(prevArt===art){realRatio=stageImg.naturalWidth/stageImg.naturalHeight;schedule();}};stageImg.src=art;}}
  const ph=panel.dataset.jvPhase||'day',weather=panel.dataset.jvWeather||'clear',lat=+p.lat||0,season=window.JVPORTTIME?.season?.(s.day,lat)||'summer';
  const night=ph==='night',severe=['squall','snow'].includes(weather),wet=['rain','squall','snow','fog'].includes(weather);
  const rect=panel.getBoundingClientRect(),mobile=rect.width<650;
  const list=[];
  if(!night&&!severe){
   // The upper margin of the paintings is sky; avoid the trees/masts along the edges.
   list.push({kind:'gull',file:GULL,x0:.17,x1:.82,y0:.15,y1:.105,scale:.055,delay:-5,duration:20,mirror:false});
   if(!wet&&!mobile)list.push({kind:'gull',file:GULL,x0:.81,x1:.20,y0:.205,y1:.17,scale:.037,delay:-8,duration:25,mirror:true});
  }
  const dock=docks.get(key),local=window.JVLOCALACTOR?.region(p),localWalk=window.JVLOCALACTOR?.src(local);
  if(dock&&!night&&!severe&&(!local||localWalk)){
   const [a,b,y,sc]=dock.vals;
   list.push({kind:'porter',file:local&&local!=='joseon'&&localWalk?localWalk:WALK[dock.kind],x0:a,x1:b,y0:y,y1:y,scale:sc,delay:-4,duration:22,mirror:false});
   if(!wet&&!mobile&&b-a>.17){
    const file=localWalk||(dock.kind==='e'?'jv_living_merchant_east.webp':WALK[dock.kind]);
    list.push({kind:'porter',file,x0:b,x1:a,y0:y+.003,y1:y+.003,scale:sc*.82,delay:-13,duration:29,mirror:true});
   }
  }
  const swim=swims.get(key),warm=Math.abs(lat)<24||season==='summer'||(Math.abs(lat)<30&&season==='spring');
  if(swim&&warm&&!wet&&ph==='day'){
   const [a,b,y,sc]=swim.vals,file=SWIMART[swim.kind];
   // Keep bathers in the calm shallows, not the main boat lanes.
   if(!mobile&&(b-a)>.18){
    const middle=(a+b)/2;list.push({kind:'swimmer',file,x0:a,x1:middle-.015,y0:y,y1:y,scale:sc,delay:-7,duration:26,mirror:false});
    list.push({kind:'swimmer',file,x0:b,x1:middle+.015,y0:y+.008,y1:y+.008,scale:sc*.84,delay:-15,duration:32,mirror:true});
   }else list.push({kind:'swimmer',file,x0:a,x1:b,y0:y,y1:y,scale:sc,delay:-6,duration:31,mirror:false});
  }
  return {key,art,ph,weather,season,list,rect,tag:[key,ph,weather,season,mobile?'n':'w'].join('|')};
 }
 function make(plan){
  clear();layer=d.createElement('div');layer.className='jv-harbor-living-layer';layer.setAttribute('aria-hidden','true');layer.dataset.port=plan.key;layer.dataset.weather=plan.weather;layer.dataset.phase=plan.ph;
  panel.insertBefore(layer,pin);panel.dataset.jvHarborLife=plan.key;scene=plan.tag;
  actors=plan.list.map(it=>{const e=d.createElement('span'),body=d.createElement('i');e.className='jv-harbor-actor jv-harbor-'+it.kind;e.dataset.kind=it.kind;e.setAttribute('aria-hidden','true');body.className='jv-harbor-actor-art';body.style.setProperty('--harbor-art','url("'+A+it.file+'")');if(it.mirror)e.classList.add('mirror');e.append(body);layer.append(e);return {e,it};});
 }
 function paint(){
  raf=0;const p=plan();if(!p){clear();return;}
  if(!layer?.isConnected||scene!==p.tag)make(p);
  const r=p.rect,w=Math.max(r.width,r.height*realRatio),h=w/realRatio,cx=(r.width-w)/2,cy=(r.height-h)/2;
  for(const {e,it} of actors){
   const info=readyArt(it.file,schedule),aspect=info?.aspect||atlas[it.file]?.aspect||1;
   // Workers are measured in head-to-foot height, swimmers in horizontal stretch.
   const height=it.kind==='porter'?h*it.scale:it.kind==='swimmer'?w*it.scale/aspect:h*it.scale;
   const ww=height*aspect;
   const s0=cx+w*it.x0,s1=cx+w*it.x1,y0=cy+h*it.y0-height,y1=cy+h*it.y1-height;
   const dx=s1-s0,dy=y1-y0,lo=ww*.48,hi=r.width-ww*.48;
   // Clip the horizontal path instead of shifting it out of the verified ground/water.
   const t0=clamp((lo-s0)/dx,0,1),t1=clamp((hi-s0)/dx,0,1),a=Math.min(t0,t1),b=Math.max(t0,t1);
   const xx=s0+a*dx,yy=y0+a*dy,ex=s0+b*dx,ey=y0+b*dy,travel=ex-xx;
   const minSize=it.kind==='porter'?11:it.kind==='swimmer'?9:12;
   const fits=!!info&&Math.max(s0,s1)>=lo&&Math.min(s0,s1)<=hi&&Math.abs(travel)>=Math.max(ww*.35,5)&&height>=minSize&&Math.min(yy,ey)>=0&&Math.max(yy,ey)+height<=r.height;
   e.hidden=!fits;if(!fits)continue;
   e.style.setProperty('--harbor-left',(xx-ww/2)+'px');e.style.setProperty('--harbor-top',yy+'px');e.style.setProperty('--harbor-width',ww+'px');e.style.setProperty('--harbor-height',height+'px');
   e.style.setProperty('--harbor-dx',travel+'px');e.style.setProperty('--harbor-dy',(ey-yy)+'px');e.style.setProperty('--harbor-time',Math.max(9,it.duration*(.5+(b-a)*.5))+'s');e.style.setProperty('--harbor-delay',it.delay+'s');
  }
 }
 // Touch a visible painted silhouette only. The whole-screen scenic button
 // still opens the menu everywhere else, and no normal control is intercepted.
 const controlSelector='button:not(.port-scenic-open),a,input,select,textarea,label,summary,[role=button],.prail,.port-header,.pfoot,.pmb,.pcard,dialog,.wbox,#toast';
 function hit(x,y,t){
  if(!layer?.isConnected||!panel.matches('.port.on:is(.pscenic,.pview)')||!t?.closest||t.closest(controlSelector)||d.querySelector('dialog[open],.awask,.sg-cover,.warew,#story.on'))return null;
  for(const a of actors.slice().reverse()){
   const {e,it}=a;if(e.hidden||+getComputedStyle(e).opacity<.36)continue;
   const body=e.firstElementChild,r=body.getBoundingClientRect(),img=imageSizes.get(it.file);
   if(!img?.alpha||!r.width||!r.height||x<r.left-3||x>r.right+3||y<r.top-3||y>r.bottom+3)continue;
   const px=clamp((x-r.left)/r.width,0,.99999),py=clamp((y-r.top)/r.height,0,.99999),u=it.mirror?1-px:px;
   const fp=Math.round((parseFloat(getComputedStyle(body).backgroundPositionX)||0)*3/100),fw=img.width/4;
   let ix=Math.floor((fp+u)*fw),iy=Math.floor(py*img.height);
   // On a phone a finger can land a few pixels from the tiny opaque shape.
   for(let oy=-2;oy<=2;oy++)for(let ox=-2;ox<=2;ox++)if(ix+ox>=fp*fw&&ix+ox<(fp+1)*fw&&iy+oy>=0&&iy+oy<img.height&&img.alpha[(iy+oy)*img.width+ix+ox]>65)return a;
  }return null;
 }
 const WORDS={porter:['짐이 꽤 묵직하구려!','오늘 들어온 배가 많네요.','잠깐, 짐을 좀 내려놓겠소.'],swimmer:['물이 참 시원하네요!','이쪽은 물살이 잔잔하오.','어푸, 조금만 더!']};
 function react(a){
  const now=performance.now();if(now-reactAt<650)return;reactAt=now;
  const e=a.e,k=a.it.kind,body=e.firstElementChild,j=window.JV;
  if(k==='gull'){body.animate?.([{translate:'0 0'},{translate:(a.it.mirror?-10:10)+'px -12px'},{translate:'0 0'}],{duration:430});j?.sfx?.('harbor_gull_near1',.24);return;}
  body.animate?.([{translate:'0 0'},{translate:'0 -3px'},{translate:'0 0'}],{duration:420});
  if(j?.AU?.sfx>0){try{reactSound?.pause();reactSound=new Audio('assets/sfx/jv_life_tap.mp3');reactSound.volume=Math.min(.55,j.AU.sfx*.45);reactSound.play().catch(()=>{});}catch(_){}}
  if(!bubble){bubble=d.createElement('div');bubble.className='jv-harbor-speech';bubble.setAttribute('role','status');d.body.append(bubble);}
  bubble.hidden=false;bubble.textContent=WORDS[k][Math.floor(hash(now+'|'+k)*WORDS[k].length)];
  const r=e.getBoundingClientRect(),br=bubble.getBoundingClientRect();
  bubble.style.left=clamp(r.left+r.width/2-br.width/2,5,innerWidth-br.width-5)+'px';
  bubble.style.top=clamp(r.top-br.height-8,5,innerHeight-br.height-5)+'px';
  clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>{bubble.hidden=true;},1900);
 }
 addEventListener('pointerdown',ev=>{if(ev.button!==0&&ev.pointerType!=='touch')return;pointers.add(ev.pointerId);if(pointers.size!==1){down=null;return;}const a=hit(ev.clientX,ev.clientY,ev.target);down=a?{id:ev.pointerId,x:ev.clientX,y:ev.clientY,t:performance.now(),a}:null;},{capture:true,passive:true});
 addEventListener('pointermove',ev=>{if(down?.id===ev.pointerId&&Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>9)down=null;},{capture:true,passive:true});
 function up(ev){pointers.delete(ev.pointerId);const p=down;down=null;if(ev.type==='pointerup'&&p?.id===ev.pointerId&&!pointers.size&&performance.now()-p.t<450&&Math.hypot(ev.clientX-p.x,ev.clientY-p.y)<9&&hit(ev.clientX,ev.clientY,ev.target)===p.a){claim={x:ev.clientX,y:ev.clientY,t:performance.now()};react(p.a);}}
 addEventListener('pointerup',up,{capture:true,passive:true});addEventListener('pointercancel',up,{capture:true,passive:true});
 addEventListener('click',ev=>{if(!claim)return;const c=claim;claim=null;if(performance.now()-c.t<450&&Math.hypot(ev.clientX-c.x,ev.clientY-c.y)<12&&!ev.target.closest(controlSelector)){ev.preventDefault();ev.stopImmediatePropagation();}},true);
 const obs=new MutationObserver(schedule);obs.observe(panel,{attributes:true,attributeFilter:['class','style','data-jv-phase','data-jv-weather']});obs.observe(pin,{childList:true});
 window.addEventListener('resize',schedule,{passive:true});window.addEventListener('pageshow',schedule);d.addEventListener('visibilitychange',()=>{down=null;claim=null;pointers.clear();if(bubble)bubble.hidden=true;schedule();});mq.addEventListener?.('change',schedule);
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(panel);schedule();
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',install,{once:true});else install();
window.JVHARBORLIVING={version:1,trackedPorts:Object.freeze([...new Set([...docks.keys(),...swims.keys()])])};
})();
