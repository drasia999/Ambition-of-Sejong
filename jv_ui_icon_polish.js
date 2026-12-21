/* Painted ordinary command glyphs. Preserve the original glyph and label in
   textContent; no changes to action ids, handlers, state or accessible names. */
(()=>{
'use strict';
const commands=new Map([
 ['⚓',['common',0]], ['⛵',['common',5]], ['🚢',['common',5]],
 ['📜',['job',3]], ['📒',['econ',11]], ['📖',['stat',2]], ['📘',['stat',2]],
 ['💰',['common',6]], ['🚩',['econ',6]], ['🔍',['econ',1]], ['🔭',['job',7]],
 ['🎒',['common',10]], ['📦',['common',10]], ['🍶',['job',2]], ['🍷',['job',2]],
 ['🤝',['stat',10]], ['🔧',['stat',11]], ['🔨',['stat',11]], ['🛠',['stat',11]], ['⚙',['job',7]],
 ['🧭',['stat',6]], ['🗺',['job',1]], ['💬',['econ',4]], ['👥',['common',9]], ['👤',['common',9]],
 ['🏠',['econ',6]], ['🏯',['econ',6]], ['🏪',['job',0]], ['✅',['econ',5]], ['📝',['econ',10]],
 ['⚔',['stat',1]], ['🤺',['stat',1]], ['💎',['stat',15]], ['💱',['common',1]],
]);
const selector='button.btn:not(.sg-slot,.ptab,.xpb,.sg-step), #panel.port .pcard>b:first-child,#panel.port .jsbox>h4,#panelIn .fp-manage-head>h2';
const excluded='#navw,#duel,#hudB,#hudL,#hudTL,#mobileSeaDialog,.jvcine,#helmControl,.jv-fullscreen-control';
function decorate(b){
 if(!b?.isConnected||b.closest(excluded)||b.querySelector(':scope > .jv-cmd-pic'))return;
 const first=[...b.childNodes].find(n=>n.nodeType===3?n.textContent.trim():n.nodeType===1);
 if(first?.nodeType!==3)return;
 const text=first.nodeValue||'',match=text.match(/^(\s*)([\u2600-\u27bf\u{1f000}-\u{1faff}])\uFE0F?(?=\s*\S)/u);
 if(!match)return;
 const mark=match[2],rest=text.slice(match[0].length);
 if(!rest.trim())return;
 const spec=mark==='⚡'&&rest.includes('보급')?['common',2]:commands.get(mark);
 if(!spec)return;
 const [atlas,i]=spec,cells=atlas==='stat'?16:12;
 const pic=document.createElement('span');
 pic.className='jv-cmd-pic';pic.dataset.woodAtlas=atlas;
 pic.style.backgroundPositionX=`${i/(cells-1)*100}%`;
 // Do not change any character of the original label.
 pic.textContent=match[0];
 first.nodeValue=rest;
 b.insertBefore(pic,first);
}
function scan(root){
 if(root.nodeType===3){const b=root.parentElement?.closest(selector);if(b)decorate(b);return;}
 if(root.nodeType!==1)return;
 if(root.matches(selector))decorate(root);
 else if(root.closest(selector))decorate(root.closest(selector));
 for(const b of root.querySelectorAll(selector))decorate(b);
}
const start=()=>{
 scan(document.body);
 const observer=new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='characterData')scan(record.target);
   else for(const node of record.addedNodes)scan(node);
  }
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true});
};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
