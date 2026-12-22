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
function season(day,lat,lon=0){return window.JVSEASON.climate(day,lat,lon).season;}
function weather(day,lat=0,region=0,isStorm=false,lon=0){
 return window.JVSEASON.weather(day,lat,region,isStorm,lon);
}
const precipKinds=['rain','squall','snow'];
// 강수대에 들어가면 최소 3일 동안 이어진다. 게임의 실제 재해와 별개이며
// 저장/불러오기·타 해역·속도 변경으로 강수대가 사라지지 않는다.
function visualWeather(s,day,f,lat,region,liveStorm=false,lon=0){
 const at=day+f, candidate=weather(day,lat,region,false,lon), old=s.visualWeather;
 const valid=old&&precipKinds.includes(old.kind)&&Number.isFinite(old.start)&&Number.isFinite(old.until)&&old.until>=old.start+3-1e-6&&old.until<=old.start+3.001&&old.start<=at+1;
 let front=valid?old:null;
 const still=front&&at<front.until;
 if(liveStorm){
  if(!still||!front.storm){
   front={kind:'rain',start:at,until:at+3,storm:true};s.visualWeather=front;
  }
  return 'squall'; // 실제 폭풍 동안만 강한 표현. 피해는 원래 게임에서만.
 }
 if(still){
  // A persistent front changes rain/snow with local temperature, not with the save or region boundary.
  const temp=window.JVSEASON.climate(day,lat,lon).temperature;
  if(front.kind==='snow'&&temp>=2)return 'rain';
  if((front.kind==='rain'||front.kind==='squall')&&temp<-.5&&Math.abs(lat)>27)return 'snow';
  return front.kind;
 }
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
// Lunar age is evaluated against the game calendar, not the player's real clock.
function moonPhase(day,f=0){
 const l=dates(day).l;
 let age,length=29.530588;
 if(l){
  // Civil lunar date is a close daily approximation; determine each month's
  // 29/30 day length from the same astronomical calendar already in use.
  age=l.day-1+clamp(f);for(let n=29;n<=30;n++){const x=dates(day+n-l.day+1).l;if(x?.day===1){length=n;break;}}
 }else age=frac((BASE/DAY+day+f-Date.UTC(2000,0,6,18,14)/DAY)/length)*length;
 const phase=frac(age/length),illuminated=(1-Math.cos(phase*2*Math.PI))/2,waxing=phase<.5;
 const label=illuminated<.035?'삭':illuminated>.965?'보름달':phase<.22?'초승달':phase<.28?'상현달':phase<.5?'차는 달':phase<.72?'이지는 달':phase<.78?'하현달':'그믐달';
 return {phase,illuminated,waxing,label,age,length};
}
function lunarPath(p){
 const c=Math.cos(p.phase*2*Math.PI),r=Math.max(.0001,50*Math.abs(c)),outer=p.waxing?1:0,inner=p.waxing?(c>=0?0:1):(c>=0?1:0);
 return 'M50 0 A50 50 0 0 '+outer+' 50 100 A'+r.toFixed(3)+' 50 0 0 '+inner+' 50 0 Z';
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
 const lat=Number(p?.lat??s.lat)||0,lon=Number(p?.lon??s.lon)||0,day=Number(s.day)||0;
 return {...solar(hour,lat,day),day,lat,lon,frac:f,lunar:moonPhase(day,f),season:season(day,lat,lon),weather:visualWeather(s,day,f,lat,p?.region??s.sea,!inPort&&typeof stormT==='number'&&stormT>0,lon)};
}
const attr=(el,key,v)=>{if(el&&el.dataset[key]!==String(v))el.dataset[key]=String(v);};
const vari=(el,key,value)=>{value=String(value);if(el&&el.style.getPropertyValue(key)!==value)el.style.setProperty(key,value);};
let seasonArt=null,seasonBase=null,portPrecip=null,portPrecipKind='';
const failedSeasonArt=new Set();
let panel=null,seaLayer=null,seaSky=null,seaRain=null,portLayer=null,portDecor=null,innerLayer=null,innerDecor=null,innerTarget=null,weatherFrame=0,lastRain=0,weatherKind='clear',rainPoints=[],lastReport=null,fastCut=1,rainStop=null,windSurfStop=null,rainSoundKey='',stormGlow=null,nextLightning=0,stormFlashEnd=0,lastThunder=-Infinity,stormWasLive=false,thunderDue=0,windX=.3;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function layer(cl,name,host,first=false){const e=document.createElement('div');e.className=cl;e.setAttribute('aria-hidden','true');if(name)e.id=name;if(first)host.prepend(e);else host.append(e);return e;}
function setLighting(el,c,kind,atten=1,scenic=false){const isPort=kind==='port',d=clamp(c.dark*atten),w=clamp(c.warm*atten),warm=+(w*(isPort?.31:.60)).toFixed(2),dark=+(d*(isPort?.50:.46)).toFixed(2);
 const weather=c.weather==='squall'?.15:c.weather==='rain'?.10:c.weather==='fog'?.11:0;
 vari(el,'--jv-night',dark);vari(el,'--jv-warm',warm);vari(el,'--jv-weather',+(weather*(scenic?.62:1)).toFixed(2));vari(el,'--jv-view-light',scenic?+(0.025+Math.max(c.dark,c.warm)*.025).toFixed(3):0);
 vari(el,'--jv-season-tint',c.season==='winter'?'.075':c.season==='autumn'?'.055':c.season==='spring'?'.040':c.season==='wet'?'.035':c.season==='dry'?'.035':'0');
 vari(el,'--jv-season-color',c.season==='winter'?'137,174,212':c.season==='spring'?'159,198,143':c.season==='wet'?'132,175,158':'223,172,102');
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
 const look=window.JVSEASON.portLook(c.day,p);
 attr(panel,'jvSeason',look.season);attr(panel,'jvSeasonGrade',look.grade);
 if(!seasonBase?.isConnected){seasonBase=document.createElement('img');seasonBase.className='jv-season-base';seasonBase.alt='';seasonBase.decoding='async';seasonBase.setAttribute('aria-hidden','true');portLayer.before(seasonBase);}
 if(!seasonArt?.isConnected){seasonArt=document.createElement('img');seasonArt.className='jv-season-art';seasonArt.alt='';seasonArt.draggable=false;seasonArt.decoding='async';seasonArt.setAttribute('aria-hidden','true');portLayer.before(seasonArt);}
 const fallback='assets/ports/jv_hamlet_'+(look.family==='polar'?'arctic':look.family==='arid'?'dry':['austral','mediterranean'].includes(look.family)?'temperate':look.family)+'.webp';
 const baseArt=real?art:!window.PBG?.has?.(key)?fallback:null;
 seasonBase.hidden=!baseArt||!full;
 if(!seasonBase.hidden&&seasonBase.getAttribute('src')!==baseArt)seasonBase.src=baseArt;
 let chosen=look.full&&!failedSeasonArt.has(look.full)?look.full:null;
 let seasonal=full?(chosen||look.front):null;
 if(failedSeasonArt.has(seasonal))seasonal=null;
 if(seasonal&&seasonArt.dataset.src!==seasonal){
  seasonArt.hidden=true;seasonArt.dataset.src=seasonal;
  attr(seasonArt,'mode',seasonal===chosen?'full':'front');
  seasonArt.onload=()=>{if(seasonArt.dataset.src===seasonal&&panel.matches('.port.on.pscenic,.port.on.pview')){seasonArt.hidden=false;if(seasonArt.dataset.mode==='full')seasonBase.hidden=true;}};
  seasonArt.onerror=()=>{failedSeasonArt.add(seasonal);seasonArt.hidden=true;};
  seasonArt.src=seasonal;
 }
 if(!seasonal){seasonArt.hidden=true;delete seasonArt.dataset.src;}
 else if(seasonArt.complete&&seasonArt.naturalWidth)seasonArt.hidden=false;
 if(!seasonArt.hidden&&seasonArt.dataset.mode==='full')seasonBase.hidden=true;
 const opener=panel.querySelector('.port-scenic-open');
 if(opener&&opener.dataset.seasonLabel!==look.label){attr(opener,'seasonLabel',look.label);opener.title=p.ko+' · '+look.label;}
 paintPortPrecip(full?c.weather:'clear');
 portLayer.hidden=!real&&!baseArt&&!chosen;const viewLight=full?.30:1;setLighting(portLayer,c,'port',viewLight,full);setLighting(panel,c,'port',viewLight,full);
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
function paintPortPrecip(kind){
 const on=['rain','squall','snow'].includes(kind);
 if(!portPrecip?.isConnected){if(!on)return;portPrecip=layer('jv-port-precip','',panel);portPrecipKind='';}
 portPrecip.hidden=!on;
 if(portPrecipKind===kind)return;portPrecipKind=kind;
 portPrecip.replaceChildren();attr(portPrecip,'kind',kind);
 if(!on)return;
 const count=kind==='snow'?24:kind==='squall'?34:24;
 for(let n=0;n<count;n++){
  const e=document.createElement('i'),seed=hash('port-precip|'+n),sz=.45+hash('size'+n)*.85;
  e.style.cssText='--px:'+(seed*100).toFixed(2)+'%;--delay:-'+(hash('delay'+n)*9).toFixed(2)+'s;--s:'+sz.toFixed(2)+';--duration:'+((kind==='snow'?5.2:1.25)+(1-sz)*(kind==='snow'?3.3:.65)).toFixed(2)+'s';
  portPrecip.append(e);
 }
}
function clearPort(){
 if(panel){for(const k of ['jvWeather','jvPhase','jvHour','jvFestival','jvSeason','jvSeasonGrade'])delete panel.dataset[k];}
 if(seasonArt)seasonArt.hidden=true;if(seasonBase)seasonBase.hidden=true;if(portPrecip)portPrecip.hidden=true;
 if(portLayer)portLayer.hidden=true;if(portDecor)portDecor.hidden=true;clearInner();
}
function initRain(){
 if(!seaRain)return;const d=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.round(innerWidth*d)),h=Math.max(1,Math.round(innerHeight*d));
 if(seaRain.width!==w||seaRain.height!==h){seaRain.width=w;seaRain.height=h;rainPoints=[];}
 if(!rainPoints.length){const n=Math.min(320,Math.max(135,Math.round(w*h/4100)));let seed=8451432;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;};for(let i=0;i<n;i++)rainPoints.push({x:rand(),y:rand(),z:rand()});}
}
function rainLoop(now){
 weatherFrame=0;if(document.hidden||reduced.matches||!seaLayer||seaLayer.hidden||!['rain','squall','snow'].includes(weatherKind))return;
 if(now-lastRain<34){weatherFrame=requestAnimationFrame(rainLoop);return;}
 const dt=Math.min(.12,(now-lastRain)/1000||0);lastRain=now;initRain();
 const x=seaRain.getContext('2d'),w=seaRain.width,h=seaRain.height,snow=weatherKind==='snow',heavy=weatherKind==='squall';
 x.clearRect(0,0,w,h);x.lineCap='round';
 const gust=heavy?(.77+.23*Math.sin(now*.0013)+.16*Math.sin(now*.0037)):1;
 const wx=heavy?(windX*.66*gust):.09,wy=heavy?.83*gust:.39;
 if(heavy){paintSwells(x,w,h,now,gust);paintGusts(x,w,h,now,gust);}
 for(let i=0;i<rainPoints.length;i++){const a=rainPoints[i];a.y+=dt*(snow?.04:wy)*(a.z*.65+.65);a.x+=dt*(snow?.025:wx)*(1+a.z);
  if(a.y>1.12){a.y=-.08;a.x=frac(a.x+.35);}if(a.x>1.12)a.x=-.10;if(a.x<-.12)a.x=1.10;
  const px=a.x*w,py=a.y*h;if(!heavy&&i%(snow?2:3)!==0)continue;
  if(snow){x.fillStyle='rgba(235,247,255,'+(.22+a.z*.20)+')';x.beginPath();x.arc(px,py,1+a.z*1.5,0,Math.PI*2);x.fill();}
  else{const dy=heavy?22+a.z*38:12+a.z*15,dx=heavy?(wx/(wy||1))*dy*w/h:3+a.z*4;x.beginPath();x.moveTo(px,py);x.lineTo(px-dx,py-dy);x.strokeStyle='rgba(29,54,76,'+(.16+a.z*(heavy?.3:.17))+')';x.lineWidth=1.65+a.z*.7;x.stroke();x.strokeStyle='rgba(224,242,250,'+(.24+a.z*(heavy?.49:.29))+')';x.lineWidth=.65+a.z*.5;x.stroke();}
 }
 weatherFrame=requestAnimationFrame(rainLoop);
}
// Moving ribbons of spray follow the actual wind, without moving the chart or UI.
function paintGusts(ctx,w,h,now,gust){
 const sx=w/innerWidth,sy=h/innerHeight,sign=windX<0?-1:1;
 for(let i=0;i<14;i++){
  const px=frac(i*.619+now*.00010*windX)*w,py=frac(i*.241+now*.000038)*h;
  const len=(32+49*frac(i*.713))*sx*gust,dy=(7+10*frac(i*.53))*sy;
  ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+sign*len*.55,py-dy*.35,px+sign*len,py+dy);
  ctx.strokeStyle='rgba(220,241,250,'+(.025+.105*gust*(.5+.5*Math.sin(i+now*.0018)))+')';
  ctx.lineWidth=(.55+.65*gust)*sx;ctx.stroke();
 }
}
function paintSwells(ctx,w,h,now,gust){
 const j=window.JV,fr=window.JVCONT?.status()?.frame;if(!j||!fr?.pos||!fr.scale||fr.overview)return;
 const S=j.S,rid=S?.sea;if(rid==null||!j.REG?.[rid])return;const sx=w/innerWidth,sy=h/innerHeight;
 const dir=windX<0?-1:1;
 const wet=(px,py)=>{const lon=fr.pos[0]+(px/sx-(fr.center?.[0]??innerWidth/2))/fr.scale,lat=fr.pos[1]-(py/sy-(fr.center?.[1]??innerHeight/2))/fr.scale;
  const [gx,gy]=j.toGrid(rid,lon,lat);return gx>=1&&gx<=416&&gy>=1&&gy<=233&&j.isSea(rid,gx|0,gy|0);};
 for(let i=0;i<44;i++){
  const px=frac(i*.317+now*.000043*dir)*w,py=frac(i*.183+Math.sin(i*1.7+now*.002)*.035)*h;
  const len=(17+frac(i*.618)*30)*sx*gust,raise=(2+frac(i*.37)*5)*sy;
  if(!wet(px,py)||!wet(px+dir*len/2,py-raise)||!wet(px+dir*len,py))continue;
  const opacity=.13+.22*(.5+.5*Math.sin(i+now*.003));
  ctx.beginPath();ctx.moveTo(px,py+raise);ctx.quadraticCurveTo(px+dir*len*.5,py-raise,px+dir*len,py+raise);
  ctx.strokeStyle='rgba(8,42,63,'+(opacity*.75)+')';ctx.lineWidth=2.8*sx;ctx.stroke();
  ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+dir*len*.5,py-raise*1.5,px+dir*len,py);
  ctx.strokeStyle='rgba(233,247,250,'+opacity+')';ctx.lineWidth=1.10*sx;ctx.stroke();
 }
}
function drawBolt(){
 // A single branching, localized bolt; no full-screen strobe or camera shake.
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 1000 620');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
 const left=Math.random()<.5,origin=left?180+Math.random()*165:650+Math.random()*170;
 let points=[[origin,-15]],px=origin,py=-15;const end=210+Math.random()*145;
 for(let i=1;i<=9;i++){py=end*i/9;px+=(-.5+Math.random())*(i<5?104:72);px=clamp(px,60,940);points.push([px,py]);}
 const make=(pts,cls)=>{const p=document.createElementNS(ns,'path');p.setAttribute('d','M'+pts.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join(' L'));p.setAttribute('class',cls);svg.append(p);};
 make(points,'jv-bolt-halo');make(points,'jv-bolt-core');
 for(const idx of [2,4,6]){const [x,y]=points[idx],d=(idx===4?-1:1)*(left?1:-1);const branch=[[x,y],[x+d*(32+Math.random()*47),y+29],[x+d*(54+Math.random()*60),y+57],[x+d*(45+Math.random()*106),y+90]];make(branch,'jv-bolt-branch');}
 stormGlow?.replaceChildren(svg);vari(stormGlow,'--bolt-origin',origin/10+'%');
}
function stormLightning(kind){
 const now=performance.now(),live=typeof stormT==='number'&&stormT>0;
 if(kind!=='squall'||reduced.matches||document.hidden){
  nextLightning=0;stormFlashEnd=0;thunderDue=0;stormWasLive=false;if(stormGlow){stormGlow.classList.remove('jv-lightning-active');stormGlow.replaceChildren();}return;
 }
 if(!nextLightning)nextLightning=now+2400;
 if(live&&!stormWasLive)nextLightning=Math.max(nextLightning,now+3500);
 stormWasLive=live;
 if(now>=nextLightning){
  nextLightning=now+10000+Math.random()*6500;stormFlashEnd=now+1300;
  if(stormGlow){drawBolt();stormGlow.classList.remove('jv-lightning-active');void stormGlow.offsetWidth;stormGlow.classList.add('jv-lightning-active');}
  thunderDue=now+650+Math.random()*700;
 }else if(stormFlashEnd&&now>=stormFlashEnd){stormFlashEnd=0;stormGlow?.classList.remove('jv-lightning-active');stormGlow?.replaceChildren();}
 if(thunderDue&&now>=thunderDue){
  thunderDue=0;const j=window.JV,a=j?.AU;
  if(a?.unlocked&&a.sfx>0&&j.sfxHas?.('sea_thunder')&&now-lastThunder>8500){lastThunder=now;j.sfx?.('sea_thunder',live?.48:.38);}
 }
}
function stopRainSound(){if(rainStop)rainStop();if(windSurfStop)windSurfStop();rainStop=null;windSurfStop=null;rainSoundKey='';}
function updateRainSound(kind){const j=window.JV,a=j?.AU;
 const liveStorm=typeof stormT==='number'&&stormT>0;
 if(!['rain','squall'].includes(kind)||document.hidden||(liveStorm&&stormT>17)||!a?.unlocked||!(a.sfx>0)||!j.sfxHas?.('sea_rain')){stopRainSound();return;}
 const key=kind+'|'+Math.round(a.sfx*20);
 if(key===rainSoundKey)return;stopRainSound();rainStop=j.sfxLoop?.('sea_rain',kind==='squall'?.34:.16,.45)||null;if(kind==='squall'&&j.sfxHas?.('sea_waves'))windSurfStop=j.sfxLoop?.('sea_waves',.16,.65)||null;rainSoundKey=key;
}
function skyInit(){
 const e=layer('jv-sea-sky','jv-sea-sky',seaLayer);
 e.innerHTML='<svg class="jv-sky-defs" width="0" height="0" aria-hidden="true"><defs><clipPath id="jv-sky-curve" clipPathUnits="objectBoundingBox"><path d="M0 0 H1 V1 Q.5 .34 0 1 Z"/></clipPath></defs></svg><div class="jv-sky-window"><div class="jv-sky-stars"></div><div class="jv-sky-haze"></div><span class="jv-sky-sun"></span><svg class="jv-sky-moon" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="jv-moon-lit"><path/></clipPath></defs><image class="jv-moon-shadow" href="assets/ui/jv_time_fullmoon.webp" width="100" height="100"/><image href="assets/ui/jv_time_fullmoon.webp" width="100" height="100" clip-path="url(#jv-moon-lit)"/></svg></div><svg class="jv-sky-rim" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M0 100 Q500 34 1000 100"/></svg><span class="jv-sky-storm" hidden>⚡ 폭풍우</span>';
 return e;
}
const blendRGB=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*clamp(t)));
function skyColor(c){
 const twilight=c.hour<12?[244,169,125]:[245,125,70],night=[14,30,69],day=[117,181,211];
 return blendRGB(blendRGB(day,twilight,c.warm),night,Math.pow(c.dark,.84));
}
function skyArc(el,name,t,visibility=1){
 // Bodies travel westward along the arc. Near the rim they fade beneath it.
 const q=clamp(t,-.12,1.12),opacity=smooth((q+.10)/.13)*smooth((1.10-q)/.13)*visibility;
 const x=9+82*q,xx=clamp(x/100),rim=100*(1-1.32*xx*(1-xx));
 vari(el,'--'+name+'-x',x.toFixed(2)+'%');
 // Follow the actual convex rim, with room for the larger painted disks.
 // On portrait the crest stays just beneath the two fixed HUD rows.
 const tall=innerWidth<=620&&innerHeight>innerWidth,crest=tall?55:34;
 const lift=Math.pow(Math.max(0,Math.sin(Math.PI*q)),.70);
 vari(el,'--'+name+'-y',(rim-(rim-crest)*lift).toFixed(2)+'%');
 vari(el,'--'+name+'-opacity',opacity.toFixed(3));
}
function paintSky(c){
 const e=seaSky,sky=skyColor(c),night=smooth((c.dark-.40)/.20);
 const tint=(day,nightColor,amount)=>blendRGB(sky,day.map((v,i)=>v+(nightColor[i]-v)*night),amount);
 const upper=tint([44,109,161],[6,12,34],.42),low=tint([233,220,170],[38,65,100],.28);
 vari(e,'--sky-top','rgb('+upper.join(',')+')');vari(e,'--sky-low','rgb('+low.join(',')+')');vari(e,'--sky-stars',smooth((c.dark-.52)/.44).toFixed(3));vari(e,'--sky-haze',(1-c.dark*.75).toFixed(2));
 const span=c.set-c.rise;
 let sun=(c.hour-c.rise)/span;if(c.hour<c.rise-3)sun=(c.hour+24-c.rise)/span;
 skyArc(e,'sun',sun);
 const lunar=c.lunar,moonRise=(c.rise+lunar.phase*24)%24,moonSpan=12.1;
 let mt=(c.hour-moonRise)/moonSpan;if(c.hour<moonRise-2.4)mt+=24/moonSpan;
 skyArc(e,'moon',mt,clamp(lunar.illuminated*9));
 e.querySelector('#jv-moon-lit path').setAttribute('d',lunarPath(lunar));attr(e,'moonPhase',lunar.label);attr(e,'illumination',Math.round(lunar.illuminated*100));attr(e,'phase',c.phase);
 e.querySelector('.jv-sky-storm').hidden=c.weather!=='squall';
}
function seaPaint(c,s){
 if(!seaLayer){seaLayer=layer('jv-sea-time-layer','jv-sea-atmosphere',document.body);seaRain=document.createElement('canvas');seaRain.className='jv-sea-rain';seaRain.setAttribute('aria-hidden','true');seaLayer.append(seaRain);stormGlow=layer('jv-sea-lightning','',seaLayer);seaSky=skyInit();}
 seaLayer.hidden=false;const speed=typeof fast==='number'?fast:1;fastCut=(speed>=4||s.oceanRun?.days>=12)?.84:speed>=2?.93:1;
 // Only the shallow sky band changes brightness; the chart itself stays readable.
 const overview=!!window.JVCONT?.status()?.frame?.overview||document.body.classList.contains('chart-overview');
 seaSky.hidden=overview;attr(seaLayer,'overview',overview?'1':'0');if(!overview)paintSky(c);
 attr(seaLayer,'season',c.season);attr(seaLayer,'phase',c.phase);attr(seaLayer,'hour',Math.floor(c.hour));attr(seaLayer,'weather',c.weather);
 // Keep a readable watch beside the existing date, without another button or
 // altering the moving map, zoom controls, time flow, or save data.
 const date=document.querySelector('#hudL .sea-date')||document.querySelector('#hudL > span');
 if(date&&!overview)date.querySelector('.jv-time-watch')?.remove();
 if(date&&overview){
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
 const wind=window.JV?.windAt?.(s.sea,s.day);const target=wind?Math.sin((wind.to??(wind.from+180))*Math.PI/180):.7;windX+=((Math.abs(target)<.24?(target<0?-.24:.24):target)-windX)*.18;windX=clamp(windX,-1,1);
 weatherKind=c.weather;updateRainSound(weatherKind);stormLightning(weatherKind);
 const precip=['rain','squall','snow'].includes(weatherKind);
 seaRain.hidden=!precip||reduced.matches;
 if(precip&&!reduced.matches&&!weatherFrame){lastRain=performance.now();weatherFrame=requestAnimationFrame(rainLoop);}
 if(!precip&&weatherFrame){cancelAnimationFrame(weatherFrame);weatherFrame=0;}
}
// A visible sky tap must not select a hidden map coordinate. Drag/zoom and
// helm actions keep their existing listeners, only destination taps are gated.
function skyHit(x,y){
 if(!seaSky||seaSky.hidden||seaLayer?.hidden||!Number.isFinite(x)||!Number.isFinite(y))return false;
 const r=seaSky.getBoundingClientRect();if(r.width<=0||r.height<=0||x<r.left||x>r.right||y<r.top)return false;
 const t=(x-r.left)/r.width,edge=r.top+r.height*(1-1.32*t*(1-t));return y<edge;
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
window.JVPORTTIME={dates,festival,season,weather,visualWeather,solar,moonPhase,lunarPath,skyHit,refresh,get status(){return lastReport&&{...lastReport};}};
})();
