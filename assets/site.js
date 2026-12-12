(function(){
'use strict';
var PAL=(function(){
  var cs=getComputedStyle(document.documentElement);
  function v(n,d){var s=cs.getPropertyValue(n).trim();return s||d;}
  return{k:v('--k','#000'),w:v('--w','#fff'),g1:v('--g1','#1C1C1C'),g2:v('--g2','#3A3A3A'),g3:v('--g3','#5A5A5A'),g4:v('--g4','#7A7A7A'),g5:v('--g5','#BDBDBD'),g6:v('--g6','#EDEDED'),
    wineD:v('--wine-d','#2B0B16'),wine:v('--wine','#5E1229'),crimson:v('--crimson','#9E1F3C'),scarlet:v('--scarlet','#D23C3C'),ochre:v('--ochre','#F0A535'),
    amt:v('--amt','#EDEDED,#BDBDBD,#7A7A7A,#5E1229,#2B0B16').split(',').map(function(s){return s.trim();}),
    edge:v('--c-edge','rgba(0,0,0,.28)'),flag:v('--flag','#9E1F3C'),flagText:v('--flag-text','#9E1F3C'),node:v('--node','#9E1F3C'),nodeEnd:parseFloat(v('--node-end','.5'))};
})();
var CR=PAL.crimson;
var MONO="'Geist Mono',ui-monospace,monospace";
var FS=13;
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function seg(p,a,b){return clamp((p-a)/(b-a),0,1);}
function ease(t){return 1-Math.pow(1-t,3);}
function hex(h){h=h.replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];}
function shade(h,f,a){var c=hex(h).map(function(v){return Math.round(clamp(v*f,0,255));});return a==null?'rgb('+c+')':'rgba('+c+','+a+')';}
function amtAt(t){var A=PAL.amt;return A[Math.round(clamp(t,0,1)*(A.length-1))];}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function txt(x,y,s,o){o=o||{};return '<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-family="'+MONO.replace(/'/g,'')+'" font-size="'+FS+'" fill="'+(o.fill||PAL.g3)+'"'+(o.anchor?' text-anchor="'+o.anchor+'"':'')+(o.weight?' font-weight="'+o.weight+'"':'')+(o.halo?' stroke="'+PAL.w+'" stroke-width="4" paint-order="stroke"':'')+'>'+esc(s)+'</text>';}
function Iso(ctx,ox,oy,s,hz,pr){this.c=ctx;this.ox=ox;this.oy=oy;this.s=s;this.hz=hz;this.pr=pr||[1,.5,1,.5];}
Iso.prototype.P=function(i,j,k){var q=this.pr;return[this.ox+(i*q[0]-j*q[2])*this.s,this.oy+(i*q[1]+j*q[3])*this.s-k*this.hz];};
Iso.prototype.poly=function(pts,fill,stroke,lw){var c=this.c;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(var n=1;n<pts.length;n++)c.lineTo(pts[n][0],pts[n][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke();}};
Iso.prototype.block=function(i,j,k,col,o){
  o=o||{};var g=o.gap==null?0.12:o.gap,i0=i+g,i1=i+1-g,j0=j+g,j1=j+1-g,P=this.P.bind(this);
  var top=[P(i0,j0,k+1),P(i1,j0,k+1),P(i1,j1,k+1),P(i0,j1,k+1)];
  var left=[P(i0,j1,k),P(i1,j1,k),P(i1,j1,k+1),P(i0,j1,k+1)];
  var right=[P(i1,j0,k),P(i1,j1,k),P(i1,j1,k+1),P(i1,j0,k+1)];
  var a=o.alpha, st=o.stroke||null, lw=o.lw||1;
  this.poly(left,shade(col,.74,a),st,lw);this.poly(right,shade(col,.56,a),st,lw);this.poly(top,shade(col,1.0,a),st,lw);
};
function setupCanvas(cv,w,h){var d=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.height=h+'px';var c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);return c;}
function ctext(c,s,x,y,col,align){c.font=FS+'px '+MONO;c.fillStyle=col;c.textAlign=align||'left';c.textBaseline='middle';c.fillText(s,x,y);}
var FAN=(function(){
  var r=rng(7),jit=rng(70),act=[],cash=300;
  for(var w=0;w<16;w++){cash+= (r()-.55)*14;var v=cash+(jit()-.5)*10;act.push(v);}
  var exp=[262,251,244,236,229,226,238,247,252,256,259,262,266],spread=[10,18,26,32,38,42,46,50,53,56,58,60,62];
  var hi=exp.map(function(v,n){return v+spread[n];}),lo=exp.map(function(v,n){return v-spread[n];});
  return{act:act,exp:exp,hi:hi,lo:lo};
})();
var BINS=(function(){
  var r=rng(31),out=[],rows=[0,1,3,4,6,7];
  for(var i=0;i<12;i++)rows.forEach(function(j){
    var d=20+r()*120;
    if(j<=1&&i>=6&&i<=10&&r()>.45)d=190+r()*110;
    out.push({i:i,j:j,d:d});
  });return out;})();
function binCol(d){var A=PAL.amt,n=A.length;return d>=180?A[n-1]:A[Math.min(n-2,Math.floor(d/180*(n-1)))];}
function drawWarehouse(cv,W,p,o){
  o=o||{};var hzr=0.8,minY=0,M=32;
  BINS.forEach(function(b){minY=Math.min(minY,(b.i+b.j)*0.5-Math.max(1,Math.round(b.d/30))*hzr);});
  var spanY=10-minY,s=(W-24)/20;
  if(o.maxH)s=Math.min(s,(o.maxH-2*M)/spanY);
  var hz=s*hzr,H=Math.round(spanY*s+2*M);
  var c=setupCanvas(cv,W,H),iso=new Iso(c,W/2-2*s,M-minY*s,s,hz);
  c.strokeStyle=PAL.g5;c.lineWidth=1;
  [0,1,3,4,6,7].forEach(function(j){var a=iso.P(0,j,0),b=iso.P(12,j,0),a2=iso.P(0,j+1,0),b2=iso.P(12,j+1,0);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(b2[0],b2[1]);c.lineTo(a2[0],a2[1]);c.closePath();c.stroke();});
  var list=BINS.slice().sort(function(A,B){return(A.i+A.j)-(B.i+B.j)||A.i-B.i;});
  list.forEach(function(b){
    var h=Math.max(1,Math.round(b.d/30)),delay=((b.i+b.j)/19)*0.7,t=ease(seg(p,delay,delay+0.3)),show=Math.round(h*t);
    var idle=b.d>=180,col=binCol(b.d);
    for(var k=0;k<show;k++)iso.block(b.i,b.j,k,col,idle?{stroke:PAL.flag,lw:1.25,gap:0.1}:{stroke:PAL.edge,lw:0.5,gap:0.1});
  });
  var d=iso.P(12,8,0);ctext(c,'Dock',d[0],d[1]+13,PAL.g3,'center');
  var ly=H-12;ctext(c,'1 block = 30 days',10,ly,PAL.g3,'left');
  c.font=FS+'px '+MONO;var tw=c.measureText('180+ days').width,sx=W-10-tw-8-10;
  c.fillStyle=binCol(200);c.fillRect(sx,ly-5,10,10);c.strokeStyle=PAL.flag;c.lineWidth=2;c.strokeRect(sx,ly-5,10,10);
  ctext(c,'180+ days',W-10,ly,PAL.flagText,'right');
}
var JOBS=(function(){var r=rng(12),o=[];for(var n=0;n<60;n++){var plaster=n%4===0&&n<56,e=40+r()*340,a=plaster?e*(1.26+r()*.18):e*(0.9+r()*.18);o.push({e:e,a:a,pl:plaster});}return o;})();
function drawScatter(el,W,p,o){
  o=o||{};
  var H=o.maxH?Math.round(Math.min(W*0.95,o.maxH)):Math.round(clamp(W*0.72,250,400)),m={l:46,r:16,t:16,b:40},iw=W-m.l-m.r,ih=H-m.t-m.b,mx=560;
  function X(v){return m.l+v/mx*iw;}function Y(v){return m.t+ih-v/mx*ih;}
  var s='';
  [0,200,400].forEach(function(v){s+='<line x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="'+PAL.g6+'"/>'+txt(m.l-8,Y(v)+4,v,{anchor:'end'});});
  [200,400].forEach(function(v){s+=txt(X(v),H-m.b+18,v,{anchor:'middle'});});
  s+='<line x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="'+PAL.k+'"/>';
  s+=txt(W-m.r,H-6,'Estimated hours',{anchor:'end'})+txt(m.l,m.t-2+0,'Actual hours',{});s+='<line x1="'+(W-m.r-170)+'" x2="'+(W-m.r-146)+'" y1="'+(Y(0)-14)+'" y2="'+(Y(0)-14)+'" stroke="'+PAL.g3+'" stroke-dasharray="3 4"/>'+txt(W-m.r,Y(0)-10,'Actual = estimate',{anchor:'end'});
  s+='<line x1="'+X(0)+'" y1="'+Y(0)+'" x2="'+X(520)+'" y2="'+Y(520)+'" stroke="'+PAL.g3+'" stroke-dasharray="3 4"/>';
  var ord=JOBS.slice().sort(function(a,b){return a.e-b.e;}),dp=seg(p,0,0.6),n=Math.round(ord.length*dp);
  for(var q=0;q<n;q++){var j=ord[q],sz=6;s+='<rect x="'+(X(j.e)-sz/2).toFixed(1)+'" y="'+(Y(j.a)-sz/2).toFixed(1)+'" width="'+sz+'" height="'+sz+'" fill="'+(j.pl?CR:PAL.g4)+'"/>';}
  if(dp>=1)s+=txt(X(400),Y(336),'Other work',{});
  var se=0,sa=0;JOBS.forEach(function(j){if(j.pl){se+=j.e*j.e;sa+=j.a*j.e;}});var sl=sa/se;
  var fp=ease(seg(p,0.6,1));
  if(fp>0){var x1=40+(380-40)*fp;s+='<line x1="'+X(40)+'" y1="'+Y(40*sl)+'" x2="'+X(x1).toFixed(1)+'" y2="'+Y(x1*sl).toFixed(1)+'" stroke="'+CR+'" stroke-width="2"/>';
    if(fp>.95){s+=txt(m.l+8,m.t+26,'Plaster repair, +'+Math.round((sl-1)*100)+'%',{fill:CR});}}
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true" focusable="false">'+s+'</svg>';
}
var ROUTES=(function(){var r=rng(5),o=[],cost=[41,88,46,39,44,93,52,47],expd=[44,45,47,41,46,46,50,45];
  for(var n=0;n<8;n++){var ang=(-160+n*40+ (r()-.5)*10)*Math.PI/180,pts=[[0,0]],x=0,y=0,len=0.32+r()*0.12;
    for(var st=0;st<5;st++){var dx=Math.cos(ang)*len/5*(1+r()*.4),dy=Math.sin(ang)*len/5*(1+r()*.4);if(st%2){x+=dx;}else{y+=dy;}pts.push([x,y]);}
    pts.push([x+Math.cos(ang)*.04,y+Math.sin(ang)*.04]);o.push({id:'R'+(n+1),c:cost[n],x:expd[n],pts:pts});}
  return o;})();
function drawRoutes(el,W,p,o){
  o=o||{};
  var bars=!o.home,side=bars&&W>=520,mapW=side?W*0.58:W;
  var H=o.home?Math.round(Math.min(W*0.9,o.maxH||1e9)):side?Math.round(clamp(W*0.5,260,360)):Math.round(W*0.78)+8*26+24;
  var mapH=(o.home||side)?H:Math.round(W*0.78), cx=mapW*0.5, cy=mapH*0.52, sc=Math.min(mapW,mapH)*1.05;
  var s='';
  for(var gx=12;gx<mapW;gx+=24)s+='<line x1="'+gx+'" x2="'+gx+'" y1="0" y2="'+mapH+'" stroke="'+PAL.g6+'"/>';
  for(var gy=12;gy<mapH;gy+=24)s+='<line y1="'+gy+'" y2="'+gy+'" x1="0" x2="'+mapW+'" stroke="'+PAL.g6+'"/>';
  var rp=seg(p,0,0.65);
  ROUTES.forEach(function(r){var hot=r.c>80,d='M',pts=r.pts.map(function(q){return[cx+q[0]*sc,cy+q[1]*sc];});
    d+=pts.map(function(q){return q[0].toFixed(1)+' '+q[1].toFixed(1);}).join(' L');
    s+='<path d="'+d+'" pathLength="1" fill="none" stroke="'+(hot?CR:PAL.g4)+'" stroke-width="'+(hot?2.5:1.5)+'" stroke-dasharray="1 1" stroke-dashoffset="'+(1-ease(rp)).toFixed(3)+'"/>';
    if(rp>=1)pts.slice(1).forEach(function(q){s+='<rect x="'+(q[0]-2.5).toFixed(1)+'" y="'+(q[1]-2.5).toFixed(1)+'" width="5" height="5" fill="'+(hot?CR:PAL.g1)+'"/>';});
    var e=pts[pts.length-1],anc=e[0]<cx?'end':'start';s+=txt(e[0]+(anc==='end'?-8:8),e[1]+4,r.id,{fill:hot&&rp>=1?CR:PAL.g3,anchor:anc});
  });
  s+='<rect x="'+(cx-6)+'" y="'+(cy-6)+'" width="12" height="12" fill="'+PAL.k+'"/><rect x="'+(cx-60)+'" y="'+(cy-8)+'" width="48" height="16" fill="'+PAL.w+'"/>'+txt(cx-14,cy+4,'Depot',{anchor:'end',fill:PAL.k});
  if(bars){var bx=side?mapW+24:0,by=side?28:mapH+24,bw=(side?W-mapW-24:W)-84,bp=ease(seg(p,0.6,1));
    s+=txt(bx,by-12,'Cost per stop',{});
    var lgx=bx+30+bw+50;s+='<rect x="'+(lgx-76)+'" y="'+(by-22)+'" width="2" height="12" fill="'+PAL.k+'"/>'+txt(lgx,by-12,'Expected',{anchor:'end'});
    ROUTES.forEach(function(r,n){var y=by+n*26+6,hot=r.c>80,w=bw*(r.c/100)*bp,xe=bx+30+bw*(r.x/100);
      s+=txt(bx,y+10,r.id,{fill:hot?CR:PAL.g3});
      s+='<rect x="'+(bx+30)+'" y="'+y+'" width="'+w.toFixed(1)+'" height="12" fill="'+(hot?CR:PAL.g4)+'"/>';
      if(bp>.5)s+='<rect x="'+(xe-1).toFixed(1)+'" y="'+(y-3)+'" width="2" height="18" fill="'+PAL.k+'"/>';
      if(bp>.95)s+=txt(bx+30+Math.max(w,bw*(r.x/100))+6,y+10,'$'+r.c,{fill:hot?CR:PAL.g3});});}
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true" focusable="false">'+s+'</svg>';
}
var MARGIN={ch:['Web store','Wholesale','Market A','Market B'],chS:['Web','Whsl','Mkt A','Mkt B'],
  rows:[['Tote',38,22,14,-9],['Backpack',41,25,18,12],['Wallet',35,20,11,6],['Scarf',33,19,12,8],['Belt',30,17,9,4],['Cap',27,15,7,3]]};
function drawMargin(el,W,p,o){
  o=o||{};
  var nar=W<440,lab=nar?64:84,top=40,rowH=o.home?Math.max(30,Math.min(44,((o.maxH||300)-top-30)/6)):40,H=Math.round(top+rowH*6+(nar?46:28));
  var cw=(W-lab)/4,lo=-15,hi=45,pad=6,bw=cw-pad*2;
  function X(c,v){return lab+c*cw+pad+(v-lo)/(hi-lo)*bw;}
  var s='',bp=ease(seg(p,0,0.8));
  MARGIN.ch.forEach(function(name,c){var x0=X(c,0);
    s+=txt(x0,16,nar?MARGIN.chS[c]:name,{fill:PAL.k});
    s+='<line x1="'+x0.toFixed(1)+'" x2="'+x0.toFixed(1)+'" y1="'+(top-10)+'" y2="'+(top+rowH*6-6)+'" stroke="'+PAL.g5+'"/>';});
  MARGIN.rows.forEach(function(r,n){var y=top+n*rowH,cy=y+rowH/2-6;
    s+=txt(0,cy+10,r[0],{fill:n===0?PAL.k:PAL.g3});
    if(n)s+='<line x1="0" x2="'+W+'" y1="'+(y-1)+'" y2="'+(y-1)+'" stroke="'+PAL.g6+'"/>';
    for(var c=0;c<4;c++){var v=r[c+1]*bp,x0=X(c,0),x1=X(c,v),neg=r[c+1]<0;
      s+='<rect x="'+Math.min(x0,x1).toFixed(1)+'" y="'+cy+'" width="'+Math.abs(x1-x0).toFixed(1)+'" height="12" fill="'+(neg?CR:PAL.g4)+'"/>';
      if(bp>.95&&(neg||!nar))s+=txt(neg?Math.min(x0,x1)-4:x1+4,cy+10,(neg?'\u2212'+(-r[c+1]):r[c+1])+'%',{fill:neg?CR:PAL.g3,anchor:neg?'end':'start'});}
  });
  if(nar)s+=txt(0,H-22,'Margin after fees, returns,',{})+txt(0,H-4,'ads and landed cost',{});else s+=txt(0,H-4,'Margin after fees, returns, ads and landed cost',{});
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true" focusable="false">'+s+'</svg>';
}
function drawTrace(el,W,p){
  var src=['Point of sale','Supplier invoices','Weekly counts'],items=['Salmon','Chicken','Greens','Dairy','Olive oil','Flour'],kit=['Kitchen A','Kitchen B','Kitchen C','Kitchen D'];
  var hotS=[1],hotI=[0,4],hotK=[2];
  var nar=W<460;if(nar)kit=['A','B','C','D'];var lw=nar?150:156, H=Math.round(clamp(W*0.62,300,380)),t=44,b=H-18;
  var xs=lw+6,xk=W-(nar?30:84),xi=(xs+xk)/2;
  function ys(n,N){return t+(b-t)*(N===1?.5:n/(N-1));}
  var S=src.map(function(_,n){return ys(n+1,5);}),I=items.map(function(_,n){return ys(n,6);}),K=kit.map(function(_,n){return ys(n+0.75,5.5);});
  function curve(x1,y1,x2,y2){var mx=(x1+x2)/2;return 'M'+x1+' '+y1.toFixed(1)+' C'+mx+' '+y1.toFixed(1)+' '+mx+' '+y2.toFixed(1)+' '+x2+' '+y2.toFixed(1);}
  var s='',gp=ease(seg(p,0,0.3));
  s+='<g opacity="'+gp.toFixed(2)+'">';
  S.forEach(function(y){I.forEach(function(y2){s+='<path d="'+curve(xs,y,xi,y2)+'" fill="none" stroke="'+PAL.g6+'"/>';});});
  I.forEach(function(y){K.forEach(function(y2){s+='<path d="'+curve(xi,y,xk,y2)+'" fill="none" stroke="'+PAL.g6+'"/>';});});
  s+='</g>';
  var tp1=ease(seg(p,0.3,0.65)),tp2=ease(seg(p,0.65,1));
  hotI.forEach(function(n){s+='<path d="'+curve(xk,K[2],xi,I[n])+'" pathLength="1" fill="none" stroke="'+CR+'" stroke-width="2" stroke-dasharray="1 1" stroke-dashoffset="'+(1-tp1).toFixed(3)+'"/>';
    s+='<path d="'+curve(xi,I[n],xs,S[1])+'" pathLength="1" fill="none" stroke="'+CR+'" stroke-width="2" stroke-dasharray="1 1" stroke-dashoffset="'+(1-tp2).toFixed(3)+'"/>';});
  function node(x,y,hot,lit){return '<rect x="'+(x-4)+'" y="'+(y-4).toFixed(1)+'" width="8" height="8" fill="'+(hot&&lit?CR:PAL.k)+'"/>';}
  S.forEach(function(y,n){var h=hotS.indexOf(n)>-1;s+=node(xs,y,h,tp2>=1)+txt(xs-12,y+4,src[n],{anchor:'end',fill:h&&tp2>=1?CR:PAL.k});});
  I.forEach(function(y,n){var h=hotI.indexOf(n)>-1;s+=node(xi,y,h,tp1>=1)+txt(xi,y-10,items[n],{anchor:'middle',fill:h&&tp1>=1?CR:PAL.g3,halo:1});});
  K.forEach(function(y,n){var h=hotK.indexOf(n)>-1;s+=node(xk,y,h,true)+txt(xk+12,y+4,kit[n],{fill:h?CR:PAL.k});});
  s+=txt(xs-12,14,'Sources',{anchor:'end'})+txt(xi,14,'Items',{anchor:'middle'})+(nar?txt(W-4,14,'Kitchens',{anchor:'end'}):txt(xk+12,14,'Kitchens',{}));
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true" focusable="false">'+s+'</svg>';
}
function drawBand(el,W,p){
  var H=Math.round(clamp(W*0.6,250,360)),m={l:52,r:W<460?76:92,t:18,b:36},iw=W-m.l-m.r,ih=H-m.t-m.b,lo=100,hi=360;
  function X(w){return m.l+w/28*iw;}function Y(v){return m.t+ih-(v-lo)/(hi-lo)*ih;}
  var s='';
  [200,300].forEach(function(v){s+='<line x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="'+PAL.g6+'"/>';});
  [100,200,300].forEach(function(v){s+=txt(m.l-8,Y(v)+4,'$'+v+'k',{anchor:'end'});});
  s+='<line x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+Y(lo)+'" y2="'+Y(lo)+'" stroke="'+PAL.k+'"/>';
  s+='<line x1="'+X(15)+'" x2="'+X(15)+'" y1="'+m.t+'" y2="'+Y(lo)+'" stroke="'+PAL.k+'" stroke-dasharray="2 3"/>'+txt(X(15),H-12,'Now',{anchor:'middle',fill:PAL.k});
  s+=txt(X(0),H-12,'16 wk ago',{})+txt(X(28),H-12,'+13 wk',{anchor:'end'});
  s+='<line x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+Y(200)+'" y2="'+Y(200)+'" stroke="'+CR+'" stroke-dasharray="4 3"/>'+txt(m.l+6,Y(200)-8,'Cash floor',{fill:CR});
  var ap=ease(seg(p,0,0.5)),n=Math.max(1,Math.round(16*ap)),d='';
  for(var w=0;w<n;w++)d+=(w?'L':'M')+X(w).toFixed(1)+' '+Y(FAN.act[w]).toFixed(1)+' ';
  s+='<path d="'+d+'" fill="none" stroke="'+PAL.k+'" stroke-width="1.5"/>';
  var bp=ease(seg(p,0.5,1));
  if(bp>0){var last=FAN.act[15],top='',bot='',mid='';
    var hiS=[last].concat(FAN.hi),loS=[last].concat(FAN.lo),exS=[last].concat(FAN.exp);
    var N=Math.max(1,Math.round(13*bp));
    for(var q=0;q<=N;q++){top+=(q?'L':'M')+X(15+q).toFixed(1)+' '+Y(hiS[q]).toFixed(1)+' ';mid+=(q?'L':'M')+X(15+q).toFixed(1)+' '+Y(exS[q]).toFixed(1)+' ';}
    for(var q2=N;q2>=0;q2--)bot+='L'+X(15+q2).toFixed(1)+' '+Y(loS[q2]).toFixed(1)+' ';
    s+='<path d="'+top+bot+'Z" fill="'+PAL.g6+'" stroke="'+PAL.g5+'" stroke-width="1"/>';
    s+='<path d="'+mid+'" fill="none" stroke="'+PAL.g1+'" stroke-width="1.5"/>';
    if(N>=13){var li=FAN.lo.indexOf(Math.min.apply(null,FAN.lo)),lx=X(16+li),ly=Y(FAN.lo[li]);
      s+='<rect x="'+(lx-5)+'" y="'+(ly-5)+'" width="10" height="10" fill="'+CR+'"/>'+txt(lx,ly+22,'Week '+(li+1)+', $'+Math.round(FAN.lo[li])+'k',{fill:CR,anchor:'middle',halo:1});
      s+=txt(X(28)+6,Y(FAN.hi[12])+4,'High',{})+txt(X(28)+6,Y(FAN.exp[12])+4,'Expected',{})+txt(X(28)+6,Y(FAN.lo[12])+4,'Low',{});}
  }
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true" focusable="false">'+s+'</svg>';
}
var HEAT=(function(){var r=rng(44),o=[];for(var b=0;b<12;b++){var row=[];for(var m=0;m<12;m++){var winter=(m<=2||m>=10),v=0.15+r()*0.3+(winter?0.12:0);if(b===3||b===8)v=winter?0.82+r()*0.18:0.35+r()*0.2;row.push(clamp(v,0,1));}o.push(row);}return o;})();
function drawHeat(el,W,p){
  var lab=40,top=24,cell=Math.floor(Math.min(30,(W-lab-8)/12)),gw=cell*12,gb=top+cell*12;
  var A=PAL.amt,KS=14,side=W-(lab+gw)-24>=170,H=side?gb+8:gb+44;
  var mo='JFMAMJJASOND',s='';
  for(var m=0;m<12;m++)s+=txt(lab+m*cell+cell/2,14,mo[m],{anchor:'middle'});
  var cols=Math.round(12*seg(p,0,0.75)),op=seg(p,0.75,1);
  for(var b=0;b<12;b++){var hot=b===3||b===8;s+=txt(lab-8,top+b*cell+cell/2+4,'B'+(b+1),{anchor:'end',fill:hot&&op>0?PAL.flagText:PAL.g3});
    for(var m2=0;m2<cols;m2++){var col=amtAt((HEAT[b][m2]-0.15)/0.85); s+='<rect x="'+(lab+m2*cell+1)+'" y="'+(top+b*cell+1)+'" width="'+(cell-2)+'" height="'+(cell-2)+'" fill="'+col+'"/>';}}
  if(op>0)[3,8].forEach(function(b){s+='<rect x="'+(lab-0.5)+'" y="'+(top+b*cell-0.5)+'" width="'+(gw+1)+'" height="'+(cell+1)+'" fill="none" stroke="'+PAL.flag+'" stroke-width="2" opacity="'+op+'"/>';});
  function sw(x,y,c,i){return '<rect x="'+x+'" y="'+y+'" width="'+KS+'" height="'+KS+'" fill="'+c+'"'+(i===0?' stroke="'+PAL.g5+'"':'')+'/>';}
  if(side){var kx=lab+gw+24,ky=top+22;s+=txt(kx,top+8,'Higher cost per unit',{});
    for(var i=A.length-1,r=0;i>=0;i--,r++)s+=sw(kx,ky+r*(KS+2),A[i],i);
    s+=txt(kx,ky+A.length*(KS+2)+14,'Lower',{});}
  else{var y0=gb+18,x0=lab;s+=txt(x0,y0+11,'Lower',{});x0+=50;
    for(var i2=0;i2<A.length;i2++)s+=sw(x0+i2*(KS+2),y0,A[i2],i2);
    s+=txt(x0+A.length*(KS+2)+8,y0+11,'Higher cost per unit',{});}
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true" focusable="false">'+s+'</svg>';
}
var NRAMP=[PAL.wineD,PAL.wine,PAL.crimson,PAL.scarlet,PAL.ochre,PAL.w];
var NEUT={n1:PAL.g1,n2:PAL.g2,n3:PAL.g4,n4:PAL.g5,n5:PAL.g6};
function rgbOf(h){return h.charAt(0)==='#'?hex(h):h.replace(/[^\d,]/g,'').split(',').map(Number);}
function mix(a,b,t){var A=rgbOf(a),B=rgbOf(b);return 'rgb('+A.map(function(v,n){return Math.round(v+(B[n]-v)*clamp(t,0,1));})+')';}
function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t);}
var NET=(function(){
  var r=rng(36),C=15,x0=34,xh=510,yc=230;
  var counts=[22,22,21,20,19,18,17,16,14,12,10,8,6,3,1];
  var nodes=[],cols=[];
  for(var i=0;i<C;i++){
    var u=i/(C-1),n=counts[i],sp=28-15*u,x=x0+(xh-x0)*u,col=[];
    for(var j=0;j<n;j++){col.push(nodes.length);nodes.push({i:i,j:j,u:u,lx:x,ly:yc+(j-(n-1)/2)*sp,o:smooth((u-0.3)/0.4)});}
    cols.push(col);
  }
  var groups={};
  nodes.forEach(function(nd,id){var n=counts[nd.i],gi=Math.floor(nd.i/3),nb=gi===1?4:3,b=Math.floor(nd.j/Math.ceil(n/nb)),key=gi+'_'+b;(groups[key]=groups[key]||[]).push(id);nd.g=key;});
  Object.keys(groups).forEach(function(key){
    var g=groups[key],mx=0,my=0;g.forEach(function(id){mx+=nodes[id].lx;my+=nodes[id].ly;});mx/=g.length;my/=g.length;
    var cx=clamp(mx+(r()-.5)*44,44,520),cy=clamp(my+(r()-.5)*76,48,412),rad=33+r()*12,placed=[];
    g.forEach(function(id){var nd=nodes[id],best=null;
      for(var t=0;t<30;t++){var a=r()*Math.PI*2,d=rad*Math.sqrt(r()),x=cx+Math.cos(a)*d*1.25,y=cy+Math.sin(a)*d,ok=placed.every(function(q){return Math.abs(q[0]-x)>11||Math.abs(q[1]-y)>11;});best=[x,y];if(ok)break;}
      placed.push(best);nd.sx=best[0];nd.sy=best[1];nd.cx=cx;nd.cy=cy;});
  });
  nodes.forEach(function(nd){var sx=nd.sx+(nd.cx-nd.sx)*0.15;nd.fx=sx+(nd.lx-sx)*nd.o;var sy=nd.sy+(nd.cy-nd.sy)*0.15;nd.fy=sy+(nd.ly-sy)*nd.o;nd.a=r()*0.12;});
  var intra=[],seen={};
  Object.keys(groups).forEach(function(key){var g=groups[key];
    g.forEach(function(id){var nd=nodes[id],ds=g.filter(function(q){return q!==id;}).map(function(q){var m=nodes[q];return[q,Math.hypot(m.sx-nd.sx,m.sy-nd.sy)];}).sort(function(A,B){return A[1]-B[1];});
      ds.slice(0,r()<.5?2:1).forEach(function(d){var k2=Math.min(id,d[0])+'-'+Math.max(id,d[0]);if(!seen[k2]){seen[k2]=1;intra.push({a:id,b:d[0],t:0.12+r()*0.12});}});});
  });
  var tree=[];
  var bridge={};
  nodes.forEach(function(nd,id){if(nd.i===C-1)return;var n=counts[nd.i],m=counts[nd.i+1],pj=n===1?0:Math.round(nd.j*(m-1)/(n-1));nd.par=cols[nd.i+1][pj];
    var pa=nodes[nd.par],L={a:id,b:nd.par,t:0.30+nd.u*0.16,d:Math.hypot(pa.sx-nd.sx,pa.sy-nd.sy)};
    if(Math.max(nd.o,pa.o)<0.35&&pa.g!==nd.g){var bk=nd.g+'|'+pa.g;if(!bridge[bk]||bridge[bk].d>L.d)bridge[bk]=L;L.hide=1;}
    tree.push(L);});
  Object.keys(bridge).forEach(function(bk){bridge[bk].hide=0;});
  function chain(id){var o=[id];while(nodes[o[o.length-1]].par!=null)o.push(nodes[o[o.length-1]].par);return o;}
  var path=null,best=1e9;
  cols[0].concat(cols[1]).forEach(function(id){var ch=chain(id),cost=0;
    for(var q=1;q<ch.length;q++){var A=nodes[ch[q-1]],B=nodes[ch[q]],dx=B.fx-A.fx,dy=B.fy-A.fy;cost+=Math.max(0,-dx)*4+Math.abs(dy)*1.2+(dx<8?30:0);}
    cost+=Math.abs(nodes[id].fy-yc)*0.6;
    if(cost<best){best=cost;path=ch;}});
  var onPath={};path.forEach(function(id){onPath[id]=1;});
  return{nodes:nodes,intra:intra,tree:tree,path:path,onPath:onPath,hub:cols[C-1][0]};
})();
var THIN={2:{},3:{}};NET.nodes.forEach(function(nd,id){if(nd.o<0.5&&!NET.onPath[id]){if(id%2)THIN[2][id]=1;if(id%3)THIN[3][id]=1;}});
NET.fix=(function(){
  var N=NET.nodes,out={};
  [0,2,3].forEach(function(lv){
    var skip=lv?THIN[lv]:{},par=N.map(function(_,i){return i;}),add=[];
    function fd(x){while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;}
    function un(a,b){par[fd(a)]=fd(b);}
    NET.intra.forEach(function(L){if(!skip[L.a]&&!skip[L.b]&&1-Math.max(N[L.a].o,N[L.b].o)>=0.3)un(L.a,L.b);});
    NET.tree.forEach(function(L){if(!L.hide&&!skip[L.a]&&!skip[L.b])un(L.a,L.b);});
    for(;;){var root=fd(NET.hub),best=null,bd=1e9;
      N.forEach(function(a,i){if(skip[i]||fd(i)===root)return;
        N.forEach(function(b,j){if(skip[j]||b.o>=0.5||fd(j)!==root)return;var d=Math.hypot(b.fx-a.fx,b.fy-a.fy)*(a.g===b.g?1:1.6);if(d<bd){bd=d;best=[i,j];}});});
      if(!best)break;add.push({a:best[0],b:best[1],t:0.12+0.012*((best[0]+best[1])%10)});un(best[0],best[1]);}
    out[lv]=add;});
  return out;})();
var CALM={sq:PAL.g3,ln:mix(PAL.k,PAL.g2,0.85),tree:PAL.wine,node:mix(PAL.k,PAL.node,0.8),path:0.85,tick:PAL.g4};
function calmColor(u){return u<0.3?CALM.sq:mix(CALM.sq,CALM.node,(u-0.3)/0.2);}
var ord9b=[4,1,5,7,3,0,2,8,6];
function line2(c,a,b,t,col,lw){if(t<=0)return;c.strokeStyle=col;c.lineWidth=lw||1;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);c.stroke();}
function sq(c,x,y,s,col){c.fillStyle=col;c.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);}
var HL={key:null,any:0,hi:{systems:0,software:0,models:0,controls:0},fading:false,sw:null,swG:null};
var HL_DIM=0.35,HL_SQ=PAL.g5,HL_LN=PAL.g4;
function hla(al,h){return al*(1-(1-HL_DIM)*HL.any*(1-h));}
function hlEl(al,col,cw,wS,cS,wM,cM,wR){
  var a=HL.hi.systems*cw*wS,b=HL.hi.models*cw*wM,r=HL.hi.controls*cw*(wR||0);
  if(a>0)col=mix(col,cS,a);if(b>0)col=mix(col,cM,b);if(r>0)col=mix(col,PAL.w,r);
  return[hla(al,Math.min(1,a+b+r)),col];}
