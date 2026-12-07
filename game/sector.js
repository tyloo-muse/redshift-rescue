"use strict";
const args=new URLSearchParams(location.search);
const seed=Number(args.get("seed")??crypto.getRandomValues(new Uint32Array(1))[0])>>>0;
function randomStream(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const rng=randomStream(seed),tau=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const berth={x:179,y:535,name:"Kestrel Ark"};
const bodies=[
 {name:"Chalk Reef",x:337,y:395,r:40,col:[129,176,172],lore:"Fossil sponges store cold gas.",crew:"Ossa",role:"Medic",perk:"Repairs hull on recovery.",value:180},
 {name:"Ember Mesa",x:574,y:573,r:55,col:[214,128,88],lore:"The basalt hides a fuel pocket.",crew:"Ilex",role:"Engineer",perk:"Installs efficient thrusters.",value:320},
 {name:"Glass Crown",x:731,y:295,r:75,col:[137,145,218],lore:"Violet glass bends stellar light.",crew:"Ren",role:"Pilot",perk:"Fits a thermal shield.",value:500}
].map((s,i)=>({...s,id:i,x:s.x+(rng()-.5)*70,y:s.y+(rng()-.5)*50}));
const homes=bodies.map((b,i)=>({x:b.x+b.r+42+(i===1?14:0),y:b.y+[11,-16,20][i]}));
const tug={};let pods=[],lines=[],sparks=[],trail=[],ping=null,route=[],towed=null,mode,elapsed,fuel,hull,score,saved,flash,notice,won,paused,thrust,serial,lastFlare,scannedCount;
let quiet=false,audio=null,noise,contact,actualBurn=false,alarm=false,pulseTime,deflected;
const keys=new Set(),limit=75,cycle=12;
function radio(head,detail){lines.unshift({head,detail,time:elapsed});}
function reset(){
 Object.assign(tug,{x:390,y:449,vx:0,vy:0,a:-.55});
 pods=homes.map((p,i)=>({...p,vx:0,vy:0,id:i,aboard:false,scanned:false,hit:-1}));
 for(const b of bodies){b.scanned=false;b.tapped=false;}
 mode="title";elapsed=0;fuel=82;hull=100;score=0;saved=0;paused=false;won=false;
 flash=0;notice="Three capsules adrift. Bring them back to Kestrel Ark.";serial=0;lastFlare=-1;
 lines=[];sparks=[];trail=[];ping=null;route=[];towed=null;thrust=0;keys.clear();
 scannedCount=0;contact=0;noise=randomStream(seed+1257);actualBurn=false;alarm=false;pulseTime=-10;deflected=-1;
 radio("Ark corridor open","Port-side recovery bay ready.");
 radio("Three distress calls","Life signs in the flare belt.");
}
function launch(){reset();mode="flight";radio("Tow tug launched","Ossa is just above your bow.");sound(220,.16);}
function finish(v,why){mode="end";won=v;route=[];thrust=0;notice=why;radio(v?"All crew accounted for":"Rescue interrupted",why);}
function sound(f,d,delay=0,wave="sine"){
 if(quiet||!audio)return;
 const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.type=wave;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.84,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.07,t+.012);
 g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d+.02);
}
function burst(x,y,color,count=20){
 for(let i=0;i<count;i++){const a=noise()*tau,s=22+noise()*105;
 sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.25+noise()*.5,color});}
}
function scan(){
 if(elapsed-pulseTime<1.15)return;pulseTime=elapsed;ping={x:tug.x,y:tug.y,t:0};
 sound(720,.22);notice="Sonar out. Fly closer to resolve faint returns.";
}
function listen(dt){
 if(!ping)return;ping.t+=dt;
 for(const b of bodies){
 if(!b.scanned&&gap(ping,b)<ping.t*420+b.r && gap(ping,b)<200+b.r){
 b.scanned=true;scannedCount++;score+=40;radio(b.name,b.lore);notice=b.lore+" E at the rim to refuel.";sound(560,.18);}
 }
 for(const p of pods)if(!p.aboard&&!p.scanned&&gap(ping,p)<Math.min(210,ping.t*420)){
 p.scanned=true;contact=p.id;radio(bodies[p.id].crew+" / "+bodies[p.id].role,"Vitals confirmed. +60 intel.");score+=60;
 notice="Life sign confirmed. E within 84 m to hook.";sound(860,.12,.08);}
 if(ping.t>.8)ping=null;
}
function shade(obj){
 if(gap(obj,berth)<48)return true;
 return bodies.some(b=>obj.x>b.x&&Math.abs(obj.y-b.y)<b.r*.87);
}
function securePod(){
 const p=towed,b=bodies[p.id];p.aboard=true;towed=null;saved++;score+=b.value;
 hull=pods[0].aboard?100:Math.min(100,hull+15);fuel=100;flash=1;burst(berth.x,berth.y,"#85f4d3",48);
 radio(b.crew+" recovered",b.perk);notice=b.crew+" aboard • refueled. "+b.perk;
 sound(392,.22);sound(494,.25,.09);sound(659,.45,.2);
 if(saved===3){score+=Math.ceil(limit-elapsed)*3;finish(true,"All three survivors are home.");}
}
function winch(){
 if(towed){if(gap(tug,berth)<70&&gap(towed,berth)<84){securePod();return;}
  const p=towed;towed=null;notice="Line released. Capsule beacon remains active.";radio("Line released",bodies[p.id].crew+" is on beacon.");return;}
 const p=pods.filter(p=>!p.aboard).sort((a,b)=>gap(a,tug)-gap(b,tug))[0];
 if(p&&gap(tug,p)<84){towed=p;contact=p.id;route=[];trail=[];flash=.65;burst(p.x,p.y,"#a2ffe0",14);
 radio("Cable locked / "+bodies[p.id].crew,"Tow to Kestrel Ark.");notice="Cable locked. Fly or click the Ark to bring them home.";
 sound(180,.14,0,"triangle");sound(360,.20,.1);return;}
 if(gap(tug,berth)<64){fuel=100;hull=100;notice="Ark service • fuel and hull restored.";return;}
 const b=bodies.find(b=>gap(tug,b)<b.r+42);
 if(b&&!b.tapped){if(!b.scanned){scan();return;}b.tapped=true;fuel=Math.min(100,fuel+30);score+=50;
 notice="Cold gas sampled • +30 fuel.";radio(b.name+" landfall","Surface gas sample retrieved.");flash=.8;sound(523,.24);return;}
 notice="Reach a capsule to hook, or a surveyed rim to refuel.";
}
reset();
