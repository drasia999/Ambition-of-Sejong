/* Optional seasonal rotation for ordinary sailing and harbor music only. */
(()=>{
'use strict';
const supported=['spring','summer','autumn','winter','wet','dry'];
const files=new Set((window.JVSEASON_BGM_TRACKS||[]).filter(s=>supported.includes(s)));
const ordinaryPorts=new Set(['port_joseon','port_japan','port_caribbean','port_ming','port_seasia','port_india','port_arabia','port_africa','port_europe','port_northsea']);
const failed=new Set(), registered=new WeakSet();
const idFor=s=>'season_'+s;
let owner=null,active=null,watch=null,lastVenue=null;
const memo={sea:null,port:null};
function register(bgm){
 if(registered.has(bgm))return;
 for(const s of files)bgm[idFor(s)]='jv_bgm_'+idFor(s);
 registered.add(bgm);
}
function context(s,id,p,blocked=false){
 if(!s||blocked||!window.JVSEASON)return null;
 let venue='sea',location=s.sea,season;
 if(s.inPort!=null){
  if(!p||p.i!==s.inPort||!ordinaryPorts.has(id))return null;
  venue='port';location=s.inPort;
  season=JVSEASON.portLook(s.day,p)?.season;
 }else{
  if(typeof id!=='number'||id!==s.sea)return null;
  season=JVSEASON.climate(s.day,s.lat,s.lon).season;
 }
 const track=idFor(season);
 const ready=files.has(season)&&!failed.has(track);
 return {s,venue,location,season,track:ready?track:null,base:id,signature:[venue,location,season,id].join('|')};
}
function prepare(c){
 if(!c){active=null;return null;}
 watch=null;
 if(owner!==c.s){owner=c.s;memo.sea=memo.port=null;active=null;lastVenue=null;}
 const returned=lastVenue!==null&&lastVenue!==c.venue;lastVenue=c.venue;
 if(!c.track){active=null;return null;}
 if(active?.signature===c.signature&&!returned)return active;
 const old=memo[c.venue];
 // Make a change of season audible immediately. Otherwise alternating arrivals
 // retain plenty of regional music, even on shorter visits.
 const local=!returned&&old?.signature===c.signature;
 const first=local?old.first:!old||c.season!==old.season?false:!old.first;
 const regional=local?old.regional:first;
 const r={...c,first,regional};
 memo[c.venue]=r;active=r;return r;
}
function select(s,id,p,blocked){
 const c=prepare(context(s,id,p,blocked));
 return c?{id:c.regional?c.base:c.track,signature:c.signature,venue:c.venue,season:c.season,base:c.base}:null;
}
function changed(s,id,p,blocked,ticket){
 const c=context(s,id,p,blocked);
 if(!c){watch=null;return false;}
 const key=c.track?c.signature:null;
 if(key===ticket&&(key===null||owner===s)){watch=null;return false;}
 // Don't ping-pong music if a ship skirts a climate line.
 if(watch?.s!==s||watch?.key!==key){watch={s,key,at:performance.now()};return false;}
 return performance.now()-watch.at>=1000;
}
function advance(s,id,p,blocked,ticket){
 const c=context(s,id,p,blocked),r=active;
 if(!c?.track||owner!==s||!r||r.signature!==c.signature||ticket!==r.signature)return false;
 r.regional=!r.regional;return true;
}
function unavailable(id){if(typeof id==='string'&&id.startsWith('season_'))failed.add(id);}
window.JVSEASON_BGM={register,select,changed,advance,unavailable};
})();
