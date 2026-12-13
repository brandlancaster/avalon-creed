// usage: BASE=http://host [PATH_=/way/virtues/] node wheeltest.js   (run from a dir with puppeteer-core)
const p=require('puppeteer-core');const base=process.env.BASE,path=process.env.PATH_||'/way/virtues/';
function rect(cx,cy,w,h,a){const c=Math.cos(a),s=Math.sin(a);return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>[cx+x*c-y*s,cy+x*s+y*c]);}
function sat(A,B){for(const P of [A,B]){for(let i=0;i<4;i++){const [x1,y1]=P[i],[x2,y2]=P[(i+1)%4];const nx=y2-y1,ny=x1-x2;
 const pr=Q=>Q.map(([x,y])=>x*nx+y*ny);const a=pr(A),b=pr(B);if(Math.max(...a)<Math.min(...b)-0.5||Math.max(...b)<Math.min(...a)-0.5)return false;}}return true;}
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});let fail=0;
for(const w of (process.env.WIDTHS||'1440,1280,700,540,430,390,360').split(',').map(Number)){const mob=w<500;const pg=await b.newPage();await pg.setViewport({width:w,height:mob?844:900,isMobile:mob,hasTouch:mob});
 const errs=[];pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(base+path,{waitUntil:'networkidle0'});await pg.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,400));
 await pg.evaluate(()=>{const h=document.querySelector('.site-header');if(h)h.style.position='static';document.getElementById('vwheel').scrollIntoView({block:'center'});});
 await new Promise(r=>setTimeout(r,300));
 const geo=await pg.evaluate(()=>{const W=document.getElementById('vwheel');const r=W.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,names:window.VIRTUE_WHEEL.map(g=>[g.name,g.subs.map(s=>s.name)])};});
 const pt=(rad,ang)=>{const a=(ang-90)*Math.PI/180;return [geo.x+(50+rad*Math.cos(a))*geo.w/100,geo.y+(50+rad*Math.sin(a))*geo.h/100];};
 let ok=0,bad=[];
 for(let g=0;g<8;g++){for(let s=-1;s<3;s++){
   const [x,y]=s<0?pt(23.6,g*45):pt(41.6,g*45+(s-1)*15);
   const top=await pg.evaluate((x,y)=>{const e=document.elementFromPoint(x,y);return e?{cls:e.getAttribute('class'),g:e.dataset&&e.dataset.g,s:e.dataset&&e.dataset.s}:null},x,y);
   if(mob){await pg.touchscreen.tap(x,y);}else{await pg.mouse.click(x,y);}await new Promise(r=>setTimeout(r,60));
   const got=await pg.evaluate(()=>({n:document.querySelector('#vcard .vname').textContent}));
   const exp=s<0?geo.names[g][0]:geo.names[g][1][s];
   const hitOk=top&&top.cls&&top.cls.indexOf('hit')===0&&+top.g===g&&(s<0?top.s===undefined:+top.s===s);
   if(got.n===exp&&hitOk)ok++;else bad.push([exp,got.n,top]);}}
 const lab=await pg.evaluate(()=>{const W=document.getElementById('vwheel').getBoundingClientRect();return [...document.querySelectorAll('#vwheel .vb.pil span')].map(sp=>{const r=sp.getBoundingClientRect();const m=/rotate\(([-\d.]+)deg\)/.exec(sp.style.transform);return {n:sp.textContent,cx:r.left+r.width/2,cy:r.top+r.height/2,w:sp.offsetWidth,h:sp.offsetHeight,a:(m?+m[1]:0)*Math.PI/180,L:r.left,T:r.top,R:r.right,B:r.bottom,WL:W.left,WT:W.top,WR:W.right,WB:W.bottom}});});
 let ov=[],out=[];
 for(let i=0;i<lab.length;i++){const A=lab[i];if(A.L<A.WL-1||A.R>A.WR+1||A.T<A.WT-1||A.B>A.WB+1)out.push(A.n);
  for(let j=i+1;j<lab.length;j++){const B=lab[j];if(sat(rect(A.cx,A.cy,A.w,A.h,A.a),rect(B.cx,B.cy,B.w,B.h,B.a)))ov.push(A.n+'/'+B.n);}}
 const arch=await pg.evaluate(()=>{const W=document.getElementById('vwheel').getBoundingClientRect(),core=document.querySelector('.vw-core').getBoundingClientRect();const u=W.width/100;const res=[];
  document.querySelectorAll('#vwheel text.archtext').forEach(t=>{const tp=t.firstChild;const n=tp.getNumberOfChars();let minR=1e9,maxR=0;for(let i=0;i<n;i++){const e=tp.getExtentOfChar(i);const m=t.getScreenCTM();[[e.x,e.y],[e.x+e.width,e.y],[e.x,e.y+e.height],[e.x+e.width,e.y+e.height]].forEach(([x,y])=>{const px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f;const r=Math.hypot(px-(W.left+W.width/2),py-(W.top+W.height/2))/u;minR=Math.min(minR,r);maxR=Math.max(maxR,r);});}
  res.push([t.textContent,+minR.toFixed(1),+maxR.toFixed(1)]);});return {res,coreR:core.width/2/u};});
 const archBad=arch.res.filter(([n,a,b])=>a<arch.coreR+0.3||b>33);
 console.log(`w=${w} wheel=${Math.round(geo.w)}px wedge clicks ok ${ok}/32 | bad:`,JSON.stringify(bad),'| pillar label overlaps:',JSON.stringify(ov),'| outside wheel:',JSON.stringify(out),'| arch label radii',JSON.stringify(arch.res.map(r=>r.slice(1))),'coreR',arch.coreR.toFixed(1),'archBad',JSON.stringify(archBad),'| errors',JSON.stringify(errs));
 if(bad.length||ov.length||out.length||archBad.length||errs.length)fail=1;
 await pg.close();}
await b.close();process.exit(fail);})().catch(e=>{console.error(e);process.exit(2)});
