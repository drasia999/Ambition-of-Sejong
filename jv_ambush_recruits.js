(function(){
'use strict';
const ID='ambush_reserve';
const C={
f_ambush_joseon_seoyunha:{ko:'서윤하',role:'정찰 선장',sex:'f',nat:'joseon',port:'한양(경강)',age:31,fee:1200,st:[78,67,81,61,75],aff:62,who:'가상 인물 · 31세 · 조선의 해안 수로를 익힌 정찰 선장',skill:'난입 · 정찰과 항해에 능숙',line:'정면만 보고 싸우는 배는 생각보다 많습니다. 우리는 다른 길로 들어가죠.',tr:[ID,'pilot','survey2','eye1'],sk:{nav:520,sur:480,gun:280,mel:370}},
f_ambush_ryukyu_kana:{ko:'카나',role:'연락선 선장',sex:'f',nat:'south',port:'나하(류큐)',age:26,fee:1000,st:[72,60,87,66,69],aff:65,who:'가상 인물 · 26세 · 류큐 해협의 바람을 읽는 연락선 선장',skill:'난입 · 민첩한 항해와 관측',line:'해협의 바람이 바뀔 때까지 기다리면, 길이 열려요.',tr:[ID,'wind2','pilot','eye1'],sk:{nav:560,sur:510,gun:250,mel:260}},
f_ambush_arab_yusuf:{ko:'유수프 알카심',role:'호위선 전술가',sex:'m',nat:'arab',port:'아덴',age:37,fee:1500,st:[83,77,74,57,80],aff:60,who:'가상 인물 · 37세 · 아라비아 상선단의 호위선 전술가',skill:'난입 · 지휘 및 백병전에 능숙',line:'침착하게 기다릴 줄 아는 선원이 배를 지킵니다.',tr:[ID,'fleet1','sword1','braveman'],sk:{nav:460,sur:250,gun:420,mel:500}}
};
function register(){const p=window.JVCOMP,t=window.JVTR;if(!p?.C||!t?.CT||!window.JV_TRAITS)return false;JV_TRAITS[ID]=['난입','해전','이 인물이 승선한 함선은 초기 전장 배치 대신 예비대에 대기합니다. 2~3턴에 적선의 측면이나 후방 합법 위치를 선택해 합류합니다. 3턴 종료 전 미합류 시 자동 합류.',0,'고유'];for(const [id,o] of Object.entries(C)){if(!p.C[id]){const {port,fee,age,sk,...core}=o;p.C[id]={...core,pt:id,gr:'E',fictional:true,age,st:o.st.slice()};}if(!t.CT[id])t.CT[id]={tr:o.tr.slice(),lang:id.includes('joseon')?['조선어','한문']:id.includes('ryukyu')?['류큐어','일본어']:['아랍어','페르시아어']};}return true;}
function here(){const s=JV.S;return s?.inPort!=null?JV.PORTS[s.inPort]:null}
function html(p){if(!register()||!p)return '';return Object.entries(C).filter(([id,o])=>o.port===p.ko&&!JVCOMP.has(id)).map(([id,o])=>`<article class="pcard"><div class="cqh"><img data-jv-grade="E" src="assets/portraits/jv_pt_${id}.webp" alt="" style="width:76px;height:100px;object-fit:cover"><div><small>가상 인물 · 난입 특성</small><b>${o.ko} · ${o.role}</b><p>${o.who}</p></div></div><p>${o.line}</p><small>영입 비용 ${JV.NY(o.fee)}냥 · 승선한 함선은 2~3턴 난입 예비대</small><br><button class="btn sm main" data-ambush-recruit="${id}" ${JV.S.gold<o.fee?'disabled':''}>동료 영입</button></article>`).join('');}
function recruit(id){if(!register()||!Object.hasOwn(C,id))return false;const c=C[id],s=JV.S,p=here();if(!s||p?.ko!==c.port||JV.curTab!=='inn'||window.JVLANG?.locked?.(p)||JVCOMP.has(id)||s.gold<c.fee||JVNAV?.B&&!JVNAV.B.over||window.JVSTORY?.running)return false;const ok=JVCOMP.joinImmediate(id,c.aff,'난입 특성을 가진 동료가 합류했습니다.');if(!ok)return false;s.gold-=c.fee;(s.cskill??={})[id]??={...c.sk};JV.autosave();return true;}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ambush-recruit]');if(!b||b.disabled)return;if(recruit(b.dataset.ambushRecruit)){b.disabled=true;}});
window.JVAMBUSH={register,html,recruit,ids:Object.keys(C)};
register();
})();
