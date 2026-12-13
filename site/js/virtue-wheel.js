/* Virtue wheel: 8 Arch Virtues (inner ring, 45deg wedges) and 24 pillar virtues (outer ring, 15deg wedges).
   Adapted from the School of Chivalry wheel (gs-schoolofchivalry.pages.dev/the-way). Data: window.VIRTUE_WHEEL,
   generated at build time from this site's own virtue text. Pillar virtues are related to their Arch Virtue, not lesser. */
(function(){
var d=document, wheel=d.getElementById("vwheel"), card=d.getElementById("vcard");
if(!wheel||!card||!window.VIRTUE_WHEEL) return;
var G=window.VIRTUE_WHEEL, NS="http://www.w3.org/2000/svg", XL="http://www.w3.org/1999/xlink";
var svg=wheel.querySelector("svg.vw-rings"), nA=G.length, sector=360/nA;
var TANG_R=(window.VW_TANG_R||[38,44]), archBtns=[], pilBtns=[], sel={g:0,s:-1}, hov=-1, spokes=[], pilCount=0;
function pol(r,deg){var a=(deg-90)*Math.PI/180;return [50+r*Math.cos(a),50+r*Math.sin(a)];}
function sectorPath(r0,r1,a0,a1){
  var p0=pol(r1,a0),p1=pol(r1,a1),p2=pol(r0,a1),p3=pol(r0,a0),big=(a1-a0)>180?1:0;
  return "M"+p0+" A"+r1+","+r1+" 0 "+big+" 1 "+p1+" L"+p2+" A"+r0+","+r0+" 0 "+big+" 0 "+p3+" Z";
}
function el(n,attrs,parent){var e=d.createElementNS(NS,n);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
var defs=el("defs",{},svg);
var wedgeG=el("g",{},svg);
G.forEach(function(g,gi){
  var c=gi*sector, w=el("path",{d:sectorPath(14,49.5,c-sector/2,c+sector/2),"class":"wedge"},wedgeG); w.dataset.g=gi;
  g.subs.forEach(function(sb,si){
    var a=c+(si-1)*(sector/3), q0=pol(31,a), q1=pol(38.5,a);
    var ln=el("line",{x1:q0[0],y1:q0[1],x2:q1[0],y2:q1[1],"class":"spoke"},wedgeG); ln.dataset.g=gi; spokes.push(ln);
  });
});
// Hit areas: real annular sectors. Inner ring 8 x 45deg (r 14 to 33.25); outer ring 24 x 15deg (r 33.25 to 50).
var DIV=33.25, hitG=el("g",{"class":"hits"},svg), hitEls={arch:[],pil:[]};
function mkHit(r0,r1,a0,a1,gi,si){var h=el("path",{d:sectorPath(r0,r1,a0,a1),"class":"hit"},hitG);h.dataset.g=gi;if(si!==undefined)h.dataset.s=si;return h;}
G.forEach(function(g,gi){
  var c=gi*sector; hitEls.arch.push(mkHit(14,DIV,c-sector/2,c+sector/2,gi));
  var row=[]; g.subs.forEach(function(sb,si){var a=c+(si-1)*(sector/3);row.push(mkHit(DIV,50,a-sector/6,a+sector/6,gi,si));});
  hitEls.pil.push(row);
});
// Curved Arch Virtue labels along an arc in each 45deg inner sector (bottom half reversed so text stays upright).
var AR=27.6, archTexts=[], archBands=[];
var labG=el("g",{"class":"archlabels","aria-hidden":"true"},svg);
function arcPath(r,a0,a1,rev){var p0=pol(r,rev?a1:a0),p1=pol(r,rev?a0:a1);return "M"+p0+" A"+r+","+r+" 0 0 "+(rev?0:1)+" "+p1;}
G.forEach(function(g,gi){
  var c=gi*sector, cn=((c%360)+360)%360, rev=(cn>90&&cn<270);
  el("path",{id:"vwarc"+gi,d:arcPath(AR,c-sector/2,c+sector/2,rev),fill:"none"},defs);
  var band=el("path",{d:arcPath(AR,c-sector/2+3.5,c+sector/2-3.5,false),"class":"archband"},labG); archBands.push(band);
  var t=el("text",{"class":"archtext"},labG), tp=el("textPath",{startOffset:"50%","text-anchor":"middle"},t);
  tp.setAttribute("href","#vwarc"+gi); tp.setAttributeNS(XL,"xlink:href","#vwarc"+gi); tp.textContent=g.name.toUpperCase();
  archTexts.push({t:t,tp:tp});
});
// Fit each label to its sector: tighten letter-spacing, then narrow horizontally (textLength, capped).
function sizeArch(){
  var W=wheel.clientWidth||640, unit=W/100, maxPx=Math.min(17,Math.max(12,W*0.0265)), minPx=Math.min(maxPx,Math.max(9.5,W*0.0277));
  var avail=AR*unit*(38*Math.PI/180);
  archTexts.forEach(function(o){
    o.tp.removeAttribute("textLength"); o.tp.removeAttribute("lengthAdjust");
    o.t.style.letterSpacing="0.08em"; o.t.style.fontSize=(10/unit)+"px";
    var nat=o.tp.getComputedTextLength()*unit/10, fs=Math.min(maxPx,avail/nat), sx=1;
    if(fs<minPx){
      o.t.style.letterSpacing="0.01em"; o.t.style.fontSize=(10/unit)+"px";
      nat=o.tp.getComputedTextLength()*unit/10; fs=Math.max(minPx,Math.min(maxPx,avail/nat));
      if(nat*fs>avail) sx=avail/(nat*fs);
    }
    o.t.style.fontSize=(fs/unit).toFixed(3)+"px";
    if(sx<1){o.tp.setAttribute("textLength",(nat*fs*sx/unit).toFixed(3));o.tp.setAttribute("lengthAdjust","spacingAndGlyphs");}
  });
}
// Hidden-but-focusable buttons: keyboard focus and screen readers. Pointer work is done by the hit areas.
function mkBtn(cls,r,ang,gi,si){
  var b=d.createElement("button"); b.type="button"; b.className="vb "+cls;
  var p=pol(r,ang); b.style.left=p[0]+"%"; b.style.top=p[1]+"%"; b.dataset.g=gi; if(si!==undefined)b.dataset.s=si;
  b.setAttribute("aria-pressed","false"); b.setAttribute("aria-controls","vcard"); wheel.appendChild(b); return b;
}
G.forEach(function(g,gi){
  var c=gi*sector, ab=mkBtn("arch archproxy",23.5,c,gi); ab._ang=c; ab.textContent=g.name;
  ab.setAttribute("aria-label","Arch Virtue: "+g.name); archBtns.push(ab);
  var row=[]; g.subs.forEach(function(sb,si){
    var b=mkBtn("pil",42.5,c+(si-1)*(sector/3),gi,si), sp=d.createElement("span"); sp.textContent=sb.name;
    b._ang=c+(si-1)*(sector/3); b._sp=sp; b._k=pilCount++; b.appendChild(sp);
    b.setAttribute("aria-label",sb.name+", pillar virtue of "+g.name); row.push(b);
  });
  pilBtns.push(row);
});
// Wide wheels: radial outer labels. Narrow wheels: tangential labels on alternating radii.
function place(b,r,ang){var p=pol(r,ang);b.style.left=p[0]+"%";b.style.top=p[1]+"%";}
function layout(){
  var narrow=wheel.clientWidth<560; wheel.classList.toggle("tang",narrow);
  archBtns.forEach(function(b){place(b,narrow?22:23.5,b._ang);});
  pilBtns.forEach(function(row){row.forEach(function(b){
    var ang=((b._ang%360)+360)%360, rot;
    if(narrow){place(b,TANG_R[b._k%TANG_R.length],b._ang);rot=ang;if(ang>90&&ang<=270)rot+=180;}
    else{place(b,42.5,b._ang);rot=ang-90;if(ang>180)rot+=180;}
    b._sp.style.transform="rotate("+rot+"deg)"; b._rot=rot*Math.PI/180; b._sp.style.fontSize="";
  });});
  if(narrow) fitNarrow();
}
// Narrow wheels: if two tangential labels would touch, step down the font size of the wider one (never below 80%).
function quad(cx,cy,w,h,a){var c=Math.cos(a),s=Math.sin(a);return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(function(p){return [cx+p[0]*c-p[1]*s,cy+p[0]*s+p[1]*c];});}
function hits(A,B){
  var P=[A,B];
  for(var k=0;k<2;k++)for(var i=0;i<4;i++){
    var p1=P[k][i],p2=P[k][(i+1)%4],nx=p2[1]-p1[1],ny=p1[0]-p2[0];
    var pa=A.map(function(q){return q[0]*nx+q[1]*ny;}),pb=B.map(function(q){return q[0]*nx+q[1]*ny;});
    if(Math.max.apply(null,pa)<Math.min.apply(null,pb)-1||Math.max.apply(null,pb)<Math.min.apply(null,pa)-1) return false;
  }
  return true;
}
function fitNarrow(){
  var flat=[]; pilBtns.forEach(function(r){r.forEach(function(b){flat.push(b);b._f=1;b._fcur=1;});});
  var wr=wheel.getBoundingClientRect();
  for(var pass=0;pass<12;pass++){
    var changed=false, q=flat.map(function(b){var r=b._sp.getBoundingClientRect();return {b:b,w:b._sp.offsetWidth,h:b._sp.offsetHeight,q:quad(r.left+r.width/2,r.top+r.height/2,b._sp.offsetWidth,b._sp.offsetHeight,b._rot)};});
    for(var i=0;i<q.length;i++)for(var j=i+1;j<q.length;j++){
      if(hits(q[i].q,q[j].q)){var w=q[i].w>=q[j].w?q[i].b:q[j].b; if(w._f>0.8){w._f=Math.max(0.8,w._f*0.94);
        var base=parseFloat(getComputedStyle(w._sp).fontSize)/(w._fcur||1); w._fcur=w._f; w._sp.style.fontSize=(base*w._f).toFixed(2)+"px"; changed=true;}}
    }
    if(!changed)break;
  }
}

layout(); sizeArch();
var rT; window.addEventListener("resize",function(){clearTimeout(rT);rT=setTimeout(function(){layout();sizeArch();},80);});
if(d.fonts&&d.fonts.ready) d.fonts.ready.then(function(){layout();sizeArch();});
function paint(){
  var active=hov>-1?hov:sel.g;
  svg.querySelectorAll(".wedge").forEach(function(w){w.classList.toggle("on",+w.dataset.g===active);});
  spokes.forEach(function(l){l.classList.toggle("on",+l.dataset.g===active);});
  archBtns.forEach(function(b,gi){b.classList.toggle("kin",gi===active);b.setAttribute("aria-pressed",gi===sel.g&&sel.s<0?"true":"false");});
  archTexts.forEach(function(o,gi){var on=gi===sel.g&&sel.s<0;o.t.classList.toggle("sel",on);archBands[gi].classList.toggle("kin",gi===active);archBands[gi].classList.toggle("sel",on);});
  pilBtns.forEach(function(row,gi){row.forEach(function(b,si){b.classList.toggle("kin",gi===active);b.setAttribute("aria-pressed",gi===sel.g&&si===sel.s?"true":"false");});});
}
function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function render(){
  var g=G[sel.g], html, ref;
  if(sel.s<0){
    ref=g.id;
    html='<p class="vw-eyebrow">Arch Virtue '+(sel.g+1)+' of '+nA+'</p><h3 class="vname">'+esc(g.name)+'</h3>'+
      (g.definition?'<p class="vdef">'+esc(g.definition)+'</p>':'')+'<p class="vtext">'+esc(g.text)+'</p>'+
      '<div class="vsubs"><strong>Pillar virtues</strong>'+g.subs.map(function(sb,si){return '<button type="button" data-go="'+si+'">'+esc(sb.name)+'</button>';}).join("")+'</div>'+
      '<p class="vnote">Pillar virtues are related to their Arch Virtue, not lesser than it.</p>';
  }else{
    var sb=g.subs[sel.s]; ref=sb.id;
    html='<p class="vw-eyebrow">Pillar virtue of '+esc(g.name)+'</p><h3 class="vname">'+esc(sb.name)+'</h3>'+
      (sb.definition?'<p class="vdef">'+esc(sb.definition)+'</p>':'')+'<p class="vtext">'+esc(sb.text)+'</p>'+
      '<div class="vsubs"><strong>Arch Virtue</strong><button type="button" data-go="-1">'+esc(g.name)+'</button>'+
      g.subs.map(function(o,si){return si===sel.s?'':'<button type="button" data-go="'+si+'">'+esc(o.name)+'</button>';}).join("")+'</div>';
  }
  html+='<p class="vfull"><a href="#'+ref+'" data-full="'+ref+'">Read the full teaching below</a></p>';
  card.innerHTML=html; card.classList.remove("fade-swap"); void card.offsetWidth; card.classList.add("fade-swap"); paint();
}
function choose(gi,si){sel={g:gi,s:si};render();}
card.addEventListener("click",function(e){
  var b=e.target.closest("button[data-go]"); if(b){choose(sel.g,+b.dataset.go);return;}
  var a=e.target.closest("a[data-full]"); if(a){
    var t=d.getElementById(a.dataset.full); if(!t)return; e.preventDefault();
    var det=t.tagName==="DETAILS"?t:t.querySelector("details"); if(det)det.open=true;
    t.scrollIntoView({behavior:"smooth",block:"start"}); if(history.replaceState)history.replaceState(null,"","#"+a.dataset.full);
  }
});
function bind(b,gi,si){
  b.addEventListener("click",function(){choose(gi,si);});
  b.addEventListener("focus",function(){hov=gi;paint();});
}
archBtns.forEach(function(b,gi){bind(b,gi,-1);});
pilBtns.forEach(function(row,gi){row.forEach(function(b,si){bind(b,gi,si);});});
function clearHov(){hitG.querySelectorAll(".hit.hov").forEach(function(x){x.classList.remove("hov");});}
function bindHit(h,gi){
  h.addEventListener("click",function(){choose(gi,h.dataset.s===undefined?-1:+h.dataset.s);});
  h.addEventListener("pointerenter",function(){hov=gi;clearHov();h.classList.add("hov");paint();});
}
hitEls.arch.forEach(function(h,gi){bindHit(h,gi);});
hitEls.pil.forEach(function(row,gi){row.forEach(function(h){bindHit(h,gi);});});
hitG.addEventListener("pointerleave",function(){hov=-1;clearHov();paint();});
function focusHit(gi,si){hitG.querySelectorAll(".hit.foc").forEach(function(x){x.classList.remove("foc");});(si<0?hitEls.arch[gi]:hitEls.pil[gi][si]).classList.add("foc");}
archBtns.forEach(function(b,gi){b.addEventListener("focus",function(){if(b.matches(":focus-visible"))focusHit(gi,-1);});});
pilBtns.forEach(function(row,gi){row.forEach(function(b,si){b.addEventListener("focus",function(){if(b.matches(":focus-visible"))focusHit(gi,si);});});});
wheel.addEventListener("focusout",function(e){if(!wheel.contains(e.relatedTarget)){hitG.querySelectorAll(".hit.foc").forEach(function(x){x.classList.remove("foc");});hov=-1;paint();}});
wheel.addEventListener("pointerleave",function(){hov=-1;paint();});
// Keyboard: arrows move around the focused ring.
wheel.addEventListener("keydown",function(e){
  var t=e.target; if(!t.classList||!t.classList.contains("vb"))return;
  var dir=(e.key==="ArrowRight"||e.key==="ArrowDown")?1:(e.key==="ArrowLeft"||e.key==="ArrowUp")?-1:0; if(!dir)return;
  e.preventDefault(); var gi=+t.dataset.g;
  if(t.classList.contains("arch")){archBtns[(gi+dir+nA)%nA].focus();}
  else{var flat=[];pilBtns.forEach(function(r){r.forEach(function(x){flat.push(x);});});var i=flat.indexOf(t);flat[(i+dir+flat.length)%flat.length].focus();}
});
render();
})();
