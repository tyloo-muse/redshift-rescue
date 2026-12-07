"use strict";
const screenCanvas=document.getElementById("flight"),c=screenCanvas.getContext("2d");
const ivory="#f8eedb",orange="#ff794c",teal="#87ffdb",dim="#aab1c6",dark="#141521";
function canvas(w,h){const s=document.createElement("canvas");s.width=w;s.height=h;return s;}
function poly(g,p,fill,stroke,w=1){
 g.beginPath();for(let i=0;i<p.length;i++)i?g.lineTo(...p[i]):g.moveTo(...p[i]);g.closePath();
 if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
}
function line(g,p,color,w=1){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.strokeStyle=color;g.lineWidth=w;g.stroke();}
function circle(g,x,y,r,fill,stroke,w=1){g.beginPath();g.arc(x,y,r,0,tau);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
function box(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h);}
function ellipse(g,x,y,rx,ry,angle,color,w=1){g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);g.strokeStyle=color;g.lineWidth=w;g.stroke();}
function makeDeepSpace(){
 const s=canvas(972,646),g=s.getContext("2d"),r=randomStream(seed+45);
 const beam=g.createLinearGradient(0,440,870,65);beam.addColorStop(0,"#582d38");beam.addColorStop(.36,"#282438");beam.addColorStop(.80,"#171c2e");beam.addColorStop(1,"#14192b");g.fillStyle=beam;g.fillRect(0,0,s.width,s.height);
 for(let i=0;i<2300;i++){const x=r()*s.width,y=r()*s.height,v=r();circle(g,x,y,.26+v*v,"rgba(235,220,208,"+(.14+v*.54)+")");if(v>.991){line(g,[[x-4,y],[x+4,y]],"#efe9dc90");line(g,[[x,y-4],[x,y+4]],"#efe9dc90");}}
 for(let i=0;i<3900;i++){
  const x=r()*1000,y=485-x*.33+45*Math.sin(x*.011)+(r()+r()+r()-1.5)*70;
  circle(g,x,y,.3+r()*.95,"rgba(219,150,134,"+(r()*.23)+")");
 }
 for(let y=35;y<640;y+=63)for(let x=18;x<970;x+=72){line(g,[[x-3,y],[x+3,y]],"#ced0df26");line(g,[[x,y-3],[x,y+3]],"#ced0df26");}
 // Curved magnetic filaments are traced around the star's visible limb.
 const sx=-242,sy=257,rad=309;
 const glow=g.createRadialGradient(sx,sy,rad-4,sx,sy,rad+149);
 glow.addColorStop(0,"#ff9252c9");glow.addColorStop(.23,"#ef674c76");glow.addColorStop(.58,"#bd4f4237");glow.addColorStop(1,"#ee533800");circle(g,sx,sy,rad+150,glow);
 for(let i=0;i<200;i++){
  const a=(r()-.5)*1.62,span=.018+r()*.21,bulge=5+r()**2*57,pts=[];
  for(let j=0;j<=22;j++){const u=j/22,t=a+span*u,radius=rad-3+Math.sin(u*Math.PI)*bulge;
   pts.push([sx+Math.cos(t)*radius,sy+Math.sin(t)*radius]);}
  line(g,pts,"rgba(255,"+Math.round(103+r()*105)+",84,"+(.15+.55*r())+")",.7+r()*1.5);
 }
 circle(g,sx,sy,rad,"#ffbe6f","#ffe3a3",3);
 for(let i=0;i<3400;i++){
 const x=r()*76,y=r()*640;if(Math.hypot(x-sx,y-sy)>rad-2)continue;
 box(g,x,y,r()*5+1,1+r()*2,r()>.45?"#fc9558":"#ffce83");
 }
 for(let i=0;i<64;i++){
  const a=(r()-.5)*1.5,base=rad-r()*28,pts=[];
  for(let j=0;j<17;j++){const t=a+j*.0045,d=base+2*Math.sin(j*.4+i);pts.push([sx+Math.cos(t)*d,sy+Math.sin(t)*d]);}
  line(g,pts,"#f07b5049",1+r()*2);
 }
 return s;
}
const space=makeDeepSpace();
function carveMoon(b){
 const r=b.r*2,s=canvas(r*2+16,r*2+16),g=s.getContext("2d"),rnd=randomStream(seed+365*b.id+19);
 const cx=r+8,cy=r+8,n=31,rings=10,rows=[],shape=Array.from({length:n},()=>.94+rnd()*.08);
 for(let j=0;j<=rings;j++){const row=[];
  for(let i=0;i<n;i++){
   const a=(i+(j%2)*.34+(rnd()-.5)*.32)*tau/n,dist=j===0?0:(j===rings?1:(j+(rnd()-.5)*.55)/rings);
   const x=Math.cos(a)*dist,y=Math.sin(a)*dist,z=Math.sqrt(Math.max(0,1-dist*dist));
   row.push({x:cx+x*r*shape[i],y:cy+y*r*shape[i],v:clamp(.26+(-x*.86-y*.38+z*.45)*.74,0,1),u:x,w:y});
  }rows.push(row);
 }
 function face(a,d,e){
 const v=clamp((a.v+d.v+e.v)/3+(rnd()-.5)*.22,0,1);
 const band=.5+.5*Math.sin((a.w+.36*a.u)*19+Math.sin(a.u*6)*2);
 const col=b.col.map((h,i)=>Math.round([31,31,53][i]+h*v*(.65+band*.24)+(i===0?24*v*v:0)));
 const css="rgb("+col.join(",")+")";poly(g,[[a.x,a.y],[d.x,d.y],[e.x,e.y]],css,css,1.1);
 }
 for(let j=1;j<=rings;j++)for(let i=0;i<n;i++){const k=(i+1)%n;
 face(rows[j][i],rows[j][k],rows[j-1][i]);if(j>1)face(rows[j][k],rows[j-1][k],rows[j-1][i]);}
 // Mineral seams follow the facets of the illuminated crust.
 for(let i=0;i<34;i++){const j=2+Math.floor(rnd()*8),k=Math.floor(rnd()*n),p=rows[j][k],q=rows[j][(k+1)%n];
 if(p.v>.42)line(g,[[p.x,p.y],[q.x,q.y]],"rgba(255,231,195,"+rnd()*.5+")",1+rnd());}
 for(let i=0;i<1400;i++){const x=(rnd()*2-1),y=(rnd()*2-1);if(x*x+y*y<.88)box(g,cx+x*r,cy+y*r,1+rnd()*2,1,rnd()>.55?"#f5dab82b":"#14132125");}
 return s;
}
const moons=bodies.map(carveMoon);
function paintTerrain(){
 c.drawImage(space,0,84);
 for(const b of bodies){
 const dx=963-b.x;poly(c,[[b.x,b.y-b.r*.87],[965,b.y-b.r*.87],[965,b.y+b.r*.87],[b.x,b.y+b.r*.87]],"#0a13277a");
 for(const side of [-1,1]){const y=b.y+side*b.r*.87;c.setLineDash([3,9]);line(c,[[b.x+b.r*.45,y],[b.x+dx,y]],"#9db2ca36");c.setLineDash([]);}
 }
 const rand=randomStream(seed+828);
 for(const b of bodies){
  for(let i=0;i<(b.id===2?42:16);i++){const a=rand()*tau,rad=b.r+14+rand()*25;
   const x=b.x+Math.cos(a)*rad,y=b.y+Math.sin(a)*rad*.83,s=1+rand()*4.4;
   poly(c,[[x-s,y],[x,y-s*.65],[x+s*.7,y-s*.4],[x+s*.3,y+s*.68]],i%2?"#868294":"#656170");}
  if(b.id===2)ellipse(c,b.x,b.y,b.r*1.56,b.r*.29,-.39,"#b8afd27d",3);
  c.drawImage(moons[b.id],b.x-b.r-4,b.y-b.r-4,b.r*2+8,b.r*2+8);
  if(b.id===2){
   for(let k=0;k<8;k++){
    c.beginPath();c.ellipse(b.x,b.y,b.r*1.42+k*1.65,b.r*.25+k*.55,-.39,0,Math.PI);
    c.strokeStyle=k%3===0?"#dbcbedb8":"#958ab4a1";c.lineWidth=1.4;c.stroke();
   }
  }
  label(b.name.toUpperCase(),b.x,b.y+b.r+25,16,ivory,"center","heavy");
  label(b.tapped?"GAS CACHE USED":b.scanned?"SURVEYED  ·  GAS +30":"UNMAPPED SURFACE",b.x,b.y+b.r+42,10,b.scanned?teal:dim,"center");
 }
}
function ark(){
 const {x,y}=berth;c.save();c.translate(x,y);ellipse(c,0,0,47,47,0,"#88e4d56e",1);
 c.rotate(-.18);
 for(const side of [-1,1]){box(c,-31,side*14-10,16,21,"#738492");box(c,-48,side*15-7,19,15,"#49536a");
 for(let i=0;i<3;i++)box(c,-47+i*6,side*15-7,1,14,"#bdc5bb");}
 poly(c,[[-26,-18],[-14,-27],[27,-27],[41,-16],[42,-9],[13,-9],[6,-3],[-18,-4]],"#d3d9d2","#172331",2);
 poly(c,[[-26,18],[-14,27],[27,27],[41,16],[42,9],[13,9],[6,3],[-18,4]],"#8b9aab","#172331",2);
 box(c,-21,-15,13,31,"#c3bcb0");for(let i=0;i<3;i++)box(c,-2+i*10,-23,5,7,orange);
 line(c,[[6,0],[45,0]],teal,2);c.restore();
 label("KESTREL ARK",x,y+67,19,ivory,"center","heavy");label("RECOVERY BAY",x,y+83,11,teal,"center");
}
function capsule(p){
 const selected=p===towed,who=bodies[p.id];
 c.save();c.translate(p.x,p.y);ellipse(c,0,0,19,19,0,selected?teal:"#ffa5739a",1);
 c.rotate(selected?Math.atan2(tug.y-p.y,tug.x-p.x):-.5);
 poly(c,[[-13,-6],[-7,-11],[7,-11],[14,-5],[14,6],[7,10],[-9,9],[-13,5]],ivory,"#222230",2);
 box(c,-7,-10,5,19,orange);box(c,2,-6,7,10,"#21394c");box(c,3,-5,5,3,"#9af3df");c.restore();
 if(!selected){
  const nearby=mode==="flight"&&!towed&&gap(p,tug)<84;
  label(who.crew.toUpperCase(),p.x+24,p.y-2,14,orange,"left","heavy");
  label(nearby?"[E] HOOK":p.scanned?"VITALS OK":"SOS",p.x+24,p.y+13,11,nearby?teal:ivory);
 }
}
function rescueTug(x,y,a,power){
 c.save();c.translate(x,y);c.rotate(a);
 for(const n of [-1,1]){
  c.save();c.scale(1,n);if(power>.03){
   poly(c,[[-17,-13],[-27-18*power,-11],[-18,-8]],"#ff8556");
   poly(c,[[-16,-12],[-25-9*power,-11],[-17,-9]],"#fff0a6");}
  poly(c,[[-20,-17],[-8,-20],[4,-17],[11,-11],[3,-6],[-19,-7]],"#e69b44","#211d2b",1.8);
  box(c,-15,-17,5,9,"#303446");box(c,-19,-14,3,5,"#fcceb0");c.restore();
 }
 poly(c,[[-16,-7],[-8,-13],[12,-11],[22,-6],[23,6],[11,12],[-11,10],[-16,4]],"#ffbf59","#332c35",2);
 poly(c,[[-2,-9],[11,-8],[16,-4],[8,-1],[-4,-2]],"#365469");line(c,[[0,-8],[11,-7]],"#a0f0e3",2);
 for(const n of [-1,1]){line(c,[[12,n*8],[26,n*11],[31,n*7]],"#d3cfc0",4);}
 box(c,-11,-4,6,9,"#eee2bb");box(c,-16,-3,3,6,teal);c.restore();
}
function paintAction(){
 if(route.length){c.setLineDash([3,7]);line(c,[[tug.x,tug.y],...route.map(p=>[p.x,p.y])],"#b4daca88");c.setLineDash([]);}
 for(let i=1;i<trail.length;i++){const p=trail[i],q=trail[i-1],v=clamp(1-(elapsed-p.t)/1.4,0,1);if(v)line(c,[[p.x,p.y],[q.x,q.y]],"rgba(255,164,93,"+v*.55+")",1+v*2);}
 if(towed){const d=gap(tug,towed),mx=(tug.x+towed.x)/2,my=(tug.y+towed.y)/2+Math.max(0,67-d)*.55;
 c.beginPath();c.moveTo(tug.x,tug.y);c.quadraticCurveTo(mx,my,towed.x,towed.y);c.strokeStyle="#162132";c.lineWidth=5;c.stroke();c.strokeStyle=d>110?orange:teal;c.lineWidth=2.5;c.stroke();}
 for(const p of pods)if(!p.aboard)capsule(p);
 for(const p of sparks)circle(c,p.x,p.y,.7+2.8*p.t,p.color);
 rescueTug(tug.x,tug.y,tug.a,mode==="title"?.8:thrust);
 if(ping){const r=Math.min(210,ping.t*420);circle(c,ping.x,ping.y,r,"#8df5d50c",teal,1.6);
  if(r>8)circle(c,ping.x,ping.y,r-7,null,"#8df5d539",1);
  for(const b of bodies)if(Math.abs(gap(ping,b)-r)<b.r){
   const a=Math.atan2(ping.y-b.y,ping.x-b.x);
   c.beginPath();c.arc(b.x,b.y,b.r+4,a-.58,a+.58);c.strokeStyle=teal;c.lineWidth=3;c.stroke();
  }
 }
 if(flash>0)circle(c,tug.x,tug.y,22+(1-flash)*39,null,"rgba(250,222,151,"+flash+")",1.7);
}
function paintFlare(){
 const x=flareX();if(mode==="title"||x< -30||x>1000)return;
 c.save();const grad=c.createLinearGradient(x-90,0,x+14,0);grad.addColorStop(0,"#ff493500");grad.addColorStop(.8,"#ff63374d");grad.addColorStop(.96,"#ffa35a8c");grad.addColorStop(1,"#ff874800");
 box(c,x-90,84,104,640,grad);
 for(let k=0;k<7;k++){const pts=[];for(let y=84;y<=730;y+=6)pts.push([x+6*Math.sin(y*.05+elapsed*8+k*.23)+4*Math.sin(y*.1+k)-k*2.6,y]);
 line(c,pts,k===0?"#ffe7a5":"#ff98568a",k===0?2.5:1);}
 c.restore();
}
