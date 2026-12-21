/* 「세종의 야망」 시간·계절·날씨 풍경. 게임 날짜/항해 진행도만 읽는다.
   실제 시계, 항해 속도, 소모 및 충돌에 개입하지 않는 시각 연출.
   강수 시작/종료만 저장 상태의 독립 visualWeather에 기록한다.
   음력은 Intl 중국 음력, 이슬람력은 산술력으로 근사(당시 지역 역법과의
   하루 안팎의 차이나 윤달·관측 차이는 실제 역사 고증과 구분한다). */
(() => {
'use strict';
const BASE=Date.UTC(1432,2,1), DAY=86400000;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const frac=x=>((x%1)+1)%1;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return(h>>>0)/4294967296;};
const fmt=cal=>{try{return new Intl.DateTimeFormat('en-u-ca-'+cal,{timeZone:'UTC',month:'numeric',day:'numeric',year:'numeric'});}catch{return null;}};
const lunarFmt=fmt('chinese'),islamFmt=fmt('islamic-civil');
const dayMemo=new Map();
function dates(day){
 day=Math.floor(Number(day)||0);if(dayMemo.has(day))return dayMemo.get(day);
 const date=new Date(BASE+day*DAY),g={year:date.getUTCFullYear(),month:date.getUTCMonth()+1,day:date.getUTCDate()};
 const parts=f=>{try{if(!f)return null;const p=Object.fromEntries(f.formatToParts(date).map(x=>[x.type,x.value]));const m=parseInt(p.month,10),d=parseInt(p.day,10);return Number.isFinite(m)&&Number.isFinite(d)?{month:m,day:d,leap:/bis|leap/i.test(p.month)}:null;}catch{return null;}};
 const d={g,l:parts(lunarFmt),i:parts(islamFmt)};
 if(dayMemo.size>64)dayMemo.clear();dayMemo.set(day,d);return d;
}
const WESTERN=new Set(['포르투갈','카스티야','잉글랜드','한자·플랑드르','칼마르 연합','아라곤','제노바','베네치아','프랑스','신성 로마 제국','덴마크','노르웨이','스웨덴','스코틀랜드','폴란드','헝가리','교황령','나폴리','아일랜드']);
const MUSLIM=new Set(['호르무즈','아덴','맘루크','수아킨','스와힐리','브루나이','믈라카','오스만','오스만 제국','모로코','튀니스','알제리','구자라트','벵골']);
const fest=(id,ko,style='hang')=>({id,ko,style});
const FEST={
 lunar:fest('newyear','음력 설'), ming:fest('ming','원소절'),
 moon:fest('dano','정월 대보름','ground'), dano:fest('dano','단오','ground'), harvest:fest('harvest','추석','ground'),
 mid:fest('harvest','중추절','ground'), obon:fest('obon','오봉'),
 holly:fest('holly','성탄 시기'), eid:fest('eid','이드'), diwali:fest('diwali','디왈리','ground')
};
function festival(day,nation,port){
 const {g,l,i}=dates(day);const east=nation==='조선'||nation==='명'||nation==='일본'||nation==='대월'||nation==='류큐';
 if(east&&l&&!l.leap){
  if(l.month===1&&l.day<=3)return FEST.lunar;
  if(nation==='조선'){
   if(l.month===1&&l.day>=14&&l.day<=16)return FEST.moon;
   if(l.month===5&&l.day>=4&&l.day<=6)return FEST.dano;
   if(l.month===8&&l.day>=14&&l.day<=16)return FEST.harvest;
  }else if(nation==='명'){
   if(l.month===1&&l.day>=8&&l.day<=17)return FEST.ming;
   if(l.month===8&&l.day>=14&&l.day<=16)return FEST.mid;
  }else if(nation==='일본'&&l.month===7&&l.day>=13&&l.day<=16)return FEST.obon;
 }
 if(WESTERN.has(nation)&&((g.month===12&&g.day>=24)||(g.month===1&&g.day<=6)))return FEST.holly;
 if(MUSLIM.has(nation)&&i&&((i.month===10&&i.day<=3)||(i.month===12&&i.day>=10&&i.day<=13)))return FEST.eid;
 // 인도 디왈리: 힌두교 상권에 한정. 가을 신월을 근사하여 시각적 연출만 한다.
 if(nation==='남인도'&&port?.ko!=='갈레(실론)'&&l&&!l.leap&&(g.month===10||g.month===11)&&((l.month===9&&l.day>=28)||(l.month===10&&l.day===1)))return FEST.diwali;
 return null;
}
function season(day,lat){const m=dates(day).g.month;if(Math.abs(lat)<21)return 'tropical';const x=lat<0?(m+5)%12+1:m;return x===12||x<=2?'winter':x<=5?'spring':x<=8?'summer':'autumn';}
function weather(day,lat=0,region=0,isStorm=false){
 if(isStorm)return 'squall';
 // 4일 기후 구간. 날짜 경계가 기후 조건을 중간에 바꾸지 않도록 첫날을 읽는다.
 const b=Math.floor(day/4),first=b*4,s=season(first,lat);
 // FNV의 가까운 날짜 문자열 상관을 없애 짧은 구간끼리 불필요하게 같은 값이 되지 않게 한다.
 let seed=(hash('port-weather-v2|'+region+'|'+b)*4294967296)>>>0;seed=Math.imul(seed^(seed>>>16),0x7feb352d);seed=Math.imul(seed^(seed>>>15),0x846ca68b);
 const v=((seed^(seed>>>16))>>>0)/4294967296;
 const wet=Math.abs(lat)<26?((dates(first).g.month>=5&&dates(first).g.month<=10)?0.34:0.18):s==='summer'?0.20:s==='winter'?0.22:0.24;
 if(v<wet*.18)return 'squall';
 if(v<wet){if(Math.abs(lat)>44&&s==='winter')return 'snow';return 'rain';}
 if(v<wet+0.10&&Math.abs(lat)>18)return 'fog';
 return 'clear';
}
const precipKinds=['rain','squall','snow'];
// 강수대에 들어가면 최소 3일 동안 이어진다. 게임의 실제 재해와 별개이며
// 저장/불러오기·타 해역·속도 변경으로 강수대가 사라지지 않는다.
function visualWeather(s,day,f,lat,region,liveStorm=false){
 const at=day+f, candidate=weather(day,lat,region), old=s.visualWeather;
 const valid=old&&precipKinds.includes(old.kind)&&Number.isFinite(old.start)&&Number.isFinite(old.until)&&old.until>=old.start+3-1e-6&&old.until<=old.start+3.001&&old.start<=at+1;
 let front=valid?old:null;
 const still=front&&at<front.until;
 if(liveStorm){
  if(!still||!front.storm){
   front={kind:'rain',start:at,until:at+3,storm:true};s.visualWeather=front;
  }
  return 'squall'; // 실제 폭풍 동안만 강한 표현. 피해는 원래 게임에서만.
 }
 if(still)return front.kind;
 if(precipKinds.includes(candidate)){
  s.visualWeather={kind:candidate,start:at,until:at+3,storm:false};return candidate;
 }
 if(old)delete s.visualWeather;return candidate;
}
function solar(hour,lat,day){
 const y=dates(day).g, n=(Date.UTC(y.year,y.month-1,y.day)-Date.UTC(y.year,0,1))/DAY;
 // 고위도는 극단적으로 길거나 짧은 밤을 피하되 계절·반구를 반영.
 const seasonal=Math.sin((n-80)/365*2*Math.PI)*Math.sin(clamp(lat,-67,67)*Math.PI/180);
 const half=6+seasonal*2.5,rise=12-half,set=12+half;
 const daylight=smooth((hour-rise+1.25)/2.5)*smooth((set+1.5-hour)/2.75);
 const crest=Math.max(0,1-Math.min(Math.abs(hour-rise),Math.abs(hour-set))/2.3);
 const warm=smooth(crest)*.8, dark=1-daylight;
 const phase=hour<rise-1.25||hour>set+1.5?'night':hour<rise+1.25?'dawn':hour>set-1.25?'dusk':'day';
 return {hour,phase,warm,dark,rise,set};
}
let lastS=null,lastSeaFrac=0,lastSeaSeen=false;
function simFraction(s,inPort){
 let raw;
 if(s.oceanRun&&s.oceanRun.days>0&&Number.isFinite(s.oceanRun.progress))raw=frac(s.oceanRun.progress*s.oceanRun.days);
 else if(Number.isFinite(s.oceanDayAcc))raw=frac(s.oceanDayAcc/10);
 else if(typeof dayAcc==='number'&&Number.isFinite(dayAcc))raw=frac(dayAcc/10);
 else raw=frac(Number(s.day)||0);
 if(s!==lastS){lastS=s;lastSeaFrac=raw;lastSeaSeen=false;}
 if(!inPort){lastSeaFrac=raw;lastSeaSeen=true;return raw;}
 // 대양 입항 시 기존 게임은 oceanDayAcc를 지운다. 직전 실제 항해 시간을 기억.
 return lastSeaSeen?lastSeaFrac:raw;
}
function readClock(s,inPort=false,p=null){
 const f=simFraction(s,inPort),hour=(6+f*24)%24; // 게임 하루는 새벽 6시부터 시작
 const lat=Number(p?.lat??s.lat)||0,day=Number(s.day)||0;
 return {...solar(hour,lat,day),day,lat,frac:f,season:season(day,lat),weather:visualWeather(s,day,f,lat,p?.region??s.sea,!inPort&&typeof stormT==='number'&&stormT>0)};
}
const attr=(el,key,v)=>{if(el&&el.dataset[key]!==String(v))el.dataset[key]=String(v);};
const vari=(el,key,value)=>{value=String(value);if(el&&el.style.getPropertyValue(key)!==value)el.style.setProperty(key,value);};
let panel=null,seaLayer=null,seaRain=null,portLayer=null,portDecor=null,innerLayer=null,innerDecor=null,innerTarget=null,weatherFrame=0,lastRain=0,weatherKind='clear',rainPoints=[],lastReport=null,fastCut=1,rainStop=null,rainSoundKey='',stormGlow=null,nextLightning=0,stormFlashEnd=0,lastThunder=-Infinity,stormWasLive=false;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function layer(cl,name,host,first=false){const e=document.createElement('div');e.className=cl;e.setAttribute('aria-hidden','true');if(name)e.id=name;if(first)host.prepend(e);else host.append(e);return e;}
function setLighting(el,c,kind,atten=1){const isPort=kind==='port',d=clamp(c.dark*atten),w=clamp(c.warm*atten),warm=+(w*(isPort?.31:.60)).toFixed(2),dark=+(d*(isPort?.50:.46)).toFixed(2);
 vari(el,'--jv-night',dark);vari(el,'--jv-warm',warm);vari(el,'--jv-weather',c.weather==='squall'?'.15':c.weather==='rain'?'.10':c.weather==='fog'?'.11':'0');
 vari(el,'--jv-season-tint',c.season==='winter'?'.065':c.season==='autumn'?'.047':c.season==='spring'?'.025':'0');
 vari(el,'--jv-season-color',c.season==='winter'?'137,174,212':c.season==='spring'?'159,198,143':'223,172,102');
}
function putDecor(el,f,allowed){
 if(!el)return;
 const id=allowed&&f?f.id:'';
 if(el.dataset.festival===id){el.hidden=!id;return;}
 el.dataset.festival=id;el.replaceChildren();el.hidden=!id;
 if(!id)return;
 const im=document.createElement('img');im.alt='';im.decoding='async';im.draggable=false;im.src='assets/ui/jv_ui_festival_'+id+'.webp';el.append(im);attr(el,'styleKind',f.style);attr(el,'festivalLabel',f.ko);
}
function clearInner(){innerLayer?.remove();innerDecor?.remove();innerLayer=null;innerDecor=null;innerTarget=null;}
function portPaint(j,s,c,p){
 const nation=j.natOf?.(p)||p.nat||'그 밖',f=festival(c.day,nation,p),full=panel.matches('.pscenic,.pview');
 const key=j.portKey?.(p),art=key&&window.PBG?.now(key),real=!!art&&panel.style.backgroundImage.includes(art);
 attr(panel,'jvWeather',c.weather);attr(panel,'jvPhase',c.phase);attr(panel,'jvHour',Math.floor(c.hour));attr(panel,'jvFestival',f?.ko||'');
 if(!portLayer||!portLayer.isConnected)portLayer=layer('jv-port-time-layer','',panel,true);
 if(!portDecor||!portDecor.isConnected)portDecor=layer('jv-port-time-decor jv-port-time-full-decor','',panel,true);
 // decoration layer must be above tint, below all menus and clickable scenery button.
 if(portLayer.nextSibling!==portDecor)portLayer.after(portDecor);
 portLayer.hidden=!real;setLighting(portLayer,c,'port');setLighting(panel,c,'port');
 putDecor(portDecor,f,real&&full&&!!f);
 const view=panel.querySelector('.jv-scenic-view,.jv-supply-paint,.jv-training-scene');
 const facility=view?.closest('.pmain')?.dataset.facility;
 const suitable=view&&(facility!=='main'||!view.closest('.jv-scenic-layout[data-scenic-kind=base]')); // main scenery is already the port background
 if(suitable){
  if(innerTarget!==view){clearInner();innerTarget=view;innerLayer=layer('jv-port-time-inner','',view,true);innerDecor=layer('jv-port-time-decor jv-port-time-inner-decor','',view);}
  setLighting(innerLayer,c,'port',.72);
  const ground=f?.style==='ground'&&(facility==='inn'||facility==='guild');
  putDecor(innerDecor,f,f?.style==='hang'||ground);
 }else clearInner();
}
function clearPort(){
 if(panel){for(const k of ['jvWeather','jvPhase','jvHour','jvFestival'])delete panel.dataset[k];}
 if(portLayer)portLayer.hidden=true;if(portDecor)portDecor.hidden=true;clearInner();
}
function initRain(){
 if(!seaRain)return;const d=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.round(innerWidth*d)),h=Math.max(1,Math.round(innerHeight*d));
 if(seaRain.width!==w||seaRain.height!==h){seaRain.width=w;seaRain.height=h;rainPoints=[];}
 if(!rainPoints.length){const n=Math.min(210,Math.max(100,Math.round(w*h/5300)));let seed=8451432;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;};for(let i=0;i<n;i++)rainPoints.push({x:rand(),y:rand(),z:rand()});}
}
function rainLoop(now){
 weatherFrame=0;if(document.hidden||reduced.matches||!seaLayer||seaLayer.hidden||!['rain','squall','snow'].includes(weatherKind))return;
 if(now-lastRain<34){weatherFrame=requestAnimationFrame(rainLoop);return;}
 const dt=Math.min(.12,(now-lastRain)/1000||0);lastRain=now;initRain();
 const x=seaRain.getContext('2d'),w=seaRain.width,h=seaRain.height,snow=weatherKind==='snow',heavy=weatherKind==='squall';
 x.clearRect(0,0,w,h);x.lineCap='round';
 for(let i=0;i<rainPoints.length;i++){const a=rainPoints[i];a.y+=dt*(snow?.04:heavy?.78:.39)*(a.z*.65+.65);a.x+=dt*(snow?.025:heavy?.32:.09)*(1+a.z);
  if(a.y>1.05){a.y=-.03;a.x=frac(a.x+.35);}if(a.x>1.04)a.x=-.04;
  const px=a.x*w,py=a.y*h;if(!heavy&&i%3!==0)continue;
  if(snow){x.fillStyle='rgba(235,247,255,'+(.16+a.z*.19)+')';x.beginPath();x.arc(px,py,1+a.z*1.5,0,Math.PI*2);x.fill();}
  else{x.beginPath();x.moveTo(px,py);x.lineTo(px-(heavy?13+a.z*16:3+a.z*4),py-12-a.z*(heavy?29:15));x.strokeStyle='rgba(41,78,102,'+(.13+a.z*(heavy?.23:.17))+')';x.lineWidth=1.45+a.z*.5;x.stroke();x.strokeStyle='rgba(216,236,246,'+(.2+a.z*(heavy?.42:.29))+')';x.lineWidth=.6+a.z*.4;x.stroke();}
 }
 // Stylized short wind swells only where the navigation mask says water.
 if(heavy)paintSwells(x,w,h,now);
 weatherFrame=requestAnimationFrame(rainLoop);
}
function paintSwells(ctx,w,h,now){
 const j=window.JV,fr=window.JVCONT?.status()?.frame;if(!j||!fr?.pos||!fr.scale||fr.overview)return;
 const S=j.S,rid=S?.sea;if(!rid)return;const sx=w/innerWidth,sy=h/innerHeight;
 ctx.lineWidth=Math.max(.6,sx*.65);
 for(let i=0;i<19;i++){
  const px=frac(i*.317+now*.000027)*w,py=frac(i*.183+Math.sin(i*1.7+now*.001)*.028)*h;
  const lon=fr.pos[0]+(px/sx-innerWidth/2)/fr.scale,lat=fr.pos[1]-(py/sy-innerHeight/2)/fr.scale;
  const [gx,gy]=j.toGrid(rid,lon,lat);if(gx<1||gx>416||gy<1||gy>233||!j.isSea(rid,gx|0,gy|0))continue;
  // Confirm the ends too; don't streak pale wave crests across a coastline.
  const [ex,ey]=j.toGrid(rid,lon+20/fr.scale,lat);if(ex<0||ex>=418||ey<0||ey>=235||!j.isSea(rid,ex|0,ey|0))continue;
  ctx.strokeStyle='rgba(217,231,232,'+(.18+.12*Math.sin(i+now*.002)**2)+')';
  ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+8*sx,py-2*sy,px+20*sx,py);ctx.stroke();
 }
}
function stormLightning(kind){
 const now=performance.now(),live=typeof stormT==='number'&&stormT>0;
 if(kind!=='squall'||reduced.matches||document.hidden){
  nextLightning=0;stormFlashEnd=0;stormWasLive=false;if(stormGlow)stormGlow.classList.remove('jv-lightning-active');return;
 }
 if(!nextLightning)nextLightning=now+4500;
 if(live&&!stormWasLive)nextLightning=Math.max(nextLightning,now+4500);
 stormWasLive=live;
 if(now>=nextLightning){
  nextLightning=now+14000+Math.random()*8000;stormFlashEnd=now+900;
  if(stormGlow){stormGlow.classList.remove('jv-lightning-active');void stormGlow.offsetWidth;stormGlow.classList.add('jv-lightning-active');}
  const j=window.JV,a=j?.AU;
  if(!live&&a?.unlocked&&a.sfx>0&&j.sfxHas?.('sea_thunder')&&now-lastThunder>12000){
   lastThunder=now;j.sfx?.('sea_thunder',.32);
  }
 }else if(stormFlashEnd&&now>=stormFlashEnd){stormFlashEnd=0;stormGlow?.classList.remove('jv-lightning-active');}
}
function stopRainSound(){if(rainStop)rainStop();rainStop=null;rainSoundKey='';}
function updateRainSound(kind){const j=window.JV,a=j?.AU;
 const liveStorm=typeof stormT==='number'&&stormT>0;
 if(!['rain','squall'].includes(kind)||document.hidden||liveStorm||!a?.unlocked||!(a.sfx>0)||!j.sfxHas?.('sea_rain')){stopRainSound();return;}
 const key=kind+'|'+Math.round(a.sfx*20);
 if(key===rainSoundKey)return;stopRainSound();rainStop=j.sfxLoop?.('sea_rain',kind==='squall'?.26:.16,.45)||null;rainSoundKey=key;
}
function seaPaint(c,s){
 if(!seaLayer){seaLayer=layer('jv-sea-time-layer','jv-sea-atmosphere',document.body);seaRain=document.createElement('canvas');seaRain.className='jv-sea-rain';seaRain.setAttribute('aria-hidden','true');seaLayer.append(seaRain);stormGlow=layer('jv-sea-lightning','',seaLayer);}
 seaLayer.hidden=false;const speed=typeof fast==='number'?fast:1;fastCut=(speed>=4||s.oceanRun?.days>=12)?.84:speed>=2?.93:1;
 setLighting(seaLayer,c,'sea',fastCut);attr(seaLayer,'phase',c.phase);attr(seaLayer,'hour',Math.floor(c.hour));attr(seaLayer,'weather',c.weather);
 // Keep a readable watch beside the existing date, without another button or
 // altering the moving map, zoom controls, time flow, or save data.
 const date=document.querySelector('#hudL .sea-date')||document.querySelector('#hudL > span');
 if(date){
  let watch=date.querySelector('.jv-time-watch');
  if(!watch){watch=document.createElement('span');watch.className='jv-time-watch';watch.setAttribute('role','img');
   watch.innerHTML='<span class="jv-time-window"><span class="jv-time-sun"></span><span class="jv-time-moon"></span><span class="jv-time-water"></span></span><span class="jv-time-frame"></span>';date.append(watch);}
  const phase=({dawn:'새벽',day:'낮',dusk:'노을',night:'밤'})[c.phase];const label=c.weather==='squall'?phase+' · 폭풍우':phase;watch.setAttribute('aria-label',label);watch.title=label;attr(watch,'storm',c.weather==='squall'?'1':'0');
  const blend=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*clamp(t)));
  // The painted horizon stays still. The sun and moon follow continuous arcs;
  // hue follows actual light, not a discrete four-image flip.
  const daySky=[131,194,219],twilight=c.hour<12?[244,169,125]:[245,125,70],nightSky=[18,32,72];
  const sky=blend(blend(daySky,twilight,c.warm),nightSky,Math.pow(c.dark,.84));
  vari(watch,'--clock-sky','rgb('+sky.join(',')+')');
  const arc=(name,t)=>{
   const q=clamp(t,-.16,1.16),opacity=smooth((q+.13)/.1)*smooth((1.13-q)/.1);
   vari(watch,'--'+name+'-x',(12+76*q).toFixed(2)+'%');
   vari(watch,'--'+name+'-y',(55-37*Math.sin(Math.PI*q)).toFixed(2)+'%');
   vari(watch,'--'+name+'-opacity',opacity.toFixed(3));
  };
  const span=c.set-c.rise,nightSpan=24-span;
  let st=(c.hour-c.rise)/span;if(c.hour<c.rise-3)st=(c.hour+24-c.rise)/span;
  let mt=(c.hour-c.set)/nightSpan;if(c.hour<c.set-3)mt=(c.hour+24-c.set)/nightSpan;
  arc('sun',st);arc('moon',mt);vari(watch,'--clock-water-light',(1-c.dark*.42).toFixed(2));
 }
 vari(seaLayer,'--jv-fade',speed>=4?'180ms':speed>=2?'300ms':'550ms');
 weatherKind=c.weather;updateRainSound(weatherKind);stormLightning(weatherKind);
 const precip=['rain','squall','snow'].includes(weatherKind);
 seaRain.hidden=!precip||reduced.matches;
 if(precip&&!reduced.matches&&!weatherFrame){lastRain=performance.now();weatherFrame=requestAnimationFrame(rainLoop);}
 if(!precip&&weatherFrame){cancelAnimationFrame(weatherFrame);weatherFrame=0;}
}
function clearSea(){stormLightning('clear');document.querySelector('#hudL .jv-time-watch')?.remove();stopRainSound();if(seaLayer)seaLayer.hidden=true;if(weatherFrame){cancelAnimationFrame(weatherFrame);weatherFrame=0;}}
function refresh(){
 if(document.hidden)return;
 const j=window.JV,s=j?.S;if(!j||!s){clearSea();clearPort();return;}
 panel??=document.querySelector('#panel');
 if(!panel)return;
 const p=s.inPort!=null?j.PORTS?.[s.inPort]:null,inPort=!!p&&panel.matches('.port.on');
 // Watch the actual simulation while outside a port, including transition frames.
 const c=readClock(s,!!p,p);
 if(inPort){clearSea();portPaint(j,s,c,p);lastReport={...c,venue:'port',festival:panel.dataset.jvFestival};return;}
 clearPort();
 const sea=!p&&!!document.querySelector('#hud.on')&&!document.querySelector('.scr.on')&&!(window.JVNAV?.B);
 if(sea){seaPaint(c,s);lastReport={...c,venue:'sea'};}
 else clearSea();
}
const start=()=>{refresh();setInterval(refresh,150);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearSea();else refresh();});reduced.addEventListener?.('change',refresh);};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
// 읽기 전용 검사: 인게임 날짜에서 계산된 풍경과 계절을 확인할 수 있다.
window.JVPORTTIME={dates,festival,season,weather,visualWeather,solar,refresh,get status(){return lastReport&&{...lastReport};}};
})();