function hlRoute(c,P,path,hR){if(hR<=0)return;c.globalAlpha=0.55*hR;for(var q=0;q<path.length-1;q++)line2(c,P[path[q]],P[path[q+1]],1,NRAMP[5],1);}
function hlGaps(pts,sz){
  if(pts.length<8)return[];
  var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,i;for(i=0;i<pts.length;i++){x0=Math.min(x0,pts[i][0]);x1=Math.max(x1,pts[i][0]);y0=Math.min(y0,pts[i][1]);y1=Math.max(y1,pts[i][1]);}
  var st=Math.max(6,sz*1.5),R2=Math.pow(10*sz,2),cand=[];
  function pick(lo,hi,nbMin){cand=[];
    for(var x=x0+st;x<=x1-st;x+=st)for(var y=y0+st;y<=y1-st;y+=st){var dm=1e18,nb=0,qd=0;
      for(i=0;i<pts.length;i++){var dx=pts[i][0]-x,dy=pts[i][1]-y,d=dx*dx+dy*dy;if(d<dm)dm=d;if(d<R2){nb++;qd|=Math.abs(dx)>Math.abs(dy)?(dx>0?1:2):(dy>0?4:8);}}
      dm=Math.sqrt(dm);if(dm>=lo*sz&&dm<=hi*sz&&nb>=nbMin&&qd===15)cand.push([x,y,dm]);}
    cand.sort(function(A,B){return B[2]-A[2];});
    var out=[];cand.forEach(function(q){if(out.length<8&&out.every(function(s){return Math.hypot(s[0]-q[0],s[1]-q[1])>=8*sz;}))out.push(q);});return out;}
  var out=pick(2.4,7,5);if(out.length<6)out=pick(2.2,10,2);
  return out.sort(function(A,B){return A[0]-B[0];});}
