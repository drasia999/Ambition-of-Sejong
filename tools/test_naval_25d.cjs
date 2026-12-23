'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),execFile=require('node:child_process').execFileSync,path=require('node:path'),base=path.resolve(__dirname,'..');
function load(code){
 const context={console,document:{addEventListener(){},createElement:()=>({}),head:{appendChild(){}}},performance:{now:()=>0},window:{matchMedia:()=>({matches:false})}};vm.createContext(context);
 vm.runInContext(code,context);return context.window.JVNAV;
}
const file=path.join(base,'jv_naval.js'),newSource=fs.readFileSync(file,'utf8'),oldSource=execFile('git',['show','c435d62706c6f3a29eda4599375a2bcc984e0575:jv_naval.js'],{cwd:base,encoding:'utf8',maxBuffer:1500000}).replace('window.JVNAV={captureFleetTier','window.JVNAV={_viewGeometry:{px,pxToHex,arcOf,inBow},captureFleetTier');
const old=load(oldSource),current=load(newSource),g=current._viewGeometry,legacy=old._viewGeometry;
const eps=1e-8,ax=(c,r)=>({q:c-(r-(r&1))/2,r}),cells=[];
for(let r=0;r<9;r++)for(let c=0;c<13;c++)cells.push(ax(c,r));
let roundtrips=0,angles=0;
for(const a of cells){
 const xy=g.px(a.q,a.r),h=g.pxToHex(...xy);
 assert(h.q===a.q);assert(h.r===a.r);
 // All genuine within-cell points retain identity after oblique projection.
 for(let i=0;i<6;i++){
  const th=(i*60-30)*Math.PI/180,p=g.projected(30*.72*Math.cos(th),30*.72*Math.sin(th)),z=g.pxToHex(xy[0]+p[0],xy[1]+p[1]);
  assert(z.q===a.q);assert(z.r===a.r);roundtrips++;
 }
 for(const b of cells){
  if(a.q===b.q&&a.r===b.r)continue;
  for(let f=0;f<6;f++){
   const attacker={...a,f,id:'panokseon'};
   assert.equal(g.arcOf(attacker,b),legacy.arcOf(attacker,b),'projected art must not affect broadside arc');
   assert.equal(g.inBow(attacker,b),legacy.inBow(attacker,b),'projected art must not affect bow arc');
   angles++;
  }
 }
}
const up=g.projected(0,100),dn=g.unprojected(...up);
assert(Math.abs(up[0]-34)<eps&&Math.abs(up[1]-64)<eps);assert(Math.abs(dn[0])<eps&&Math.abs(dn[1]-100)<eps);
const html=fs.readFileSync(path.join(base,'index.html'),'utf8'),ids=[...html.match(/const SHIPS=\[([\s\S]*?)\]\.map\(a=>/)[1].matchAll(/\['([^']+)'/g)].map(m=>m[1]);
assert.equal(ids.length,32);
for(const id of ids){
 // Assets have unique names, keep the old top and side views for voyage and shipyard.
 assert(fs.existsSync(path.join(base,g.navalSprite(id))),'missing battle model: '+id);
 for(const v of ['top','side'])assert(fs.existsSync(path.join(base,'assets/ships/jv_ship_'+id+'_'+v+'.webp')));
}
assert(fs.existsSync(path.join(base,'assets/ships/naval-25d/ocean.webp')));
assert(newSource.includes("formHull(sh){return `<img src=\"\${navalSprite(sh.id)}\"".replace('\\$','$')));
console.log('PASS',cells.length,'hex centers;',roundtrips,'interior point round trips;',angles,'combat arc/facing parity cases;',ids.length,'unique art links; legacy sprites untouched');
