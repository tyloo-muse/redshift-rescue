"use strict";
function clearLeg(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
 return bodies.every(s=>{
  const t=clamp(((s.x-a.x)*dx+(s.y-a.y)*dy)/(len||1),0,1);
  return Math.hypot(a.x+t*dx-s.x,a.y+t*dy-s.y)>=Math.min(s.r+20,gap(a,s)-.1,gap(b,s)-.1);
 });
}
function plotCourse(x,y){
 let end={x:clamp(x,86,935),y:clamp(y,125,675)};
 for(const s of bodies){let d=gap(end,s);if(d<s.r+23){
  const a=d>2?Math.atan2(end.y-s.y,end.x-s.x):Math.atan2(tug.y-s.y,tug.x-s.x);
  end={x:s.x+Math.cos(a)*(s.r+26),y:s.y+Math.sin(a)*(s.r+26)};
 }}
 const nodes=[{x:tug.x,y:tug.y},end];
 for(const s of bodies)for(let i=0;i<12;i++){const a=i*tau/12,r=s.r+40;
  nodes.push({x:s.x+r*Math.cos(a),y:s.y+r*Math.sin(a)});}
 const cost=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=new Set();cost[0]=0;
 while(seen.size<nodes.length){
  let best=-1;for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&(best<0||cost[i]<cost[best]))best=i;
  if(best===1||!Number.isFinite(cost[best]))break;seen.add(best);
  for(let i=0;i<nodes.length;i++){if(seen.has(i))continue;
   const len=cost[best]+gap(nodes[i],nodes[best]);
   if(len<cost[i]&&clearLeg(nodes[i],nodes[best])){cost[i]=len;prev[i]=best;}
  }
 }
 route=[];for(let i=1;i>0;i=prev[i])route.unshift(nodes[i]);
 notice="Course plotted • steering keys take over.";sound(350,.07);
}
function slideOffWorld(o,radius){
 for(const b of bodies){const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy);
  if(d>=b.r+radius)continue;const nx=dx/(d||1),ny=dy/(d||1);
  o.x=b.x+nx*(b.r+radius);o.y=b.y+ny*(b.r+radius);
  const v=o.vx*nx+o.vy*ny;if(v<0){o.vx-=1.18*v*nx;o.vy-=1.18*v*ny;}
 }
 o.x=clamp(o.x,76,949);o.y=clamp(o.y,110,699);
}
function steer(dt){
 let dx=Number(keys.has("d")||keys.has("arrowright"))-Number(keys.has("a")||keys.has("arrowleft"));
 let dy=Number(keys.has("s")||keys.has("arrowdown"))-Number(keys.has("w")||keys.has("arrowup"));
 if(dx||dy)route=[];
 const point=route[0];
 if(point){const d=gap(tug,point),speed=Math.min(towed?145:195,route.length>1?195:d*2.8);
 dx=((point.x-tug.x)*speed/(d||1)-tug.vx)/70;dy=((point.y-tug.y)*speed/(d||1)-tug.vy)/70;
 if(d<(route.length>1?14:4))route.shift();}
 const mag=Math.hypot(dx,dy);thrust=Math.min(1,mag);
 actualBurn=keys.has("shift")&&thrust>.05;
 const power=actualBurn?590:towed?225:320,drag=Math.exp(-dt*.78);
 tug.vx=(tug.vx+power*dt*dx/Math.max(1,mag))*drag;tug.vy=(tug.vy+power*dt*dy/Math.max(1,mag))*drag;
 const speed=Math.hypot(tug.vx,tug.vy),max=actualBurn?340:towed?162:215;
 if(speed>max){tug.vx*=max/speed;tug.vy*=max/speed;}
 if(mag>.04)tug.a=Math.atan2(dy,dx);
 fuel=Math.max(0,fuel-thrust*dt*(actualBurn?5.4:2.1)*(pods[1].aboard?.67:1));
 tug.x+=tug.vx*dt;tug.y+=tug.vy*dt;slideOffWorld(tug,12);
 if(thrust>.07&&noise()<dt*55){const a=tug.a+(noise()-.5)*.4;
 sparks.push({x:tug.x-21*Math.cos(a),y:tug.y-21*Math.sin(a),vx:-Math.cos(a)*95,vy:-Math.sin(a)*95,t:.35,color:actualBurn?"#a0ffdc":"#ffa655"});}
}
function towPhysics(dt){
 for(const p of pods){if(p.aboard)continue;
  const dx=tug.x-p.x,dy=tug.y-p.y,d=Math.hypot(dx,dy),rest=gap(tug,berth)<68?18:52;
  if(p===towed&&d>rest){const pull=Math.min(1190,(d-rest)*18);
   p.vx+=dx/(d||1)*pull*dt;p.vy+=dy/(d||1)*pull*dt;
   tug.vx-=dx/(d||1)*pull*dt*.065;tug.vy-=dy/(d||1)*pull*dt*.065;}
  const drag=Math.exp(-dt*(p===towed?2.6:3));
  p.vx*=drag;p.vy*=drag;p.x+=p.vx*dt;p.y+=p.vy*dt;slideOffWorld(p,9);
  if(p===towed && d>120){towed=null;radio("Tow cable slipped","Re-hook the drifting capsule.");burst(p.x,p.y,"#ff985e");notice="Line lost! Circle back and press E.";}
 }
 if(towed&&gap(tug,berth)<60&&gap(towed,berth)<63)securePod();
}
function flareX(){return -60+(elapsed%cycle-8.5)*320;}
function stellarWeather(dt){
 const phase=elapsed%cycle,index=Math.floor(elapsed/cycle),edge=flareX();
 if(phase>6&&!alarm){alarm=true;sound(176,.2);sound(176,.2,.26);}
 if(phase<1)alarm=false;
 if(phase<8.5)return;
 if(lastFlare!==index&&edge>=tug.x){
  lastFlare=index;if(shade(tug)){radio("In the lee","Planet shadow screened the front.");score+=35;notice="Sheltered • +35 flight bonus.";sound(493,.18);}
  else if(elapsed-pulseTime<.48){deflected=index;score+=110;flash=1;burst(tug.x,tug.y,"#8fffe2",50);
   radio("Flare deflected","+110 • capsule screened.");notice="Perfect pulse! The shock passed around the tug.";sound(440,.15);sound(880,.25,.14);}
  else{hull=Math.max(0,hull-(pods[2].aboard?15:32));tug.vx+=78;flash=1;burst(tug.x,tug.y,"#ff724e");
   radio("Flare impact","Hull at "+Math.ceil(hull)+"%.");notice="Hull struck • hide on a planet’s right side.";sound(88,.35,0,"triangle");}
 }
 if(towed&&towed.hit!==index&&edge>=towed.x){
  towed.hit=index;if(!shade(towed)&&deflected!==index){towed.vx+=145;towed.vy-=42;burst(towed.x,towed.y,"#edac7a",12);}
 }
}
function tick(dt){
 if(mode!=="flight"||paused)return;elapsed+=dt;steer(dt);listen(dt);towPhysics(dt);
 if(mode!=="flight")return;stellarWeather(dt);
 for(const p of sparks){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
 sparks=sparks.filter(p=>p.t>0);flash=Math.max(0,flash-dt*1.6);
 if(!trail.length||gap(trail.at(-1),tug)>4){trail.push({x:tug.x,y:tug.y,t:elapsed});if(trail.length>55)trail.shift();}
 if(hull<=0||fuel<=0||elapsed>=limit)finish(false,hull<=0?"Hull integrity lost.":fuel<=0?"Propellant exhausted.":"Evacuation window closed.");
}