function netPts(G){var TH=G.thin?THIN[G.thin]:null,o=[];NET.nodes.forEach(function(nd,id){if(!(TH&&TH[id]))o.push([G.ox+nd.fx*G.kx,G.oy+nd.fy*G.k]);});return o;}
function hlSoftware(c,F,G){var hW=HL.hi.software;
  if(hW<=0){HL.sw=null;return;}
  if(!HL.sw||HL.swG!==F){HL.sw=hlGaps(netPts(G),F.sz);HL.swG=F;}
  var n=HL.sw.length,s=F.sz+5,ins=Math.max(2,F.sz-2);c.strokeStyle=PAL.g5;c.lineWidth=1;
  HL.sw.forEach(function(q,i){var a=smooth(seg(hW,i*0.35/n,i*0.35/n+0.65));if(a<=0)return;c.globalAlpha=a;
    var x=Math.round(q[0]-s/2),y=Math.round(q[1]-s/2);c.strokeRect(x+0.5,y+0.5,s-1,s-1);sq(c,q[0],q[1],ins,PAL.g4);});
  c.globalAlpha=1;}
function netScene(c,G,p,o){
  var k=G.k,sz=G.sz,N=NET.nodes,cam=o.cam||0,A=o.alpha==null?1:o.alpha,PA=o.pathAlpha==null?A:o.pathAlpha,TH=G.thin?THIN[G.thin]:null;
  var cw=o.cw||0,on=HL.any>0,hR=on?HL.hi.controls*cw:0,E;
  if(hR>0)PA+=(1-PA)*hR;
  function X(wx){return G.ox+(wx-cam)*G.kx;}function Y(wy){return G.oy+wy*k;}
  var P=N.map(function(nd){var m=ease(seg(p,0.48+nd.u*0.14,0.70+nd.u*0.14));return[X(nd.sx+(nd.fx-nd.sx)*m),Y(nd.sy+(nd.fy-nd.sy)*m),m];});
  var hp=P[NET.hub],hl=seg(p,0.76,0.86);
  NET.intra.concat(NET.fix[G.thin||0]).forEach(function(L){if(TH&&(TH[L.a]||TH[L.b]))return;var a=N[L.a],b=N[L.b],ord=Math.max(a.o,b.o),fade=1-ord*Math.min(P[L.a][2],P[L.b][2]);
    if(fade<0.02)return;var col=CALM.ln,al=fade*A;if(on){E=hlEl(al,col,cw,1,HL_LN,0,PAL.crimson);al=E[0];col=E[1];}
    c.globalAlpha=al;line2(c,P[L.a],P[L.b],ease(seg(p,L.t,L.t+0.07)),col);});
  c.globalAlpha=A;
  NET.tree.forEach(function(L){if(L.hide||(TH&&(TH[L.a]||TH[L.b])))return;var a=N[L.a],m=a.o*P[L.a][2],col=mix(CALM.ln,CALM.tree,m);
    if(on){E=hlEl(A,col,cw,1-m,HL_LN,a.o,PAL.crimson);c.globalAlpha=E[0];col=E[1];}
    line2(c,P[L.a],P[L.b],ease(seg(p,L.t,L.t+0.07)),col);});
  var tp=seg(p,0.84,0.97),path=NET.path,nSeg=path.length-1,lit=tp*nSeg;
  if(hR>0&&lit<nSeg)hlRoute(c,P,path,hR);
  c.globalAlpha=on?hla(PA,hR):PA;for(var q=0;q<nSeg;q++){var f=clamp(lit-q,0,1);if(f>0)line2(c,P[path[q]],P[path[q+1]],f,NRAMP[5],1);}
  N.forEach(function(nd,id){
    var al=o.noFade?1:seg(p,nd.a,nd.a+0.05);if(al<=0||(id===NET.hub&&hl>0)||(TH&&TH[id]))return;
    var col=mix(CALM.sq,calmColor(nd.u),P[id][2]),qi=path.indexOf(id),white=qi>-1&&tp>0&&lit>=qi;
    al*=white?PA:A;col=white?NRAMP[5]:col;
    if(on){E=hlEl(al,col,cw,1-nd.o*P[id][2],HL_SQ,nd.o,PAL.node,qi>-1?1:0);al=E[0];col=E[1];}
    c.globalAlpha=al;sq(c,P[id][0],P[id][1],sz,col);});
  var hd=lit>=nSeg,ord9=ord9b;
  c.globalAlpha=on?hla(hd?PA:A,hR):(hd?PA:A);
  if(hl>0)for(var h9=0;h9<9;h9++){if(hl<h9/9)break;var cell=ord9[h9];sq(c,hp[0]+(cell%3-1)*(sz+1),hp[1]+(Math.floor(cell/3)-1)*(sz+1),sz,hd?NRAMP[5]:NRAMP[3]);}
  var op=ease(seg(p,0.96,1)),x2=X(570);
  if(op>0){c.globalAlpha=on?hla(Math.max(A,PA),hR):Math.max(A,PA);line2(c,[hp[0]+sz*2+4,hp[1]],[x2-sz/2-3,hp[1]],op,NEUT.n3);
    if(op>=1&&o.out){c.globalAlpha=on?hla(1,hR):1;sq(c,x2,hp[1],sz+2,NRAMP[4]);}}
  if(hR>0&&!(op>=1&&o.out)){c.globalAlpha=hR;line2(c,[hp[0]+sz*2+4,hp[1]],[x2-sz/2-3,hp[1]],1,NEUT.n3);sq(c,x2,hp[1],sz+2,NRAMP[4]);}
  c.globalAlpha=1;return P;
}
function ticks(c,x,y,sz,al,col){if(al<=0)return;var g=sz+3,l=3;c.globalAlpha=al;c.strokeStyle=col||NEUT.n4;c.lineWidth=1;c.beginPath();
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(s){var cx=Math.round(x+s[0]*g)+0.5,cy=Math.round(y+s[1]*g)+0.5;c.moveTo(cx,cy-s[1]*l);c.lineTo(cx,cy);c.lineTo(cx-s[0]*l,cy);});
  c.stroke();c.globalAlpha=1;}
