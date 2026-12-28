// كود يعمل في صفحة الرسم القديمة وقت التصوير فقط (tools/bake_fn.js): يفكّ الرسمة الواحدة إلى طبقات، كل طبقة صورة
const rep = 'function R9(s,L){L.forEach(function(q){if(s.split(q[0]).length!=2)throw new Error("نص غير موجود أو مكرر: "+q[0]);s=s.split(q[0]).join(q[1])});return s}';
exports.well = rep + `;if(!window.WLCAP){window.WLCAP=eval("("+R9(wlPaint.toString(),[
["function wlPaint(L, frozen, sea, wet, rainF, dipF) {","function (L, frozen, sea, wet, rainF, dipF, ON) {"],
["gpxCv(W, H, function (P, A) {","gpxCv(W, H, function (P9, A) { var LY = 1, P = function (x, y, c, a) { if (ON & LY) P9(x, y, c, a); else if (LY == 2 && ON & 1) P9(x, y, [0, 0, 0], 0); };"],
["for (y = ry0 - IY; y <= ry0 + IY; y++)","LY = 2; for (y = ry0 - IY; y <= ry0 + IY; y++)"],
["for (y = ry0 - RY - 3; y <= ry0 + RY + 2; y++)","LY = 1; for (y = ry0 - RY - 3; y <= ry0 + RY + 2; y++)"],
["box(cx + RX + 1, 62, 6, 4, [52, 54, 60])","LY = 4; box(cx + RX + 1, 62, 6, 4, [52, 54, 60])"],
["var off = WL_DIP[dipF]","LY = 8; var off = WL_DIP[dipF]"],
["lim = dry ? ry0 + IY : Math.min(ry0 + IY, water + 2)","lim = 999"],
["if (dipF >= 3 && dipF <= 6 && !dry)","LY = 16; if (dipF >= 3 && dipF <= 6 && !dry)"],
["for (y = 8; y < 40; y++) {","LY = 1; for (y = 8; y < 40; y++) {"]])+")");
window.wlBase=function(sea,wet){return WLCAP(1,false,sea,wet/2,0,0,1)};
window.wlHandle=function(d,w){var a=WLCAP(1,false,0,0,0,d,4),b=WLCAP(1,false,w?3:0,0,0,d,5),W=a.width,H=a.height,A=a.getContext("2d").getImageData(0,0,W,H).data,g=b.getContext("2d"),B=g.getImageData(0,0,W,H);for(var i=3;i<A.length;i+=4)if(!A[i])B.data[i]=0;g.putImageData(B,0,0);["_gx","_gy","_ryf","_rx"].forEach(function(k){delete b[k]});return b};
window.wlPail=function(d,wet,ice){var c=WLCAP(1,!!ice,0,wet/2,0,d,8);["_gx","_gy","_ryf","_rx"].forEach(function(k){delete c[k]});return c}}`;
exports.flowers = rep + `;if(!window.FLR9){window.FLR9=eval("("+R9(flPaintRose.toString(),[["chosen.forEach(function (q, fi) {","window.FLSPOT = chosen; chosen.forEach(function (q, fi) {"]])+")");
window.flPlantIm=function(i,st,kq,cut){var p=Object.assign({},FL[i],{cut:cut});return flPaint(p,{st:st,k:st<=2||st>=5?kq/4+0.125:0},st==4||st==5?p.n-cut:0,st>=5)};
window.flRoseIm=function(vi,k){var p=Object.assign({},FL.find(function(q){return q.sp=="rose"&&q.vi==vi}),{cut:0}),z=k.charAt(0),q=+k.charAt(1)||0,sn=(+(k.split("s")[1]||0))/4,c;
if(z=="g")c=FLR9(p,{st:2,k:0.125},0,0,0);else if(z=="1")c=FLR9(p,{st:1,k:q/4+0.125},0,0,0);else if(z=="5")c=FLR9(p,{st:5,k:q/4+0.125},p.n,0,0);else if(z=="7")c=FLR9(p,{st:7,k:0.125},0,1,0);else if(z=="6")c=FLR9(p,{st:6,k:q/4+0.125},0,0,sn);else c=FLR9(p,{st:8,k:0},0,k.charAt(1)=="h"?4:0,sn);
if(/^(g|6|8s)/.test(k))c._sp=FLSPOT.map(function(s){return String.fromCharCode(48+s.x,48+s.y)}).join("");return c};
window.flRoseBl=function(k){var c=mk(5,5),g=c.getContext("2d"),z=k.charAt(0),v=+k.charAt(1),PC=FLROSEC[v],R=function(a){return "rgb("+a.map(Math.round).join()+")"},P=function(x,y,c){fP(g,1+x,2+y,R(c.map(function(n){return Math.floor(n)})))};
if(z=="3"){P(0,0,[96,128,56]);P(0,-1,flCol(PC[1],0.15,[120,150,70]))}
else if(z=="4"){var sh=PC[0],md=PC[1],lt=PC[2];P(-1,-1,md);P(0,-1,lt);P(1,-1,lt);P(-1,0,sh);P(1,0,lt);P(-1,1,sh);P(0,1,md);P(1,1,md);P(0,0,[232,194,62]);if(k.charAt(2)=="b"){P(0,-2,md);P(2,0,md)}}
else if(z=="5"){var q=+k.charAt(2),kk=q/4+0.125,f=+k.charAt(3),wc=flCol(PC[1],0.35+0.4*kk,[170,140,110]);if(f!=1&&f/3>=kk*0.5)P(-1,0,wc);if(f/3>kk*0.8)P(1,0,flCol(wc,0.2,[220,200,180]));P(0,0,[150,130,60])}
else{var HC=FLHIPC[v];P(0,0,HC[1]);P(0,1,HC[0]);if(v>=3)P(0,-1,[44,30,26])}return c};
window.msClump=function(sp,v,st,n,sn){var g0=groundSnowAt;groundSnowAt=function(){return sn?1:0};MSC={};try{var c=msSprite({i:0,sp:sp,sd:v*977+13,side:1,x:0,y:0,f:{n:n,cut:0,v:0}},st);delete c._ms;return c}finally{groundSnowAt=g0;MSC={}}}}`;
exports.beds = `if(!window.rgSoil){window.rgSoil=function(wt,sn){var S=RG_S,W=(RG_W+2)*S,H=(RG_UP+RG_DP+1)*S,c=mk(W,H),g=c.getContext("2d"),y0=RG_UP*S,D=RG_DP*S,x,y,base=[[150,116,82],[112,78,52],[78,52,36]][wt];
fR(g,2,y0+D-1,W-6,4,"rgba(20,30,12,0.35)");g.drawImage(gpxCv(W,H,function(P){for(y=0;y<D-6;y++)for(x=0;x<W-10;x++){var r=wrH(x,y,452),z=Math.sin((y+2)/17.6*6.283)*0.12,e=y<5?0.35:x<3?0.2:0,cc=icMix(base,r<0.12||e&&r<0.9?[36,22,14]:r>0.9?[206,176,134]:z>0?[230,200,160]:[40,26,16],r<0.12?0.35:r>0.9?0.25:Math.abs(z)+e*0.6);if(sn&&wrH(x>>1,y>>1,453)<sn*0.27)cc=r>0.5?[240,245,250]:[222,231,241];P(x+4,y0+y+3,cc)}}),0,0);return c};
window.rgPlk=function(i,sn){var S=RG_S,W=(RG_W+2)*S,H=(RG_UP+RG_DP+1)*S,y0=RG_UP*S,D=RG_DP*S,o={};[["b",1,y0,W-4,4,"#8a6038",i],["l",1,y0+3,4,D-3,"#7a5230",i+20],["r",W-6,y0+3,4,D-3,"#6a4628",i+40],["f",1,y0+D-5,W-4,5,"#96693e",i+60]].forEach(function(q){var c=mk(q[3],q[4]),g=c.getContext("2d"),w=q[3],hh=q[4],col=q[5],sd=q[6];
fR(g,0,0,w,hh,col);fR(g,0,0,w,1,sn?"#f2f6fa":hdS(col,0.35));fR(g,0,hh-1,w,1,hdS(col,-0.45));for(var z=0;z<w/7;z++)fR(g,Math.floor(wrH(z,sd,454)*(w-5)),1+Math.floor(wrH(z,sd,455)*(hh-2)),3+z%3,1,hdS(col,-0.2));if(sn>1)fR(g,0,0,w,Math.min(2,sn-1),"#eaf1f7");o[q[0]]=c});return o};
window.rgSpr=function(k){var q=k.split("|"),c,g,z=q[0],J=+q[2],b=RG_K[q[1]];
if(z=="sh"){c=mk(12,6);g=c.getContext("2d");fEl(g,6,3,4,1.6,"rgba(30,18,10,0.35)");return c}
if(z=="z")return gpxCv(12,10,function(P){for(var z=0;z<4;z++)icLine(P,6,9,3+z*2,2+(z*5+ +q[1])%4,[[104,76,52],[132,100,70]][z%2])});
if(z=="1")return gpxCv(9,8,function(P){icLeaf(P,4,7,-2.4,4,1.4,ICLEAF,0);icLeaf(P,4,7,-0.7,4,1.4,ICLEAF,0);P(4,7,ICSTEM[1])});
if(z=="cut"){c=mk(2,12);g=c.getContext("2d");fR(g,0,1,2,11,"#5c8040");fR(g,0,0,2,1,"#c8d8a0");return c}
if(z=="bud")return gpxCv(3,4,function(P){var cl=rgCol(q[1],J);for(var a=0;a<3;a++)for(var z=0;z<4;z++)P(a,3-z,z<1?[84,126,58]:icMix(cl,z>2?[255,250,230]:[50,40,30],z>2?0.25:0.12))});
if(z=="hb")return gpxCv(24,30,function(P){var cl=rgCol("herb",+q[1]);for(var a=0;a<9;a++){var fx=4+Math.floor(wrH(a,J,456)*15),fy=8+Math.floor(wrH(a,J,457)*14);P(fx,fy,cl);P(fx+1,fy,icMix(cl,[255,255,240],0.4));P(fx,fy+1,icMix(cl,[30,20,30],0.25))}});
if(z=="sign"){c=mk(11,22);g=c.getContext("2d");fR(g,4,8,2,14,"#6a4628");fR(g,0,0,11,9,"#e8dcc0");fR(g,0,8,11,1,"#a8987c");var cl=rgCol(q[1],0),rr="rgb("+cl.map(Math.round).join()+")";fR(g,3,1,5,4,rr);fR(g,4,1,2,1,hdS("#ffffff",-0.05));fR(g,5,5,1,3,"#4a7a38");return c}
var hd=q[1]=="herb"?J%8:-1,l=hd>=0?[2,2,0,0,2,2,0,0][hd]:b.l,t=b.h,s=hd>=0?17+J%3*2:z=="2"?9:z=="3"?14+t*8:z=="b"?13+t*6:16+t*12;c=gpxCv(44,44,function(P){rgTuft(P,22,43,s,l,RZ_G.n,J)});c._s=s;return c}}`;
exports.wall = `if(!window.WSH0){window.WSH0=wshWallImg;wshWallImg=function(q,s){var a=bkSnowQ,b=wshSunVec,z=season;bkSnowQ=function(){return q/3};wshSunVec=function(){return{a:0,vx:0,vy:0,key:"n"}};season=s;WSHC={};try{return WSH0({x:0,y:0})}finally{bkSnowQ=a;wshSunVec=b;season=z;WSHC={}}}}`;
exports.spine = `if(!window.HLS0){window.HLS0=hlbSpine;hlbSpine=function(id){var c=HLS0(id),n=mk(c._nw,c._nh),g=n.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(c,0,0,n.width,n.height);return n}}`;
exports.floor = `if(!window.rzFlSh){window.rzFlSh=function(){var K=4,c=mk(100*K,172*K),g=c.getContext("2d"),i;function sh(x0,y0,w,h,a){g.fillStyle="rgba(48,22,10,"+a+")";g.fillRect(x0*K,y0*K,w*K,h*K)}for(i=0;i<6;i++){sh(0,i*1.3,100,1.3,0.24-i*0.04);sh(i*1.2,0,1.2,112,0.2-i*0.033);sh(98.8-i*1.2,0,1.2,172,0.2-i*0.033);sh(10+i*1.2,112,1.2,60,0.2-i*0.033)}return c};
window.rzPetal=function(k){var c=mk(8,6),g=c.getContext("2d"),q=["#d81e8c","#f0a818","#c81e34","#7a58c0","#f4efe2","#8fb0a0","#5a8a3e","#e27ab4"][+k.charAt(0)];fR(g,1,2,4,2,"rgba(30,14,6,0.3)");fR(g,0,1,3,2,q);fP(g,3,1,q);fP(g,1,0,"rgba(255,255,255,0.55)");if(k.charAt(1)=="t"){fR(g,5,4,2,1,q);fP(g,6,3,q)}return c}}`;
