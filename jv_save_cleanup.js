(function(){
'use strict';
const SCHEMA='sejong-autosave-bundle-v1',LIMIT=20*1024*1024;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const reason=(e)=>String(e?.message||'저장 기록을 확인하지 못했어요.');
const autoKey=k=>k==='jv_sejong_auto'||/^jv_sejong_voyage_[a-z0-9-]+$/.test(k);
const sha=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');
const textBytes=s=>new TextEncoder().encode(s).length;
const metadata=o=>({hero:o.hero,day:o.day,saved:o.saved});
function eligible(r,api){
 return !!r&&autoKey(r.key)&&typeof r.data==='string'&&!!r.state&&api.valid(r.state)&&Number.isFinite(r.state.saved)&&r.state.saved>=0;
}
function snapshot(api){
 if(!api.isTitle())throw Error('게임의 제목 화면에서만 이전 자동 저장을 정리할 수 있어요.');
 const rows=api.rows(),reserved=new Set(api.active().filter(Boolean));
 // Preserve both the exact "Continue" choice and every tie with its timestamp.
 const latest=api.latest();
 if(latest?.key){
  reserved.add(latest.key);
  const time=Number(latest.s?.saved);
  if(Number.isFinite(time))for(const r of rows)if(autoKey(r.key)&&r.state?.saved===time)reserved.add(r.key);
 }
 // If a newer structurally valid record was excluded by old resume logic,
 // preserve that record as well. Excluded/corrupt rows are never candidates.
 const known=rows.filter(r=>eligible(r,api)).sort((a,b)=>b.state.saved-a.state.saved||a.key.localeCompare(b.key));
 if(known.length)for(const r of known)if(r.state.saved===known[0].state.saved)reserved.add(r.key);
 const candidates=known.filter(r=>!reserved.has(r.key));
 const inventory=rows.filter(r=>autoKey(r.key)).map(r=>[r.key,r.data]).sort((a,b)=>a[0].localeCompare(b[0]));
 return {candidates,reserved:[...reserved].sort(),inventory};
}
function sameInventory(a,b){
 return JSON.stringify(a.reserved)===JSON.stringify(b.reserved)&&a.inventory.length===b.inventory.length&&a.inventory.every(([k,v],i)=>k===b.inventory[i][0]&&v===b.inventory[i][1]);
}
async function exportBundle(records,api){
 if(!records.length)throw Error('백업할 이전 자동 저장을 선택하세요.');
 const list=[];
 for(const r of records){
  if(!eligible(r,api))throw Error('읽을 수 없는 저장은 정리 대상에서 제외했어요.');
  list.push({key:r.key,raw:r.data,bytes:textBytes(r.data),sha256:await sha(r.data),...metadata(r.state)});
 }
 const text=JSON.stringify({format:SCHEMA,createdAt:new Date().toISOString(),count:list.length,records:list});
 if(textBytes(text)>LIMIT)throw Error('백업 파일이 20MB를 넘어요. 선택한 슬롯을 줄여 주세요.');
 await validateBundle(text,api);
 return {text,records:list};
}
async function validateBundle(text,api){
 if(typeof text!=='string'||textBytes(text)>LIMIT)throw Error('파일은 20MB 이하의 세종 자동 저장 백업이어야 해요.');
 let o;try{o=JSON.parse(text);}catch{throw Error('백업 JSON을 읽을 수 없어요.');}
 if(!o||o.format!==SCHEMA||!Array.isArray(o.records)||o.count!==o.records.length||!o.count||typeof o.createdAt!=='string'||!Number.isFinite(Date.parse(o.createdAt)))throw Error('자동 저장 백업 형식이 올바르지 않아요.');
 const keys=new Set(),out=[];
 for(const r of o.records){
  let v;try{v=JSON.parse(r?.raw);}catch{throw Error('읽을 수 없는 저장 항해가 포함되어 있어요.');}
  if(!r||!autoKey(r.key)||keys.has(r.key)||!eligible({key:r.key,data:r.raw,state:v},api)||r.bytes!==textBytes(r.raw)||!/^[a-f0-9]{64}$/.test(r.sha256)||r.sha256!==await sha(r.raw)||r.hero!==v.hero||r.day!==v.day||r.saved!==v.saved)throw Error('백업 항해의 키·내용·검증값이 일치하지 않아요.');
  keys.add(r.key);out.push({key:r.key,raw:r.raw,bytes:r.bytes,sha256:r.sha256,hero:r.hero,day:r.day,saved:r.saved,state:v});
 }
 return out;
}
function prepareDelete(api,snap,records){
 const now=snapshot(api);
 if(!sameInventory(snap,now))throw Error('다른 탭에서 저장 목록이나 기록이 바뀌었어요. 백업부터 다시 확인해 주세요.');
 const allowed=new Set(now.candidates.map(r=>r.key));
 if(new Set(records.map(r=>r.key)).size!==records.length)throw Error('중복된 정리 대상이 있어요.');
 for(const r of records)if(!allowed.has(r.key)||api.storage().getItem(r.key)!==r.raw)throw Error('선택한 이전 저장이 바뀌었거나 보호 대상이 되었어요. 백업부터 다시 확인해 주세요.');
}
function deleteVerified(api,snap,records){
 prepareDelete(api,snap,records);
 const deleted=[];
 try{
  for(const r of records){
   // Recheck again immediately before deletion; a different tab may have
   // saved while the user was looking at the confirmation.
   const now=snapshot(api);
   const expected=snap.inventory.filter(([k])=>!deleted.includes(k));
   if(now.inventory.length!==expected.length||now.inventory.some(([k,v],i)=>k!==expected[i][0]||v!==expected[i][1])||JSON.stringify(now.reserved)!==JSON.stringify(snap.reserved)||!now.candidates.some(x=>x.key===r.key)||api.storage().getItem(r.key)!==r.raw)throw Error('다른 탭에서 기록이 바뀌어 정리를 중단했어요.');
   api.storage().removeItem(r.key);
   if(api.storage().getItem(r.key)!==null)throw Error('저장 슬롯 삭제 확인에 실패했어요.');
   deleted.push(r.key);
  }
 }catch(e){return {ok:false,count:deleted.length,why:reason(e),deleted};}
 return {ok:true,count:deleted.length,deleted};
}
async function restoreRecord(api,record){
 if(!api.isTitle())throw Error('제목 화면에서만 백업을 복구할 수 있어요.');
 if(!autoKey(record?.key)||typeof record.raw!=='string'||record.sha256!==await sha(record.raw)||!eligible({key:record.key,data:record.raw,state:JSON.parse(record.raw)},api))throw Error('올바른 검증 백업 항해가 아니에요.');
 if(!api.isTitle())throw Error('게임 상태가 바뀌었어요. 제목 화면에서 다시 시도하세요.');
 const store=api.storage();
 if(api.rows().some(r=>r.data===record.raw))return {existing:true,key:null};
 let k;
 for(let i=0;i<20;i++){k='jv_sejong_voyage_restored-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));if(store.getItem(k)===null)break;k=null;}
 if(!k||store.getItem(k)!==null)throw Error('빈 복구 슬롯을 만들지 못했어요.');
 store.setItem(k,record.raw);
 if(store.getItem(k)!==record.raw)throw Error('새 슬롯의 복구 결과를 확인하지 못했어요.');
 return {existing:false,key:k};
}
function mount(dlg,tools,info,api,refresh){
 if(!api.isTitle())return;
 const btn=(label,fn,attr)=>{const b=document.createElement('button');b.type='button';b.className='btn sm';b.textContent=label;if(fn)b.onclick=fn;if(attr)b.setAttribute(attr,'');return b;};
 const open=btn('이전 자동 저장 백업·정리',()=>showCleanup(),'data-save-cleanup-open');
 const restore=btn('이전 저장 묶음 복구',()=>showRestore(),'data-save-bundle-restore');
 tools.append(open,restore);
 const host=document.createElement('section');host.dataset.saveCleanupPanel='';host.hidden=true;host.style.cssText='margin:8px 0;padding:9px;border:1px solid #b8a079;border-radius:7px;max-width:100%;overflow-wrap:anywhere';dlg.querySelector('[data-save-files]').before(host);
 const existingFiles=dlg.querySelector('[data-save-files]');
 let generation=0,pending=null,mode='',running=false;
 function reset(){generation++;pending=null;running=false;host.replaceChildren();}
 function status(msg){info.textContent=msg;}
 function heading(title){const h=document.createElement('h4');h.style.margin='0 0 6px';h.textContent=title;host.append(h);}
 function para(t){const p=document.createElement('p');p.style.margin='5px 0';p.textContent=t;host.append(p);return p;}
 function hide(){reset();mode='';host.hidden=true;existingFiles.hidden=false;refresh();}
 function panelHead(title){reset();mode=title;host.hidden=false;existingFiles.hidden=true;heading(title);host.append(btn('정리 닫기',hide,'data-save-cleanup-close'));}
 function row(r,checked){const l=document.createElement('label');l.style.cssText='display:flex;gap:6px;align-items:flex-start;border-top:1px solid #b8a079;padding:6px 0';const c=document.createElement('input');c.type='checkbox';c.checked=checked;c.dataset.oldKey=r.key;l.append(c);const span=document.createElement('span');span.textContent=api.summary(r.state)+' · '+new Date(r.state.saved).toLocaleString('ko-KR')+' · '+Math.ceil(r.data.length/1024)+' KiB';l.append(span);return {l,c};}
 function showCleanup(){
  panelHead('이전 자동 저장 정리');
  let snap;try{snap=snapshot(api);}catch(e){para(reason(e));return;}
  para('최신·현재(업데이트용 포함) 자동 저장, 수동 슬롯, 읽을 수 없는 기록은 삭제하지 않아요. 다른 게임 탭을 닫은 뒤 정리할 항목만 선택하세요.');
  if(!snap.candidates.length){para('정리 가능한 이전 자동 저장이 없어요.');return;}
  const items=snap.candidates.map(r=>row(r,true));items.forEach(x=>host.append(x.l));
  const selected=()=>snap.candidates.filter((r,i)=>items[i].c.checked);
  const hint=para('선택 '+selected().length+'개 · 삭제 전 파일로 백업합니다.');let verifyInput,verifyBtn,deleteBtn;
  function invalidate(){generation++;pending=null;running=false;backup.disabled=false;hint.textContent='선택 '+selected().length+'개 · 삭제 전 파일로 백업합니다.';if(verifyBtn)verifyBtn.disabled=true;if(deleteBtn)deleteBtn.disabled=true;}
  items.forEach(x=>x.c.onchange=invalidate);
  const backup=btn('1. 백업 파일 다운로드',async()=>{
   if(running)return;const n=++generation;pending=null;running=true;backup.disabled=true;verifyBtn.disabled=true;deleteBtn.disabled=true;
   try{
    const now=snapshot(api);if(!sameInventory(snap,now))throw Error('저장 기록이 바뀌었어요. 정리 창을 다시 여세요.');
    const b=await exportBundle(selected(),api);
    if(n!==generation||!api.isTitle())return;
    if(!sameInventory(snap,snapshot(api)))throw Error('백업 중 저장 기록이 바뀌었어요. 정리 창을 다시 여세요.');
    api.download(b.text,'sejong-old-autos-'+Date.now()+'.json');
    pending={...b,snap,verified:false};verifyBtn.disabled=false;
    hint.textContent='백업 '+b.records.length+'개 다운로드 요청 완료. 다운로드한 파일을 선택해 확인하세요. 아직 삭제하지 않았어요.';
   }catch(e){if(n===generation)hint.textContent=reason(e);}
   finally{if(n===generation){running=false;backup.disabled=false;}}
  },'data-save-bundle-download');host.append(backup);
  verifyInput=document.createElement('input');verifyInput.type='file';verifyInput.accept='.json,application/json';verifyInput.hidden=true;verifyInput.dataset.saveBundleVerifyInput='';
  verifyBtn=btn('2. 다운로드한 백업 확인',()=>verifyInput.click(),'data-save-bundle-verify');verifyBtn.disabled=true;
  verifyInput.onchange=async()=>{
   const p=pending,f=verifyInput.files?.[0];verifyInput.value='';if(!p||!f)return;
   p.verified=false;deleteBtn.disabled=true;
   if(f.size>LIMIT){hint.textContent='20MB 이하의 방금 받은 백업 파일을 선택하세요.';return;}
   try{const text=await f.text();if(p!==pending)return;if(text!==p.text)throw Error('방금 다운로드한 백업 파일과 다릅니다. 다시 선택하세요.');
    await validateBundle(text,api);if(p!==pending)return;
    prepareDelete(api,p.snap,p.records);p.verified=true;deleteBtn.disabled=false;
    hint.textContent=p.records.length+'개 백업 파일 무결성 확인 완료. 삭제를 확인해야 정리됩니다.';
   }catch(e){if(p===pending)hint.textContent=reason(e);}
  };
  host.append(verifyInput,verifyBtn);
  deleteBtn=btn('3. 선택한 이전 저장 삭제',()=>{
   const p=pending;if(!p?.verified)return;
   try{
    prepareDelete(api,p.snap,p.records);
    if(!window.confirm('백업을 확인한 이전 자동 저장 '+p.records.length+'개만 삭제할까요? 최신·현재·수동 저장은 유지합니다.'))return;
    // Native confirmation can pause JS; preflight again afterwards.
    const r=deleteVerified(api,p.snap,p.records);
    pending=null;deleteBtn.disabled=true;backup.disabled=true;verifyBtn.disabled=true;items.forEach(x=>x.c.disabled=true);
    refresh();status(r.ok?'이전 자동 저장 '+r.count+'개 삭제 완료. 최신·수동 저장은 그대로예요.':r.count+'개만 정리 후 중단: '+r.why+' 다운로드한 원본 백업은 보관해 주세요.');
    hint.textContent=r.ok?'정리 완료. 보관한 백업으로 개별 항해를 복구할 수 있어요.':r.why;
   }catch(e){pending=null;deleteBtn.disabled=true;verifyBtn.disabled=true;hint.textContent=reason(e);}
  },'data-save-bundle-delete');deleteBtn.disabled=true;host.append(deleteBtn);
 }
 function showRestore(){
  panelHead('이전 자동 저장 묶음 복구');
  para('정리 전 받은 묶음 파일에서 원하는 항해 하나씩 새 자동 저장으로 복구합니다. 기존 슬롯은 덮어쓰지 않아요.');
  const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.hidden=true;inp.dataset.saveBundleRestoreInput='';
  const list=document.createElement('div');const hint=para('백업 묶음 파일을 선택하세요.');
  host.append(inp,btn('백업 묶음 파일 선택',()=>inp.click(),'data-save-bundle-restore-pick'),list);
  inp.onchange=async()=>{const n=++generation,f=inp.files?.[0];inp.value='';list.replaceChildren();if(!f)return;
   try{
    if(f.size>LIMIT)throw Error('20MB 이하의 이전 저장 백업 묶음을 선택하세요.');
    const records=await validateBundle(await f.text(),api);if(n!==generation)return;
    hint.textContent=records.length+'개 항해를 검증했어요. 복구할 항해를 선택하세요.';
    for(const r of records){const line=document.createElement('div');line.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap;border-top:1px solid #b8a079;padding:6px 0';const label=document.createElement('span');label.textContent=api.summary(r.state)+' · '+new Date(r.saved).toLocaleString('ko-KR');label.style.flex='1';const b=btn('새 슬롯에 복구',async()=>{if(running||n!==generation)return;if(!confirm('이 항해를 새 자동 저장 슬롯으로 복구할까요?'))return;running=true;b.disabled=true;try{const got=await restoreRecord({...api,isTitle:()=>n===generation&&dlg.open&&api.isTitle()},r);if(n!==generation)return;refresh();status(got.existing?'동일한 항해가 이미 저장되어 있어요. 중복 생성하지 않았어요.':'이 항해를 새 자동 저장 슬롯에 복구했어요. 기존 저장은 그대로예요.');b.textContent=got.existing?'이미 저장됨':'복구 완료';}catch(e){if(n===generation){status('복구하지 못했어요. '+(api.saveReason?.(e)||reason(e))+' 백업 파일과 기존 슬롯은 그대로예요.');b.disabled=false;}}finally{running=false;}},'data-save-bundle-restore-one');line.append(label,b);list.append(line);}
   }catch(e){if(n===generation)hint.textContent=reason(e);}
  };
 }
 dlg.addEventListener('close',reset,{once:true});
}
window.JVSAVECLEANUP={mount,snapshot,exportBundle,validateBundle,prepareDelete,deleteVerified,restoreRecord};
})();