function fullCanvas(cv,W){
  var g=cv._g;
  if(!g||g.W!==W){
    var box=cv.parentNode,H=Math.max(200,Math.floor(box.clientHeight)),br=box.getBoundingClientRect(),hero=box.closest('.hero')||box;
    var top=hero.querySelector('.hero-top'),doors=hero.querySelector('.doors');
    var tb=top?top.getBoundingClientRect().bottom-br.top:0,db=doors?doors.getBoundingClientRect().top-br.top:H;
    var fz=Math.round(tb+16);
    var vert=W<700&&H>W*1.15,k,kx,ox,oy,zt,zb;
    if(vert){zb=db-16;zt=fz+clamp((zb-fz)-585*0.4,0,40);k=clamp(Math.min((zb-zt)/585,W/420),0.2,1);kx=k;ox=(zt+zb)/2-305*k;oy=W/2-230*k;}
    else{
      zt=tb+28;zb=db-36;k=clamp(Math.min((zb-zt)/440,W/1150),0.45,1.9);
      var ar=W/Math.max(1,zb-zt);kx=k*(ar>2.2?Math.min(1.35,ar/2.2):1);ox=W/2-305*kx;oy=(zt+zb)/2-230*k;}
    g=cv._g={W:W,H:H,vert:vert,k:k,kx:kx,ox:ox,oy:oy,zt:zt,zb:zb,sz:Math.max(3,Math.round(6*k)),thin:k<0.5?(k<0.33?3:2):0};
    var m='linear-gradient(to bottom,transparent '+fz+'px,#000 '+(fz+40)+'px,#000 '+Math.round(db-16)+'px,rgba(0,0,0,.3) '+Math.round(db+24)+'px)';
    cv.style.webkitMaskImage=m;cv.style.maskImage=m;
  }
  var d=Math.min(window.devicePixelRatio||1,2,Math.sqrt(4e6/(W*g.H))),pw=Math.round(W*d),ph=Math.round(g.H*d);
  if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph;}
  var c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);
  if(g.vert)c.setTransform(0,d,d,0,0,0);else c.setTransform(d,0,0,d,0,0);
  g.c=c;return g;
}
function drawNetOnce(cv,W,p){
  var F=fullCanvas(cv,W),c=F.c,G={k:F.k,kx:F.kx,ox:F.ox,oy:F.oy,sz:F.sz,thin:F.thin};
  netScene(c,G,p,{pathAlpha:CALM.path,out:true,cw:1});
  hlSoftware(c,F,G);
  var al=seg(p,0.97,1);ticks(c,F.ox+570*F.kx,F.oy+230*F.k,F.sz,HL.any>0?hla(al,HL.hi.controls):al,HL.hi.controls>0?mix(CALM.tick,NEUT.n4,HL.hi.controls):CALM.tick);
}
var DRAW={net:{f:drawNetOnce,canvas:true,full:true,dur:3600},warehouse:{f:drawWarehouse,canvas:true,dur:2000},margin:{f:drawMargin,dur:1600},scatter:{f:drawScatter,dur:1800},routes:{f:drawRoutes,dur:1900},trace:{f:drawTrace,dur:2000},band:{f:drawBand,dur:1800},heat:{f:drawHeat,dur:1500}};
var charts=[],queue=[],running=null,raf=0;
function Chart(fig){
  this.fig=fig;this.box=fig.querySelector('.chart');this.type=this.box.getAttribute('data-chart');this.d=DRAW[this.type];
  this.el=this.d.canvas?this.box.querySelector('canvas'):this.box;this.p=0;this.state='idle';this.visible=false;this.w=0;
  this.card=fig.closest('.ex-card');this.o={};
  if(this.card){var cs=getComputedStyle(this.box);this.o={home:true,maxH:400-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)};}
}
Chart.prototype.cw=function(){var w=this.box.clientWidth;if(this.d.canvas&&!this.d.full){var cs=getComputedStyle(this.box);w-=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight);}return Math.floor(w);};
Chart.prototype.render=function(){var w=this.cw();if(w<40)return;this.w=w;this.d.f(this.el,w,this.p,this.o);};
function rowDur(c){if(!c.card)return 0;var g=c.card.parentNode;return getComputedStyle(g).gridTemplateColumns.split(' ').length>1?1200:0;}
function pump(){
  if(running||!queue.length)return;
  running=queue.shift();running.state='running';running.t0=performance.now();running.p=0;tick();
}
function tick(){
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(function(now){
    var c=running;if(!c)return;
    if(document.hidden||!c.visible){c.p=1;}
    else c.p=clamp((now-c.t0)/(c.dur||c.d.dur),0,1);
    if(c.step)c.step(c.p);else c.render();
    if(c.p>=1){c.state='done';running=null;pump();}else tick();
  });
}
function enqueue(c){if(c.state==='queued'||c.state==='running')return;if(c.fig)c.dur=rowDur(c);c.state='queued';queue.push(c);pump();}
function finishNow(c){c.p=1;c.state='done';if(c.step)c.step(1);else c.render();}
var heroChart=null;
var HLA={ch:{},raf:0};
function hlGet(k){return k==='any'?HL.any:HL.hi[k];}
function hlPut(k,v){if(k==='any')HL.any=v;else HL.hi[k]=v;}
function hlSet(key){
  if(HL.key===key)return;var prev=HL.key,now=performance.now(),d=key==null?350:(prev==null?300:250); HL.key=key;
  ['any','systems','software','models','controls'].forEach(function(k){var v=k==='any'?(key==null?0:1):(k===key?1:0);
    if(reduce.matches){hlPut(k,v);delete HLA.ch[k];}else if(hlGet(k)!==v||HLA.ch[k])HLA.ch[k]={a:hlGet(k),b:v,t0:now,d:d};});
  cancelAnimationFrame(HLA.raf);hlStep(now);}
function hlStep(now){
  var live=0;Object.keys(HLA.ch).forEach(function(k){var C=HLA.ch[k],u=clamp((now-C.t0)/C.d,0,1);hlPut(k,C.a+(C.b-C.a)*smooth(u));if(u>=1)delete HLA.ch[k];else live++;});
  HL.fading=live>0;var c=heroChart;
  if(c&&c.state!=='running')c.render();
  if(live)HLA.raf=requestAnimationFrame(hlStep);}
function init(){
  var figs=[].slice.call(document.querySelectorAll('figure[data-anim]'));
  figs.forEach(function(f){var c=new Chart(f);charts.push(c);if(c.d.full)heroChart=c;if(reduce.matches){c.p=1;c.state='done';}else c.p=0;
    var btn=f.querySelector('.replay');
    c.render();
    if(btn)btn.addEventListener('click',function(){
      queue=queue.filter(function(q){return q!==c;});if(running===c){running=null;}
      c.state='idle';c.p=0;c.render();c.visible=true;enqueue(c);});
  });
  var scr=document.querySelector('.scr');
  if(scr&&!reduce.matches){
    var word=scr.textContent,glyphs='#%&*+=?/<>01',w0=scr.getBoundingClientRect().width;
    scr.style.display='inline-block';scr.style.width=Math.ceil(w0)+'px';scr.style.whiteSpace='nowrap';
    var spoken=document.createElement('span');spoken.className='vh';spoken.textContent=word;scr.setAttribute('aria-hidden','true');scr.parentNode.insertBefore(spoken,scr.nextSibling);
    var sc={state:'idle',visible:true,dur:700,step:function(p){var n=Math.floor(word.length*p),o='';for(var i=0;i<word.length;i++)o+=i<n?word[i]:glyphs[Math.floor(Math.random()*glyphs.length)];scr.textContent=p>=1?word:o;
      if(p>=1){scr.style.width='';scr.removeAttribute('aria-hidden');if(spoken.parentNode)spoken.parentNode.removeChild(spoken);}}};
    enqueue(sc);
  }
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    var c=charts.filter(function(x){return x.fig===e.target;})[0];if(!c)return;
    c.visible=e.isIntersecting;
    if(e.isIntersecting&&e.intersectionRatio>=0.3&&c.state==='idle'){
      if(reduce.matches)finishNow(c);else enqueue(c);
    }
    if(!e.isIntersecting&&c.state==='queued'){queue=queue.filter(function(q){return q!==c;});finishNow(c);}
  });},{threshold:[0,0.3,0.6]});
  charts.forEach(function(c){io.observe(c.fig);});
  document.addEventListener('visibilitychange',function(){if(document.hidden){queue.slice().forEach(finishNow);queue=[];if(running)running.p=1;}});
  if(reduce.addEventListener)reduce.addEventListener('change',function(){if(!reduce.matches)return;
    [].slice.call(document.querySelectorAll('.rv-wait')).forEach(function(el){el.classList.remove('rv-wait');});
    charts.forEach(function(c){
      if(c.state==='running'||c.state==='queued'){queue=queue.filter(function(q){return q!==c;});if(running===c)running=null;finishNow(c);}
    });pump();});
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){charts.forEach(function(c){if(c.el)c.el._g=null;if(c.d.full||c.cw()!==c.w)c.render();});},120);});
  var fine=window.matchMedia('(hover: hover) and (pointer: fine)'),band=document.querySelector('.hero .doors');
  if(band&&heroChart){
    var hov=null,foc=null,last=null,leaveT=0;
    var keyOf=function(a){return a.getAttribute('href').replace('#','');};
    var apply=function(){hlSet(last==='focus'?(foc||hov):(hov||foc));};
    var mouse=function(e){return fine.matches&&e.pointerType!=='touch';};
    band.addEventListener('pointerleave',function(){if(hov==null)return;clearTimeout(leaveT);hov=null;apply();});
    [].slice.call(band.querySelectorAll('a')).forEach(function(a){var k=keyOf(a);
      a.addEventListener('pointerenter',function(e){if(!mouse(e))return;clearTimeout(leaveT);hov=k;last='hover';apply();});
      a.addEventListener('pointerleave',function(){if(hov!==k)return;clearTimeout(leaveT);leaveT=setTimeout(function(){if(hov===k){hov=null;apply();}},90);});
      a.addEventListener('focus',function(){if(!a.matches(':focus-visible'))return;foc=k;last='focus';apply();});
      a.addEventListener('blur',function(e){if(foc!==k)return;foc=null;if(e.relatedTarget&&band.contains(e.relatedTarget))return;apply();});
    });
    fine.addEventListener('change',function(){if(fine.matches)return;hov=null;apply();});
  }
  if(!reduce.matches&&'IntersectionObserver' in window){
    [].slice.call(document.querySelectorAll('[data-reveal]')).forEach(function(el){
      if(el.getBoundingClientRect().top<window.innerHeight)return;
      el.classList.add('rv-wait');
      var ro=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;ro.disconnect();
        el.classList.remove('rv-wait');el.classList.add('rv-go');},{threshold:0.2});
      ro.observe(el);
    });
  }
  var mb=document.querySelector('#sitemenu .menu-btn'),nav=document.getElementById('sitemenu');
  function setMenu(o,refocus){nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu';if(!o&&refocus)mb.focus();
}
  if(mb){
    mb.addEventListener('click',function(){setMenu(!nav.classList.contains('open'));});
    nav.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false,true);}});
    nav.querySelector('.mlist').addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false);});
    document.addEventListener('click',function(e){if(nav.classList.contains('open')&&!nav.contains(e.target))setMenu(false);});
    document.addEventListener('focusin',function(e){if(nav.classList.contains('open')&&!nav.contains(e.target))setMenu(false);});
    window.matchMedia('(min-width:900px)').addEventListener('change',function(m){if(m.matches)setMenu(false);});
  }
  var ht=document.querySelector('.hero-top');
  if(ht&&nav){new IntersectionObserver(function(es){nav.classList.toggle('hero-on',es[0].isIntersecting);}).observe(ht);}
  [].slice.call(document.querySelectorAll('[data-copy]')).forEach(function(b){
    var box=b.closest('section'),st=box&&box.querySelector('[data-copy-status]'),addr=box&&box.querySelector('.mail'),tm;
    function selectAddr(){if(!addr)return;var r=document.createRange();r.selectNodeContents(addr);var sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);}
    function done(){b.textContent='Copied';if(st){st.textContent='';st.textContent='Address copied';}
      clearTimeout(tm);tm=setTimeout(function(){b.textContent='Copy address';if(st)st.textContent='';},2000);}
    b.addEventListener('click',function(){
      var v=b.getAttribute('data-copy');
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(done,selectAddr);
      else selectAddr();
    });
  });
}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(init);else window.addEventListener('load',init);
})();
